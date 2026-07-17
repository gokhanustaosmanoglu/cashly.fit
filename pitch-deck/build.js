const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const FA = require("react-icons/fa");

// ---------- palette ----------
const DARK = "0A2E36", DARK2 = "12404B", MINT = "02C39A", MINTLT = "8FE3CE";
const GOLD = "F2B705", INK = "16242B", MUTE = "5E7079", WHITE = "FFFFFF";
const CARD = "F3F7F6", MINTCARD = "E7F6F1";
const HFONT = "Calibri", BFONT = "Calibri";
const mkShadow = () => ({ type: "outer", color: "0A2E36", blur: 9, offset: 3, angle: 90, opacity: 0.12 });

function renderIconSvg(C, color, size = 256) {
  return ReactDOMServer.renderToStaticMarkup(React.createElement(C, { color, size: String(size) }));
}
async function iconPng(C, color = "#02C39A", size = 256) {
  const svg = renderIconSvg(C, color, size);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

// ---------- content ----------
function tr() { return makeContent("tr"); }
function en() { return makeContent("en"); }

function makeContent(lang) {
  const T = lang === "tr";
  return {
    lang,
    file: T ? "Cashly-Pitch-Deck-TR.pptx" : "Cashly-Pitch-Deck-EN.pptx",
    cover: {
      titleBig: T ? "KOBİ'ler için nakit akışı öngörüsü." : "Cash flow foresight for SMEs.",
      subA: T ? "Türk KOBİ'leri için yapay zekâ destekli nakit akışı tahmini ve alacak-risk skorlaması. "
               : "AI cash-flow forecasting and receivables-risk scoring for Turkish SMEs. ",
      subB: T ? "Banka entegrasyonu gerekmez." : "No bank integration required.",
      founder: "Gökhan Ustaosmanoğlu",
      loc: T ? "Kurucu  ·  İstanbul, Türkiye" : "Founder  ·  Istanbul, Turkey",
      stageA: T ? "Pre-seed  ·  Konsept aşaması" : "Pre-seed  ·  Concept stage",
      stageB: "2026",
    },
    s2: {
      kicker: T ? "Problem" : "The problem",
      title: T ? "KOBİ'lerin muhasebecisi var, CFO'su yok" : "SMEs have an accountant, not a CFO",
      intro: T ? "Dünya genelinde küçük işletmeleri batıran şey çoğu zaman kâr ya da ürün değil, nakit akışıdır. Türk KOBİ'leri de farklı değil: dünün rakamlarıyla yönetiliyor ve sorunu ancak krize dönünce fark ediyorlar."
               : "Worldwide, more small businesses fail from cash flow than from weak profit or a bad product. Turkish SMEs are no exception: they run on yesterday's numbers and only see the problem once it becomes a crisis.",
      cards: [
        ["eyeslash", T ? "Geleceğe kör" : "Blind to the future",
          T ? "Ön muhasebe (Paraşüt, Logo) olanı gösterir, 30/60/90 günlük nakit tablosunu değil."
            : "Pre-accounting tools (Paraşüt, Logo) show what already happened, not the 30/60/90-day cash picture."],
        ["clock", T ? "Geç ödemeler vurur" : "Late payments bite",
          T ? "Tek bir büyük müşteri 45 gün geç ödediğinde, sahibin hiç görmediği bir nakit krizi çıkar."
            : "One large customer paying 45 days late can trigger a cash crunch the owner never saw coming."],
        ["warn", T ? "Sezgiyle karar" : "Decisions by gut",
          T ? "İşe alım, stok ve ödeme hep hisle kararlaştırılır; erken uyarı ya da senaryo görünümü yok."
            : "Hiring, stock and payments get decided on feel, with no early-warning system or scenario view."],
      ],
      footA: T ? "Yüksek enflasyonda " : "In high inflation, ",
      footB: T ? "nakit açığı hızla krize dönüşüyor; çoğu işletme sahibi bunu hâlâ Excel ve sezgiyle yönetiyor."
               : "a cash gap turns into a crisis fast, and most owners still manage it on spreadsheets and gut feel.",
    },
    s3: {
      kicker: T ? "Çözüm" : "The solution",
      title: T ? "Cashly muhasebe verisini öngörüye çevirir" : "Cashly turns accounting data into foresight",
      intro: T ? "Muhasebecinden gelen Excel veya CSV'yi yükle, gerisini Cashly yapar. Banka girişi yok, entegrasyon yok."
               : "Upload an Excel or CSV export from your accountant and Cashly does the rest. No bank login, no integration project.",
      rows: [
        ["chart", T ? "Nakit akışı tahmini" : "Cash-flow forecast",
          T ? "İyimser ve kötümser senaryo bantlarıyla 30/60/90 günlük projeksiyon, tek kırılgan sayı değil."
            : "30/60/90-day projections with optimistic and pessimistic scenario bands, not a single fragile number."],
        ["shield", T ? "Alacak risk skoru" : "Receivables risk score",
          T ? "Her geciken fatura geç-ödeme riskine göre puanlanır, sahibi önce doğru alacağı kovalar."
            : "Every overdue invoice gets a late-payment risk score, so owners chase the right collections first."],
        ["mail", T ? "Otomatik haftalık özet" : "Automated weekly summary",
          T ? "Her hafta sade bir e-posta: nakit nereye gidiyor ve ne yapmalı, hem sahibi hem muhasebeci için."
            : "A plain-language email every week: where cash is heading and what to do, for both the owner and the accountant."],
      ],
    },
    s4: {
      kicker: T ? "Nasıl çalışır" : "How it works",
      title: T ? "Tablodan karara, dakikalar içinde" : "From spreadsheet to decision in minutes",
      steps: [
        ["upload", T ? "1 · Yükle" : "1 · Upload", T ? "Paraşüt, Logo ya da banka ekstresinden Excel/CSV. Sürükle bırak." : "Excel or CSV export from Paraşüt, Logo or the bank statement. Drag and drop."],
        ["robot", T ? "2 · YZ kategorize eder" : "2 · AI categorizes", T ? "Claude gelir ve giderleri sınıflar, veriyi otomatik temizler." : "Claude classifies inflows and outflows and cleans the data automatically."],
        ["chart", T ? "3 · Tahmin" : "3 · Forecast", T ? "Senaryo bantlı 30/60/90 günlük nakit projeksiyonu, ayrıca alacak risk skoru." : "30/60/90-day cash projection with scenario bands, plus receivables risk scoring."],
        ["mail", T ? "4 · Aksiyon" : "4 · Act", T ? "Sahibi ve muhasebeciye haftalık özet ve 'ne yapmalı' rehberi." : "Weekly summary and 'what to do' guidance to the owner and accountant."],
      ],
      wedgeA: T ? "Kama:  " : "The wedge:  ",
      wedgeB: T ? "muhasebecinin verisinin üzerine oturuyoruz, Float ve Dryrun'ın küresel modeliyle aynı, yani kurulum bir dosya yüklemesi, entegrasyon projesi değil."
               : "we sit on top of the accountant's data, the same way Float and Dryrun work globally, so onboarding is a file upload, not an integration project.",
    },
    s5: {
      kicker: T ? "Neden şimdi" : "Why now",
      title: T ? "Neden tam şimdi" : "Why 2026 is the moment",
      cards: [
        ["bolt", T ? "Dikey YZ fonlanıyor" : "Vertical AI is fundable",
          T ? "2025'te YZ, Türk girişim yatırımının en aktif dikeyiydi. Yatırımcı artık jenerik değil, sektöre özel YZ'yi destekliyor."
            : "AI was the most active vertical in Turkish VC in 2025. Investors now back industry-specific AI, not generic tools."],
        ["money", T ? "Nakit baskısı akut" : "Cash stress is acute",
          T ? "Yüksek enflasyon, nakit akışı yönetimini her Türk KOBİ'si için hayatta kalma önceliği yapıyor."
            : "High inflation makes cash-flow management the survival priority for every Turkish SME."],
        ["layers", T ? "Veri katmanı oluştu" : "The data layer exists",
          T ? "Bulut ön muhasebe (Paraşüt, Logo İşbaşı) yaygınlaştı; Cashly'nin üzerine oturduğu yapılı veriyi yarattı."
            : "Cloud pre-accounting (Paraşüt, Logo İşbaşı) is now mainstream, which creates the structured data Cashly sits on."],
      ],
      statBig: "$214M",
      statRest: T ? "  2025'te Türk fintech yatırımı (KPMG). Sermaye tam bu kategoriye akıyor." : "  raised by Turkish fintech in 2025 (KPMG). Capital is flowing to exactly this category.",
    },
    s6: {
      kicker: T ? "Pazar" : "Market",
      title: T ? "Büyük, hizmet görmemiş ve dijitalleşiyor" : "Large, underserved, and digitizing",
      cards: [
        ["3.2M+", "TAM", T ? "Türkiye'deki KOBİ, tüm kayıtlı işletmelerin %99'undan fazlası." : "SMEs in Turkey, over 99% of all registered businesses."],
        ["~500K", "SAM", T ? "Hâlihazırda bulut/dijital ön muhasebe ile yönetilen KOBİ (tah.)." : "SMEs already managed on cloud or digital pre-accounting (est.)."],
        ["~40K", "SOM", T ? "5-30 çalışanlı ve aktif muhasebecisi olan KOBİ. Köprübaşımız (tah.)." : "SMEs with 5 to 30 employees and an active accountant. Our beachhead (est.)."],
      ],
      note: T ? "Huni rakamları ekran için kurucu tahminidir, Faz 0 müşteri keşfinde doğrulanacak." : "Funnel figures are founder estimates for screening, to be validated in Phase 0 customer discovery.",
    },
    s7: {
      kicker: T ? "Rekabet" : "Competition",
      title: T ? "Herkes geçmişi kaydeder. Biz geleceği tahmin ederiz." : "Everyone records the past. We predict the future.",
      cols: ["Paraşüt / Logo", "Float / Dryrun", "Cashly"],
      yes: T ? "Var" : "Yes", no: "✕", partial: T ? "Kısmen" : "Partial",
      rows: [
        [T ? "Türk pazarı & KDV" : "Turkish market & KDV", "Y", "N", "Y"],
        [T ? "Gelecek nakit tahmini" : "Future cash forecast", "N", "Y", "Y"],
        [T ? "YZ alacak risk skoru" : "AI receivables risk score", "N", "N", "Y"],
        [T ? "Otomatik haftalık özet" : "Automated weekly summary", "P", "N", "Y"],
        [T ? "Muhasebeci partner kanalı" : "Accountant partner channel", "P", "N", "Y"],
        [T ? "Banka entegrasyonu gerekmez" : "No bank integration needed", "Y", "Y", "Y"],
      ],
      footA: T ? "Cashly = yerel (Paraşüt) + tahminsel (Dryrun) + YZ risk. " : "Cashly = local (Paraşüt) + predictive (Dryrun) + AI risk. ",
      footB: T ? "Paraşüt'le rekabet etmiyoruz; üzerine bir öngörü katmanı koyuyoruz." : "We don't compete with Paraşüt. We add a foresight layer on top of it.",
    },
    s8: {
      kicker: T ? "Neden kazanırız" : "Why we win",
      title: T ? "Büyüyen avantajlar" : "Advantages that compound",
      rows: [
        ["robot", T ? "YZ risk, soğuk başlangıç çözüldü" : "AI risk, cold-start solved",
          T ? "Alacak modelini kamuya açık ödeme verisiyle (IBM Late-Payment) önceden eğitiriz, böylece risk skoru ilk günden, müşterinin geçmişi olmadan çalışır. Zamanla müşteriye özel keskinleşir."
            : "We pre-train the receivables model on public payment data (IBM Late-Payment), so risk scoring works on day one, before a customer has any history. It sharpens per customer over time."],
        ["hands", T ? "Muhasebeci dağıtımı" : "Accountant distribution",
          T ? "Muhasebeciler KOBİ müşterilerine %25 tekrarlı komisyonla satar. Düşük CAC, anında güven; muhasebeci günlük kullanıcı olur ve churn düşük kalır."
            : "Accountants resell to their SME clients for a 25% recurring cut. Low CAC, instant trust, and the accountant becomes the daily user, which keeps churn low."],
        ["globe", T ? "Türkçe-öncelikli inşa" : "Built Turkish-first",
          T ? "KDV, e-fatura mantığı, cari hesaplar ve Türkçe YZ özetleri: küresel araçların yerelleştirmeyeceği derinlik, ayrıca MENA açılımının temeli."
            : "KDV, e-fatura logic, cari accounts and Turkish-language AI summaries: depth global tools won't localize for, plus a base for MENA expansion."],
      ],
    },
    s9: {
      kicker: T ? "Pazara çıkış" : "Go-to-market",
      title: T ? "Kanal, muhasebecidir" : "The accountant is the channel",
      leftTitle: T ? "Mekanizma" : "The motion",
      leftBullets: T ? [
        "Muhasebeci ve mali müşavirleri partner yap.",
        "Onlar KOBİ müşterilerini dahil eder (başta 3-5 adet).",
        "%25 tekrarlı komisyon; onlar kazanır, biz büyürüz.",
        "Muhasebeci paneli günlük kullanır → düşük churn.",
      ] : [
        "Sign accountants & financial advisors as partners.",
        "They onboard their SME clients (3-5 each to start).",
        "25% recurring commission, so they earn as we grow.",
        "Accountant uses the dashboard daily → low churn.",
      ],
      rKicker: T ? "ERKEN SİNYAL" : "EARLY SIGNAL",
      rTitle: T ? "Muhasebeciler şimdiden istiyor" : "Accountants are already asking for it",
      rBody: T ? "Ağımızdaki bağımsız muhasebeciler, Cashly'yi KOBİ müşterileriyle pilot yapmak istiyor. Bu, tek satır üretim kodu yazmadan kanalı doğruluyor."
               : "Independent accountants in our network want to pilot Cashly with their SME clients. That validates the channel before we ship a line of production code.",
      rTag: T ? "Faz 0 keşfi sürüyor" : "Phase 0 discovery underway",
    },
    s10: {
      kicker: T ? "İş modeli" : "Business model",
      title: T ? "Basit SaaS + kanal kaldıracı" : "Simple SaaS + channel leverage",
      tiers: [
        [T ? "Ücretsiz" : "Free", T ? "1. ay" : "1st month", T ? "Tam erişim, risksiz dene." : "Full access, zero risk to try.", false],
        ["Starter", "₺490/ay", T ? "Tek KOBİ, temel tahmin + risk." : "Single SME, core forecast + risk.", false],
        ["Growth", "₺990/ay", T ? "Çok hesap, WhatsApp, öncelik." : "Multi-account, WhatsApp, priority.", true],
        ["Partner", T ? "%25 gelir payı" : "25% rev-share", T ? "Muhasebeci çok-müşteri paneli." : "Accountants' multi-client dashboard.", false],
      ],
      footA: T ? "İlk ay ücretsiz → kazan. Muhasebeci gelir paylaşımı → ölçekle. " : "First month free → land. Accountant rev-share → scale. ",
      footB: T ? "Gösterge fiyat; keşif sonrası kesinleşecek." : "Indicative pricing; to be finalized post-discovery.",
    },
    s11: {
      kicker: T ? "Yol haritası" : "Roadmap",
      title: T ? "MVP'den kategori liderliğine" : "From MVP to category leader",
      phases: [
        ["P1", T ? "MVP: 8 hafta" : "MVP in 8 weeks", T ? "Excel yükleme, YZ kategori, 30/60/90 tahmin, alacak risk, haftalık e-posta." : "Excel upload, AI categorize, 30/60/90 forecast, receivables risk, weekly email."],
        ["P2", T ? "Kanal" : "Channel", T ? "Paraşüt/Logo içe aktarma şablonları, muhasebeci çok-müşteri paneli, partner programı." : "Paraşüt/Logo import templates, accountant multi-client panel, partner program."],
        ["P3", T ? "Derinlik" : "Depth", T ? "Müşteriye özel model ayarı, e-fatura (özel entegratör), senaryo planlama." : "Per-customer model tuning, e-fatura via integrator, scenario planning."],
        ["P4", T ? "Açılım" : "Expansion", T ? "Cross-border modül (Amazon/Etsy satıcıları), MENA pazarına giriş." : "Cross-border module (Amazon/Etsy sellers), MENA market entry."],
      ],
      note: T ? "Buradayız → Faz 1 inşadan önce Faz 0 (müşteri keşfi)." : "We are here → Phase 0 (customer discovery) before Phase 1 build.",
    },
    s12: {
      kicker: T ? "Ekip" : "Team",
      title: T ? "Founder-market fit, klavyenin başında" : "Founder-market fit, hands on keyboard",
      name: "Gökhan Ustaosmanoğlu",
      role: T ? "Kurucu & Full-Stack Geliştirici" : "Founder & Full-Stack Developer",
      bio: [
        ["robot", T ? "Ürün çıkarır" : "Ships product",
          T ? "AmazenLens'i (amazenlens.com) kurup canlıya aldı. Bir ürünü sıfırdan üretime tek başına taşıyabildiğinin kanıtı. Stack: React, Supabase, Docker, API'ler."
            : "Built and launched AmazenLens (amazenlens.com), a live SaaS platform. Proof he can take a product from zero to production solo. Stack: React, Supabase, Docker, APIs."],
        ["money", T ? "Sorunu yaşadı" : "Lived the problem",
          T ? "Ecrou'da perakende operasyonlarını yönetti ve kendi girişimlerini kuruyor, KOBİ nakit acısını birinci elden hissetti."
            : "Managed retail operations at Ecrou and builds his own ventures, so he felt SME cash-flow pain first-hand."],
        ["hands", T ? "Kanal erişimi" : "Channel access",
          T ? "Muhasebeciler, tedarikçiler ve KOBİ operatörleriyle mevcut ilişkiler: Cashly'nin ihtiyaç duyduğu tam dağıtım."
            : "Existing relationships with accountants, suppliers and SME operators: the exact distribution Cashly needs."],
      ],
      foot: T ? "Bugün solo; bir mühendis ve bir büyüme/iş geliştirme işe almak için yatırım alıyor." : "Solo today, raising to add an engineer and a growth or partnerships hire.",
    },
    s13: {
      kicker: T ? "Vizyon" : "Vision",
      titleA: T ? "Türk KOBİ'leri için\n" : "The financial operating system\n",
      titleB: T ? "finansal işletim sistemi " : "for Turkish SMEs ",
      titleC: T ? "→ MENA." : "→ MENA.",
      sub: T ? "Nakit akışı öngörüsüyle başla. Her KOBİ'nin günlük yaşadığı finansal beyne dönüş." : "Start with cash-flow foresight. Expand into the day-to-day financial brain every SME runs on.",
      askKicker: T ? "TALEP" : "THE ASK",
      askTitle: T ? "Pre-seed görüşmesi ve stratejik partner arıyoruz" : "Seeking a pre-seed conversation and strategic partners",
      askBody: T ? "MVP'yi çıkarmak ve ilk 30 ödeyen KOBİ'yi kazanmak için sermaye ve muhasebeci-ağı erişimi. Yatırım tutarı birlikte belirlenecek."
                 : "Capital and accountant-network access to ship the MVP and land the first 30 paying SMEs. Investment amount to be defined together.",
      contactName: "Gökhan Ustaosmanoğlu",
      contactLine: "+90 541 308 6700  ·  linkedin.com/in/gokhan-ustaosmanoglu-74b36139",
    },
    appendix: {
      kicker: T ? "EK · BAŞVURU SORU-CEVAP" : "APPENDIX · SCREENING Q&A",
      items: [
        { q: T ? "Pazar & büyüklük" : "Market & size", blocks: [
          [T ? "Hedef pazar" : "Target market", T ? "5-30 çalışanlı, muhasebecisi olan ama CFO'su olmayan Türk KOBİ'leri." : "Turkish SMEs with 5 to 30 employees, an accountant but no CFO."],
          [T ? "Büyüklük (TAM/SAM/SOM)" : "Size (TAM/SAM/SOM)", T ? "TAM 3.2M+ KOBİ (TÜİK/KOSGEB) · SAM ~500K bulut muhasebe · SOM ~40K aktif muhasebeci." : "TAM 3.2M+ SMEs (TÜİK/KOSGEB) · SAM ~500K on cloud accounting · SOM ~40K with an active accountant."],
          [T ? "Büyüme" : "Growth", T ? "Çift haneli SaaS/fintech benimsenmesi; e-fatura zorunlulukları; 2025'te $214M TR fintech yatırımı (KPMG)." : "Double-digit SaaS/fintech adoption; e-fatura mandates; $214M into TR fintech in 2025 (KPMG)."],
        ]},
        { q: T ? "Problem, çözüm & rekabet" : "Problem, solution & competition", blocks: [
          [T ? "Problem" : "Problem", T ? "KOBİ'ler nakit konusunda kör uçuyor. Araçları sadece geçmişi gösteriyor; oysa tek bir geç ödeme bile işi krize sokabiliyor." : "SMEs fly blind on cash. Their tools only show the past, so one late payment can tip the business into a crisis."],
          [T ? "Çözüm" : "Solution", T ? "Mevcut veride YZ öngörüsü, bankasız: yükle → kategorize → 30/60/90 tahmin (bant) → alacak risk → haftalık özet." : "AI foresight on existing data, no bank: upload → categorize → 30/60/90 forecast (bands) → receivables risk → weekly summary."],
          [T ? "Rekabet" : "Competition", T ? "Paraşüt/Logo geçmişi kaydeder; Float/Dryrun İngilizce, TR'de yok. Cashly = yerel + tahminsel + YZ risk; rakip değil, üst katman." : "Paraşüt/Logo record the past; Float/Dryrun are English-only, not in Turkey. Cashly = local + predictive + AI risk; a layer on top, not a replacement."],
        ]},
        { q: T ? "İş modeli & birim ekonomisi" : "Business model & unit economics", blocks: [
          [T ? "Model" : "Model", T ? "B2B SaaS + muhasebeci partner kanalı (%25 gelir payı)." : "B2B SaaS + accountant partner channel (25% rev-share)."],
          [T ? "Fiyat" : "Pricing", T ? "1. ay ücretsiz → Starter ₺490 → Growth ₺990; partner %25." : "1st month free → Starter ₺490 → Growth ₺990; partner 25%."],
          [T ? "Maliyet" : "Costs", T ? "Sermaye-hafif; YZ + bulut değişken; MVP altyapı ~$50/ay; stok/donanım/kredi yok." : "Capital-light; AI + cloud variable; ~$50/mo MVP infra; no inventory/hardware/lending."],
        ]},
        { q: T ? "Finansallar & pazara çıkış" : "Financials & go-to-market", blocks: [
          [T ? "Hedefler" : "Targets", T ? "Y1 ~30 KOBİ / ₺252K ARR · Y2 ~270 / ₺2.2M (başa baş) · Y3 ~950-1.000 / ₺8.2M, ~₺275K/ay kâr." : "Y1 ~30 SMEs / ₺252K ARR · Y2 ~270 / ₺2.2M (break-even) · Y3 ~950-1,000 / ₺8.2M, ~₺275K/mo profit."],
          [T ? "Marj" : "Margin", T ? "SaaS brüt marj %80+." : "SaaS gross margin 80%+."],
          [T ? "Pazara çıkış" : "GTM", T ? "Muhasebeci müşterisine satar (sıcak, düşük CAC, düşük churn). Erken muhasebeci pilot ilgisi mevcut." : "Accountants resell to clients (warm, low CAC, low churn). Early accountant pilot interest exists."],
        ]},
        { q: T ? "Ekip, talep & neden şimdi" : "Team, ask & why now", blocks: [
          [T ? "Ekip" : "Team", T ? "Solo full-stack geliştirici; AmazenLens'i (canlı SaaS) kurdu; Ecrou perakende ops; mühendis + büyüme için yatırım alıyor." : "Solo full-stack developer; built AmazenLens (live SaaS); Ecrou retail ops; raising to add engineer + growth."],
          [T ? "Talep" : "Ask", T ? "Pre-seed görüşmesi + stratejik partner; sermaye + muhasebeci-ağı; tutar birlikte." : "Pre-seed conversation + strategic partners; capital + accountant-network access; amount defined together."],
          [T ? "Neden şimdi" : "Why now", T ? "Dikey YZ fonlanabilir; enflasyon nakdi hayatta-kalma metriği yapar; bulut ön muhasebe = veri katmanı." : "Vertical AI is fundable; inflation makes cash flow a survival metric; cloud pre-accounting = the data layer."],
        ]},
      ],
    },
  };
}

// ---------- deck builder ----------
function makeDeck(pres, L, I) {
  const W = 13.333, H = 7.5, M = 0.7;
  function lightHeader(s, kicker, title) {
    s.addText(kicker.toUpperCase(), { x: M, y: 0.5, w: 12, h: 0.3, fontFace: HFONT, fontSize: 12, bold: true, color: MINT, charSpacing: 3, margin: 0 });
    s.addText(title, { x: M, y: 0.78, w: 12, h: 0.7, fontFace: HFONT, fontSize: 30, bold: true, color: INK, margin: 0 });
  }
  function pageNum(s, n) {
    s.addText(String(n).padStart(2, "0"), { x: W - 1.1, y: H - 0.5, w: 0.6, h: 0.3, fontFace: BFONT, fontSize: 10, color: MUTE, align: "right", margin: 0 });
    s.addText("Cashly", { x: M, y: H - 0.5, w: 2, h: 0.3, fontFace: BFONT, fontSize: 10, bold: true, color: MUTE, margin: 0 });
  }
  function iconChip(s, key, x, y, d = 0.62, bg = MINTCARD, variant = "") {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg } });
    const p = d * 0.27;
    s.addImage({ data: I[key + variant], x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p });
  }

  // 1 COVER
  let s = pres.addSlide(); s.background = { color: DARK };
  s.addShape(pres.shapes.OVAL, { x: W - 4.2, y: -2.2, w: 6, h: 6, fill: { color: DARK2 } });
  s.addShape(pres.shapes.OVAL, { x: W - 2.0, y: H - 2.4, w: 3.4, h: 3.4, fill: { color: "0E353F" } });
  s.addShape(pres.shapes.OVAL, { x: M, y: 1.5, w: 0.5, h: 0.5, fill: { color: MINT } });
  s.addImage({ data: I.chart_dark, x: M + 0.13, y: 1.63, w: 0.24, h: 0.24 });
  s.addText("CASHLY", { x: M + 0.65, y: 1.48, w: 5, h: 0.55, fontFace: HFONT, fontSize: 26, bold: true, color: WHITE, charSpacing: 2, margin: 0 });
  s.addText(L.cover.titleBig, { x: M, y: 2.45, w: 11.5, h: 1.4, fontFace: HFONT, fontSize: 40, bold: true, color: WHITE, margin: 0 });
  s.addText([{ text: L.cover.subA, options: { color: "C9DCD9" } }, { text: L.cover.subB, options: { color: MINTLT, bold: true } }],
    { x: M, y: 4.0, w: 10.8, h: 0.9, fontFace: BFONT, fontSize: 18, margin: 0 });
  s.addText([{ text: L.cover.founder, options: { bold: true, color: WHITE, breakLine: true } }, { text: L.cover.loc, options: { color: "9FB6B2" } }],
    { x: M, y: 6.0, w: 6, h: 0.8, fontFace: BFONT, fontSize: 13, margin: 0, lineSpacingMultiple: 1.1 });
  s.addText([{ text: L.cover.stageA, options: { color: MINT, bold: true, breakLine: true } }, { text: L.cover.stageB, options: { color: "9FB6B2" } }],
    { x: W - 3.6, y: 6.0, w: 2.9, h: 0.8, fontFace: BFONT, fontSize: 13, align: "right", margin: 0, lineSpacingMultiple: 1.1 });

  // 2 PROBLEM
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s2.kicker, L.s2.title);
  s.addText(L.s2.intro, { x: M, y: 1.55, w: 11.9, h: 0.7, fontFace: BFONT, fontSize: 15, color: MUTE, margin: 0 });
  { let px = M; const pw = (W - 2 * M - 2 * 0.4) / 3;
    L.s2.cards.forEach(([ic, t, d]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: 2.5, w: pw, h: 2.7, fill: { color: CARD }, rectRadius: 0.1, shadow: mkShadow() });
      iconChip(s, ic, px + 0.35, 2.85, 0.66, WHITE);
      s.addText(t, { x: px + 0.35, y: 3.65, w: pw - 0.7, h: 0.4, fontFace: HFONT, fontSize: 17, bold: true, color: INK, margin: 0 });
      s.addText(d, { x: px + 0.35, y: 4.1, w: pw - 0.7, h: 1.0, fontFace: BFONT, fontSize: 12.5, color: MUTE, margin: 0 });
      px += pw + 0.4;
    }); }
  s.addText([{ text: L.s2.footA, options: { bold: true, color: MINT } }, { text: L.s2.footB, options: { color: INK } }],
    { x: M, y: 5.65, w: 11.9, h: 0.6, fontFace: BFONT, fontSize: 15, italic: true, margin: 0 });
  pageNum(s, 2);

  // 3 SOLUTION
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s3.kicker, L.s3.title);
  s.addText(L.s3.intro, { x: M, y: 1.55, w: 11.9, h: 0.6, fontFace: BFONT, fontSize: 15, color: MUTE, margin: 0 });
  { let sy = 2.5;
    L.s3.rows.forEach(([ic, t, d]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: sy, w: W - 2 * M, h: 1.25, fill: { color: CARD }, rectRadius: 0.08, shadow: mkShadow() });
      iconChip(s, ic, M + 0.35, sy + 0.3, 0.66, WHITE);
      s.addText(t, { x: M + 1.3, y: sy + 0.22, w: 4.4, h: 0.8, fontFace: HFONT, fontSize: 18, bold: true, color: INK, valign: "middle", margin: 0 });
      s.addText(d, { x: M + 5.9, y: sy + 0.18, w: W - 2 * M - 6.2, h: 0.9, fontFace: BFONT, fontSize: 13, color: MUTE, valign: "middle", margin: 0 });
      sy += 1.45;
    }); }
  pageNum(s, 3);

  // 4 HOW
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s4.kicker, L.s4.title);
  { let hx = M; const hw = (W - 2 * M - 3 * 0.35) / 4;
    L.s4.steps.forEach(([ic, t, d], idx) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: hx, y: 2.5, w: hw, h: 3.0, fill: { color: idx % 2 ? MINTCARD : CARD }, rectRadius: 0.1, shadow: mkShadow() });
      iconChip(s, ic, hx + 0.3, 2.8, 0.66, WHITE);
      s.addText(t, { x: hx + 0.3, y: 3.6, w: hw - 0.6, h: 0.4, fontFace: HFONT, fontSize: 16, bold: true, color: INK, margin: 0 });
      s.addText(d, { x: hx + 0.3, y: 4.05, w: hw - 0.6, h: 1.3, fontFace: BFONT, fontSize: 12, color: MUTE, margin: 0 });
      if (idx < 3) s.addText("›", { x: hx + hw - 0.05, y: 3.6, w: 0.4, h: 0.6, fontFace: HFONT, fontSize: 30, bold: true, color: MINT, align: "center", margin: 0 });
      hx += hw + 0.35;
    }); }
  s.addText([{ text: L.s4.wedgeA, options: { bold: true, color: MINT } }, { text: L.s4.wedgeB, options: { color: INK } }],
    { x: M, y: 5.9, w: 11.95, h: 0.7, fontFace: BFONT, fontSize: 13.5, italic: true, margin: 0 });
  pageNum(s, 4);

  // 5 WHY NOW
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s5.kicker, L.s5.title);
  { let nx = M; const nw = (W - 2 * M - 2 * 0.4) / 3;
    L.s5.cards.forEach(([ic, t, d]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: nx, y: 2.5, w: nw, h: 2.9, fill: { color: CARD }, rectRadius: 0.1, shadow: mkShadow() });
      iconChip(s, ic, nx + 0.35, 2.85, 0.66, WHITE);
      s.addText(t, { x: nx + 0.35, y: 3.65, w: nw - 0.7, h: 0.7, fontFace: HFONT, fontSize: 16.5, bold: true, color: INK, margin: 0 });
      s.addText(d, { x: nx + 0.35, y: 4.3, w: nw - 0.7, h: 1.0, fontFace: BFONT, fontSize: 12.5, color: MUTE, margin: 0 });
      nx += nw + 0.4;
    }); }
  s.addText([{ text: L.s5.statBig, options: { bold: true, color: MINT, fontSize: 20 } }, { text: L.s5.statRest, options: { color: INK, fontSize: 14 } }],
    { x: M, y: 5.75, w: 11.95, h: 0.5, fontFace: BFONT, italic: true, margin: 0 });
  pageNum(s, 5);

  // 6 MARKET
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s6.kicker, L.s6.title);
  { let mx = M; const mw = (W - 2 * M - 2 * 0.4) / 3;
    L.s6.cards.forEach(([big, tag, d], idx) => {
      const dark = idx === 0;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: mx, y: 2.5, w: mw, h: 2.9, fill: { color: dark ? DARK : CARD }, rectRadius: 0.1, shadow: mkShadow() });
      s.addText(big, { x: mx + 0.35, y: 2.95, w: mw - 0.7, h: 1.0, fontFace: HFONT, fontSize: 50, bold: true, color: dark ? MINTLT : MINT, margin: 0 });
      s.addText(tag, { x: mx + 0.37, y: 3.95, w: mw - 0.7, h: 0.4, fontFace: HFONT, fontSize: 15, bold: true, color: dark ? WHITE : INK, charSpacing: 2, margin: 0 });
      s.addText(d, { x: mx + 0.37, y: 4.4, w: mw - 0.74, h: 0.9, fontFace: BFONT, fontSize: 12, color: dark ? "AFC9C4" : MUTE, margin: 0 });
      mx += mw + 0.4;
    }); }
  s.addText(L.s6.note, { x: M, y: 5.7, w: 11.95, h: 0.3, fontFace: BFONT, fontSize: 9.5, color: MUTE, margin: 0 });
  pageNum(s, 6);

  // 7 COMPETITION
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s7.kicker, L.s7.title);
  { const hdr = (t) => ({ text: t, options: { fill: { color: DARK }, color: WHITE, bold: true, fontSize: 13, align: "center", valign: "middle" } });
    const cy = { fontSize: 12, color: MINT, align: "center", valign: "middle", bold: true };
    const cn = { fontSize: 12, color: "B23A48", align: "center", valign: "middle", bold: true };
    const cp = { fontSize: 11.5, color: GOLD, align: "center", valign: "middle", bold: true };
    const rowL = (t) => ({ text: t, options: { fontSize: 12.5, color: INK, bold: true, valign: "middle", fill: { color: CARD } } });
    const conv = (v) => v === "Y" ? { text: L.s7.yes, options: cy } : v === "P" ? { text: L.s7.partial, options: cp } : { text: L.s7.no, options: cn };
    const table = [[{ text: "", options: { fill: { color: WHITE } } }, hdr(L.s7.cols[0]), hdr(L.s7.cols[1]), hdr(L.s7.cols[2])]];
    L.s7.rows.forEach((r) => table.push([rowL(r[0]), conv(r[1]), conv(r[2]), conv(r[3])]));
    s.addTable(table, { x: M, y: 2.35, w: W - 2 * M, colW: [4.2, 2.57, 2.57, 2.59], rowH: [0.5, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46], border: { pt: 1, color: "E2EAE8" }, align: "center", valign: "middle" });
    s.addText([{ text: L.s7.footA, options: { bold: true, color: INK } }, { text: L.s7.footB, options: { color: MINT, bold: true } }],
      { x: M, y: 6.2, w: 11.95, h: 0.5, fontFace: BFONT, fontSize: 13.5, italic: true, margin: 0 }); }
  pageNum(s, 7);

  // 8 MOAT
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s8.kicker, L.s8.title);
  { let oy = 2.45;
    L.s8.rows.forEach(([ic, t, d]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: oy, w: W - 2 * M, h: 1.28, fill: { color: CARD }, rectRadius: 0.08, shadow: mkShadow() });
      iconChip(s, ic, M + 0.35, oy + 0.32, 0.64, WHITE);
      s.addText(t, { x: M + 1.25, y: oy + 0.2, w: 3.7, h: 0.9, fontFace: HFONT, fontSize: 16.5, bold: true, color: INK, valign: "middle", margin: 0 });
      s.addText(d, { x: M + 5.1, y: oy + 0.14, w: W - 2 * M - 5.4, h: 1.05, fontFace: BFONT, fontSize: 12.5, color: MUTE, valign: "middle", margin: 0 });
      oy += 1.45;
    }); }
  pageNum(s, 8);

  // 9 GTM
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s9.kicker, L.s9.title);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.45, w: 6.0, h: 3.6, fill: { color: MINTCARD }, rectRadius: 0.1, shadow: mkShadow() });
  s.addText(L.s9.leftTitle, { x: M + 0.4, y: 2.7, w: 5, h: 0.4, fontFace: HFONT, fontSize: 16, bold: true, color: INK, margin: 0 });
  { let gy = 3.25;
    L.s9.leftBullets.forEach((t) => {
      iconChip(s, "check", M + 0.4, gy, 0.4, WHITE);
      s.addText(t, { x: M + 1.0, y: gy - 0.04, w: 4.55, h: 0.55, fontFace: BFONT, fontSize: 12.5, color: INK, valign: "middle", margin: 0 });
      gy += 0.66;
    }); }
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M + 6.4, y: 2.45, w: W - 2 * M - 6.4, h: 3.6, fill: { color: DARK }, rectRadius: 0.1, shadow: mkShadow() });
  s.addText(L.s9.rKicker, { x: M + 6.8, y: 2.7, w: 4.8, h: 0.35, fontFace: HFONT, fontSize: 12, bold: true, color: MINT, charSpacing: 2, margin: 0 });
  s.addText(L.s9.rTitle, { x: M + 6.8, y: 3.05, w: 4.85, h: 0.9, fontFace: HFONT, fontSize: 19, bold: true, color: WHITE, margin: 0 });
  s.addText(L.s9.rBody, { x: M + 6.8, y: 4.05, w: 4.85, h: 1.4, fontFace: BFONT, fontSize: 13, color: "BFD6D1", margin: 0 });
  s.addText(L.s9.rTag, { x: M + 6.8, y: 5.5, w: 4.85, h: 0.4, fontFace: BFONT, fontSize: 12, italic: true, bold: true, color: MINTLT, margin: 0 });
  pageNum(s, 9);

  // 10 MODEL
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s10.kicker, L.s10.title);
  { let tx = M; const tw = (W - 2 * M - 3 * 0.4) / 4;
    L.s10.tiers.forEach(([name, price, d, hot]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: 2.5, w: tw, h: 3.0, fill: { color: hot ? DARK : CARD }, rectRadius: 0.1, shadow: mkShadow() });
      s.addText(name, { x: tx + 0.3, y: 2.8, w: tw - 0.6, h: 0.4, fontFace: HFONT, fontSize: 16, bold: true, color: hot ? MINTLT : INK, margin: 0 });
      s.addText(price, { x: tx + 0.3, y: 3.25, w: tw - 0.6, h: 0.7, fontFace: HFONT, fontSize: 24, bold: true, color: hot ? WHITE : MINT, margin: 0 });
      s.addText(d, { x: tx + 0.3, y: 4.05, w: tw - 0.6, h: 1.2, fontFace: BFONT, fontSize: 12, color: hot ? "BFD6D1" : MUTE, margin: 0 });
      tx += tw + 0.4;
    }); }
  s.addText([{ text: L.s10.footA, options: { color: INK, bold: true } }, { text: L.s10.footB, options: { color: MUTE, italic: true } }],
    { x: M, y: 5.75, w: 11.95, h: 0.5, fontFace: BFONT, fontSize: 13, margin: 0 });
  pageNum(s, 10);

  // 11 ROADMAP
  s = pres.addSlide(); s.background = { color: WHITE };
  lightHeader(s, L.s11.kicker, L.s11.title);
  { let rx = M; const rw = (W - 2 * M - 3 * 0.4) / 4;
    L.s11.phases.forEach(([p, t, d], idx) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx, y: 2.6, w: rw, h: 3.1, fill: { color: idx === 0 ? DARK : CARD }, rectRadius: 0.1, shadow: mkShadow() });
      s.addShape(pres.shapes.OVAL, { x: rx + 0.32, y: 2.9, w: 0.7, h: 0.7, fill: { color: idx === 0 ? MINT : DARK } });
      s.addText(p, { x: rx + 0.32, y: 2.9, w: 0.7, h: 0.7, fontFace: HFONT, fontSize: 16, bold: true, color: WHITE, align: "center", valign: "middle", margin: 0 });
      s.addText(t, { x: rx + 0.3, y: 3.75, w: rw - 0.6, h: 0.6, fontFace: HFONT, fontSize: 15, bold: true, color: idx === 0 ? WHITE : INK, margin: 0 });
      s.addText(d, { x: rx + 0.3, y: 4.35, w: rw - 0.6, h: 1.3, fontFace: BFONT, fontSize: 11.5, color: idx === 0 ? "BFD6D1" : MUTE, margin: 0 });
      rx += rw + 0.4;
    }); }
  s.addText(L.s11.note, { x: M, y: 5.95, w: 11.95, h: 0.4, fontFace: BFONT, fontSize: 12.5, italic: true, color: MINT, bold: true, margin: 0 });
  pageNum(s, 11);

  // 12 TEAM
  s = pres.addSlide(); s.background = { color: DARK };
  s.addShape(pres.shapes.OVAL, { x: -2, y: H - 3, w: 5, h: 5, fill: { color: DARK2 } });
  s.addText(L.s12.kicker.toUpperCase(), { x: M, y: 0.7, w: 6, h: 0.35, fontFace: HFONT, fontSize: 12, bold: true, color: MINT, charSpacing: 3, margin: 0 });
  s.addText(L.s12.title, { x: M, y: 1.05, w: 11.9, h: 0.7, fontFace: HFONT, fontSize: 28, bold: true, color: WHITE, margin: 0 });
  iconChip(s, "cfo", M, 2.4, 1.1, MINT, "_white");
  s.addText(L.s12.name, { x: M + 1.4, y: 2.45, w: 8, h: 0.5, fontFace: HFONT, fontSize: 22, bold: true, color: WHITE, margin: 0 });
  s.addText(L.s12.role, { x: M + 1.4, y: 2.95, w: 8, h: 0.4, fontFace: BFONT, fontSize: 14, color: MINTLT, margin: 0 });
  { let by = 3.75;
    L.s12.bio.forEach(([ic, t, d]) => {
      iconChip(s, ic, M, by, 0.6, DARK2, "_white");
      s.addText(t, { x: M + 0.85, y: by - 0.05, w: 11, h: 0.4, fontFace: HFONT, fontSize: 15, bold: true, color: WHITE, margin: 0 });
      s.addText(d, { x: M + 0.85, y: by + 0.33, w: 10.9, h: 0.5, fontFace: BFONT, fontSize: 12.5, color: "AFC9C4", margin: 0 });
      by += 1.0;
    }); }
  s.addText(L.s12.foot, { x: M, y: H - 0.7, w: 11.9, h: 0.4, fontFace: BFONT, fontSize: 12.5, italic: true, color: MINTLT, margin: 0 });

  // 13 VISION / ASK
  s = pres.addSlide(); s.background = { color: DARK };
  s.addShape(pres.shapes.OVAL, { x: W - 4.5, y: -2.4, w: 6.5, h: 6.5, fill: { color: DARK2 } });
  s.addText(L.s13.kicker, { x: M, y: 1.1, w: 6, h: 0.35, fontFace: HFONT, fontSize: 12, bold: true, color: MINT, charSpacing: 3, margin: 0 });
  s.addText([{ text: L.s13.titleA, options: { color: WHITE } }, { text: L.s13.titleB, options: { color: WHITE } }, { text: L.s13.titleC, options: { color: MINT } }],
    { x: M, y: 1.5, w: 11.5, h: 1.6, fontFace: HFONT, fontSize: 38, bold: true, lineSpacingMultiple: 1.02, margin: 0 });
  s.addText(L.s13.sub, { x: M, y: 3.25, w: 10.6, h: 0.6, fontFace: BFONT, fontSize: 16, color: "C9DCD9", margin: 0 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 4.2, w: W - 2 * M, h: 1.85, fill: { color: "0E353F" }, rectRadius: 0.1 });
  s.addText(L.s13.askKicker, { x: M + 0.5, y: 4.45, w: 6, h: 0.35, fontFace: HFONT, fontSize: 12, bold: true, color: MINT, charSpacing: 2, margin: 0 });
  s.addText(L.s13.askTitle, { x: M + 0.5, y: 4.78, w: 11.5, h: 0.5, fontFace: HFONT, fontSize: 21, bold: true, color: WHITE, margin: 0 });
  s.addText(L.s13.askBody, { x: M + 0.5, y: 5.35, w: 11.4, h: 0.6, fontFace: BFONT, fontSize: 13, color: "BFD6D1", margin: 0 });
  s.addText([{ text: L.s13.contactName, options: { bold: true, color: WHITE, breakLine: true } }, { text: L.s13.contactLine, options: { color: "9FB6B2" } }],
    { x: M, y: 6.5, w: 11.9, h: 0.7, fontFace: BFONT, fontSize: 13, margin: 0, lineSpacingMultiple: 1.15 });

  // APPENDIX divider
  s = pres.addSlide(); s.background = { color: DARK };
  s.addShape(pres.shapes.OVAL, { x: W - 4.0, y: H - 3.2, w: 5.5, h: 5.5, fill: { color: DARK2 } });
  s.addText(L.appendix.kicker, { x: M, y: 3.0, w: 11, h: 0.4, fontFace: HFONT, fontSize: 13, bold: true, color: MINT, charSpacing: 3, margin: 0 });
  s.addText(L.lang === "tr" ? "Ek: Başvuru Soru-Cevapları" : "Appendix: Screening Q&A",
    { x: M, y: 3.45, w: 11.5, h: 0.9, fontFace: HFONT, fontSize: 34, bold: true, color: WHITE, margin: 0 });

  // APPENDIX Q&A slides
  L.appendix.items.forEach((it, idx) => {
    s = pres.addSlide(); s.background = { color: WHITE };
    s.addText(L.appendix.kicker, { x: M, y: 0.5, w: 12, h: 0.3, fontFace: HFONT, fontSize: 11, bold: true, color: MINT, charSpacing: 2, margin: 0 });
    s.addText(it.q, { x: M, y: 0.82, w: 12, h: 0.6, fontFace: HFONT, fontSize: 26, bold: true, color: INK, margin: 0 });
    let ay = 1.95; const n = it.blocks.length; const bh = (H - ay - 0.6) / n - 0.25;
    it.blocks.forEach(([head, body]) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: ay, w: W - 2 * M, h: bh, fill: { color: idxFill(idx) }, rectRadius: 0.07, shadow: mkShadow() });
      s.addText(head, { x: M + 0.4, y: ay + 0.12, w: 3.4, h: bh - 0.24, fontFace: HFONT, fontSize: 14.5, bold: true, color: MINT, valign: "middle", margin: 0 });
      s.addText(body, { x: M + 4.0, y: ay + 0.12, w: W - 2 * M - 4.3, h: bh - 0.24, fontFace: BFONT, fontSize: 12.5, color: INK, valign: "middle", margin: 0 });
      ay += bh + 0.25;
    });
    pageNum(s, 14 + idx);
  });
}
function idxFill(i) { return i % 2 === 0 ? CARD : MINTCARD; }

async function main() {
  const keys = { chart: FA.FaChartLine, shield: FA.FaShieldAlt, mail: FA.FaEnvelopeOpenText,
    upload: FA.FaFileUpload, robot: FA.FaRobot, calc: FA.FaCalculator, warn: FA.FaExclamationTriangle,
    eyeslash: FA.FaEyeSlash, clock: FA.FaClock, globe: FA.FaGlobe, hands: FA.FaHandshake,
    money: FA.FaMoneyBillWave, check: FA.FaCheckCircle, rocket: FA.FaRocket, building: FA.FaBuilding,
    bolt: FA.FaBolt, layers: FA.FaLayerGroup, cfo: FA.FaUserTie };
  const I = {};
  for (const k of Object.keys(keys)) {
    I[k] = await iconPng(keys[k], "#02C39A");
    I[k + "_dark"] = await iconPng(keys[k], "#0A2E36");
    I[k + "_white"] = await iconPng(keys[k], "#FFFFFF");
  }
  for (const L of [en(), tr()]) {
    const pres = new pptxgen();
    pres.defineLayout({ name: "W", width: 13.333, height: 7.5 });
    pres.layout = "W"; pres.author = "Gokhan Ustaosmanoglu"; pres.title = "Cashly Investor Deck";
    makeDeck(pres, L, I);
    await pres.writeFile({ fileName: L.file });
    console.log("wrote", L.file);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
