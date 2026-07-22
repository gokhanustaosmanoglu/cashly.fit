-- Cashly temel şema.
-- Rol zinciri: musavir -> mukellef -> cari -> fatura/cek
-- "mukellef" = müşavirin defterini tuttuğu KOBİ. "cari" = o KOBİ'nin alacaklı olduğu taraf.
--
-- musavir_id her tabloda tekrar ediyor. Denormalizasyon bilinçli: RLS politikası
-- alt sorgu yapmadan doğrudan karşılaştırma yapsın diye. Tutarlılık bileşik
-- foreign key ile garanti altında -- yanlış müşavirin id'si yazılamaz.

create table musavir (
  id           uuid primary key references auth.users (id) on delete cascade,
  ad_soyad     text not null default '',
  unvan        text not null default 'SMMM',
  telefon      text,
  kvkk_onay_at timestamptz,
  created_at   timestamptz not null default now()
);

create table mukellef (
  id                        uuid primary key default gen_random_uuid(),
  musavir_id                uuid not null references musavir (id) on delete cascade,
  unvan                     text not null,
  sektor                    text not null default '',
  vkn                       text,
  telefon                   text,
  kasa                      numeric(14, 2) not null default 0,
  aylik_ortalama_tahsilat   numeric(14, 2) not null default 0,
  arsivlendi                boolean not null default false,
  created_at                timestamptz not null default now(),

  constraint mukellef_id_musavir_uq unique (id, musavir_id),
  constraint mukellef_vkn_uq        unique (musavir_id, vkn),
  constraint mukellef_vkn_uzunluk   check (vkn is null or char_length(vkn) in (10, 11))
);

create table cari (
  id                       uuid primary key default gen_random_uuid(),
  musavir_id               uuid not null,
  mukellef_id              uuid not null,
  unvan                    text not null,
  -- Negatif = erken öder. Geçmiş davranış sinyali, risk skorunun girdisi.
  ortalama_gecikme_gun     integer not null default 0,
  kapanmis_fatura_sayisi   integer not null default 0,
  created_at               timestamptz not null default now(),

  constraint cari_id_musavir_uq unique (id, musavir_id),
  constraint cari_mukellef_fk foreign key (mukellef_id, musavir_id)
    references mukellef (id, musavir_id) on delete cascade
);

create table fatura (
  id             uuid primary key default gen_random_uuid(),
  musavir_id     uuid not null,
  mukellef_id    uuid not null,
  cari_id        uuid not null,
  tutar          numeric(14, 2) not null,
  kesim_tarihi   date not null,
  vade_tarihi    date not null,
  tahsil_tarihi  date,  -- null = hâlâ açık
  fatura_no      text,
  created_at     timestamptz not null default now(),

  constraint fatura_mukellef_fk foreign key (mukellef_id, musavir_id)
    references mukellef (id, musavir_id) on delete cascade,
  constraint fatura_cari_fk foreign key (cari_id, musavir_id)
    references cari (id, musavir_id) on delete cascade,
  constraint fatura_tutar_pozitif check (tutar > 0),
  constraint fatura_vade_sonra    check (vade_tarihi >= kesim_tarihi),
  -- Aynı Excel iki kez yüklenirse mükerrer kayıt oluşmasın (PRD FR-8).
  constraint fatura_mukerrer_uq unique nulls not distinct (mukellef_id, fatura_no, tutar, kesim_tarihi)
);

create table cek (
  id           uuid primary key default gen_random_uuid(),
  musavir_id   uuid not null,
  mukellef_id  uuid not null,
  cari_id      uuid not null,
  tutar        numeric(14, 2) not null,
  vade_tarihi  date not null,
  durum        text not null default 'portfoyde',
  created_at   timestamptz not null default now(),

  constraint cek_mukellef_fk foreign key (mukellef_id, musavir_id)
    references mukellef (id, musavir_id) on delete cascade,
  constraint cek_cari_fk foreign key (cari_id, musavir_id)
    references cari (id, musavir_id) on delete cascade,
  constraint cek_tutar_pozitif check (tutar > 0),
  constraint cek_durum_gecerli  check (durum in ('portfoyde', 'tahsil', 'karsiliksiz'))
);

create table sabit_gider (
  id           uuid primary key default gen_random_uuid(),
  musavir_id   uuid not null,
  mukellef_id  uuid not null,
  ad           text not null,
  tutar        numeric(14, 2) not null,
  -- 31 = ayın son günü (ay uzunluğu değişir; SGK primi böyle ödenir).
  -- Doğrulanmış takvim: muhtasar 26 · KDV 28 · SGK ayın sonu · geçici vergi 17.
  ayin_gunu    integer not null,
  donem        text not null default 'aylik',
  -- Sadece üç aylık kalemler için: hangi aylarda çıkıyor. Geçici vergi = {2,5,8,11}.
  aylar        integer[],
  vergi_mi     boolean not null default false,
  created_at   timestamptz not null default now(),

  constraint sabit_gider_mukellef_fk foreign key (mukellef_id, musavir_id)
    references mukellef (id, musavir_id) on delete cascade,
  constraint sabit_gider_gun_gecerli   check (ayin_gunu between 1 and 31),
  constraint sabit_gider_donem_gecerli check (donem in ('aylik', 'ucAylik')),
  constraint sabit_gider_aylar_tutarli check (donem = 'aylik' or aylar is not null)
);

-- Sorgu yolları: hep mükellef üzerinden gidiliyor.
create index mukellef_musavir_ix     on mukellef (musavir_id) where not arsivlendi;
create index cari_mukellef_ix        on cari (mukellef_id);
create index fatura_mukellef_ix      on fatura (mukellef_id);
create index fatura_acik_ix          on fatura (mukellef_id, vade_tarihi) where tahsil_tarihi is null;
create index cek_mukellef_ix         on cek (mukellef_id);
create index sabit_gider_mukellef_ix on sabit_gider (mukellef_id);

-- Yeni kullanıcı giriş yaptığında musavir satırı otomatik açılsın.
create function public.yeni_musavir_olustur()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.musavir (id, ad_soyad, telefon)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger auth_kullanici_eklendi
  after insert on auth.users
  for each row execute function public.yeni_musavir_olustur();
