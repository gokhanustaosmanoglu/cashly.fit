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

export interface SabitGider {
  ad: string
  tutar: number
  /** Ayın kaçında çıkıyor. Maaş 5'i, SGK 23'ü gibi. */
  ayinGunu: number
}

export interface Musteri {
  id: string
  unvan: string
  sektor: string
  kasa: number
  cariler: Cari[]
  faturalar: Fatura[]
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
