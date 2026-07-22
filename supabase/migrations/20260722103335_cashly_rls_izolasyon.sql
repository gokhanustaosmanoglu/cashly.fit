-- Müşavir izolasyonu. Bir müşavir başka müşavirin hiçbir satırını göremez/yazamaz.
-- Bu, arayüzde gizlemekle değil VERİTABANI seviyesinde zorunlu kılınıyor:
-- arayüz hatası, açık kalmış bir API çağrısı ya da doğrudan REST isteği de engellenir.
--
-- "using"      = hangi satırları GÖREBİLİR (select/update/delete)
-- "with check" = hangi satırları YAZABİLİR (insert/update) -- başkasının musavir_id'sini
--                yazmayı engelleyen kısım burası.

alter table musavir     enable row level security;
alter table mukellef    enable row level security;
alter table cari        enable row level security;
alter table fatura      enable row level security;
alter table cek         enable row level security;
alter table sabit_gider enable row level security;

-- Müşavir yalnızca kendi profil satırını görür ve günceller. Satır trigger ile açılıyor,
-- o yüzden insert politikası yok; silme de yok (hesap silinirse auth.users cascade eder).
create policy musavir_kendi_gorur on musavir
  for select to authenticated using ((select auth.uid()) = id);

create policy musavir_kendi_gunceller on musavir
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Kalan beş tablo aynı kalıpta: musavir_id = oturumdaki kullanıcı.
create policy mukellef_kendi on mukellef
  for all to authenticated
  using ((select auth.uid()) = musavir_id)
  with check ((select auth.uid()) = musavir_id);

create policy cari_kendi on cari
  for all to authenticated
  using ((select auth.uid()) = musavir_id)
  with check ((select auth.uid()) = musavir_id);

create policy fatura_kendi on fatura
  for all to authenticated
  using ((select auth.uid()) = musavir_id)
  with check ((select auth.uid()) = musavir_id);

create policy cek_kendi on cek
  for all to authenticated
  using ((select auth.uid()) = musavir_id)
  with check ((select auth.uid()) = musavir_id);

create policy sabit_gider_kendi on sabit_gider
  for all to authenticated
  using ((select auth.uid()) = musavir_id)
  with check ((select auth.uid()) = musavir_id);

-- Giriş yapmamış ziyaretçinin (anon) hiçbir tabloya erişimi yok.
-- RLS zaten engelliyor ama yetkiyi de geri alıyoruz -- iki kat savunma.
revoke all on musavir, mukellef, cari, fatura, cek, sabit_gider from anon;
