# PROJE KONTEKSTİ — KOBİ Cashflow SaaS

> Bu belge yeni bir Claude oturumunda **ilk mesaj** olarak yapıştırılmak içindir.
> Amaç: projeyi sıfırdan anlatmadan devam edebilmek.

## Ben kimim
- Adım: Gökhan
- Lokasyon: Türkiye
- Profil: Full-stack developer (React, Supabase, Docker, API).
  AmazenLens (canlı SaaS) kurucusu. Perakende operasyon
  yöneticisi (Ecrou). Güçlü teknik background.
- Şirket yapım: Türk şahıs şirketi + Wyoming LLC kuruyorum
- Çalışma stili: Solo founder, maliyet duyarlı, önce çalışır
  sonra güzelleşir yaklaşımı

## Proje
- Ürün adı: **[KARAR VER VE BURAYA YAZ]** (geçici kod adı: kobi-cashflow)
- Aday isimler: Akış / Cashly / NakitAI
- Kategori: B2B SaaS, Fintech, AI destekli

## Ne yapıyor
Türkiye'deki 5-30 çalışanlı KOBİ'lere:
- Banka ekstresi + e-fatura verisinden nakit akışı tahmini
- Geciken alacak takibi ve risk puanlaması
- Haftalık otomatik finansal özet (mail/WhatsApp)
- Basit "ne yapmalıyım" AI önerisi

## Ne YAPMAZ (şimdilik)
- Ödeme işlemi yapmaz
- Kredi vermez (regülasyon riski)
- Muhasebe yazılımı değil
- Banka API'si yok (henüz)

## Stack
- Frontend: React (Lovable veya Cursor ile)
- Backend/DB: Supabase
- AI: Claude API
- Mail: Resend
- Hosting: Vercel
- Maliyet: ~50$/ay

## Fiyatlandırma
- Başlangıç: 990 TL/ay (3 kullanıcı, 1 hesap)
- Büyüme: 2.490 TL/ay (10 kullanıcı, 5 hesap, WhatsApp)
- İlk hedef: 30 ödeme yapan müşteri

## Satış kanalı
- Serbest muhasebeciler (partner program, %25 komisyon)
- LinkedIn içerik
- KOBİ Facebook grupları

## Faz planı
- Faz 0: Müşteri görüşmeleri (bu hafta)
- Faz 1: MVP (8 hafta)
- Faz 2: 30 müşteri (4 ay)
- Faz 3: 300 müşteri + seed round (12 ay)
- Faz 4: Cross-border modül + 1000 müşteri (24 ay)

## 5 yıl hedefi
Türkiye KOBİ finansal işletim sistemi → MENA açılımı
Potansiyel exit: Logo/Mikro satın alımı veya yabancı fintech

## Benden istenen
Bu context'e göre devam et. Sıfırdan anlatmama gerek yok.
Türkçe konuş. Direkt ve pratik ol.

---

> ⚠️ ÖNEMLİ: Bu belgedeki bazı teknik varsayımlar düzeltildi.
> Devam etmeden önce `ANALIZ.md` dosyasındaki 8 maddelik düzeltme listesini oku.
> Özellikle: rakip = Paraşüt (Float değil), tahsilat = iyzico/PayTR (Stripe değil),
> e-fatura = özel entegratör (ücretsiz API değil), asıl iş = banka ekstre parsing.
