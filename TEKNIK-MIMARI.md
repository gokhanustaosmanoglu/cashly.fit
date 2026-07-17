# Cashly — Teknik Mimari & Stack Önerisi

**Tarih:** 2026-06-29 · **Rol:** Senior full-stack / yazılım mühendisi gözüyle.
**Kısıtlar:** Solo full-stack founder, maliyet duyarlı (~$50/ay hedef), 8 haftada MVP, ana mantık: bankasız + veri muhasebeciden + iki rol (web dashboard + sade mobil/WhatsApp) + AI (kategori/özet) + tahmin & alacak risk modeli.

---

## TL;DR — mühendis kararı

**Kendi kanıtladığın stack'i kullan: React (Vite, TS) + FastAPI (Python) + Supabase.** Sıfırdan yeni dil/araç öğrenmek MVP'de en pahalı şey. AmazenLens'te bu stack'i zaten ürettin; Cashly'nin ihtiyaçlarına da birebir oturuyor:

- **Python backend** = tahmin + alacak risk modeli + Excel parse'ın doğal evi (pandas, statsforecast, LightGBM JS'te yok).
- **React dashboard** = muhasebecinin veri-yoğun ekranı (tablo, grafik, çok müşteri).
- **Supabase** = Postgres + Auth + **RLS (Row Level Security)** → multi-tenant rol erişimi (Ahmet tüm müşterilerini, Mehmet sadece kendini) DB seviyesinde, ücretsiz katmanda.

Tek dilde kalmak istersen alternatif: **Django + HTMX monolit** (aşağıda). Ama önerim A.

---

## Neden bu mantığa uygun (gereklilik → seçim)

| İhtiyaç | Çözüm |
|---|---|
| Tahmin (30/60/90, senaryo bandı) | Python: MVP'de basit istatistik/trend → sonra statsforecast/Prophet |
| Alacak risk skoru (soğuk başlangıç) | Python: LightGBM, IBM Late-Payment ile önceden eğitilmiş |
| Excel/CSV parse (Logo/Paraşüt export) | Python: pandas + openpyxl (TR formatları, KDV, UTF-8/Türkçe karakter) |
| AI kategori + Türkçe özet | Claude API (Haiku kategori = ucuz, Sonnet özet) |
| Rol-bazlı çok müşteri (multi-tenant) | Supabase Postgres + **RLS politikaları** |
| Muhasebeci dashboard (tablo/grafik) | React + TanStack Query + Recharts |
| Mehmet'in sade görünümü | Aynı React app'te **girişsiz imzalı link** (signed token) rotası, mobil-öncelikli |
| Haftalık özet | Resend (e-posta) + Supabase cron / Railway scheduler |
| TL tahsilat (sonra) | iyzico / PayTR |

---

## Önerilen Stack (Option A) — detay

**Frontend (Ahmet dashboard + Mehmet mobil):**
- React 19 + Vite + TypeScript
- TanStack Query (server state), React Router
- Tailwind CSS (hızlı, tutarlı) + birkaç hazır primitive (Radix). **Not:** "shadcn + Supabase + Next.js" jenerik AI-SaaS kalıbından kaçın; kendi sade bileşenlerini kur.
- Grafik: Recharts (Ahmet tarafı). Mehmet tarafında grafik yok.
- i18n: i18next (TR ana, EN sonra)

**Backend / API:**
- Python 3.11 + FastAPI + Pydantic
- SQLAlchemy yerine doğrudan Supabase client / PostgREST veya hafif `psycopg` — MVP'de basit tut
- Excel parse + model servisi aynı FastAPI içinde (ayrı mikroservis MVP'de gereksiz)

**Veri / Auth / Storage:**
- Supabase: Postgres + Auth (e-posta/Google) + Storage (yüklenen export'lar) + **RLS** (kritik: rol izolasyonu)

**AI / ML:**
- Claude API (kategori: Haiku, özet: Sonnet/Haiku)
- MVP tahmin: basit (son N ay trend + bilinen tekrarlı ödemeler). Faz 2: statsforecast/Prophet
- Alacak risk: LightGBM (önceden eğitilmiş model dosyası, FastAPI'de yükle)

**Mehmet'e ulaşım:**
- MVP: **girişsiz mobil web sayfası** (imzalı, süreli link) + **haftalık e-posta** (Resend)
- Faz 2: WhatsApp Business API (BSP üzerinden) — TR'de **utility mesaj ~0,03 TL**, ucuz; asıl friction Meta doğrulama + şablon onayı + BSP kurulumu

**Hosting:**
- Frontend → Vercel (Hobby, $0)
- Backend → Railway (Hobby ~$5/ay) — FastAPI + arka plan job'ları + cron tek yerde
- DB → Supabase (free → büyüyünce Pro $25)

---

## Lean Alternatif (Option B) — Django + HTMX monolit

Tek dil (Python), tek repo, tek deploy. Django: ORM + Auth + admin + migration hazır gelir; HTMX ile sunucu-render UI (ağır SPA yok). Veri-CRUD ağırlıklı muhasebeci paneli için çok hızlı ve ucuz (tek sunucu). ML aynı dilde.
- **Artı:** en az parça, en hızlı CRUD, tek dil, klasik/insan-yapımı hisli kod.
- **Eksi:** React kadar cilalı dashboard değil; Django'yu öğrenmen gerek; Supabase-Auth yerine Django auth.
- **Ne zaman seç:** React'e bağlı değilsen ve "tek dil sadelik" istiyorsan.

---

## Minimum Gereklilikler (MVP'yi ayağa kaldıran en az set)

1. Supabase projesi: `accounts` (muhasebeci), `clients` (KOBİ), `transactions`, `invoices` tabloları + RLS.
2. FastAPI: `/upload` (Excel parse), `/forecast`, `/risk`, `/summary` uçları.
3. React: muhasebeci login + müşteri listesi + müşteri detay; Mehmet için tek read-only mobil sayfa.
4. Claude entegrasyonu: kategori + Türkçe haftalık özet metni.
5. Basit tahmin + LightGBM risk (önceden eğitilmiş).
6. Resend ile haftalık e-posta + imzalı Mehmet linki.
7. 2-3 gerçek test (parse + risk skoru), `.env` ile sırlar, temel hata yönetimi.

**Bu kadar.** WhatsApp, e-fatura, ödeme, çok dil = MVP sonrası.

---

## Maliyet (MVP, aylık)

| Kalem | Maliyet |
|---|---|
| Vercel (frontend) | $0 |
| Railway (FastAPI) | ~$5 |
| Supabase | $0 (free) → $25 (Pro) |
| Resend (e-posta) | $0 (3k/ay) |
| Claude API (kullanım) | ~$5–20 (Haiku ucuz) |
| Domain | ~$1/ay |
| WhatsApp | $0 (MVP'de link/e-posta) |
| **Toplam** | **~$10–30/ay** ✅ |

---

## "AI ile yazıldığı anlaşılmasın" — mühendislik disiplini

Çerçeve değil, **disiplin** belli eder. Kodu insan-yapımı gösteren şeyler:

1. **Tutarlılık > zekâ.** Bir adlandırma/dosya yapısı/hata-yönetimi konvansiyonu seç, her yerde uygula. AI kodu kalıpları karıştırır.
2. **Domain dili kullan.** `cari`, `fatura`, `tahsilat`, `vade`, `kdv` — jenerik `data`, `item`, `handleData`, `processItems` değil.
3. **Yorumları azalt, NEDEN'i yaz.** "// kullanıcıları döngüye al" gibi kodu tekrarlayan yorumları sil. Sadece neden-açıklayan, az ve öz yorum.
4. **Aşırı mühendislikten kaç.** MVP'ye 5 katmanlı clean-architecture, gereksiz soyutlama, factory-of-factories koyma. Düz, pragmatik.
5. **Gerçek edge-case'leri çöz.** TR banka formatları, Türkçe karakter/encoding, TL/binlik ayraç, KDV yuvarlama, eksik satırlar. AI bunları atlar; çözmen insan sinyali.
6. **Az ama gerçek test.** Korkutucu kısımları (parse, risk skoru) pytest ile test et.
7. **Doğal git geçmişi.** Küçük, anlamlı commit'ler; sade mesaj ("fix invoice date parsing for Garanti export"), "feat: implement comprehensive solution" değil. Emoji yok.
8. **Formatter kullan** (Ruff/Black, Prettier) — bu insanlar için de standart, sorun değil; ama üretilen kodu körlemesine bırakma, oku ve sahiplen.
9. **Tek seferde dev dosya üretme.** Parça parça yaz, çalıştır, düzelt. Birbirine benzemeyen, organik büyüyen modüller.

> Not: `humanizer` skill'i metin/kopya içindir (kod değil). Ama aynı mantık koda da uyar: jenerik kalıpları at, sahiplen, tutarlı ol.

---

## Önerilen ilk hafta (yol haritası)
1. Supabase şeması + RLS politikaları (rol izolasyonunu en başta doğru kur).
2. FastAPI `/upload` + bir gerçek Logo/Paraşüt export'unu parse et (en riskli parça — önce bunu çöz).
3. Basit tahmin + statik Mehmet mobil sayfası → uçtan uca bir "merhaba nakit akışı".
4. Sonra: risk modeli, Claude özet, muhasebeci dashboard.

## Dil / Stack Karşılaştırması (Cashly bağlamında)

Kriterler Cashly'ye göre ağırlıklı (ML ağırlıklı, solo, ucuz, dashboard + sade mobil). ★ = 5 üzerinden.

| Stack | ML/tahmin | Solo hız | Maliyet | Dashboard | Senin bilgin | TR yetenek |
|---|---|---|---|---|---|---|
| **Python — FastAPI + React** ✅ | ★★★★★ | ★★★★ | ★★★★★ | ★★★★ | ★★★★★ | ★★★★ |
| **Python — Django + HTMX** | ★★★★★ | ★★★★★ | ★★★★★ | ★★★ | ★★★ | ★★★★ |
| **TypeScript — Next.js / Node** | ★★ | ★★★★ | ★★★★ | ★★★★★ | ★★★★ | ★★★★★ |
| **PHP — Laravel** | ★★ | ★★★★★ | ★★★★★ | ★★★ | ★★ | ★★★★★ |
| **Ruby — Rails + Hotwire** | ★★★ | ★★★★★ | ★★★★ | ★★★ | ★★ | ★★ |
| **Go + React** | ★★ | ★★ | ★★★★ | ★★★★ | ★★ | ★★★ |
| **C# — .NET / Blazor** | ★★★ | ★★★ | ★★★ | ★★★★ | ★★ | ★★★ |
| **Java/Kotlin — Spring** | ★★★ | ★★ | ★★ | ★★★ | ★★ | ★★★★ |
| **Elixir — Phoenix/LiveView** | ★★ | ★★★ | ★★★★ | ★★★★ | ★ | ★ |

**Python (FastAPI+React / Django) — seçilen.** ✅ Tahmin + alacak risk modeli (LightGBM, statsforecast, pandas) aynı dilde, aynı süreçte; ana IP burada. TR-format Excel parse pandas'la güçlü. Sen biliyorsun. ❌ FastAPI yolunda frontend ayrı dil (React) → iki dil.

**TypeScript (Next.js / NestJS + React).** ✅ Tek dil full-stack, en iyi dashboard, en büyük ekosistem ve TR yetenek havuzu, Vercel'de bedavaya yakın. ❌ ML burada yaşamıyor (Prophet/LightGBM JS muadili zayıf) → yine ayrı Python servisi şart; o zaman backend'i de Python tutmak daha tutarlı. Ayrıca "Next.js + shadcn + Supabase" en çok "AI-üretimi" görünen kalıp.

**PHP (Laravel).** ✅ Çok hızlı CRUD, batteries-included, ucuz hosting, bol TR developer. ❌ ML PHP'de yok → dış Python servisi; "modern fintech" algısında React/Python kadar prim yapmaz.

**Ruby (Rails + Hotwire).** ✅ Solo verimlilik altın standardı, convention-over-config → temiz/insan-yapımı kod, az JS. ❌ ML dışarıda; TR yetenek havuzu dar; hosting Python kadar ucuz değil.

**Go + React.** ✅ Hızlı, tek binary, düşük kaynak. ❌ Solo MVP için fazla düşük seviye, ML zayıf, çok boilerplate → erken yanlış optimizasyon.

**C# .NET / Java Spring.** ✅ Kurumsal sağlamlık, tip güvenliği. ❌ Solo + ucuz + hızlı MVP için ağır, ceremony fazla, veri-bilim ekosistemi Python kadar değil. Ekipler için, tek kişi için değil.

**Elixir (Phoenix/LiveView).** ✅ Gerçek-zaman/eşzamanlılıkta efsane, az-JS zengin UI. ❌ Bizde gerçek-zaman ihtiyacı yok; TR havuzu çok küçük; sen bilmiyorsun.

**Verdict:** Ana IP bir ML problemi ve rahatça yalnızca Python'da yaşıyor — hangi web çerçevesini seçersen seç bir Python parçası gerekiyor. O yüzden backend Python (FastAPI veya Django), frontend React (veri-yoğun dashboard + mevcut kasın). Tek-dil sadeliği istersen Django+HTMX; dashboard cilası + React kasın için FastAPI+React (Stack A) önde. TypeScript tek ciddi alternatif ama "ML'i zaten Python'a atacaksan backend'i de Python tut" mantığı onu ikinci sıraya iter. Not: güçlü-konvansiyonlu çerçeveler (Rails/Laravel/Django) daha tek-tip, "elle yazılmış" kod üretir; en AI-slop görünen şey jenerik Next.js+shadcn+Supabase template'idir — Stack A'da kendi sade bileşenlerinle bundan kaçınırsın.

## Akıllı Belge Okuma (eski "BELGEM" — artık Cashly modülü)

Ayrı ürün değil; Cashly'nin Faz 2-3 özelliği. İki farklı ihtiyaç, iki farklı araç:

| İhtiyaç | Araç | Neden |
|---|---|---|
| Tek belgeden alan çıkar (fatura/sözleşme → vade, tutar, gecikme faizi, iskonto) | **DSPy** (signature + ChainOfThought) | RAG gereksiz. Çıktı doğrudan alacak risk + tahmin motorunu besler. Bu asıl değer. |
| Çok belge arası soru-cevap ("X müşterisiyle hangi sözleşmede ne yazdık") | **Qdrant** vektör RAG | Stack'te zaten var, production-grade. |

**Yerel test (2026-06-29, `C:\agent-stack\rag-lab`, CPU, qwen2.5:7b + bge-m3):**
- **DSPy ✅** — düzgün ve dağınık ("doksan bin lira, iki ay sonra, yüzde bir buçuk") Türkçe metinden vade/tutar/faiz'i doğru çıkardı, saniyeler içinde. Cashly'nin "esnafın serbest yazdığı metin" senaryosuna birebir.
- **LightRAG ❌** — entity extraction CPU'da 480sn'de timeout, 0 entity/ilişki, sorulara `[no-context]`. Belge-yoğun kullanım için GPU'suz uygulanamaz. **Benimsenmedi.** GraphRAG'a gerçek ihtiyaç + GPU çıkarsa tekrar bakılır.

**Karar:** Belge okuma = DSPy (alan çıkarımı) + gerektiğinde Qdrant (çok-belge arama). LightRAG yok.
Lab konumu: `C:\agent-stack\rag-lab` (venv + `test_dspy.py`, `test_lightrag.py`). DSPy ana stack'e (FastAPI) eklenebilir — küçük bağımlılık.

## Kaynaklar
- Railway vs Render vs Fly (solo, 2026) — https://devtoolpicks.com/blog/railway-vs-render-vs-fly-io-solo-developers-2026
- SaaS MVP stack 2026 — https://www.boxsoftware.net/best-tech-stack-for-a-saas-mvp-in-2026-a-practical-guide/
- WhatsApp API TR fiyat 2026 — https://wamessage.app/whatsapp-api-fiyat-hesaplama.php
- WhatsApp sabit-fiyat alternatif (Whapi) — https://whapi.cloud/price
