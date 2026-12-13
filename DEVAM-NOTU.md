# Cashly — Devam Notu

Son güncelleme: 2026-12-13. Yeni oturumda önce bunu oku; `CLAUDE.md` Haziran'dan kalma ve eski (aşağıya bak).

## Ürün ne (güncel)

Mali müşavirin portföy paneli. Her mükellef için cari bazında alacak risk skoru ve vergi/maaş günlerini içeren 90 günlük kasa tahmini üretir; portföyü "kim önce sıkışacak" diye sıralar. Parayı müşavir öder. KOBİ'ye doğrudan satış, evrak toplama ve OCR kapsam dışı.

## Nerede yayında

| Ne | Adres | Altyapı | Deploy |
|---|---|---|---|
| Ana sayfa | https://cashly.fit | Vercel (proje `cashly-fit`) | `landing/` içinde `npx vercel --prod --yes` |
| Panel | https://app.cashly.fit | Cloudflare Workers, statik | `app/` içinde `npm run deploy` |
| Veritabanı + Auth | Supabase projesi `joseylsmqifqmqgdaikx` | | migration'lar `supabase/migrations` |

- Cloudflare: her şey **Gmail ile girilen hesapta** (`seasonfact.com` ile aynı hesap). `cashly.fit` zone'u orada, DNS Cloudflare'de (nameserver `arushi` / `brady`), kayıt Namecheap'te.
- `seasonfact@protonmail.com` Cloudflare hesabında eski bir `cashly-panel` kopyası duruyor (`cashly-panel.akordo-labs.workers.dev`); kullanılmıyor, silinebilir.
- Wrangler yanlış hesaba bağlanırsa: tarayıcıda Cloudflare'den çıkıp Google ile gir, sonra `npx wrangler logout` + `npx wrangler login`.
- A kaydı (ana sayfa, Vercel) bilerek "DNS only".
- E-posta: `iletisim@cashly.fit` Cloudflare Email Routing ile Gmail'e yönleniyor (eskiden Namecheap yönlendirmesi).
- SEO: canonical, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml`, favicon ve `og.png` eklendi; eski `/musavir` ve `/kobi` sayfaları `noindex`. `www.cashly.fit` Vercel projesine bağlı. Google Search Console kaydı yapılmadı.
- Yerel önizleme: `.claude/launch.json` içinde `cashly-app` (panel) ve `cashly-landing` (ana sayfa).

## 2026-12-13'te yapılanlar

- Panel Cloudflare'e deploy edildi (`app/wrangler.jsonc`, SPA fallback açık).
- Mükellef detayına elle veri girişi eklendi: cari, fatura, çek formları; "Tahsil edildi" düğmesi; çek listesi; 20+ caride arama. Kullanıcı e-posta girişiyle denedi, çalışıyor.
- Hata düzeltildi: `BUGUN` 20 Temmuz 2026'ya sabitti, artık yalnızca `?demo=1` modunda sabit.
- Ana sayfa yeni konumlandırmayla baştan yazıldı (`landing/index.html`, `site.css`, `site.js`). Eski `/musavir` ve `/kobi` sayfaları duruyor ve eski hikâyeyi anlatıyor.

## Google ile giriş (2026-12-13'te açıldı)

- Google Cloud projesi `cashly-517619` (AmazenLens projesinden ayrı), OAuth istemcisi "Cashly Supabase".
- Supabase'de Google sağlayıcısı açık; Site URL ve Redirect URLs panel adresine ayarlandı (`http://localhost:5173` de listede).
- Canlıda düğme Google hesap seçme ekranına kadar gidiyor. Hesap seçip panele dönüş kullanıcı tarafından denenecek.
- **İzin ekranı "Testing" modunda:** yalnızca test kullanıcısı olarak eklenen hesaplar girebilir. Müşavirlere açmadan önce Google Auth Platform → Audience → "Publish app".
- İzin ekranında "joseylsmqifqmqgdaikx.supabase.co'ya devam et" yazıyor ve destek e-postası kişisel Gmail. Düzeltmek için: Supabase özel alan adı (ücretli) ve `iletisim@cashly.fit` için Google Group.

## Sıradaki işler (öncelik sırasıyla)

1. Google izin ekranını yayına al (Publish app).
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
