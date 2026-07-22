import type { Musteri } from './tipler'

/**
 * Demo verisi. Gerçek Logo/Paraşüt export'u bağlanana kadar ekranı besleyen set.
 * Rakamlar 5-30 kişilik TR KOBİ ölçeğine göre seçildi: aylık ciro 1-6 mn TL bandı,
 * vadeler 30/45/60 gün.
 *
 * VERGİ TAKVİMİ (2026-07-22'de kaynaktan doğrulandı):
 *   geçici vergi  17'si, üç ayda bir -- şubat/mayıs/ağustos/kasım
 *   muhtasar+prim 26'sı (MPHB beyan ve ödeme aynı gün)
 *   KDV           28'i (beyan ve ödeme aynı gün)
 *   SGK primi     ayın SON günü -- modelde 31 bu anlama geliyor
 *   maaş           5'i -- yasal değil, işletme pratiği; mükellefe göre değişir
 *
 * ⚠️ GİB beyan/ödeme sürelerini sık sık sirkülerle uzatıyor (örn. 2026 nisan
 * dönemi MPHB 26 Mayıs'tan 3 Haziran'a kaydı). Yani takvim doğru ama o ay
 * için kesin değil. Gerçek veriye geçince sirküler takibi gerekebilir.
 *
 * Çek kullanımı sektöre göre bilinçli olarak farklılaştırıldı:
 *   tekstil/mobilya = ağır çek · gıda dağıtım = hızlı devir, az çek ·
 *   yan sanayi = kurumsal müşteri, havale · ajans & kamu satışı = çek yok
 */
export const musteriler: Musteri[] = [
  {
    id: 'demir-tekstil',
    unvan: 'Demir Tekstil San. ve Tic. Ltd. Şti.',
    sektor: 'Tekstil / konfeksiyon',
    vkn: '4820916357',
    telefon: '+905321140067',
    kasa: 385_000,
    aylikOrtalamaTahsilat: 2_100_000,
    cariler: [
      { id: 'dt-1', unvan: 'Moda Zinciri Perakende A.Ş.', ortalamaGecikmeGun: 34, kapanmisFaturaSayisi: 19 },
      { id: 'dt-2', unvan: 'Batı Giyim Toptan Ltd.', ortalamaGecikmeGun: 6, kapanmisFaturaSayisi: 27 },
      { id: 'dt-3', unvan: 'Yıldız Mağazacılık', ortalamaGecikmeGun: -2, kapanmisFaturaSayisi: 41 },
      { id: 'dt-4', unvan: 'Ege İhracat Tekstil', ortalamaGecikmeGun: 11, kapanmisFaturaSayisi: 3 },
    ],
    faturalar: [
      { id: 'dt-f1', cariId: 'dt-1', tutar: 512_000, kesimTarihi: '2026-04-28', vadeTarihi: '2026-05-28', tahsilTarihi: null },
      { id: 'dt-f2', cariId: 'dt-1', tutar: 268_000, kesimTarihi: '2026-05-30', vadeTarihi: '2026-06-29', tahsilTarihi: null },
      { id: 'dt-f3', cariId: 'dt-2', tutar: 194_000, kesimTarihi: '2026-06-18', vadeTarihi: '2026-08-02', tahsilTarihi: null },
      { id: 'dt-f4', cariId: 'dt-3', tutar: 331_000, kesimTarihi: '2026-07-01', vadeTarihi: '2026-08-15', tahsilTarihi: null },
      { id: 'dt-f5', cariId: 'dt-4', tutar: 156_000, kesimTarihi: '2026-06-25', vadeTarihi: '2026-07-25', tahsilTarihi: null },
      { id: 'dt-f6', cariId: 'dt-2', tutar: 221_000, kesimTarihi: '2026-05-10', vadeTarihi: '2026-06-09', tahsilTarihi: '2026-06-14' },
    ],
    // Tekstilde tahsilatın belkemiği çek. Moda Zinciri hem geç ödüyor hem uzun vadeli çek veriyor.
    cekler: [
      { id: 'dt-c1', cariId: 'dt-1', tutar: 340_000, vadeTarihi: '2026-08-10', durum: 'portfoyde' },
      { id: 'dt-c2', cariId: 'dt-1', tutar: 295_000, vadeTarihi: '2026-09-15', durum: 'portfoyde' },
      { id: 'dt-c3', cariId: 'dt-2', tutar: 180_000, vadeTarihi: '2026-08-28', durum: 'portfoyde' },
      { id: 'dt-c4', cariId: 'dt-3', tutar: 225_000, vadeTarihi: '2026-07-30', durum: 'portfoyde' },
      { id: 'dt-c5', cariId: 'dt-2', tutar: 140_000, vadeTarihi: '2026-06-20', durum: 'tahsil' },
    ],
    sabitGiderler: [
      { ad: 'Maaş (22 kişi)', tutar: 1_078_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Kira (atölye + depo)', tutar: 145_000, ayinGunu: 1, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 312_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 164_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 168_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 385_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
  {
    id: 'oz-kardesler',
    unvan: 'Öz Kardeşler Gıda Dağıtım Ltd. Şti.',
    sektor: 'Gıda toptan dağıtım',
    vkn: '6113472085',
    telefon: '+905339820114',
    kasa: 940_000,
    aylikOrtalamaTahsilat: 3_400_000,
    cariler: [
      { id: 'ok-1', unvan: 'Marmara Market Zinciri', ortalamaGecikmeGun: 4, kapanmisFaturaSayisi: 62 },
      { id: 'ok-2', unvan: 'Bereket Bakkallar Koop.', ortalamaGecikmeGun: 9, kapanmisFaturaSayisi: 38 },
      { id: 'ok-3', unvan: 'Şehir Otelcilik A.Ş.', ortalamaGecikmeGun: 2, kapanmisFaturaSayisi: 24 },
    ],
    faturalar: [
      { id: 'ok-f1', cariId: 'ok-1', tutar: 780_000, kesimTarihi: '2026-06-30', vadeTarihi: '2026-07-30', tahsilTarihi: null },
      { id: 'ok-f2', cariId: 'ok-2', tutar: 245_000, kesimTarihi: '2026-07-05', vadeTarihi: '2026-08-04', tahsilTarihi: null },
      { id: 'ok-f3', cariId: 'ok-3', tutar: 410_000, kesimTarihi: '2026-07-10', vadeTarihi: '2026-08-24', tahsilTarihi: null },
      { id: 'ok-f4', cariId: 'ok-1', tutar: 655_000, kesimTarihi: '2026-06-01', vadeTarihi: '2026-07-01', tahsilTarihi: '2026-07-06' },
    ],
    // Gıdada devir hızlı, vade kısa: çek az ve küçük tutarlı.
    cekler: [
      { id: 'ok-c1', cariId: 'ok-2', tutar: 120_000, vadeTarihi: '2026-08-05', durum: 'portfoyde' },
      { id: 'ok-c2', cariId: 'ok-3', tutar: 95_000, vadeTarihi: '2026-08-20', durum: 'portfoyde' },
    ],
    sabitGiderler: [
      { ad: 'Maaş (14 kişi)', tutar: 686_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Araç filosu + yakıt', tutar: 240_000, ayinGunu: 10, donem: 'aylik' },
      { ad: 'Depo kirası', tutar: 190_000, ayinGunu: 1, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 198_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 104_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 275_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 520_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
  {
    id: 'anadolu-mobilya',
    unvan: 'Anadolu Mobilya İmalat Tic. Ltd.',
    sektor: 'Mobilya imalat',
    vkn: '2905618374',
    telefon: '+905428871290',
    kasa: 92_000,
    aylikOrtalamaTahsilat: 1_250_000,
    cariler: [
      { id: 'am-1', unvan: 'Konfor Ev Mağazaları', ortalamaGecikmeGun: 47, kapanmisFaturaSayisi: 12 },
      { id: 'am-2', unvan: 'Proje Yapı İnşaat A.Ş.', ortalamaGecikmeGun: 58, kapanmisFaturaSayisi: 7 },
      { id: 'am-3', unvan: 'Butik Otel Tedarik', ortalamaGecikmeGun: 3, kapanmisFaturaSayisi: 15 },
    ],
    faturalar: [
      { id: 'am-f1', cariId: 'am-1', tutar: 420_000, kesimTarihi: '2026-04-10', vadeTarihi: '2026-05-25', tahsilTarihi: null },
      { id: 'am-f2', cariId: 'am-2', tutar: 610_000, kesimTarihi: '2026-03-20', vadeTarihi: '2026-05-04', tahsilTarihi: null },
      { id: 'am-f3', cariId: 'am-2', tutar: 285_000, kesimTarihi: '2026-05-15', vadeTarihi: '2026-06-29', tahsilTarihi: null },
      { id: 'am-f4', cariId: 'am-3', tutar: 138_000, kesimTarihi: '2026-07-08', vadeTarihi: '2026-08-07', tahsilTarihi: null },
    ],
    // İnşaat cephesi çekle ödüyor ve bir tanesi karşılıksız çıktı -- panelin
    // "riskli" etiketini somutlaştıran asıl olay bu.
    cekler: [
      { id: 'am-c1', cariId: 'am-2', tutar: 260_000, vadeTarihi: '2026-06-30', durum: 'karsiliksiz' },
      { id: 'am-c2', cariId: 'am-2', tutar: 315_000, vadeTarihi: '2026-09-05', durum: 'portfoyde' },
      { id: 'am-c3', cariId: 'am-1', tutar: 190_000, vadeTarihi: '2026-08-18', durum: 'portfoyde' },
    ],
    sabitGiderler: [
      { ad: 'Maaş (16 kişi)', tutar: 784_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Atölye kirası', tutar: 120_000, ayinGunu: 1, donem: 'aylik' },
      { ad: 'Kredi taksiti', tutar: 195_000, ayinGunu: 15, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 226_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 119_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 98_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 180_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
  {
    id: 'kaya-metal',
    unvan: 'Kaya Metal İşleme San. Ltd. Şti.',
    sektor: 'Metal işleme / yan sanayi',
    vkn: '7361029485',
    telefon: '+905317762043',
    kasa: 1_240_000,
    aylikOrtalamaTahsilat: 2_800_000,
    cariler: [
      { id: 'km-1', unvan: 'Otomotiv Yan Sanayi A.Ş.', ortalamaGecikmeGun: 1, kapanmisFaturaSayisi: 88 },
      { id: 'km-2', unvan: 'Beyaz Eşya Üretim A.Ş.', ortalamaGecikmeGun: -3, kapanmisFaturaSayisi: 54 },
      { id: 'km-3', unvan: 'Makine Ticaret Ltd.', ortalamaGecikmeGun: 14, kapanmisFaturaSayisi: 21 },
    ],
    faturalar: [
      { id: 'km-f1', cariId: 'km-1', tutar: 940_000, kesimTarihi: '2026-07-02', vadeTarihi: '2026-08-16', tahsilTarihi: null },
      { id: 'km-f2', cariId: 'km-2', tutar: 620_000, kesimTarihi: '2026-07-12', vadeTarihi: '2026-08-11', tahsilTarihi: null },
      { id: 'km-f3', cariId: 'km-3', tutar: 175_000, kesimTarihi: '2026-06-20', vadeTarihi: '2026-07-20', tahsilTarihi: null },
    ],
    // Kurumsal müşteri havaleyle öder; çek sadece küçük bayide.
    cekler: [
      { id: 'km-c1', cariId: 'km-3', tutar: 130_000, vadeTarihi: '2026-08-25', durum: 'portfoyde' },
    ],
    sabitGiderler: [
      { ad: 'Maaş (19 kişi)', tutar: 931_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Enerji (üretim)', tutar: 310_000, ayinGunu: 12, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 268_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 141_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 224_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 610_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
  {
    id: 'nar-reklam',
    unvan: 'Nar Reklam ve Prodüksiyon Ltd.',
    sektor: 'Ajans / hizmet',
    vkn: '5028194736',
    telefon: '+905445519802',
    kasa: 168_000,
    aylikOrtalamaTahsilat: 720_000,
    cariler: [
      { id: 'nr-1', unvan: 'Kozmetik Marka A.Ş.', ortalamaGecikmeGun: 22, kapanmisFaturaSayisi: 16 },
      { id: 'nr-2', unvan: 'E-ticaret Girişim Ltd.', ortalamaGecikmeGun: 41, kapanmisFaturaSayisi: 5 },
      { id: 'nr-3', unvan: 'Bankacılık Hizmetleri A.Ş.', ortalamaGecikmeGun: 0, kapanmisFaturaSayisi: 31 },
    ],
    faturalar: [
      { id: 'nr-f1', cariId: 'nr-1', tutar: 185_000, kesimTarihi: '2026-06-05', vadeTarihi: '2026-07-05', tahsilTarihi: null },
      { id: 'nr-f2', cariId: 'nr-2', tutar: 96_000, kesimTarihi: '2026-05-12', vadeTarihi: '2026-06-11', tahsilTarihi: null },
      { id: 'nr-f3', cariId: 'nr-3', tutar: 240_000, kesimTarihi: '2026-07-14', vadeTarihi: '2026-08-13', tahsilTarihi: null },
    ],
    // Hizmet faturası çekle ödenmez; portföy boş. Ekranın bu durumu da taşıması lazım.
    cekler: [],
    sabitGiderler: [
      { ad: 'Maaş (9 kişi)', tutar: 441_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Ofis kirası', tutar: 85_000, ayinGunu: 1, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 127_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 67_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 58_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 95_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
  {
    id: 'berrak-kimya',
    unvan: 'Berrak Kimya Tic. Ltd. Şti.',
    sektor: 'Temizlik kimyasalları',
    vkn: '3947150628',
    telefon: '+905366034471',
    kasa: 605_000,
    aylikOrtalamaTahsilat: 1_650_000,
    cariler: [
      { id: 'bk-1', unvan: 'Hastane Grubu Satınalma', ortalamaGecikmeGun: 27, kapanmisFaturaSayisi: 33 },
      { id: 'bk-2', unvan: 'Temizlik Hizmet A.Ş.', ortalamaGecikmeGun: 8, kapanmisFaturaSayisi: 29 },
      { id: 'bk-3', unvan: 'Belediye İştiraki', ortalamaGecikmeGun: 52, kapanmisFaturaSayisi: 11 },
    ],
    faturalar: [
      { id: 'bk-f1', cariId: 'bk-1', tutar: 380_000, kesimTarihi: '2026-06-10', vadeTarihi: '2026-07-25', tahsilTarihi: null },
      { id: 'bk-f2', cariId: 'bk-3', tutar: 295_000, kesimTarihi: '2026-04-15', vadeTarihi: '2026-05-30', tahsilTarihi: null },
      { id: 'bk-f3', cariId: 'bk-2', tutar: 142_000, kesimTarihi: '2026-07-09', vadeTarihi: '2026-08-08', tahsilTarihi: null },
      { id: 'bk-f4', cariId: 'bk-1', tutar: 210_000, kesimTarihi: '2026-07-16', vadeTarihi: '2026-08-30', tahsilTarihi: null },
    ],
    // Kamu ve hastane çek vermez, geç öder. Çek sadece özel sektör tarafında.
    cekler: [
      { id: 'bk-c1', cariId: 'bk-2', tutar: 165_000, vadeTarihi: '2026-08-12', durum: 'portfoyde' },
    ],
    sabitGiderler: [
      { ad: 'Maaş (11 kişi)', tutar: 539_000, ayinGunu: 5, donem: 'aylik' },
      { ad: 'Depo + üretim kirası', tutar: 130_000, ayinGunu: 1, donem: 'aylik' },
      { ad: 'SGK primi', tutar: 156_000, ayinGunu: 31, donem: 'aylik', vergiMi: true },
      { ad: 'Muhtasar (stopaj)', tutar: 82_000, ayinGunu: 26, donem: 'aylik', vergiMi: true },
      { ad: 'KDV', tutar: 132_000, ayinGunu: 28, donem: 'aylik', vergiMi: true },
      { ad: 'Geçici vergi', tutar: 245_000, ayinGunu: 17, donem: 'ucAylik', aylar: [2, 5, 8, 11], vergiMi: true },
    ],
  },
]

export function musteriBul(id: string): Musteri | undefined {
  return musteriler.find((m) => m.id === id)
}
