# Your Path Social Club — Mobil Uygulama & Altyapı Spesifikasyonu

## 1. Proje Özeti ve Tasarım Dili
**Your Path Social Club**, yaratıcı atölyeler ve topluluk etkinlikleri düzenleyen bir sosyal kulübün üyelik, bilet, oyunlaştırma (gamification) ve anı paylaşım mobil uygulamasıdır.
- **Tasarım Dili:** Sıcak, minimalist, editoryal ve samimi. Kurumsal veya kalıplaşmış ifadelerden kaçınılır.
- **Renk & Tipografi Yaklaşımı:** Krem/kum tonları, sıcak toprak/terakota vurgular, başlıklar için zarif serif, arayüz metinleri için okunaklı sans-serif fontlar.

---

## 2. Teknoloji Yığını (Tech Stack)
- **Mobil Uygulama:** React Native (Expo) — iOS & Android tek kod tabanı.
- **Backend & Veritabanı:** Firebase (Authentication, Cloud Firestore, Cloud Functions v2 TypeScript, Cloud Messaging / Push Bildirimleri).
- **Medya Depolama (Görsel & Story Videoları):** **Cloudflare R2** (Sıfır trafik maliyeti / Zero Egress). Dosyalar R2'ye yüklenir, oluşan herkese açık CDN URL'si Firestore dokümanına yazılır.
- **Etkinlik Fotoğraf Albümleri:** Google Fotoğraflar paylaşım linkleri (yalnızca ilgili etkinliğe katılan kullanıcılara açılır).
- **Yönetim Paneli:** `admin/index.html` (Cloudflare R2 yükleme ve Firestore kayıt arayüzü).

---

## 3. Ekran Mimarisi ve Temel Özellikler

### A. Ana Sayfa (Keşif & Günlük Ritüel)
1. **Üst Bar (Sabit):**
   - Sol: `"Merhaba, [İsim]"` karşılaması.
   - Sağ: Bildirim çanı ikonu + güncel puan rozeti (`✦ [pointsBalance] Puan`, tıklandığında Puan Geçmişi açılır).
2. **Maskot & Etkinlik Story Alanı:** Yatay kaydırmalı yuvarlak story balonları. Kulübün çizgisel animasyon maskotunun kısa hikayeleri, haftalık enerji notları ve yaklaşan etkinlik duyuruları (`stories` koleksiyonu).
3. **Günlük Ritüel Alanı ("Modun Nasıl? / Günün Kartını Çek"):**
   - Kullanıcı modunu seçer veya kapalı karta dokunarak günün mesajını açar (`dailyCards`).
   - Günde 1 kez **+7 Puan** kazandırır (7 gün üst üste seride 7. gün **+22 Puan**).
   - **Doğum Günü İstisnası:** Kullanıcının doğum gününde bu kart özel kutlama kartına dönüşür ve sabah otomatik **+125 Puan** tanımlanır.
4. **Yaklaşan Etkinlikler Akışı:** Minimalist etkinlik kartları (kapak görseli, tarih, mekan, kalan kontenjan).

### B. Etkinlikler ve Etkinlik Detay
- **Konum Yönlendirmesi:** Mekan adının yanında **"Haritada Aç"** butonu bulunur; cihazdaki Google Maps / Apple Maps uygulamasını koordinatlarla (`lat`, `lng`) başlatır.
- **Çift Seçenekli Fiyat Görünümü (Toggle):** Alt barda **`Fiyat ile Gör`** | **`Puan ile Gör`** geçişi bulunur.
- **Kayıt ve Puanla Satın Alma:**
  - Fiyat modunda standart kayıt/ödeme akışı.
  - Puan modunda bakiye yeterliyse `redeemTicketWithPoints` Cloud Function'ı ile tek tıkla bilet alınır; yetersizse eksik puan tutarı gösterilir.

### C. Biletlerim
- Satın alınan veya puanla edinilen biletlerin listesi (`tickets` koleksiyonu).
- Her bilette girişte okutulmak üzere benzersiz **QR Kod** (`qrCodeValue`) yer alır.

### D. Yolculuğum (Profil, Spiral Harita & Anılar)
1. **Arkadaşını Davet Et Kartı:** Kişiye özel davet kodu (`referralCode`) ve paylaşım butonu.
2. **Spiral İlerleme Haritası:** Kullanıcının katıldığı her etkinlik, profilde dıştan içe (veya merkezden dışa) büyüyen çizgisel bir **spiral rota** üzerinde yeni bir madalya/rozet olarak açılır.
3. **Seçili Madalya Detayı & Google Fotoğraflar Albümü:** Açılmış bir madalyaya tıklandığında etkinlik özeti ve yalnızca o etkinliğe katılmış kullanıcılara aktif olan **"Etkinlik Fotoğraf Albümünü Aç"** (Google Fotoğraflar) butonu görünür.
4. **Puan Geçmişi:** Kazanılan ve harcanan tüm puanların tarih sırasıyla listesi (`pointHistory`).

---

## 4. Puan Ekonomisi ve Spiral Kuralları (1 TL = 1.25 Puan)
Algısal ayrıştırma ve içeride sürekli küsüratlı bakiye kalması için **1 TL = 1.25 Puan** dönüşümü uygulanır.

### Bilet Puan Formülü
- `pricePoints = Math.round(priceTRY * 1.25)`
  - *Örn: 800 TL = 1.000 Puan | 900 TL = 1.125 Puan | 1.200 TL = 1.500 Puan*

### Puan Kazanım Tablosu
- **Hoş Geldin Bonusu:** `+65 Puan` (İlk kayıt, tek seferlik)
- **Ücretli Etkinlik Katılımı:** `Math.round(priceTRY * 0.15 * 1.25 * spiralMultiplier)` (QR check-in sonrası yatar. Puanla alınan ücretsiz bilette tekrar katılım puanı verilmez, ancak spiral rozeti ve fotoğraf albümü açılır.)
- **Arkadaş Daveti:** Davet edene `+190 Puan`, yeni üyeye `+125 Puan` (Davet edilen kişi ilk ücretli etkinliğine check-in yaptığında tetiklenir).
- **Günün Kartı / Mod Seçimi:** `+7 Puan` (Günde 1 kez; 7. gün serisinde `+22 Puan`).
- **Doğum Günü Hediyesi:** `+125 Puan` (Yılda 1 kez).
- **İptal Kuralı:** Etkinliğe 48 saatten fazla kala iptalde puanın %100'ü iade edilir; 48 saatten az kala iade yapılmaz.

### Spiral Seviyeleri (Her 3 Etkinlikte 1 Seviye)
1. **1. Halka — Yolcu (1–2 Etkinlik):** `1.0x` katılım puanı çarpanı.
2. **2. Halka — İz Sürücü (3–5 Etkinlik):** `1.2x` çarpan + özel profil çerçevesi.
3. **3. Halka — Atölye Ruhu (6–8 Etkinlik):** `1.3x` çarpan + yeni atölyelere 24 saat erken kayıt.
4. **4. Halka — Yolun Kendisi (9+ Etkinlik):** `1.5x` çarpan + yılda 1 kez %50 puan indirimi kuponu.

---

## 5. Firebase Cloud Firestore Veritabanı Şeması

### `users/{uid}`
- `uid`, `firstName`, `lastName`, `email`, `birthDate` (`YYYY-MM-DD`)
- `pointsBalance` (number), `completedEventCount` (number), `spiralLevel` (1–4)
- `referralCode` (string), `referredBy` (uid | null), `referralRewardClaimed` (boolean)
- `fcmToken` (string), `lastDailyRitualDate` (`YYYY-MM-DD`), `createdAt` (timestamp)
- **Alt Koleksiyon `users/{uid}/pointHistory/{txId}`:** `type` (`EARN` | `SPEND`), `source`, `amount`, `description`, `relatedId`, `createdAt`
- **Alt Koleksiyon `users/{uid}/earnedBadges/{eventId}`:** `badgeId`, `eventId`, `title`, `spiralStep`, `iconUrl`, `googlePhotosAlbumUrl`, `unlockedAt`

### `events/{eventId}`
- `eventId`, `title`, `description`, `date` (timestamp), `status` (`UPCOMING` | `COMPLETED` | `CANCELLED`)
- `capacity`, `registeredCount`, `priceTRY`, `pricePoints`, `rewardPoints`
- `location`: `{ venueName, address, lat, lng }`
- `coverImageUrl`, `badgeTemplateId`, `badgeIconUrl`
- **Gizli Alt Doküman `events/{eventId}/privateDetails/secrets`:** `{ googlePhotosAlbumUrl }`

### `tickets/{ticketId}`
- `ticketId`, `userId`, `eventId`, `eventTitle`, `eventDate`, `venueName`
- `paymentMethod` (`POINTS` | `TRY`), `amountPaid`, `qrCodeValue`
- `status` (`ACTIVE` | `CHECKED_IN` | `CANCELLED`), `purchasedAt`, `checkedInAt`

### `stories/{storyId}`
- `storyId`, `type` (`MASCOT` | `EVENT_TEASER`), `title`, `thumbnailUrl`, `mediaUrl`, `caption`, `actionEventId`, `order`, `expiresAt`

### `dailyCards/{cardId}`
- `cardId`, `moodTag`, `cardTitle`, `message`, `suggestedEventId`, `illustrationUrl`

---

## 6. Cloudflare R2 Medya Yapısı
- **Bucket Adı:** `your-path-media` (Public Access / Custom Domain: `https://media.yourpathclub.com`)
- **Klasör Hiyerarşisi:** `/events/`, `/badges/`, `/stories/`, `/cards/`
