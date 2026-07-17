# Sharks & Partners — Başvuru Cevapları (Cashly)

> ⚠️ **Gönderme!** Pitch deck (zorunlu) hazır olana + traction çıkana kadar TASLAK.
> Form aynı e-postayla kaldığın yerden devam ettiriyor. İngilizce doldurulacak.

## Sayfa 1
- **Email:** ustaosmanoglu.gokhan@gmail.com (otomatik)

## Sayfa 2 — General Overview

**Startup Name:** Cashly

**One line explanation:**
> AI-powered cash flow forecasting and receivables-risk tracking for Turkish SMEs: it turns accounting/Excel data into 30/60/90-day cash predictions, scores overdue-receivable risk, and sends automated weekly summaries — no bank integration required.

**Primary Industry:** FinTech (Financial Technology)

**Founding Year:** 2026

**Company Incorporation Type:** Not incorporated  *(TR sole proprietorship + Wyoming LLC in progress)*

**Home Country:** Turkey

**Geographies you operate in:** Turkey only — pre-revenue, no expansion yet.

**Company Website:** — (none yet)

**Company LinkedIn:** — (none yet)

**Company Contact:**
> Gökhan Ustaosmanoğlu — +90 541 308 6700 — Rüştübey Sokak No:6/2, Gayrettepe/Beşiktaş, İstanbul, Turkey

**Stage of the startup:** Concept Stage

**List of Founders & their background:**
> Gökhan Ustaosmanoğlu — Founder & full-stack developer. Built and launched AmazenLens (amazenlens.com), a live SaaS platform — proof he can take a product from zero to production solo. Retail operations manager at Ecrou. Hands-on technical: React, Supabase, Docker, API integrations. LinkedIn: https://www.linkedin.com/in/gokhan-ustaosmanoglu-74b36139

**Other Management Team:** None — solo founder.

**Are all founders 100% dedicated?**
> No — currently part-time. The founder still earns income from other work (retail operations at Ecrou and his own ventures) and plans to transition to full-time once Cashly reaches initial traction or pre-seed funding.

**Number of Paid Employees (incl. founders):** 1 (founder)

**Advisory board:** Not yet.

**Pitch deck:** ⚠️ **EKSİK — hazırlanacak (gönderim blokajı).** Faz roadmap'i (aşağıda) deck'in bir slaytı olur.

**Were you referred by someone in Sharks & Partners?**
> No — I discovered Sharks & Partners through a YouTube video.

---

## Pitch Deck'e girecek "Product Roadmap" slaytı (faz bölümü)

| Faz | Çıktı | Teknoloji |
|-----|-------|-----------|
| 1 — MVP (8 hafta) | Excel/CSV yükle → AI kategori → 30/60/90 nakit tahmini (senaryo bandı) → alacak risk skoru → haftalık e-posta | Claude + Prophet + LightGBM (IBM Late Payment dataset) + cash-flow UI hasadı |
| 2 — Kanal | Paraşüt/Logo export şablonu, muhasebeci çok-müşteri paneli, %25 partner programı | Multi-tenant auth |
| 3 — Derinlik | Müşteriye özel model ince ayarı, e-fatura (özel entegratör), senaryo planlama | statsforecast |
| 4 — Açılım | Cross-border modül (Amazon/Etsy satıcıları) | — |

## Sayfa 3 — Market Attractiveness

**Describe your market?**
> Target market: Turkish SMEs with 5–30 employees that work with an accountant/financial advisor but have no in-house CFO or finance team — initially in trade, e-commerce, light manufacturing and services, where receivables and cash-flow stress are frequent.
>
> Market size:
> • TAM: 3.2M+ SMEs in Turkey (SMEs ≈ 99% of all registered businesses; source: TÜİK / KOSGEB SME statistics).
> • SAM: ~500K SMEs already managed on cloud/digital pre-accounting (Paraşüt, Logo İşbaşı, etc.) — the segment with data structured enough for Cashly (founder estimate, to be validated).
> • SOM (3-yr beachhead): ~40K 5–30-employee SMEs with an active accountant relationship, reachable via the accountant partner channel.
> Method: top-down from TÜİK/KOSGEB SME counts filtered by cloud-accounting adoption; bottom-up from accountant book sizes (an accountant typically serves 30–150 SMEs).
>
> Growth: Turkish B2B SaaS & fintech adoption is growing double-digit; e-fatura/e-arşiv mandates keep pushing SMEs onto digital bookkeeping, expanding the digital addressable base each year. Turkish fintech attracted $214M of investment in 2025 (KPMG).
>
> Entry barriers: low to enter, but defensibility comes from (a) reliable ingestion of messy Turkish accounting/bank-statement formats, (b) accountant distribution relationships, and (c) a receivables-risk model that improves with proprietary payment data over time.

**Describe your Problem and Solution**
> Problem / for whom: 5–30-employee Turkish SMEs fly blind on cash. Their accountant and tools (Paraşüt, Logo, Excel) record the past; nobody forecasts next month's cash or flags which receivables will be paid late. One large customer paying 45 days late can cause a crunch the owner never saw coming. Hiring, stock and payment decisions are made on gut feel.
>
> Solution: Cashly is an AI foresight layer on top of the data SMEs already have — no bank integration, no migration. The SME or accountant uploads an Excel/CSV export and Cashly (1) AI-categorizes inflows/outflows, (2) produces a 30/60/90-day cash forecast with optimistic–pessimistic scenario bands, (3) scores every overdue invoice for late-payment risk, and (4) sends an automated weekly plain-language summary with "what to do" guidance to owner and accountant. Products: web app (dashboard, upload, forecast, risk), weekly summary engine, accountant multi-client panel (Phase 2).
>
> Proof: Concept stage. Evidence so far: (a) founder-market fit — a full-stack developer who lived this pain through retail operations at Ecrou and his own ventures, and who already shipped a live SaaS (AmazenLens), proving he can build; (b) early accountant interest — independent accountants in our network want to pilot with their SME clients; (c) technical de-risking — the receivables model can be pre-trained on public payment data (IBM Late-Payment dataset), and a real-world SME deployment of this approach is documented in academic literature (arXiv 2511.03631). Phase 0 discovery interviews are underway to convert interest into signed pilots.

**Describe Competition?**
> Top competitors:
> • Local (record-keeping): Paraşüt, Logo İşbaşı, Mikro, Dia, Bizim Hesap — strong, large user bases (Paraşüt leads cloud pre-accounting). They record and report the past; their "cash flow" is backward-looking, and none offers AI receivables-risk scoring or proactive weekly foresight.
> • Global (forecasting): Float, Dryrun, Pulse — do forecasting/scenario planning but are English-only, sit on Xero/QuickBooks (not Turkish accounting), and have no presence or localization in Turkey.
> Market share: local pre-accounting incumbents dominate bookkeeping; the forecasting + receivables-risk niche for Turkish SMEs is effectively unserved.
> Our advantages: local + predictive + AI risk in one product; accountant distribution; no-bank file-upload onboarding; Turkish-first depth (KDV, e-fatura, cari).
> Our disadvantages: pre-revenue, solo founder, no brand; incumbents own distribution and trust; we depend on accountants adopting the channel. Mitigation: position as a complementary foresight layer ("connect your Paraşüt/Excel data"), not a rip-and-replace.

**What is the exit potential in this market?**
> Comparable activity: Turkish fintech/SaaS has exit precedent — e.g. iyzico acquired by PayU (~$165M, 2019); ongoing consolidation as incumbents (Logo, etc.) acquire smaller SaaS players; $214M invested in Turkish fintech in 2025 (KPMG). [Verify exact figures before a live meeting.]
> Potential buyers for Cashly: (a) local incumbents extending into foresight — Logo, Mikro, Paraşüt's group; (b) banks/PSPs building SME value-added services; (c) global SME-fintech / accounting platforms entering MENA; (d) ERP vendors.
> Founders' exit goal: build to category leadership in Turkey, expand to MENA, and target a strategic acquisition by a local ERP/accounting incumbent or a global SME-fintech within ~5–7 years (secondary path: later-stage growth round).

**Other points — timing & regulation**
> Timing: vertical AI is now the most fundable category in Turkish VC (2025); inflation makes cash-flow management the SME survival priority; cloud pre-accounting has reached the scale that creates Cashly's data layer.
> Recent dynamics: $214M Turkish fintech investment in 2025 (KPMG); accelerating e-fatura/e-arşiv mandates pushing SMEs to digital books.
> Regulation: net positive — e-fatura/e-arşiv mandates expand the structured-data base Cashly relies on. We deliberately avoid licensed activity (no lending, no payments), so we sit outside BDDK/payment-institution licensing; main compliance surface is KVKK (data protection), addressed via proper consent, data-processing terms and VERBİS registration.

## Sayfa 4 — Business Model & Commercial Overview

**What is your business model?**
> B2B SaaS with a partner-led (B2B2B) distribution layer. We sell recurring SaaS subscriptions directly to SMEs, but the primary channel is accountants/financial advisors who resell Cashly to their SME clients for a recurring commission. So: direct B2B + accountant partner channel.

**What is your Business Growth Plan?**
> Short term (0–6 mo): Phase 0 customer discovery → MVP (8 weeks) → first 10–30 paying SMEs via accountant pilots.
> Mid term (6–18 mo): scale the accountant partner program (each accountant onboards 3–5 SMEs), reach ~300 SMEs, add Paraşüt/Logo import templates + accountant multi-client panel.
> Long term (2–5 yr): 1,000+ SMEs, e-fatura integration, scenario planning, cross-border module, MENA entry → category leadership.
> Indicative targets (see attached financial model): end of Year 1 — ~30 paying SMEs, ~₺250K ARR; end of Year 2 — ~270 SMEs, ~₺2.2M ARR, around operating break-even; end of Year 3 — ~950–1,000 SMEs, ~₺8M ARR, ~₺275K/mo operating profit. SaaS gross margin 80%+ (AI inference + cloud the main variable cost). Pre-seed valuation today (concept); targeting a seed round once post-revenue traction is proven. [Driver-based, to be validated in discovery.]

**High-level marketing & sales strategy**
> Promotion: content on LinkedIn and SME/e-commerce communities, accountant co-marketing, case studies once pilots land.
> Acquisition: primary = accountants/financial advisors (warm, trusted intro to their SME clients, 25% recurring commission); secondary = direct inbound/content + SME community groups.
> Retention: the accountant is a daily user via the multi-client panel (switching cost); the weekly automated summary keeps the SME engaged; first-month-free lowers trial friction; per-customer model accuracy improves over time (stickiness).

**What are your revenue streams? (with pricing)**
> Recurring SaaS subscriptions: Free 1st month → Starter ~₺490/mo (single SME, core forecast + risk) → Growth ~₺990/mo (multi-account, WhatsApp, priority).
> Accountant partner channel: 25% recurring revenue share (acquisition cost that unlocks volume).
> Future add-ons: e-fatura integration, scenario planning, cross-border module as premium modules. [Pricing indicative, finalized post-discovery.]

**Cost structure**
> Biggest items: (a) AI inference (Claude API) — variable, scales with usage; (b) cloud infra (Supabase/Vercel) — semi-variable; (c) accountant commissions (25%) — variable, tied to revenue; (d) founder time / future hires (engineer, growth) — fixed once hired.
> Mostly variable, low fixed → capital-light. Not capital intensive: no inventory, no hardware, and no balance-sheet risk since we don't lend or move money. MVP infra ~$50/mo.

**What technology do you use?**
> In-house: the product, forecasting pipeline and receivables-risk model. Built on proven commodity blocks — Supabase, Vercel, Claude API, Prophet/LightGBM for forecasting & risk — i.e. buy the commodity, build the differentiation. We may harvest MIT-licensed open-source UI scaffolding to accelerate the dashboard while keeping core IP in-house.
> Differentiation: (a) AI receivables-risk scoring pre-trained on public payment data to solve cold-start (works on day one); (b) robust ingestion of messy Turkish accounting/bank-statement formats; (c) Turkish-language AI summaries with KDV/e-fatura/cari logic.

**Weaknesses as a startup**
> Pre-revenue, concept stage; solo founder (part-time today); no brand or sales team yet; dependent on accountants adopting the channel; heterogeneous data-format ingestion is an engineering risk; incumbents (Paraşüt) own distribution and trust.

**Domains where you need help (beyond cash)**
> Go-to-market and accountant partnerships at scale; a B2B SaaS sales playbook; product/UX for non-technical SME owners; hiring a strong engineer; fintech/KVKK compliance guidance; and warm introductions to design-partner accountants and SMEs.

**Why are you the right startup? / USP**
> Founder-market fit: the founder lived the cash-flow pain (Ecrou retail ops and his own ventures), is a full-stack developer who already shipped a live SaaS (AmazenLens) and can build and iterate solo, and has accountant/SME network access for distribution. USP: the only Turkish-first product combining predictive cash-flow + AI receivables-risk + accountant distribution, sitting on existing data with no bank integration — local depth global tools won't match, foresight local incumbents don't offer. No patent; the moat is data (a risk model that compounds), distribution (the accountant channel), and localization depth.

## Sayfa 6 — Investment Overview

**Are you currently in an investment round? (valuation / amount / deadlines)**
> Not in a formal round yet. We are opening pre-seed conversations. No fixed valuation or target amount set — we'd rather define the round size together with the right strategic partner; the priority is smart capital plus accountant-network access over a specific number. No hard deadline; we want to move once Phase 0 discovery validates the channel.

**Cap table** *(opsiyonel dosya)*
> Clean and simple: the founder (Gökhan Ustaosmanoğlu) owns 100%. No outside investors, no SAFEs/convertibles, no debt. A one-line cap table can be provided; an ESOP pool will be created at/after pre-seed.

**Special terms for investors or employees? (ESOP, special rights)**
> None today. No ESOP established yet (solo founder). We plan a ~10% ESOP pool at/after pre-seed to attract the first engineer and a growth hire. No investor has special rights.

**Expectations from investors beyond cash?**
> Yes — and they matter as much as capital: introductions to accountants and SME design partners; B2B SaaS go-to-market and sales expertise; fintech/KVKK compliance guidance; help hiring a strong engineer; and mentorship on scaling a channel-led model.

## Sayfa 7 — Other (kapanış / ikna metni)

> Most founders show you a startup. I'm showing you a founder who has lived this exact problem and can build the answer. Through Ecrou and my own ventures, I've felt the 2 a.m. cash-flow anxiety that millions of Turkish SME owners feel every month — and as a full-stack developer who has already shipped a live SaaS (AmazenLens), Cashly is the tool I'm building because I wished it existed. It doesn't replace anyone's accountant or touch their bank; it sits on the data they already have and tells them what next month looks like before it becomes a crisis.
>
> We're early on purpose. You're seeing Cashly at concept stage — before the metrics, at the moment when conviction, not a deck full of traction, is what the opportunity rewards. The thesis is already de-risked: the global leaders (Float, Dryrun) proved the no-bank, sits-on-accounting-data model works, Turkey has no local, predictive, AI-native version of it, and the accountants I've spoken to already want to put it in front of their clients. It's capital-light, fast to validate, and built by someone who will out-work and out-care anyone in this category.
>
> I'm not just looking for a check — I'm looking for a partner. Someone who can open doors, sharpen the go-to-market, and help turn an obvious idea into the financial operating system every Turkish SME runs on. If that's you, I'd value 30 minutes.

## Açık gaplar (gönderimden önce)
1. ⚠️ **Pitch deck** (zorunlu) — yok.
2. **Telefon** — eksik rakam kontrolü (+90 5XX XXX XX XX, 10 hane).
3. **Ofis adresi** — Company Contact için gerekli.
4. Sayfa 3–7 soruları henüz haritalanmadı.
