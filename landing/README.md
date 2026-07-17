# Cashly Landing — Deploy & Kurulum Rehberi

Faz 0 smoke test landing page'i. Statik HTML, build adımı yok.

## Dosyalar
| Dosya | Ne |
|-------|-----|
| `index.html` | Root — ziyaretçiyi /musavir veya /kobi'ye ayırır |
| `musavir.html` | Mali müşavir sayfası (2 mockup: WhatsApp girdi + dashboard çıktı) |
| `kobi.html` | KOBİ sahibi sayfası |
| `style.css` | Ortak stil |
| `vercel.json` | `cleanUrls` → /musavir ve /kobi uzantısız çalışır |

---

## 1. Yerel önizleme
Tarayıcıda `index.html` dosyasını aç, ya da klasörde:
```
npx serve .
```
> Not: `file://` ile açarsan `/musavir` linkleri çalışmaz (cleanUrls sunucu özelliğidir). `npx serve` veya deploy sonrası çalışır. Yerelde tek tek `musavir.html` açarak da bakabilirsin.

## 2. Vercel'e deploy
Bu klasörden:
```
npx vercel
```
- İlk seferde: giriş yap, "set up and deploy" → evet, proje adı `cashly`, framework **Other/None**, ayarları varsayılan geç.
- Önizleme URL'i verir. Canlıya almak için:
```
npx vercel --prod
```

## 3. cashly.fit domain'ini bağla
Vercel dashboard → proje → **Settings → Domains → Add** → `cashly.fit`.
Vercel sana DNS kayıtlarını verir, domain sağlayıcında (isimtescil/Namecheap) gir:
- **A** kaydı: `@` → `76.76.21.21`
- **CNAME** kaydı: `www` → `cname.vercel-dns.com`

> Kesin değerleri Vercel ekranındakiler belirler — oradaki değerleri kullan. DNS yayılması 10 dk – birkaç saat.

---

## 4. Sıradaki adımlar — placeholder'ları doldurma

Kod içinde işaretli yorumlar var. Kurulum ilerledikçe bunları değiştir:

### Akşam 3 — Tally form
- `musavir.html` içinde `<!-- TALLY_MUSAVIR_EMBED -->` yorumunu bul.
- Altındaki geçici `<form>...</form>` bloğunu **sil**, yerine Tally'nin verdiği embed `<iframe>` kodunu yapıştır.
- Aynısını `kobi.html` içindeki `<!-- TALLY_KOBI_EMBED -->` için yap.
- Tally → Integrations → Google Sheets bağla (kayıtlar otomatik tabloya düşsün).

### Akşam 4 — Ölçüm (GA4 + Meta Pixel)
Her üç HTML dosyasının `<head>` bölümünde iki işaret var:
- `<!-- GA4_KODU_BURAYA -->` → Google Analytics 4 ölçüm snippet'i
- `<!-- META_PIXEL_KODU_BURAYA -->` → Meta Pixel base kodu

Kodları **üç dosyaya da** ekle (index, musavir, kobi). Tally'de "form gönderildi" olayını conversion olarak işaretle.

> ⚠️ Kontrol: kendi formunu doldur → Meta Events Manager'da "Lead" olayı düştü mü bak. Düşmezse reklam bütçesi tıklamaya yanar.

---

## Prensip hatırlatması
Sayfada AI modeli / Supabase / Twilio / mimari YAZILMAZ. "Vaat açık, mutfak kapalı."
Fiyatlar "planlanan fiyat" ibaresiyle geçer.
