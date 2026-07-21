import type { Musteri, TahminNoktasi } from './tipler'
import { BUGUN, gunFarki } from './bicim'
import { riskSkoru, sinyalleriTopla } from './risk'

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

function ufuktakiGiderler(musteri: Musteri, ufukGun: number): number {
  const aySayisi = ufukGun / 30
  const aylikToplam = musteri.sabitGiderler.reduce((top, g) => top + g.tutar, 0)
  return aylikToplam * aySayisi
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

      const skor = riskSkoru(sinyalleriTopla(cari, musteri.faturalar))
      if (skor >= 60) supheliGelen += fatura.tutar
      else kesinGelen += fatura.tutar
    }

    // Açık faturaların dışında kalan olağan ciro akışı da var; ufkun bir kısmını o taşıyor.
    const olagan = musteri.aylikOrtalamaTahsilat * (ufuk / 30) * 0.45

    const giderler = ufuktakiGiderler(musteri, ufuk)
    const taban = musteri.kasa + kesinGelen + olagan - giderler

    return {
      gun: ufuk,
      kotu: Math.round(taban - olagan * 0.3),
      beklenen: Math.round(taban + supheliGelen * 0.5),
      iyi: Math.round(taban + supheliGelen),
    }
  })
}

/** Kasanın eksiye düştüğü ilk ufuk -- müşavirin panelde ilk göreceği uyarı. */
export function sikismaUyarisi(tahmin: TahminNoktasi[]): TahminNoktasi | null {
  return tahmin.find((t) => t.beklenen < 0) ?? null
}

export function acikAlacakToplami(musteri: Musteri): number {
  return musteri.faturalar
    .filter((f) => f.tahsilTarihi === null)
    .reduce((top, f) => top + f.tutar, 0)
}

export function gecikmisAlacakToplami(musteri: Musteri): number {
  return musteri.faturalar
    .filter((f) => f.tahsilTarihi === null && gunFarki(f.vadeTarihi, BUGUN) > 0)
    .reduce((top, f) => top + f.tutar, 0)
}
