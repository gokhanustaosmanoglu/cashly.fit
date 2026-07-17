# ANALİZ — KOBİ Cashflow SaaS (Eleştirel Değerlendirme)

**Tarih:** 2026-06-28
**Değerlendiren:** Claude (Gökhan için)

Plan genel olarak **olgun ve disiplinli**: net ICP, regülasyondan kaçınma bilinci,
maliyet duyarlılığı, muhasebeci kanalı. Aşağısı planı çürütmek için değil —
**sahaya çıkmadan önce düzeltilmesi gereken yanlış/eksik varsayımlar** içindir.

---

## 🟢 Güçlü yanlar

- **ICP keskin** — "muhasebecisi olan ama CFO'su olmayan 5-30 kişilik KOBİ".
  Satılabilir, tek cümlelik konumlandırma.
- **Muhasebeci kanalı** = düşük CAC + güven transferi + düşük churn.
  (Kullanıcı muhasebeci olunca KOBİ ürünü bırakamıyor.) Planın en zekice kısmı.
- **"Kredi vermez / ödeme işlemez"** sınırı bilinçli → lisanslı faaliyet
  (ödeme kuruluşu / BDDK) riskinden kaçınıyor. Doğru karar.
- Founder'da domain (Ecrou + kendi girişimleri) + full-stack dev (AmazenLens canlı SaaS) + teknik altyapı (React/Supabase/Docker/API) var.

---

## 🔴 Düzeltilmesi gereken varsayımlar (önem sırasına göre)

### 1. En büyük rakip planda YOK: **Paraşüt** (+ Logo İşbaşı, Mikro, Bizim Hesap, Uyumsoft)
Float/Pulse/Fiskl/Dflow Türkçe değil ve TR pazarında yoklar — gerçek rakipler yerli.
Özellikle **Paraşüt** (ön muhasebe + nakit akışı + e-fatura, on binlerce KOBİ müşterisi)
doğrudan rakip. "Paraşüt'e karşı farkım ne?" sorusuna cevap vermeden satış zor.
**Muhtemel fark:** AI tahmin + alacak risk skoru + haftalık otomatik özet
(Paraşüt daha çok kayıt/faturalama odaklı, proaktif tahmin değil).
→ Faz 0 rakip taramasına Paraşüt, Logo İşbaşı, Mikro, Bizim Hesap eklenmeli.

### 2. Tahsilat (TL) altyapısı yanlış: **Stripe TR KOBİ'den TL toplamaya uygun değil**
Plan "Stripe" diyor (amazenlens'ten gelen alışkanlık). Ama TR müşteriden TL tahsilat için
pratikte **iyzico / PayTR / Param** gerekir. Wyoming LLC üzerinden TR müşteriye TL
faturalamak hem ödeme hem vergi açısından sorunlu.
→ **Karar:** TL tahsilat = yerli PSP + TR şahıs şirketi. USD/cross-border = ileride Stripe + LLC.

### 3. "e-Fatura GİB API — ücretsiz" yanlış
GİB doğrudan SaaS'a açık ücretsiz API vermez. e-Fatura/e-Arşiv verisine erişim için
**özel entegratör** (Foriba, Uyumsoft, Logo, Mikro, Nilvera vb.) üzerinden gidilir —
entegrasyon maliyeti ve sözleşme var.
→ Faz 3 bu kalemi yeniden bütçelemeli. MVP'de **CSV/Excel import** ile başlamak doğru.

### 4. Asıl mühendislik zorluğu **banka ekstresi okuma** — hafife alınmış
AI ile kategori sınıflandırma kolay (çözülmüş problem). Asıl iş: **her bankanın farklı
PDF/Excel ekstre formatını** güvenilir okumak (İş, Garanti, Akbank, Ziraat, QNB,
Yapı Kredi... her biri farklı). 
→ MVP'de **3-4 banka** seç, "tüm bankalar" vaadi verme. Gerçek moat da burada.

### 5. WhatsApp özeti MVP'de değil — **Faz 2/3**
WhatsApp Business API için Meta onayı + BSP (Twilio vb.) + onaylı template mesaj +
konuşma başı ücret gerekir.
→ MVP'de **e-posta (Resend) yeterli**. WhatsApp'ı "Büyüme paketi" cazibesi olarak sonraya bırak.

### 6. Nakit tahmini doğruluğu = **güven riski**
"Basit kural + trend" tahminleri ilk aylarda yanılır; KOBİ tek hatalı tahminde güveni keser.
→ **Çözüm:** nokta tahmini değil, **senaryo/aralık** sun ("iyimser/kötümser bant").
"Ne yapmalıyım" önerisini tahminden ayır. Beklenti yönetimi ürünün içine gömülmeli.

### 7. KVKK — "regülasyon yok" değil
Kredi/ödeme yapmasan da banka ekstresi + finansal veri işliyorsun → **KVKK** kapsamındasın:
açık rıza, veri işleme/saklama politikası, VERBİS kaydı, muhtemelen veri yurt içinde tutma
beklentisi. Lisans değil ama ihmal edilirse ceza riski.
→ MVP'de basit ama gerçek bir aydınlatma metni + veri işleme sözleşmesi gerekir.

### 8. TL fiyatlandırma + enflasyon
990 TL/ay bugün ≠ 12 ay sonra. Reel gelir erir.
→ Yıllık fiyat revizyon maddesi veya USD/enflasyon endeksli sözleşme.

---

## 🟡 İddialı ama "yön" olarak makul

- **Seed beklentisi** ($500K-$2M @ ~450K TL/ay ARR ≈ ~$170K ARR): TR için erken-seed
  bandında savunulabilir, ama rakam traction'a göre netleşir.
- **8 haftada MVP:** banka parsing'i 3 bankayla sınırlarsan gerçekçi;
  "tüm bankalar + WhatsApp + e-fatura" denirse değil.

---

## Tek cümlelik özet

Strateji ve kanal sağlam; düzeltilmesi gerekenler **teknik/regülasyon varsayımları**:
rakip = **Paraşüt** (Float değil), tahsilat = **iyzico/PayTR** (Stripe değil),
e-fatura = **özel entegratör** (ücretsiz değil), asıl iş = **banka ekstre parsing**
(AI kategorizasyon değil), KVKK = **gerçek**.

---

## Sahaya çıkmadan önce somut aksiyon listesi

- [ ] Faz 0 rakip taramasına **Paraşüt + Logo İşbaşı + Mikro + Bizim Hesap** ekle, demo hesap aç
- [ ] 10 KOBİ görüşmesinde sor: "Şu an Paraşüt/Excel mi kullanıyorsun? Nesi eksik?"
- [ ] Tahsilat kararı: iyzico vs PayTR vs Param — komisyon + entegrasyon kolaylığı karşılaştır
- [ ] MVP için **2-3 hedef banka** seç (görüşmelerde en çok hangi banka çıkıyorsa)
- [ ] Basit KVKK aydınlatma metni + veri işleme sözleşmesi taslağı
- [ ] Tahmin ekranını "nokta" değil "bant" olarak tasarla
- [ ] Ürün adı kararı + domain müsaitlik kontrolü (Akış/Cashly/NakitAI)
