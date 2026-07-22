import type { Cari, Cek, Fatura, RiskSinifi } from './tipler'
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
  /** Karşılıksız çıkan çeklerin toplamı. TR'de bu, geciken faturadan çok daha sert bir sinyal. */
  karsiliksizCekTutari: number
}

export function sinyalleriTopla(cari: Cari, faturalar: Fatura[], cekler: Cek[] = []): RiskSinyalleri {
  const cariFaturalari = faturalar.filter((f) => f.cariId === cari.id)
  const acikFaturalar = cariFaturalari.filter((f) => f.tahsilTarihi === null)
  const gecikmisler = acikFaturalar.filter(vadesiGectiMi)

  return {
    gecikmisTutar: gecikmisler.reduce((top, f) => top + f.tutar, 0),
    acikTutar: acikFaturalar.reduce((top, f) => top + f.tutar, 0),
    enUzunGecikmeGun: gecikmisler.reduce((enUzun, f) => Math.max(enUzun, gunFarki(f.vadeTarihi)), 0),
    gecmisOrtalamaGecikme: cari.ortalamaGecikmeGun,
    gecmisDerinligi: cari.kapanmisFaturaSayisi,
    karsiliksizCekTutari: cekler
      .filter((c) => c.cariId === cari.id && c.durum === 'karsiliksiz')
      .reduce((top, c) => top + c.tutar, 0),
  }
}

/** Bir değeri [alt, ust] aralığında 0-1'e yayar. Aralık dışı uçlar kırpılır. */
function rampa(deger: number, alt: number, ust: number): number {
  if (deger <= alt) return 0
  if (deger >= ust) return 1
  return (deger - alt) / (ust - alt)
}

/**
 * Tutarı logaritmik ölçeğe yayar.
 *
 * Doğrusal olsaydı 1 milyonluk tek bir fatura tüm listeyi ezerdi ve 40 bin ile
 * 80 bin arasındaki fark görünmezdi. Logaritma "büyüklük mertebesi" farkına
 * bakar: 25 bin -> 0, 250 bin -> ~0.5, 2,5 milyon -> 1.
 */
function tutarOlcegi(tutar: number, taban = 25_000, tavan = 2_500_000): number {
  if (tutar <= taban) return 0
  if (tutar >= tavan) return 1
  return Math.log10(tutar / taban) / Math.log10(tavan / taban)
}

/**
 * Alacak risk skoru: 0-100, yüksek = önce ara.
 *
 * VERİLEN KARARLAR ve gerekçeleri (hepsi tartışmaya açık, revize edilecek):
 *
 * 1. TUTAR mı GECİKME mi?  -> İkisi de, ama gecikme biraz ağır (35'e 30).
 *    Gerekçe: müşavirin eylemi "telefon açmak". 600 bin TL 5 gün gecikmişse
 *    muhtemelen yoldadır; 40 bin TL 90 gündür duruyorsa tahsilat sorunu vardır.
 *    Aciliyet gecikmeden, önemi tutardan gelir. Tutar log ölçekte -- yoksa tek
 *    büyük fatura listeyi ezer.
 *
 * 2. GECİKME EŞİĞİ -> 10 gün tolerans, 60 günde tavan.
 *    Gerekçe: TR'de vade kâğıt üstünde; 10 güne kadar gecikme gürültü sayılır,
 *    her cariyi kırmızıya boyamak paneli işe yaramaz hale getirir. 60 gün ise
 *    artık "bu para gelmeyebilir" bölgesi.
 *
 * 3. KRONİK GEÇ ÖDEYEN -> ayrı ve DÜŞÜK ağırlıklı bileşen (20), üstelik geçmiş
 *    veri derinliğiyle ölçekleniyor.
 *    Gerekçe: "hep geç öder ama öder" bir tahsilat riski değil, bir nakit akışı
 *    gerçeğidir. Onu riskli saymak müşavirin gerçek yangınları görmesini engeller.
 *    Ama tamamen yok saymak da yanlış -- vade planlamasını etkiliyor.
 *
 * 4. GEÇMİŞ VERİ AZSA -> "nötr bırak" (b şıkkı), "temkinli davran" değil.
 *    Gerekçe: veri yokluğu kanıt değildir. Yeni cariyi otomatik riskli saymak
 *    yanlış alarm üretir, müşavir birkaç kez boşa telefon açar ve skora güvenmeyi
 *    bırakır. Bunun yerine geçmiş bileşeninin AĞIRLIĞINI düşürüyoruz; boşalan
 *    ağırlık sert gerçeklere (gecikme + tutar) dağılıyor. Yani az veri, uydurma
 *    risk üretmiyor -- sadece elimizdeki gerçek kanıta daha çok bakıyoruz.
 *
 * 5. KARŞILIKSIZ ÇEK -> +30 puan ve en az 60 (riskli) tabanı.
 *    Gerekçe: karşılıksız çek bir gecikme değil, gerçekleşmiş bir ödeme
 *    başarısızlığıdır ve TR'de hukuki sonucu vardır. Bunu "izlemede" saymak
 *    paneli yanlış söyler.
 *
 * Ayrıca `pay` bileşeni (15): gecikmiş tutarın toplam açık alacağa oranı.
 * 1 milyonun 50 bini gecikmişse durum başka, 1 milyonun 900 bini gecikmişse başka.
 */
export function riskSkoru(s: RiskSinyalleri): number {
  const karsiliksizVar = s.karsiliksizCekTutari > 0

  // Ne gecikme ne karşılıksız çek varsa risk yok. Vadesi gelmemiş alacak risk değildir.
  if (s.gecikmisTutar === 0 && !karsiliksizVar) return 0

  const gecikmeP = rampa(s.enUzunGecikmeGun, 10, 60)
  const tutarP = tutarOlcegi(s.gecikmisTutar)
  const payP = s.acikTutar > 0 ? s.gecikmisTutar / s.acikTutar : 0
  const gecmisP = rampa(s.gecmisOrtalamaGecikme, 15, 60)

  // Geçmiş sinyaline ne kadar güvenebiliriz? 8 kapanmış fatura = tam güven.
  const guven = Math.min(1, s.gecmisDerinligi / 8)

  // Geçmiş bileşeninin kullanılmayan ağırlığı sert gerçeklere dağıtılıyor.
  const gecmisAgirligi = 20 * guven
  const dagitilan = 20 - gecmisAgirligi

  const skor =
    (35 + dagitilan * 0.55) * gecikmeP +
    (30 + dagitilan * 0.45) * tutarP +
    15 * payP +
    gecmisAgirligi * gecmisP

  const cekli = karsiliksizVar ? Math.max(60, skor + 30) : skor

  return Math.round(Math.min(100, cekli))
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

/**
 * Müşavirin "neden kırmızı?" sorusuna verilecek tek cümlelik cevap.
 *
 * Skoru açıklayamayan skor, güven kaybettirir. Bu yüzden gerekçe skorun
 * bileşenleriyle AYNI sırayı takip ediyor: önce en ağır basan sebep.
 */
export function riskGerekcesi(s: RiskSinyalleri): string {
  if (s.karsiliksizCekTutari > 0) {
    return `Karşılıksız çek var. Gecikmeden bağımsız olarak öncelikli.`
  }
  if (s.gecikmisTutar === 0) return 'Vadesi geçmiş faturası yok.'

  const parcalar = [`${s.enUzunGecikmeGun} gündür açık`]

  if (s.acikTutar > 0 && s.gecikmisTutar / s.acikTutar > 0.6) {
    parcalar.push('açık alacağının çoğu gecikmiş')
  }
  if (s.gecmisOrtalamaGecikme > 20 && s.gecmisDerinligi >= 8) {
    parcalar.push(`geçmişte de ort. ${s.gecmisOrtalamaGecikme} gün geç ödüyor`)
  }
  if (s.gecmisDerinligi < 8) {
    // Skoru yukarı çekmiyoruz (bkz. karar 4), ama müşavir bilsin.
    parcalar.push('geçmiş veri az, skor sadece bu faturalara dayanıyor')
  }

  return parcalar.join(', ') + '.'
}
