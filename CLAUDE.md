# Cashly — Claude Proje Hafızası

> Güncel durum, sıradaki işler ve deploy ayrıntıları için önce `DEVAM-NOTU.md` dosyasını oku.
> Bu dosya kalıcı çerçeveyi tutar; son güncelleme 2026-12-13.

## Ürün

**Cashly**, mali müşavirin portföy panelidir. Her mükellef için cari bazında alacak risk skoru ve
vergi/maaş günlerini içeren 90 günlük kasa tahmini üretir, portföyü "kim önce sıkışacak" diye sıralar.

- **Kim öder:** mali müşavir (SMMM). Mükellef sayısına göre kademeli abonelik.
- **Kim kullanır:** müşavir ve bürosu. Mükellef (KOBİ) doğrudan kullanıcı değil.
- **Tek cümle:** "Portföyünüzde önümüzdeki ay kim sıkışacak?"

Haziran 2026'daki ilk fikir KOBİ'ye doğrudan satıştı; Aralık 2026'da müşavir paneline döndü.
Eski belgelerde (ANALIZ.md, CONTEXT.md, `/musavir` ve `/kobi` sayfaları) KOBİ odaklı dil görürsen eskidir.

## Founder

Gökhan — full-stack developer (AmazenLens kurucusu), perakende ops yöneticisi. Solo founder, maliyet duyarlı.
Şirket: Türk şahıs şirketi + Wyoming LLC. Çatı marka: Akordo Labs.

## Ne YAPMAZ (bilinçli sınırlar)

- Muhasebe programı değil; Luca/Zirve/Paraşüt'ün yerine geçmez, üstüne oturur.
- Evrak toplama, fiş/fatura OCR yok (Mihsap, MüşavirPilot, DocPack'in alanı).
- Ödeme işlemez, kredi vermez, faktoring aracılığı yapmaz (lisans riski).
- Banka API'si, GİB/e-fatura entegrasyonu yok. Veri elle ya da Excel/CSV ile girer.
- Kendi çek istihbaratını üretmez.

## Tech Stack (gerçek)

| Katman | Teknoloji |
|--------|-----------|
| Panel | Vite + React 19 + TypeScript + Tailwind v4 + Recharts + react-router 7 (`app/`) |
| DB + Auth | Supabase: Postgres + RLS, Google OAuth + e-posta bağlantısı |
| Panel hosting | Cloudflare Workers, statik (`app.cashly.fit`) |
| Ana sayfa | Statik HTML, Vercel (`cashly.fit`, kaynak `landing/`) |
| DNS + e-posta yönlendirme | Cloudflare |
| Lint | oxlint. Test runner yok. |
| Tahsilat | Henüz yok. Plan: Stripe (LLC üzerinden), sonra iyzico/PayTR |

## Kod düzeni (`app/src/`)

Türkçe adlandırma kullanılır.

- `alan/` — saf alan mantığı (risk skoru, tahmin, biçim). React import etmez.
- `veri/` — Supabase erişimi. `musavir_id` hiç gönderilmez; veritabanı `auth.uid()` ile doldurur.
- `sayfa/`, `bilesen/` — ekranlar ve parçalar.
- `?demo=1` → `alan/ornekVeri.ts` örnek seti, salt okunur, "bugün" 20 Temmuz 2026'ya sabit.

Değişiklikten sonra `app/` içinde `npx tsc -b` ve `npm run lint` çalıştır.

## Fiyat (HİPOTEZ, doğrulanmadı)

| Kademe | Mükellef | Aylık (+KDV) |
|---|---|---|
| Başlangıç | 15'e kadar | 990 TL |
| Büro | 50'ye kadar | 2.490 TL |
| Büyük büro | 150'ye kadar | 4.990 TL |

İlk ay ücretsiz. Rakip bandı: müşavire satanlar 1.990–12.990 TL/ay. TL + enflasyon nedeniyle yıllık revizyon gerekir.

## Rakipler (kendi sitelerinden, Aralık 2026)

- **Müşavire satanlar:** Mihsap, MüşavirPilot, DocPack. Hepsi evrak/OCR. Nakit tahmini ve cari risk skoru yok.
- **KOBİ'ye satanlar:** Finsay (90 gün tahmin var, risk skoru yok), Paraşüt (nakit raporu, geçmişe dönük), Fotofiş.
- **Büro yönetimi:** Muhasebeofisim, Luca.
- İzlenecek risk: Finsay'in müşavir paneli çıkarması, Mihsap'ın özellik eklemesi.

## Doğrulanmamış varsayımlar

1. **Müşavir, mükellefinin nakit içgörüsü için para öder.** Ürünün ana varsayımı; kanıt yok.
2. Fiyat kademeleri.
3. Vergi günlerinin nakit krizine yol açtığı (ölçen veri bulunamadı).

**Kural:** 5 mali müşavir görüşmesi bitmeden yeni özellik yazılmaz.

## Dikkat edilecekler

- Haksız rekabet yönetmeliği müşavirin ücretsiz hizmet vermesini yasaklar; pazarlama dilinde
  "mükellefinize bedava rapor" denmez. (Yönetmelik metni birinci elden okunmadı.)
- KVKK: finansal veri işleniyor; aydınlatma metni `landing/gizlilik.html`. VERBİS durumu belirsiz.
- Tahmin her zaman senaryo bandı olarak sunulur, tek sayı değil.
- Lisans: MIT/Apache serbest; AGPL/GPL kod (Firefly III, Akaunting) projeye katılmaz.
- Ana sayfada sahte referans, müşteri sayısı ya da uydurma puan kullanılmaz.

## Yol haritası (öncelik sırasıyla)

1. 5 müşavire demo linki + iki soru (bkz. DEVAM-NOTU.md).
2. Cevaba göre biri: Excel/CSV içe aktarma · müşavirin kendi ücret alacağı takibi ·
   tahsil edilmemiş alacağın KDV'si · tarihli uyarı kaydı.
3. PDF rapor, Excel dışa aktarma.
4. Tahsilat.
5. Sonraki fazlar (akıllı belge okuma, e-fatura entegratörü, cross-border) ilk ödeyen müşterilerden önce konuşulmaz.

## Dosyalar

- `DEVAM-NOTU.md` — güncel durum, deploy komutları, hesaplar, yarım işler
- `tasks/prd-musavir-paneli-mvp.md` — MVP kullanıcı hikâyeleri
- `supabase/migrations/` — şema ve RLS
- `ANALIZ.md`, `RAKIP-ARASTIRMA.md`, `CONTEXT.md` — Haziran 2026 araştırması; KOBİ odaklı, tarihsel
