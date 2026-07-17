# RAKİP & TEKNOLOJİ ARAŞTIRMASI — KOBİ Cashflow SaaS

**Tarih:** 2026-06-28
**Rol:** Bu belgeyi senin **dış kaynak CFO'n + mali müşavirin** gözünden yazdım — yani
sayıların, tahsilat riskinin ve "bu yatırım geri döner mi" sorusunun sorumlusu benim.
**Kapsam kararı (güncel):** GİB yok, banka API yok, Stripe yok. Veri girişi manuel / CSV /
Excel / muhasebeci export'u. İlk ay ücretsiz, sonra aylık ücret.

---

## 0. En önemli stratejik bulgu (önce bunu oku)

**Float, Pulse, Dryrun'ın HİÇBİRİ bankaya bağlanmıyor.** Üçü de muhasebe yazılımının
(Xero/QuickBooks) üzerine oturuyor, oradan geçmiş veriyi çekip elle gelecek tahmini
ekletiyor. Yani senin "bankaya bulaşmayacağız" kararın **dünya liderlerinin modeliyle birebir
aynı.** Bu bir eksiklik değil, kanıtlanmış bir model. Senin Xero/QBO'nun yerine **muhasebecinin
Paraşüt/Logo export'u veya Excel** geçecek. Doğru yoldasın.

---

## 1. Global rakipler — ne iş yapıyorlar?

| Ürün | Ne yapar | Veri kaynağı | Fiyat (~) | Kime |
|------|----------|--------------|-----------|------|
| **Float** | Günlük/haftalık/aylık nakit projeksiyonu, statik tahmin | Xero/QBO/FreeAgent | $49–179/ay | Stabil nakit akışlı küçük işletme |
| **Pulse** | Basit, "model kurmadan" gelecek nakit görünümü | Xero/QBO + elle giriş | $29+/ay | Yeni başlayan mikro işletme |
| **Dryrun** | **Senaryo planlama uzmanı** — sınırsız senaryo, "ARR şu olursa" modelleri | Muhasebe + elle | ~$50/ay | Değişken nakit akışı, startup |

**Çıkarım:** Üçünün ortak zayıflığı — hepsi **İngilizce, KDV/e-fatura/TR cari mantığı yok,
proaktif AI yok** (tahmini sen kuruyorsun, onlar çizdiriyor). Senin farkın tam buraya
oturuyor: **TR-yerli + otomatik AI tahmini + alacak risk skoru + haftalık push özet.**

Senaryo planlama (Dryrun'ın kalbi) iyi bir fikir — "büyük müşteri 30 gün geç öderse kasam ne
olur?" KOBİ için çok değerli. Çal.

---

## 2. Türkiye rakip haritası

| Ürün | Kategori | Nakit akışı yeteneği | Tehdit |
|------|----------|----------------------|--------|
| **Paraşüt** | Bulut ön muhasebe (lider) | Nakit akışı **raporu** var, ama geçmişe bakar — tahmin/AI değil | 🔴 Yüksek (marka + kitle) |
| **Logo İşbaşı** | Bulut ön muhasebe | Rapor düzeyinde | 🟠 Orta |
| **Dia / Bizim Hesap** | Bulut ön muhasebe | Cari + alacak takibi, tahmin yok | 🟠 Orta |
| **Mikro / Logo Tiger / Netsis** | Kurumsal ERP | 2026'da AI **talep/stok** tahmini eklendi (nakit değil) | 🟡 Düşük (farklı segment) |
| **Luca / ETA / Zirve** | Resmi muhasebe | Muhasebeci tarafı, KOBİ'ye dönük değil | 🟡 Düşük |

**Boşluk (senin alanın):** TR'de kimse **"geleceğe bakan + AI yorumlayan + alacak riskini
puanlayan + muhasebeciye otomatik haftalık özet gönderen"** bir katman yapmıyor. Herkes
*kayıt + raporlama* yapıyor (geçmiş). Sen *tahmin + uyarı + aksiyon* (gelecek) yapacaksın.
Bu, Paraşüt'ün **rakibi değil, ÜSTÜ** bir konum — hatta "Paraşüt verini bağla, biz geleceğini
gösterelim" diye konumlanabilirsin (entegrasyon değil, export/CSV ile).

---

## 3. Forklanabilir / kullanılabilir açık kaynak projeler

### ⚠️ Önce LİSANS uyarısı (CFO notu — bu para/dava meselesi)
SaaS yapacağın için lisans tipi kritik:
- **MIT / Apache** = ✅ serbest fork, kapalı kaynak SaaS yapabilirsin.
- **AGPL-3.0** = 🔴 TEHLİKE. SaaS olarak sunarsan **tüm kaynağını açmak zorunda kalırsın.**
- **GPL-3.0** = 🟠 Dikkatli ol (türev eser kuralı).

### A) Temel/iskelet olarak forklanabilir (✅ güvenli lisans)
| Proje | Lisans | Stack | Neye yarar |
|-------|--------|-------|------------|
| **gabedossantos/cash-flow** | ✅ MIT | Next.js + TS + Tailwind + Prisma + shadcn | **En iyi başlangıç iskeleti.** Nakit dashboard, risk uyarısı, forecasting, **Monte Carlo senaryo**, KPI, öneri motoru. Demo seviyesi ama mimari hazır — UI/akış buradan başla. |
| **SolidInvoice** | ✅ MIT | PHP | Fatura/teklif/cari yönetimi — alacak takibi modülü için referans |

### B) İlham/referans için (🔴 lisans dikkat — kod kopyalama, fikir al)
| Proje | Lisans | Not |
|-------|--------|-----|
| **Firefly III** | 🔴 AGPL-3.0 | En olgun açık finans yöneticisi. Kategorizasyon/kural motoru mükemmel referans ama **kodunu SaaS'a katma.** Fikir çal, kod çalma. |
| **Akaunting** | 🟠 GPL-3.0 | KOBİ muhasebe; fatura/gider modülü olgun |
| **Invoice Ninja** | 🟠 Elastic License | Fatura + ödeme; self-host |

### C) AI / tahmin motoru (✅ hepsi açık, model katmanı)
| Araç | Ne için |
|------|---------|
| **Prophet** (Meta) | Nakit akışı zaman serisi tahmini — az veriyle hızlı başlangıç, mevsimsellik yakalar |
| **statsforecast / aeon** | Prophet + ARIMA + ETS tek arayüz; üretim için daha hızlı |
| **Claude API** | Kategorizasyon + "ne yapmalıyım" doğal dil özeti + haftalık rapor metni |

### D) Alacak risk skoru için HAZIR VERİ + akademik reçete (altın değerinde)
- **arXiv 2511.03631** — "Financial Management System for SMEs: AR & Cash Flow Prediction"
  (gerçek dünya deployment, CLUEE.app). **Bankasız** çalışıyor, sadece fatura geçmişiyle.
- **IBM Late Payment Dataset** (Kaggle) + Generic Payment Dataset — alacak risk modelini
  **kendi müşterin olmadan** eğitebilirsin (soğuk başlangıç çözümü).
- **Risk skoru özellikleri (makaleden):** ödeme gecikme geçmişi, fatura yaşlandırma (aging),
  müşteri işlem sıklığı, tutar oynaklığı, ödeme davranışı zaman trendi.
- **Ders:** "Public dataset yeter, banka gerekmez. Aging + temporal pattern, ham işlem
  sayısından daha değerli. Ensemble > tek model. KOBİ ham tahminden çok **anlaşılır
  dashboard** istiyor."

---

## 4. CFO/Mali Müşavir gözünden net tavsiye

1. **İskelet:** `gabedossantos/cash-flow` (MIT) forkla → UI + Monte Carlo senaryo hazır gelir,
   haftalar kazanırsın. Lovable/Cursor ile sıfırdan yazmaktan hızlı.
2. **Tahmin motoru:** MVP'de Prophet (basit, az veri) → sonra statsforecast.
3. **Alacak riski:** IBM Late Payment dataset ile önceden eğitilmiş model + arXiv reçetesi →
   "soğuk başlangıç" sorununu çözer (müşteri verisi birikene kadar).
4. **Konumlandırma:** Paraşüt'ün rakibi DEĞİL, **"Paraşüt/Excel verini bağla, geleceğini ve
   riskini gösterelim"** üst katmanı. Çatışma yerine tamamlayıcı → satış kolaylaşır.
5. **Fiyat (CFO notu):** İlk ay ücretsiz ✅ doğru (deneme bariyeri sıfır). Global benchmark
   $29–50/ay. TR'de **490–990 TL/ay** bandı savunulabilir; muhasebeciye %25 komisyon bu
   marjı kaldırır. Enflasyon için yıllık revizyon maddesi koy.
6. **Veri girişi (bankasız model gereği):** MVP'de **Excel/CSV upload + Paraşüt export
   şablonu** desteği yeter. "Banka bağlama" yokluğu satışta dezavantaj değil — Float da
   yapmıyor; üstelik "verinize dokunmuyoruz, bankanıza girmiyoruz" **güven argümanı.**

---

## Kaynaklar
- Float vs Dryrun vs Finmark — https://cfoadvisors.com/blog/float-vs-dryrun-vs-finmark...
- Float pricing — https://floatapp.com/pricing
- Paraşüt nakit akışı — https://www.parasut.com/blog/nakit-akisimi-nasil-takip-ederim
- TR ön muhasebe 2026 — https://www.yatirimx.com.tr/ekonomi/en-iyi-on-muhasebe-programlari-2026/21323
- gabedossantos/cash-flow (MIT) — https://github.com/gabedossantos/cash-flow
- Firefly III — https://github.com/firefly-iii/firefly-iii
- Akaunting — https://akaunting.com/open-source-accounting-software
- arXiv 2511.03631 (SME AR + cash flow) — https://arxiv.org/pdf/2511.03631
- Prophet forecasting — https://machinelearningmastery.com/time-series-forecasting-with-prophet-in-python/
