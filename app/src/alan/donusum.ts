import type { Cari, Cek, Fatura, Musteri, SabitGider } from './tipler'

/**
 * Veritabanı satırı -> alan modeli dönüşümü.
 *
 * Postgres snake_case, TypeScript camelCase. Bu dosya ikisi arasındaki TEK köprü.
 * Başka hiçbir yerde `vade_tarihi` gibi bir alan adı geçmemeli -- geçiyorsa
 * dönüşüm sızmış demektir.
 *
 * İkinci işi: Postgres `numeric` tipini JS'e **string** olarak yollar. Bunu
 * bilerek yapar, çünkü float'a çevirmek kuruş kaybettirebilir. Biz burada
 * bilinçli olarak Number'a çeviriyoruz: TL tutarları 2^53'ün çok altında,
 * güvenli. Ama dönüşüm burada olmazsa "1500" + 200 = "1500200" gibi sessiz
 * hatalar çıkar -- toplama işlemi string birleştirmeye döner.
 */

/** Postgres numeric -> number. null/undefined -> 0. */
function sayi(deger: unknown): number {
  if (deger === null || deger === undefined) return 0
  const n = typeof deger === 'number' ? deger : Number(deger)
  return Number.isFinite(n) ? n : 0
}

interface CariSatiri {
  id: string
  unvan: string
  ortalama_gecikme_gun: number
  kapanmis_fatura_sayisi: number
}

interface FaturaSatiri {
  id: string
  cari_id: string
  tutar: string | number
  kesim_tarihi: string
  vade_tarihi: string
  tahsil_tarihi: string | null
}

interface CekSatiri {
  id: string
  cari_id: string
  tutar: string | number
  vade_tarihi: string
  durum: Cek['durum']
}

interface SabitGiderSatiri {
  ad: string
  tutar: string | number
  ayin_gunu: number
  donem: SabitGider['donem']
  aylar: number[] | null
  vergi_mi: boolean
}

export interface MukellefSatiri {
  id: string
  unvan: string
  sektor: string
  vkn: string | null
  telefon: string | null
  kasa: string | number
  aylik_ortalama_tahsilat: string | number
  cari: CariSatiri[] | null
  fatura: FaturaSatiri[] | null
  cek: CekSatiri[] | null
  sabit_gider: SabitGiderSatiri[] | null
}

function cariyeCevir(s: CariSatiri): Cari {
  return {
    id: s.id,
    unvan: s.unvan,
    ortalamaGecikmeGun: s.ortalama_gecikme_gun,
    kapanmisFaturaSayisi: s.kapanmis_fatura_sayisi,
  }
}

function faturayaCevir(s: FaturaSatiri): Fatura {
  return {
    id: s.id,
    cariId: s.cari_id,
    tutar: sayi(s.tutar),
    kesimTarihi: s.kesim_tarihi,
    vadeTarihi: s.vade_tarihi,
    tahsilTarihi: s.tahsil_tarihi,
  }
}

function cekeCevir(s: CekSatiri): Cek {
  return {
    id: s.id,
    cariId: s.cari_id,
    tutar: sayi(s.tutar),
    vadeTarihi: s.vade_tarihi,
    durum: s.durum,
  }
}

function gidereCevir(s: SabitGiderSatiri): SabitGider {
  const g: SabitGider = {
    ad: s.ad,
    tutar: sayi(s.tutar),
    ayinGunu: s.ayin_gunu,
    donem: s.donem,
    vergiMi: s.vergi_mi,
  }
  // `aylar` yalnızca üç aylık kalemlerde dolu. Aylık kalemde undefined bırakıyoruz
  // ki tahmin.ts'teki mevcut mantık değişmesin.
  if (s.aylar) g.aylar = s.aylar
  return g
}

export function musteriyeCevir(s: MukellefSatiri): Musteri {
  return {
    id: s.id,
    unvan: s.unvan,
    sektor: s.sektor,
    vkn: s.vkn,
    telefon: s.telefon,
    kasa: sayi(s.kasa),
    aylikOrtalamaTahsilat: sayi(s.aylik_ortalama_tahsilat),
    cariler: (s.cari ?? []).map(cariyeCevir),
    faturalar: (s.fatura ?? []).map(faturayaCevir),
    cekler: (s.cek ?? []).map(cekeCevir),
    sabitGiderler: (s.sabit_gider ?? []).map(gidereCevir),
  }
}
