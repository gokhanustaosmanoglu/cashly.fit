/**
 * Cashly alan modeli.
 *
 * Rol zinciri: Müşavir -> Müşteri (KOBİ) -> Cari (KOBİ'nin kendi müşterisi) -> Fatura
 * "Müşteri" hep müşavirin defterini tuttuğu KOBİ demek. KOBİ'nin alacaklı olduğu
 * taraf "cari" -- muhasebede kullanılan karşılığı bu, kod içinde de aynı kelimede kalıyoruz.
 */

export type RiskSinifi = 'saglikli' | 'izlemede' | 'riskli'

export interface Fatura {
  id: string
  cariId: string
  tutar: number
  kesimTarihi: string // ISO, YYYY-AA-GG
  vadeTarihi: string
  tahsilTarihi: string | null // null = hala açık
}

export interface Cari {
  id: string
  unvan: string
  /** Bu carinin geçmişte ortalama kaç gün geç ödediği. Negatif = erken öder. */
  ortalamaGecikmeGun: number
  /** Kaç fatura kapattığımız -- az geçmiş = skora az güven. */
  kapanmisFaturaSayisi: number
}

/**
 * Vadeli çek. TR KOBİ'sinde tahsilatın büyük kısmı çekle döner; faturayı modelleyip
 * çeki modellemezsek müşavir paneli "bu bizim işimizi bilmiyor" diye okur.
 *
 * Fatura ile ilişkisi bilinçli olarak kurulmadı: sahada çek çoğu zaman birden fazla
 * faturayı kapatır ya da avans olarak gelir. Portföyü ayrı akış saymak daha dürüst.
 */
export interface Cek {
  id: string
  cariId: string
  tutar: number
  /** Çekin üstündeki tarih -- nakit bu gün girer (ya da girmez). */
  vadeTarihi: string
  durum: 'portfoyde' | 'tahsil' | 'karsiliksiz'
}

/** Aylık mı, üç ayda bir mi çıkıyor. Geçici vergi üç aylık ve kasayı en çok o sarsıyor. */
export type GiderDonemi = 'aylik' | 'ucAylik'

export interface SabitGider {
  ad: string
  tutar: number
  /**
   * Ayın kaçında çıkıyor. **31 = ayın son günü** (ay uzunluğu değişir, SGK primi böyle).
   * Doğrulanmış takvim: muhtasar 26 · KDV 28 · SGK ödeme ayın sonu · geçici vergi 17.
   * Maaş günü (5) yasal değil, işletme pratiği -- mükellefe göre değişir.
   */
  ayinGunu: number
  donem: GiderDonemi
  /**
   * Yalnızca üç aylık kalemler için: hangi aylarda çıkıyor (1-12).
   * Geçici vergi beyan ayları şubat/mayıs/ağustos/kasım kabul edildi.
   */
  aylar?: number[]
  /** Vergi kalemi mi, işletme gideri mi. Müşavir ekranı bunları ayrı gruplar. */
  vergiMi?: boolean
}

export interface Musteri {
  id: string
  unvan: string
  sektor: string
  /** VKN (10 hane) veya TCKN (11 hane). Zorunlu değil -- sonradan girilebilir. */
  vkn: string | null
  /** +90XXXXXXXXXX. Faz 2'de Telegram/WhatsApp daveti buraya gidecek. */
  telefon: string | null
  kasa: number
  cariler: Cari[]
  faturalar: Fatura[]
  /** Portföydeki vadeli çekler. Faturadan ayrı bir tahsilat akışı. */
  cekler: Cek[]
  sabitGiderler: SabitGider[]
  /** Geçmiş aylardan gelen ortalama nakit girişi -- tahminin taban çizgisi. */
  aylikOrtalamaTahsilat: number
}

export interface TahminNoktasi {
  gun: number // 30 / 60 / 90
  kotu: number
  beklenen: number
  iyi: number
}
