# Cashly — Devam Notu

Son güncelleme: 2026-12-13. Yeni oturumda önce bunu oku; `CLAUDE.md` Haziran'dan kalma ve eski (aşağıya bak).

## Ürün ne (güncel)

Mali müşavirin portföy paneli. Her mükellef için cari bazında alacak risk skoru ve vergi/maaş günlerini içeren 90 günlük kasa tahmini üretir; portföyü "kim önce sıkışacak" diye sıralar. Parayı müşavir öder. KOBİ'ye doğrudan satış, evrak toplama ve OCR kapsam dışı.

## Nerede yayında

| Ne | Adres | Altyapı | Deploy |
|---|---|---|---|
| Ana sayfa | https://cashly.fit | Vercel (proje `cashly-fit`) | `landing/` içinde `npx vercel --prod --yes` |
| Panel | https://cashly-panel.akordo-labs.workers.dev | Cloudflare Workers, statik | `app/` içinde `npm run deploy` |
| Veritabanı + Auth | Supabase projesi `joseylsmqifqmqgdaikx` | | migration'lar `supabase/migrations` |

- Cloudflare hesabının workers.dev alt alan adı `akordo-labs`.
- cashly.fit DNS'i hâlâ registrar'da (`registrar-servers.com`). `app.cashly.fit` için domain'in Cloudflare'e zone olarak eklenmesi ve nameserver değişimi gerekiyor. Yapılırken DNS kayıtları taşınmazsa ana sayfa kesilir.
- Yerel önizleme: `.claude/launch.json` içinde `cashly-app` (panel) ve `cashly-landing` (ana sayfa).

## 2026-12-13'te yapılanlar

- Panel Cloudflare'e deploy edildi (`app/wrangler.jsonc`, SPA fallback açık).
- Mükellef detayına elle veri girişi eklendi: cari, fatura, çek formları; "Tahsil edildi" düğmesi; çek listesi; 20+ caride arama. Kullanıcı e-posta girişiyle denedi, çalışıyor.
- Hata düzeltildi: `BUGUN` 20 Temmuz 2026'ya sabitti, artık yalnızca `?demo=1` modunda sabit.
- Ana sayfa yeni konumlandırmayla baştan yazıldı (`landing/index.html`, `site.css`, `site.js`). Eski `/musavir` ve `/kobi` sayfaları duruyor ve eski hikâyeyi anlatıyor.

## Yarım kalan iş: Google ile giriş

Canlıda "Google ile devam et" düğmesi `Unsupported provider: provider is not enabled` hatası veriyor. Supabase'de Google sağlayıcısı kapalı. E-posta bağlantısıyla giriş çalışıyor.

Kalan adımlar:
1. Google Cloud Console → OAuth izin ekranı + "Web application" OAuth istemcisi.
   Yönlendirme adresi: `https://joseylsmqifqmqgdaikx.supabase.co/auth/v1/callback`
2. Supabase → Authentication → Providers → Google: aç, Client ID ve Client Secret gir (Secret'ı kullanıcı yapıştırır).
3. Supabase → Authentication → URL Configuration → Redirect URLs listesinde panel adresi olmalı.
4. Canlıda dene.

Bu yapılmayacaksa düğme giriş sayfasından gizlenmeli (`app/src/sayfa/Giris.tsx`).

## Sıradaki işler (öncelik sırasıyla)

1. Google girişini aç ya da düğmeyi gizle.
2. **5 mali müşavire demo linki gönder.** Bu bitmeden yeni özellik yazma. İki soru:
   - "Portföyünde kimin sıkışacağını bugün nasıl anlıyorsun?"
   - "Kendi ücretini tahsil etmekte zorlanacağın mükellefi önceden bilsen ne değişir?"
3. Cevaba göre birini seç:
   - Excel/CSV içe aktarma (PRD US-011). Elle girişle kimse 40 mükellef girmez.
   - Müşavirin kendi ücret alacağı takibi (aynı risk motoru).
   - Tahsil edilmemiş alacağın KDV'sini ayrı nakit açığı olarak gösterme.
   - Tarihli uyarı kaydı ("bu mükellefi şu tarihte uyardım").
4. PDF rapor (US-015), Excel dışa aktarma (US-016).
5. Tahsilat: Stripe (Wyoming LLC üzerinden) ile başla, sonra iyzico/PayTR.

## Doğrulanmamış varsayımlar

- **Müşavirin, mükellefinin nakit içgörüsü için para ödeyeceği.** Araştırmada tek bir kanıt bulunamadı. Ürünün ana varsayımı bu.
- **Fiyat:** 15 mükellefe 990, 50'ye 2.490, 150'ye 4.990 TL/ay (+KDV). Hipotez; ana sayfada yazıyor.
- Vergi günlerinin nakit krizine yol açtığını ölçen veri yok.
- RLS negatif testi (ikinci hesapla 0 satır) yapıldı mı bilinmiyor.

## Rakip özeti (2026-12-13, kendi sitelerinden)

- KOBİ'ye satanlar: Finsay (399-1.999 TL, 90 gün tahmin, risk skoru yok), Paraşüt (12 hafta nakit raporu), Fotofiş.
- Müşavire satanlar: MüşavirPilot (2.990-12.990 TL, mükellef sayısına göre), Mihsap (1.990-9.990 TL), DocPack (0-799 TL). Hepsi evrak/OCR; nakit tahmini ve cari risk skoru yok.
- Büro yönetimi (müşavirin kendi tahsilatı): Muhasebeofisim 500-1.000 TL/ay.
- İzlenecek risk: Finsay'in müşavir paneli eklemesi, Mihsap'ın özellik eklemesi.

## Dikkat

- Haksız rekabet yönetmeliği müşavirin ücretsiz hizmet vermesini yasaklıyor; pazarlama dilinde "mükellefinize bedava rapor" denmemeli. Yönetmelik metni birinci elden okunmadı.
- `CLAUDE.md` eski konumlandırmayı (KOBİ odaklı, 990/2.490, "Paraşüt geçmişe bakar") anlatıyor; güncellenmedi.
- JS paketi 831 kB; Recharts ayrı chunk'a alınabilir, acil değil.
- Bu makinede `claude` CLI yok; `npx -y @anthropic-ai/claude-code ...` ile çalışıyor.
