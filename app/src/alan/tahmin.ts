import type { Musteri, RiskSinifi, TahminNoktasi } from './tipler'
import { BUGUN, gunFarki } from './bicim'
import { riskSinifi, riskSkoru, sinyalleriTopla } from './risk'

/**
 * 30/60/90 gün nakit tahmini.
 *
 * ANALIZ.md #6: nokta tahmin verme, bant ver. Müşavire "kasanda 412.000 TL olacak"
 * dersek ilk sapmada güveni kaybederiz; "310-540 bin arası, beklenen 425" dersek
 * hem dürüst hem kullanılabilir olur.
 *
 * Bant, tahsilat tarafının belirsizliğinden geliyor: giderler (maaş/SGK/KDV) neredeyse
 * kesin, gelen para değil. Kötü senaryo = riskli cariler hiç ödemez.
 */

/** Bir faturanın gerçekte ne zaman tahsil edileceği tahmini: vade + carinin geçmiş gecikmesi. */
function beklenenTahsilGunu(vadeTarihi: string, ortalamaGecikmeGun: number): number {
  const vadeyeKalan = -gunFarki(vadeTarihi)
  return vadeyeKalan + Math.max(0, ortalamaGecikmeGun)
}

/**
 * Ufuk içine düşen üç aylık kalem kaç kez çıkıyor.
 *
 * Geçici vergi 90 günlük pencerede bir kez, bazen hiç çıkmaz -- ama çıktığı ay
 * kasayı tek başına eksiye çekebiliyor. Eskiden bütün giderleri aylık sayıyorduk,
 * bu yüzden geçici vergi her ay tekrarlanıyor ve tahmin gereksiz karamsar oluyordu.
 */
function ucAylikVurusSayisi(aylar: number[], ufukGun: number): number {
  let sayac = 0
  const bitis = new Date(BUGUN)
  bitis.setDate(bitis.getDate() + ufukGun)

  const imlec = new Date(BUGUN.getFullYear(), BUGUN.getMonth(), 1)
  while (imlec <= bitis) {
    if (aylar.includes(imlec.getMonth() + 1)) sayac++
    imlec.setMonth(imlec.getMonth() + 1)
  }
  return sayac
}

function ufuktakiGiderler(musteri: Musteri, ufukGun: number): number {
  return musteri.sabitGiderler.reduce((top, g) => {
    if (g.donem === 'ucAylik') return top + g.tutar * ucAylikVurusSayisi(g.aylar ?? [], ufukGun)
    return top + g.tutar * (ufukGun / 30)
  }, 0)
}

/** Vadesi ufka düşen, hâlâ portföyde bekleyen çeklerin toplamı. */
function ufuktakiCekler(musteri: Musteri, ufukGun: number): number {
  return musteri.cekler
    .filter((c) => c.durum === 'portfoyde' && -gunFarki(c.vadeTarihi) <= ufukGun)
    .reduce((top, c) => top + c.tutar, 0)
}

export function nakitTahmini(musteri: Musteri): TahminNoktasi[] {
  const acikFaturalar = musteri.faturalar.filter((f) => f.tahsilTarihi === null)

  return [30, 60, 90].map((ufuk) => {
    let kesinGelen = 0 // sağlıklı carilerden, bu ufukta beklenen
    let supheliGelen = 0 // riskli carilerden, gelirse gelir

    for (const fatura of acikFaturalar) {
      const cari = musteri.cariler.find((c) => c.id === fatura.cariId)
      if (!cari) continue

      const tahsilGunu = beklenenTahsilGunu(fatura.vadeTarihi, cari.ortalamaGecikmeGun)
      if (tahsilGunu > ufuk) continue

      const skor = riskSkoru(sinyalleriTopla(cari, musteri.faturalar, musteri.cekler))
      if (skor >= 60) supheliGelen += fatura.tutar
      else kesinGelen += fatura.tutar
    }

    // Açık faturaların dışında kalan olağan ciro akışı da var; ufkun bir kısmını o taşıyor.
    const olagan = musteri.aylikOrtalamaTahsilat * (ufuk / 30) * 0.45

    // Çek portföyü. Karşılıksız çıkma ihtimali var, o yüzden tamamı "kesin" sayılmaz:
    // %85 tabana, kalanı iyimser senaryoya yazılıyor.
    const cekler = ufuktakiCekler(musteri, ufuk)

    const giderler = ufuktakiGiderler(musteri, ufuk)
    const taban = musteri.kasa + kesinGelen + olagan + cekler * 0.85 - giderler

    return {
      gun: ufuk,
      // Kötü senaryo: olağan ciro düşer VE çeklerin bir kısmı karşılıksız çıkar.
      kotu: Math.round(taban - olagan * 0.3 - cekler * 0.15),
      beklenen: Math.round(taban + supheliGelen * 0.5),
      iyi: Math.round(taban + supheliGelen + cekler * 0.15),
    }
  })
}

/** Kasanın eksiye düştüğü ilk ufuk -- müşavirin panelde ilk göreceği uyarı. */
export function sikismaUyarisi(tahmin: TahminNoktasi[]): TahminNoktasi | null {
  return tahmin.find((t) => t.beklenen < 0) ?? null
}

/**
 * Mükellefin genel durumu.
 *
 * Burası bir hatanın düzeltmesi. Önceden mükellefin rozeti sadece "en kötü
 * carisinin sınıfı"ydı -- yani yalnızca TAHSİLAT riskine bakıyordu. Panelde şu
 * saçmalığı üretiyordu:
 *
 *   Berrak Kimya -> "Riskli",   kasa 605.000 TL, sıkışma yok
 *   Nar Reklam   -> "İzlemede", 60. günde kasa eksiye düşüyor
 *
 * İkisi de doğruydu ama yanlış soruyu cevaplıyordu. Berrak'ın belediye müşterisi
 * gerçekten kötü ödeyici (51 gün gecikmiş, geçmişi de öyle) -- tahsilat riski
 * yüksek. Nar'ın müşterileri o kadar kötü değil, ama Nar'ın KENDİ nakdi bitiyor.
 *
 * Bunlar iki ayrı risk: biri "param gelmeyecek", öteki "param yetmeyecek".
 * Müşavir rozete bakınca ikisini birden soruyor. O yüzden rozet artık ikisinin
 * de en kötüsünü gösteriyor.
 *
 * Eşik: 60 gün içinde sıkışma = riskli, 90 gün içinde = izlemede.
 * Gerekçe: 60 gün, müşavirin müdahale edebileceği en kısa süre (tahsilat
 * hızlandır, gider ertele, kredi ayarla). 90 gün uyarı bölgesi.
 */
export function mukellefSinifi(musteri: Musteri): RiskSinifi {
  const alacakSkoru = Math.max(
    0,
    ...musteri.cariler.map((c) => riskSkoru(sinyalleriTopla(c, musteri.faturalar, musteri.cekler))),
  )
  const alacakSinifi = riskSinifi(alacakSkoru)

  const sikisma = sikismaUyarisi(nakitTahmini(musteri))
  const nakitSinifi: RiskSinifi =
    sikisma === null ? 'saglikli' : sikisma.gun <= 60 ? 'riskli' : 'izlemede'

  const agirlik: Record<RiskSinifi, number> = { saglikli: 0, izlemede: 1, riskli: 2 }
  return agirlik[alacakSinifi] >= agirlik[nakitSinifi] ? alacakSinifi : nakitSinifi
}

/** Rozetin yanında gösterilecek tek kelimelik sebep: neden bu renk? */
export function sinifSebebi(musteri: Musteri): string {
  const sikisma = sikismaUyarisi(nakitTahmini(musteri))
  const alacakSkoru = Math.max(
    0,
    ...musteri.cariler.map((c) => riskSkoru(sinyalleriTopla(c, musteri.faturalar, musteri.cekler))),
  )

  if (sikisma && alacakSkoru >= 60) return 'tahsilat + nakit'
  if (sikisma) return 'nakit'
  if (alacakSkoru >= 25) return 'tahsilat'
  return ''
}

export function acikAlacakToplami(musteri: Musteri): number {
  return musteri.faturalar
    .filter((f) => f.tahsilTarihi === null)
    .reduce((top, f) => top + f.tutar, 0)
}

/** Portföyde bekleyen (henüz tahsil edilmemiş, karşılıksız çıkmamış) çek toplamı. */
export function portfoydekiCek(musteri: Musteri): number {
  return musteri.cekler
    .filter((c) => c.durum === 'portfoyde')
    .reduce((top, c) => top + c.tutar, 0)
}

/** Karşılıksız çıkmış çekler -- müşavirin hemen görmesi gereken kırmızı bayrak. */
export function karsiliksizCek(musteri: Musteri): number {
  return musteri.cekler
    .filter((c) => c.durum === 'karsiliksiz')
    .reduce((top, c) => top + c.tutar, 0)
}

export function gecikmisAlacakToplami(musteri: Musteri): number {
  return musteri.faturalar
    .filter((f) => f.tahsilTarihi === null && gunFarki(f.vadeTarihi, BUGUN) > 0)
    .reduce((top, f) => top + f.tutar, 0)
}
