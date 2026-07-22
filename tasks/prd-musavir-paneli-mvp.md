# PRD: Cashly Müşavir Paneli — MVP

> Durum: taslak · Tarih: 2026-07-22 · Sahibi: Gökhan
> İlgili: `CLAUDE.md` (proje hafızası), `ANALIZ.md` (düzeltilmiş varsayımlar), `TEKNIK-MIMARI.md`

---

## 1. Genel Bakış

Cashly, mali müşavirin portföyündeki mükelleflerin **nakit akışını ve alacak riskini** tek ekranda gösteren bir SaaS. Bugün elde çalışan bir panel var ama demo veriyle besleniyor, girişi yok, veritabanı yok — yani gerçek bir müşavir kullanamaz.

Bu MVP, paneli **satılabilir bir ürüne** çeviriyor: müşavir giriş yapar, kendi mükelleflerini ekler, verilerini yükler, gerçek rakamlarla risk ve tahmin görür, çıktı alır.

**Çözdüğü problem:** Müşavir 40-60 mükellefin hangisinin sıkışacağını göremiyor. Luca/Zirve geçmişi raporlar, geleceği göstermez. Müşavir ancak mükellef "hocam maaş ödeyemiyorum" diye aradığında öğrenir — yani geç.

**MVP'nin bilinçli sınırı:** Mesajlaşma (Telegram/WhatsApp) ve belge okuma (OCR) bu sürümde YOK. Veri müşavirden gelir. Bu, hafızadaki "veri muhasebeciden gelir" içgörüsüyle uyumlu ve ilk sürümü haftalarla ölçülebilir tutuyor.

---

## 2. Hedefler

- Müşavir kendi hesabını açıp **5 dakikada** ilk mükellefini sisteme sokabilsin
- Panel demo veriyle değil, müşavirin **kendi mükellef verisiyle** çalışsın
- Bir müşavirin verisi başka müşavir tarafından **hiçbir koşulda** görülemesin (RLS)
- Müşavir ay sonunda mükellef başına **PDF/Excel rapor** alabilsin
- Mevcut risk + nakit tahmin motoru gerçek veriye bağlansın
- İlk 20 pilot müşaviri karşılayacak kadar sağlam olsun (ölçek hedefi değil)

---

## 3. Kullanıcı Hikâyeleri

### Grup A — Kimlik ve hesap

#### US-001: Supabase projesi ve şema
**Açıklama:** Geliştirici olarak verinin kalıcı ve izole saklanması için veritabanı şemasına ihtiyacım var.

**Kabul kriterleri:**
- [ ] Supabase projesi oluşturuldu, bağlantı bilgileri `app/.env.local`'da (gitignore'lu)
- [ ] Tablolar: `musavir`, `mukellef`, `cari`, `fatura`, `cek`, `sabit_gider`
- [ ] Her tabloda `musavir_id` (doğrudan ya da `mukellef` üzerinden) var
- [ ] Mevcut `alan/tipler.ts` tipleriyle alan adları birebir örtüşüyor (çeviri katmanı istemiyoruz)
- [ ] Migration dosyası repoda kayıtlı
- [ ] Typecheck geçiyor

#### US-002: RLS ile müşavir izolasyonu
**Açıklama:** Müşavir olarak, başka müşavirlerin mükelleflerini asla görememem gerekiyor — yoksa sisteme veri koymam.

**Kabul kriterleri:**
- [ ] Altı tablonun hepsinde RLS **aktif**
- [ ] Politika: `auth.uid()` = ilgili `musavir_id` olan satırlar okunabilir/yazılabilir
- [ ] Negatif test: ikinci bir test hesabı açılıp birinci hesabın `mukellef` satırları sorgulanınca **0 satır** dönüyor
- [ ] Servis anahtarı (`service_role`) frontend'e **hiç** gönderilmiyor, sadece anon key kullanılıyor

#### US-003: Google ile giriş
**Açıklama:** Müşavir olarak Google hesabımla tek tıkla girmek istiyorum, yeni şifre ezberlemek istemiyorum.

**Kabul kriterleri:**
- [ ] Supabase Auth'ta Google sağlayıcısı yapılandırıldı
- [ ] `/giris` sayfasında "Google ile devam et" butonu var
- [ ] Başarılı girişte `musavir` tablosuna satır açılıyor (ilk girişse), panele yönlendiriliyor
- [ ] Oturum sayfa yenilendiğinde korunuyor
- [ ] Çıkış butonu oturumu sonlandırıyor
- [ ] Typecheck + lint geçiyor
- [ ] Tarayıcıda doğrulandı

#### US-004: SMS (telefon) ile giriş
**Açıklama:** Müşavir olarak Google kullanmıyorsam telefon numaramla girebilmek istiyorum.

**Kabul kriterleri:**
- [ ] Supabase Auth'ta telefon sağlayıcısı + SMS servisi (Twilio veya MessageBird) yapılandırıldı
- [ ] `/giris`'te telefon alanı + "Kod gönder" akışı
- [ ] 6 haneli kod doğrulanınca oturum açılıyor
- [ ] Hatalı kod açık hata mesajı veriyor ("Kod hatalı veya süresi doldu")
- [ ] Aynı numaraya 1 dakikada 1'den fazla kod gönderilemiyor
- [ ] Tarayıcıda doğrulandı

> ⚠️ SMS ücretlidir ve sağlayıcı hesabı gerektirir. Google girişi bedava ve anında. Maliyet netleşene kadar US-004 US-003'ten sonra yapılmalı.

#### US-005: Korumalı yönlendirme
**Açıklama:** Giriş yapmamış biri panel adresine giderse veri görmemeli.

**Kabul kriterleri:**
- [ ] `/panel` ve altındaki tüm rotalar oturum yoksa `/giris`'e yönlendiriyor
- [ ] Giriş sonrası kullanıcı gitmek istediği sayfaya dönüyor
- [ ] Yükleme sırasında boş ekran değil, iskelet/spinner gösteriliyor
- [ ] Tarayıcıda doğrulandı

---

### Grup B — Mükellef yönetimi

#### US-006: Mükellef listesi gerçek veriden
**Açıklama:** Müşavir olarak paneldeki listenin kendi mükelleflerim olmasını istiyorum, örnek firmalar değil.

**Kabul kriterleri:**
- [ ] `alan/ornekVeri.ts` yerine Supabase'den okuyan bir veri katmanı var
- [ ] Demo veri **silinmiyor**, `?demo=1` parametresiyle erişilebilir kalıyor (satış demosu için)
- [ ] Hiç mükellef yoksa boş durum ekranı: "Henüz mükellef eklemediniz" + ekle butonu
- [ ] Yükleme ve hata durumları ayrı ayrı ele alınmış
- [ ] Tarayıcıda doğrulandı

#### US-007: Mükellef ekleme
**Açıklama:** Müşavir olarak sol menüden "+" ile yeni mükellef eklemek istiyorum.

**Kabul kriterleri:**
- [ ] Sol menüde "+ Mükellef ekle" butonu
- [ ] Form alanları: ünvan (zorunlu), sektör, VKN/TCKN, telefon, açılış kasa bakiyesi
- [ ] VKN 10 hane / TCKN 11 hane doğrulaması var
- [ ] Telefon `+90...` formatına normalize ediliyor
- [ ] Kayıt sonrası liste yenileniyor, yeni mükellef görünüyor
- [ ] Aynı VKN ikinci kez eklenmeye çalışılırsa uyarı veriyor
- [ ] Tarayıcıda doğrulandı

#### US-008: Mükellef düzenleme ve arşivleme
**Açıklama:** Müşavir olarak yanlış girdiğim bilgiyi düzeltmek, ayrılan mükellefi listeden çıkarmak istiyorum.

**Kabul kriterleri:**
- [ ] Mükellef detay sayfasında "Düzenle" formu
- [ ] "Arşivle" işlemi kaydı silmiyor, `arsivlendi=true` yapıyor
- [ ] Arşivlenenler varsayılan listede görünmüyor, "Arşiv" sekmesinde görünüyor
- [ ] Silme yok (mali veri, geri dönüşü olmalı)
- [ ] Tarayıcıda doğrulandı

---

### Grup C — Veri girişi

#### US-009a: Cari listesi ve arama
**Açıklama:** Müşavir olarak mükellefin carileri arasında hızlıca aradığımı bulmak istiyorum — bazı mükellefin 10 carisi var, bazısının 200.

**Kabul kriterleri:**
- [ ] Mükellef detayında cari listesi, risk sırasına göre dizili
- [ ] Üstte arama kutusu: ünvana göre anlık filtreleme
- [ ] Cari sayısı 20'den azsa arama kutusu **gizli** (gereksiz gürültü yapmıyor)
- [ ] 200 cari ile liste takılmadan kayıyor (sayfalama yok, düz liste)
- [ ] Tarayıcıda doğrulandı

#### US-009: Elle cari ve fatura girişi
**Açıklama:** Müşavir olarak hızlıca birkaç fatura girip motoru çalışır görmek istiyorum.

**Kabul kriterleri:**
- [ ] Mükellef detayında "Cari ekle" ve "Fatura ekle" formları
- [ ] Fatura alanları: cari, tutar, kesim tarihi, vade tarihi, tahsil tarihi (boş = açık)
- [ ] Vade tarihi kesim tarihinden önce olamaz — form engelliyor
- [ ] Kayıttan sonra risk skoru ve tahmin **anında** yeniden hesaplanıyor
- [ ] Tarayıcıda doğrulandı

#### US-010: Çek girişi
**Açıklama:** Müşavir olarak portföydeki vadeli çekleri girmek istiyorum — TR'de tahsilatın çoğu çekle döner.

**Kabul kriterleri:**
- [ ] "Çek ekle" formu: cari, tutar, vade tarihi, durum (portföyde/tahsil/karşılıksız)
- [ ] Karşılıksız işaretlenen çek, ilgili carinin risk skorunu yükseltiyor
- [ ] Çekler tahmine `tahmin.ts`'teki mevcut mantıkla giriyor
- [ ] Tarayıcıda doğrulandı

#### US-011: Excel/CSV içe aktarma
**Açıklama:** Müşavir olarak Luca/Zirve/Logo'dan aldığım export'u yükleyip 60 faturayı tek tek girmekten kurtulmak istiyorum.

**Kabul kriterleri:**
- [ ] Dosya yükleme alanı, `.xlsx` ve `.csv` kabul ediyor
- [ ] Sütun eşleme ekranı: kullanıcı hangi sütunun tutar/vade/cari olduğunu seçiyor
- [ ] Önizleme: ilk 10 satır, hatalı satırlar kırmızı işaretli
- [ ] Hatalı satırlar atlanıyor, kaç satır alındı/atlandı raporlanıyor
- [ ] Aynı dosya iki kez yüklenirse mükerrer kayıt oluşmuyor (fatura no + tutar + tarih anahtarı)
- [ ] Tarayıcıda doğrulandı

---

### Grup D — Analiz ve çıktı

#### US-012: Çek kartlarını panele bağla
**Açıklama:** Müşavir olarak portföydeki çekleri ve karşılıksız çıkanları ekranda görmek istiyorum.

**Kabul kriterleri:**
- [ ] Mükellef detayında "Portföydeki çek" ve "Karşılıksız çek" kartları
- [ ] `tahmin.ts`'teki mevcut `portfoydekiCek` / `karsiliksizCek` yardımcıları kullanılıyor (yeniden yazılmıyor)
- [ ] Karşılıksız çek varsa kart kırmızı vurguyla ayrışıyor
- [ ] Tarayıcıda doğrulandı

#### US-013: riskSkoru gerçek ağırlıklandırma
**Açıklama:** Müşavir olarak "Riskli" etiketinin tutarla da ilgili olmasını istiyorum — 40 bin TL ile 600 bin TL aynı kırmızı olmamalı.

**Kabul kriterleri:**
- [ ] `alan/risk.ts` içindeki `riskSkoru()` stub'ı gerçek formülle değiştirildi
- [ ] Skor hem gecikme gününü hem gecikmiş tutarı hem geçmiş davranışı hesaba katıyor
- [ ] Tutarsızlık çözüldü: Berrak Kimya ↔ Nar Reklam sıralaması mantıklı hale geldi
- [ ] `riskGerekcesi()` çıktısı yeni formülle tutarlı ("neden kırmızı?" cevabı doğru)
- [ ] Tarayıcıda doğrulandı

> **Bu hikâye Gökhan'a ait.** Ecrou tahsilat tecrübesi burada teknik tercihten değerli. Karar noktaları `risk.ts` içinde yorumda yazılı.

#### US-014: Nakit akışı grafiği
**Açıklama:** Müşavir olarak mükellefin 30/60/90 gün nakit seyrini grafik olarak görmek istiyorum.

**Kabul kriterleri:**
- [ ] Recharts ile bant grafiği (kötü / beklenen / iyi senaryo)
- [ ] Sıfır çizgisi vurgulu — kasanın eksiye düştüğü nokta görünüyor
- [ ] Tooltip TL formatında (`bicim.ts`'teki `tl()` kullanılıyor)
- [ ] Mobilde yatay kayabiliyor, sayfa taşmıyor
- [ ] Tarayıcıda doğrulandı

#### US-015: PDF rapor
**Açıklama:** Müşavir olarak hem kendi arşivime alacağım hem mükellefe gönderebileceğim tek sayfalık özet istiyorum.

**Kabul kriterleri:**
- [ ] Mükellef detayında "PDF indir" butonu
- [ ] Rapor içeriği: kasa, açık alacak, gecikmiş alacak, ilk 5 riskli cari, 30/60/90 tahmin, sıkışma uyarısı
- [ ] **Tek şablon, iki kullanım:** dil mükellefin anlayacağı seviyede, detay müşavirin işine yarayacak kadar. Ayrı "iç" ve "dış" sürüm YOK
- [ ] Muhasebe jargonu ve kısaltma kullanılmıyor (cari, vade gibi mükellefin bildiği terimler serbest)
- [ ] Türkçe karakterler doğru gömülüyor (ş, ğ, ı, İ)
- [ ] Rapor üstünde müşavir adı ve tarih var
- [ ] Tarayıcıda doğrulandı

#### US-016: Excel dışa aktarma
**Açıklama:** Müşavir olarak veriyi kendi çalışmasına almak istiyorum.

**Kabul kriterleri:**
- [ ] "Excel indir" butonu, açık fatura + çek listesini `.xlsx` veriyor
- [ ] Sütunlar Türkçe başlıklı, tutarlar sayı tipinde (metin değil)
- [ ] Tarih hücreleri Excel tarih formatında
- [ ] Tarayıcıda doğrulandı

---

## 4. Fonksiyonel Gereksinimler

- **FR-1:** Sistem Google OAuth ile giriş sağlamalı
- **FR-2:** Sistem telefon + SMS OTP ile giriş sağlamalı
- **FR-3:** Giriş yapmamış kullanıcı hiçbir mükellef verisine erişememeli
- **FR-4:** Her müşavir yalnızca kendi mükelleflerini görebilmeli (veritabanı seviyesinde RLS ile zorunlu kılınmalı, sadece arayüzde gizlemek yeterli değil)
- **FR-5:** Müşavir mükellef ekleyebilmeli, düzenleyebilmeli, arşivleyebilmeli — silememeli
- **FR-6:** Müşavir cari, fatura ve çek kayıtlarını elle girebilmeli
- **FR-7:** Müşavir `.xlsx`/`.csv` yükleyip sütunları eşleyerek toplu veri aktarabilmeli
- **FR-8:** İçe aktarmada mükerrer kayıt engellenmeli
- **FR-9:** Veri değiştiğinde risk skoru ve nakit tahmini yeniden hesaplanmalı
- **FR-10:** `riskSkoru()` gecikme gününe ek olarak tutarı ve geçmiş ödeme davranışını hesaba katmalı
- **FR-11:** Sistem mükellef bazında PDF rapor üretmeli
- **FR-12:** Sistem açık fatura ve çek listesini Excel olarak vermeli
- **FR-13:** Panel çek portföyünü ve karşılıksız çekleri göstermeli
- **FR-14:** Tüm tutarlar `tl()`, tüm tarihler `tarih()` ile biçimlendirilmeli — ekranda ham sayı olmamalı
- **FR-15:** Demo veri seti `?demo=1` ile erişilebilir kalmalı (satış görüşmesi için)

---

## 5. Kapsam Dışı (Non-Goals)

Bunlar **bilinçli olarak** MVP'de yok:

- ❌ **Telegram/WhatsApp entegrasyonu** → Faz 2
- ❌ **Belge okuma / OCR** → Faz 2
- ❌ **Banka API bağlantısı** → hiçbir zaman planlanmadı (ANALIZ #4)
- ❌ **e-Fatura entegrasyonu** → Faz 3 (özel entegratör gerekir, GİB ücretsiz API vermiyor)
- ❌ **Mükellef girişi / mükellef arayüzü** → MVP'de sadece müşavir kullanıcı var
- ❌ **Ödeme alma / abonelik** → pilot dönemi ücretsiz, tahsilat sonra (iyzico/PayTR)
- ❌ **Beyanname üretimi** → Cashly muhasebe yazılımı değil, müşavir beyannameyi kendi programından verir
- ❌ **Çoklu kullanıcı / ekip** → bir müşavir = bir hesap
- ❌ **Mobil uygulama** → responsive web yeterli

---

## 6. Tasarım Notları

- Mevcut panel görünümü korunuyor: sol menü + üstte özet kartlar + risk sıralı tablo
- Yeni sayfalar mevcut `bilesen/Kart.tsx` ve `bilesen/RiskRozeti.tsx` bileşenlerini kullanmalı, yenisi yazılmamalı
- Türkçe modül isimlendirmesi sürüyor (`alan/`, `bilesen/`, `sayfa/`) — yeni dosyalar da aynı düzende
- Renk kodu anlamı sabit: kırmızı = riskli, sarı = izlemede, yeşil = sağlıklı. Başka yerde bu renkler farklı anlamda kullanılmamalı
- Boş durumlar (hiç mükellef yok, hiç fatura yok) tasarlanmalı — boş tablo gösterilmemeli

---

## 7. Teknik Notlar

**Stack:** React + Vite + TypeScript + Tailwind v4 + Recharts (mevcut) · Supabase (Auth + Postgres + RLS + Storage) · Vercel

**Kritik noktalar:**

1. **Tailwind v4 kaydı:** `vite.config.ts`'te `tailwindcss()` plugin'i kayıtlı olmalı. 2026-07-22'de eksikti, sayfa stilsiz render oluyordu — sessiz hata, build başarılı geçiyordu.
2. **RLS testi zorunlu:** Politika yazmak yetmez, ikinci hesapla negatif test yapılmalı. RLS'i açmayı unutmak en sık yapılan Supabase hatası.
3. **`BUGUN` sabiti:** `bicim.ts`'te demo için `2026-07-20` sabitlenmiş. Gerçek veriye geçerken `new Date()` olmalı, ama demo modunda sabit kalmalı.
4. **Hesaplama nerede:** Risk ve tahmin şimdilik **istemcide** hesaplanıyor. MVP için yeterli (mükellef sayısı düşük). Faz 2'de Python tarafına taşınacak — bu yüzden `alan/` klasörü UI'dan bağımsız kalmalı, React import etmemeli.
5. **KVKK:** Finansal veri işleniyor. Aydınlatma metni (`landing/gizlilik.html`) mevcut. Panelde de ilk girişte açık rıza kaydı alınmalı, `musavir` tablosunda tarihiyle saklanmalı. VERBİS kaydı ölçek büyüyünce.
6. **SMS maliyeti:** Supabase telefon girişi harici SMS sağlayıcı ister (Twilio/MessageBird). Mesaj başına ücret var. Google girişi bedava — önce o yapılmalı.

**Faz 2 için şimdiden hazırlık:**
- Mesajlaşma mimarisi **kanal-bağımsız** kurulmalı: `davet_gonder(kanal, numara)` gibi bir soyutlama. Telegram'la başlayıp WhatsApp'a geçerken iş mantığı değişmemeli.
- Telegram botu bedava ve anında kurulur; WhatsApp Business API bir BSP (Twilio/360dialog) + Meta işletme doğrulaması + template onayı ister.
- **İki kanalda da opt-in zorunlu:** bot/işletme, kullanıcı `/start` demeden veya template davete yanıt vermeden mesaj atamaz. "Onaysız erişim" teknik olarak mümkün değil, denenirse hesap kapatılır.

---

## 8. Başarı Ölçütleri

- Yeni bir müşavir, yardım almadan **5 dakikada** hesap açıp ilk mükellefini ekleyebiliyor
- 60 satırlık bir Excel **1 dakikadan kısa** sürede aktarılıyor, hatalı satırlar açıkça raporlanıyor
- Panel 50 mükellefle **1 saniyenin altında** yükleniyor
- İkinci bir hesapla yapılan izolasyon testi **0 satır** dönüyor
- Pilot müşavir "bunu gerçekten kullanırım" diyor — asıl ölçüt bu, geri kalanı teknik

---

## 9. Kapanan Sorular (2026-07-22)

**1. Vergi takvimi — ÇÖZÜLDÜ, doğrulandı.** İki hata bulundu ve düzeltildi:

| Kalem | Eski (yanlış) | Doğru | Not |
|---|---|---|---|
| KDV | 26 | **28** | Beyan ve ödeme aynı gün |
| SGK primi ödeme | 23 | **ayın son günü** | 26'sı beyan (MPHB), ödeme ay sonu — ikisi karışmıştı |
| Muhtasar + prim | 26 | 26 ✅ | Doğruymuş |
| Geçici vergi | 17, şubat/mayıs/ağustos/kasım | 17 ✅ | Doğruymuş |
| Maaş | 5 | 5 ✅ | Yasal değil, işletme pratiği |

⚠️ GİB bu süreleri sirkülerle sık sık uzatıyor (örn. 2026 nisan dönemi MPHB 26 Mayıs → 3 Haziran). Takvim doğru ama belirli bir ay için kesin değil. Gerçek veriye geçince sirküler takibi gerekebilir — MVP kapsamında değil.

**2. Excel formatı — genel çözüm, şablon yok.** Hangi programdan geleceği belirsiz (Luca/Zirve/Logo/elle hazırlanmış). Bu yüzden US-011'deki **sütun eşleme ekranı zorunlu**, hazır şablon opsiyonel. Pilot müşavirlerden gelen ilk 3-5 dosya görüldükten sonra en sık formata "tek tıkla eşle" kısayolu eklenir.

**3. Cari sayısı 10-200 — hem liste hem arama.** Alt sınır liste, üst sınır arama gerektiriyor. Karar: **tek ekran, üstte arama kutusu, altta liste.** 20'den az cari varsa arama kutusu görünmez (gereksiz gürültü). Sayfalama yerine sanal kaydırma değil — 200 satır düz listede sorunsuz.

**4. Fiyat — 1 ay ücretsiz, sonra 990 TL.** 3 ay yerine 1 ay: "korkutmayalım" değil, tam tersi — kısa deneme kararı hızlandırır, 3 ay beklerken müşavir unutur. 2.490 TL'lik ikinci kademe MVP'de yok, tek fiyat var. Portföy paketi fikri Faz 2'ye ertelendi.
> ⚠️ MVP'de **tahsilat yok** (US listesinde ödeme hikâyesi bulunmuyor). Pilot dönem ücretsiz işliyor; iyzico/PayTR entegrasyonu ilk ödeme günü gelmeden önce ayrı iş olarak planlanmalı.

**5. Rapor — tek şablon, iki kullanım.** Aynı PDF hem müşavirin arşivine hem mükellefe gidiyor. Bu yüzden dil **mükellefin anlayacağı** seviyede olmalı (müşavire özel kısaltma/jargon yok) ama müşavirin işine yarayacak detayı da taşımalı. Tek şablonla başla, ayrışma ihtiyacı doğarsa böl.

---

## 10. Kalan Açık Sorular

1. Pilot müşavirlerin gerçek Excel dosyaları görülmeden sütun eşleme ekranının yeterliliği bilinemez — ilk 3 pilotta izlenecek.
2. 990 TL'nin enflasyon karşısında ne zaman revize edileceği (ANALIZ #8: TL fiyat endeksleme şart).
3. Mükellef kendi verisini görmek isterse ne olacak? MVP'de mükellef arayüzü yok — talep gelirse Faz 2 kapsamı büyür.
