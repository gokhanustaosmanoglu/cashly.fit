import type { Cari, Fatura, RiskSinifi } from './tipler'
import { gunFarki, vadesiGectiMi } from './bicim'

/**
 * Alacak risk skoru.
 *
 * Cashly'nin Paraşüt'ten ayrıldığı yer burası: Paraşüt "kim ne kadar borçlu"yu
 * gösterir, biz "önce kimi araman lazım"ı gösteriyoruz. Yani skorun işi sıralama,
 * kehanet değil.
 *
 * Faz 2'de LightGBM (IBM Late-Payment ile önceden eğitilmiş) devralacak.
 * MVP'de kural tabanlı: müşavire açıklayabilmek eğitilmiş modelden önemli --
 * "neden kırmızı?" sorusuna cevap veremezsek skor güven kaybettirir.
 */

export interface RiskSinyalleri {
  /** Vadesi geçmiş açık faturaların toplamı. */
  gecikmisTutar: number
  /** Açık faturaların tamamı (vadesi gelmemişler dahil). */
  acikTutar: number
  /** En eski açık faturanın kaç gün geciktiği. 0 = gecikme yok. */
  enUzunGecikmeGun: number
  /** Carinin geçmiş ödeme davranışı: ortalama kaç gün geç ödüyor. */
  gecmisOrtalamaGecikme: number
  /** Kaç kapanmış fatura var -- azsa geçmiş sinyali zayıf, temkinli ol. */
  gecmisDerinligi: number
}

export function sinyalleriTopla(cari: Cari, faturalar: Fatura[]): RiskSinyalleri {
  const cariFaturalari = faturalar.filter((f) => f.cariId === cari.id)
  const acikFaturalar = cariFaturalari.filter((f) => f.tahsilTarihi === null)
  const gecikmisler = acikFaturalar.filter(vadesiGectiMi)

  return {
    gecikmisTutar: gecikmisler.reduce((top, f) => top + f.tutar, 0),
    acikTutar: acikFaturalar.reduce((top, f) => top + f.tutar, 0),
    enUzunGecikmeGun: gecikmisler.reduce((enUzun, f) => Math.max(enUzun, gunFarki(f.vadeTarihi)), 0),
    gecmisOrtalamaGecikme: cari.ortalamaGecikmeGun,
    gecmisDerinligi: cari.kapanmisFaturaSayisi,
  }
}

/**
 * ⚠️ BURASI SENİN YAZACAĞIN YER — bilinçli olarak kaba bıraktım.
 *
 * Şu an sadece "en uzun gecikme" bakıyor; tutarı, geçmiş davranışı ve geçmiş
 * derinliğini tamamen görmezden geliyor. Yani 50 gün geciken 10.000 TL'lik fatura
 * ile 50 gün geciken 600.000 TL'lik faturayı aynı kırmızıya boyuyor. Müşavire
 * gösterdiğinde ilk yiyeceğin eleştiri bu olur.
 *
 * Verilmesi gereken kararlar (Ecrou'daki tahsilat tecrüben burada benden değerli):
 *   1. Tutar mı gecikme mi ağır basmalı? 600 bin TL 10 gün mü, 40 bin TL 60 gün mü daha acil?
 *   2. Geçmişte hep geç ödeyen ama sonunda ödeyen cari "riskli" mi, yoksa "normal müşteri" mi?
 *      (TR'de vade zaten kâğıt üstünde; 15 gün gecikme sektör normali sayılabilir)
 *   3. kapanmisFaturaSayisi düşükse ne yapmalı — temkinli davranıp yukarı mı çekmeli,
 *      yoksa "veri yok, karışma" deyip nötr mü bırakmalı?
 *
 * Dönüş: 0-100 arası skor. Yüksek = daha acil.
 */
export function riskSkoru(s: RiskSinyalleri): number {
  // TODO(gökhan): gerçek ağırlıklandırmayı yaz. Aşağısı sadece ekran boş kalmasın diye.
  return Math.min(100, s.enUzunGecikmeGun * 1.5)
}

export function riskSinifi(skor: number): RiskSinifi {
  if (skor >= 60) return 'riskli'
  if (skor >= 25) return 'izlemede'
  return 'saglikli'
}

export const sinifEtiketi: Record<RiskSinifi, string> = {
  saglikli: 'Sağlıklı',
  izlemede: 'İzlemede',
  riskli: 'Riskli',
}

/** Müşavirin "neden kırmızı?" sorusuna verilecek tek cümlelik cevap. */
export function riskGerekcesi(s: RiskSinyalleri): string {
  if (s.gecikmisTutar === 0) return 'Vadesi geçmiş faturası yok.'

  const parcalar = [`${s.enUzunGecikmeGun} gündür açık`]
  if (s.gecmisOrtalamaGecikme > 20) parcalar.push(`geçmişte de ort. ${s.gecmisOrtalamaGecikme} gün geç ödüyor`)
  if (s.gecmisDerinligi < 8) parcalar.push('geçmiş veri az, temkinli bak')

  return parcalar.join(', ') + '.'
}
