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
 * ⚠️ BURASI SENİN YAZACAĞIN YER — hâlâ boş, ve artık ekranda görünüyor.
 *
 * KANIT (panelde şu an duran hâli):
 *   Berrak Kimya  -> "Riskli",   ama sıkışma uyarısı YOK, kasa 605.000 TL rahat
 *   Nar Reklam    -> "İzlemede", ama 60. günde kasası eksiye düşüyor
 *
 * Yani kasası bitene "izlemede", bitmeyene "riskli" diyoruz. Sebebi aşağıdaki
 * tek satır: sadece `enUzunGecikmeGun`e bakıyor. Berrak'ın belediye faturası 52 gün
 * gecikmiş (skor yüksek) ama firma rahat; Nar'ın gecikmesi küçük ama nakit eriyor.
 *
 * Bir mali müşavir bu iki satırı yan yana görürse panele olan güveni biter --
 * çünkü onun işi tam olarak "önce kimi arayacağım"a karar vermek.
 *
 * VERİLMESİ GEREKEN KARARLAR (Ecrou'daki tahsilat tecrüben burada benden değerli):
 *   1. Tutar mı gecikme mi ağır basmalı?
 *      600 bin TL 10 gün gecikme mi daha acil, 40 bin TL 60 gün mü?
 *      İpucu: tutarı logaritmik ölçekle (log10) düşünmek uç değerleri ezmeni önler.
 *   2. Geçmişte hep geç ödeyen ama SONUNDA ödeyen cari "riskli" mi, "normal müşteri" mi?
 *      TR'de vade kâğıt üstünde; 15 gün gecikme sektör normali sayılabilir.
 *      Eşiği nereye koyacağına sen karar ver -- ben tahmin edersem yanlış olur.
 *   3. kapanmisFaturaSayisi düşükse (geçmiş veri az) ne yapmalı?
 *      (a) temkinli davran, skoru yukarı çek  (b) "veri yok" deyip nötr bırak
 *      İkisi de savunulabilir; (a) yanlış alarm üretir, (b) yeni cariyi gözden kaçırır.
 *
 * Dönüş: 0-100 arası skor. Yüksek = daha acil.
 * Eşikler `riskSinifi`'nde: >=60 riskli, >=25 izlemede.
 *
 * Yazdıktan sonra `npm run dev` ile panele bak: Berrak ile Nar'ın yeri değişmeli.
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
