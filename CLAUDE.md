# KOBİ Cashflow SaaS — Claude Proje Hafızası

> Geçici kod adı: **kobi-cashflow** (ürün adı Faz 0 sonrası netleşecek).
> Aday isimler: Akış / Cashly / NakitAI.

## Proje Özeti
Türkiye'deki 5-30 çalışanlı KOBİ'lere yönelik AI destekli **nakit akışı + alacak takibi SaaS**.
Banka ekstresi + (ileride) e-fatura verisinden nakit tahmini, geciken alacak risk skoru,
haftalık otomatik finansal özet, basit "ne yapmalıyım" AI önerisi.

**Hedef müşteri (ICP):** Muhasebecisi olan ama CFO'su olmayan 5-30 kişilik Türk KOBİ'si.

## Founder
Gökhan — full-stack developer (AmazenLens canlı SaaS kurucusu), perakende ops yöneticisi (Ecrou),
teknik background (Docker/Supabase/API). Solo founder, maliyet duyarlı.
Şirket: Türk şahıs şirketi + Wyoming LLC (kuruluyor).

## Ne YAPMAZ (bilinçli sınırlar)
- Ödeme işlemez · Kredi vermez (BDDK/ödeme kuruluşu lisans riskinden kaçınma)
- Muhasebe yazılımı değil · Banka API'si yok (henüz)

## Tech Stack (planlanan)
| Katman | Teknoloji |
|--------|-----------|
| Frontend | React (Lovable/Cursor ile) |
| Backend/DB | Supabase (PostgreSQL + Auth + Storage) |
| AI | Claude API (kategori + özet + tahmin) |
| Mail | Resend |
| Hosting | Vercel |
| Tahsilat (TL) | **iyzico / PayTR / Param** (Stripe DEĞİL — bkz. ANALIZ #2) |
| Maliyet | ~50$/ay |

## Fiyatlandırma
- **Başlangıç:** 990 TL/ay (3 kullanıcı, 1 hesap)
- **Büyüme:** 2.490 TL/ay (10 kullanıcı, 5 hesap, WhatsApp)
- İlk hedef: 30 ödeme yapan müşteri (~30K TL/ay)
- ⚠️ Enflasyon: yıllık revizyon / USD endeksleme gerekli (ANALIZ #8)

## Faz Planı
- **Faz 0 (bu hafta):** 10 KOBİ görüşmesi + rakip taraması (Paraşüt dahil!)
- **Faz 1 (8 hafta):** MVP — ekstre import (2-3 banka), AI kategori, 30/60/90 tahmin (bant), alacak risk, haftalık mail
- **Faz 2 (4 ay):** 30 müşteri — muhasebeci partner programı (%25 komisyon), LinkedIn içerik
  - **Akıllı Belge Okuma v1** (eski "BELGEM" fikri, artık Cashly özelliği): fatura/sözleşme yükle → DSPy ile vade/tutar/gecikme faizi çıkar → **alacak risk + tahmin motorunu besle.** RAG GEREKMEZ (tek belgeden alan çıkarımı). Bkz. TEKNIK-MIMARI.md.
- **Faz 3 (12 ay):** 300 müşteri + seed round, e-fatura (özel entegratör), Logo/Mikro CSV import
  - **Akıllı Belge Okuma v2:** çok-belge soru-cevap ("bu müşteriyle hangi sözleşmede ne yazdık") → **Qdrant** vektör RAG (LightRAG/GraphRAG DEĞİL — CPU'da timeout, bkz. test 2026-06-29).
- **Faz 4 (24 ay):** Cross-border modül + 1000 müşteri

## ⚠️ Düzeltilmiş Varsayımlar / Riskler (detay: ANALIZ.md)
| # | Konu | Düzeltme |
|---|------|----------|
| 1 | Rakip | Gerçek rakip **Paraşüt** (+ Logo İşbaşı, Mikro). Float/Pulse/Fiskl TR'de yok. |
| 2 | Tahsilat | TR'den TL = **iyzico/PayTR**, Stripe değil. |
| 3 | e-Fatura | GİB ücretsiz API vermez → **özel entegratör** (Foriba/Uyumsoft/Nilvera). |
| 4 | Asıl iş | **Banka ekstre parsing** (her banka farklı format) — AI kategorizasyon değil. MVP'de 3-4 banka. |
| 5 | WhatsApp | MVP'de yok (Meta onayı+BSP gerekir) → önce e-posta. |
| 6 | Tahmin | Nokta değil **senaryo/aralık** sun (güven riski). |
| 7 | KVKK | Finansal veri işliyorsun → KVKK kapsamında (aydınlatma+VERBİS). |
| 8 | Fiyat | TL + enflasyon → endeksleme şart. |

## Önemli Notlar
- **Muhasebeci kanalı** stratejinin kalbi: düşük CAC + güven transferi + düşük churn.
- Konumlandırma sorusu: "Paraşüt'e karşı farkım ne?" → AI tahmin + alacak risk + otomatik özet.
- Çalışma stili: önce çalışır sonra güzelleşir. Türkçe, direkt, pratik.

## Araştırma Bulguları (2026-06-28)
- **Kapsam güncellendi:** GİB/banka API/Stripe YOK. Veri = Excel/CSV/muhasebeci export. İlk ay ücretsiz, sonra aylık.
- **Kritik bulgu:** Float/Pulse/Dryrun da bankaya bağlanmıyor — muhasebe verisi üstüne oturuyor. "Bankasız" model = dünya liderlerinin modeli. ✅
- **Konumlandırma:** Paraşüt'ün rakibi değil ÜSTÜ — "verini bağla, geleceğini+riskini gösterelim". TR'de gelecek-bakışlı AI+alacak risk boşluğu var (herkes geçmiş raporluyor).
- **Fork hedefi:** `gabedossantos/cash-flow` (MIT, Next.js+Prisma, Monte Carlo senaryo hazır) = MVP iskeleti.
- **AI:** Prophet (MVP) → statsforecast. Alacak riski: IBM Late Payment dataset (Kaggle) + arXiv 2511.03631 reçetesi (soğuk başlangıç).
- ⚠️ **Lisans:** MIT/Apache=serbest; Firefly III=AGPL (SaaS'a kod katma!), Akaunting=GPL. Fikir çal, kod değil.
- **Fiyat bandı:** global $29–50/ay; TR 490–990 TL/ay savunulabilir.

## Dosyalar
- `CONTEXT.md` — yeni Claude oturumuna yapıştırılacak context belgesi
- `ANALIZ.md` — tam eleştirel analiz + sahaya çıkmadan aksiyon listesi
- `RAKIP-ARASTIRMA.md` — global/TR rakip benchmark + forklanabilir açık kaynak + AI motoru
- `CLAUDE.md` — bu dosya (proje hafızası)
