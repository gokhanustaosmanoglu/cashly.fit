import type { Musteri } from './tipler'

/**
 * Demo verisi. Gerçek Logo/Paraşüt export'u bağlanana kadar ekranı besleyen set.
 * Rakamlar 5-30 kişilik TR KOBİ ölçeğine göre seçildi: aylık ciro 1-6 mn TL bandı,
 * vadeler 30/45/60 gün, maaş ayın 5'i, SGK 23'ü, KDV 26'sı.
 */
export const musteriler: Musteri[] = [
  {
    id: 'demir-tekstil',
    unvan: 'Demir Tekstil San. ve Tic. Ltd. Şti.',
    sektor: 'Tekstil / konfeksiyon',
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
    sabitGiderler: [
      { ad: 'Maaş (22 kişi)', tutar: 1_078_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 312_000, ayinGunu: 23 },
      { ad: 'Kira (atölye + depo)', tutar: 145_000, ayinGunu: 1 },
      { ad: 'KDV', tutar: 168_000, ayinGunu: 26 },
    ],
  },
  {
    id: 'oz-kardesler',
    unvan: 'Öz Kardeşler Gıda Dağıtım Ltd. Şti.',
    sektor: 'Gıda toptan dağıtım',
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
    sabitGiderler: [
      { ad: 'Maaş (14 kişi)', tutar: 686_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 198_000, ayinGunu: 23 },
      { ad: 'Araç filosu + yakıt', tutar: 240_000, ayinGunu: 10 },
      { ad: 'Depo kirası', tutar: 190_000, ayinGunu: 1 },
      { ad: 'KDV', tutar: 275_000, ayinGunu: 26 },
    ],
  },
  {
    id: 'anadolu-mobilya',
    unvan: 'Anadolu Mobilya İmalat Tic. Ltd.',
    sektor: 'Mobilya imalat',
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
    sabitGiderler: [
      { ad: 'Maaş (16 kişi)', tutar: 784_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 226_000, ayinGunu: 23 },
      { ad: 'Atölye kirası', tutar: 120_000, ayinGunu: 1 },
      { ad: 'Kredi taksiti', tutar: 195_000, ayinGunu: 15 },
      { ad: 'KDV', tutar: 98_000, ayinGunu: 26 },
    ],
  },
  {
    id: 'kaya-metal',
    unvan: 'Kaya Metal İşleme San. Ltd. Şti.',
    sektor: 'Metal işleme / yan sanayi',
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
    sabitGiderler: [
      { ad: 'Maaş (19 kişi)', tutar: 931_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 268_000, ayinGunu: 23 },
      { ad: 'Enerji (üretim)', tutar: 310_000, ayinGunu: 12 },
      { ad: 'KDV', tutar: 224_000, ayinGunu: 26 },
    ],
  },
  {
    id: 'nar-reklam',
    unvan: 'Nar Reklam ve Prodüksiyon Ltd.',
    sektor: 'Ajans / hizmet',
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
    sabitGiderler: [
      { ad: 'Maaş (9 kişi)', tutar: 441_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 127_000, ayinGunu: 23 },
      { ad: 'Ofis kirası', tutar: 85_000, ayinGunu: 1 },
      { ad: 'KDV', tutar: 58_000, ayinGunu: 26 },
    ],
  },
  {
    id: 'berrak-kimya',
    unvan: 'Berrak Kimya Tic. Ltd. Şti.',
    sektor: 'Temizlik kimyasalları',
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
    sabitGiderler: [
      { ad: 'Maaş (11 kişi)', tutar: 539_000, ayinGunu: 5 },
      { ad: 'SGK primi', tutar: 156_000, ayinGunu: 23 },
      { ad: 'Depo + üretim kirası', tutar: 130_000, ayinGunu: 1 },
      { ad: 'KDV', tutar: 132_000, ayinGunu: 26 },
    ],
  },
]

export function musteriBul(id: string): Musteri | undefined {
  return musteriler.find((m) => m.id === id)
}
