import { Timestamp } from "firebase/firestore";
import { tryToPoints, calculateAttendanceReward } from "@/constants/economy";
import type {
  DailyCard,
  EarnedBadge,
  EventItem,
  PointHistoryEntry,
  StoryItem,
  TicketItem,
} from "@/types/models";

/**
 * Önizleme Modu ve boş Firestore koleksiyonları için örnek veriler.
 * Gerçek Firebase anahtarları bağlıyken Firestore'daki canlı veriler önceliklidir.
 */

const daysFromNow = (days: number, hour = 14, minute = 0): Timestamp => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return Timestamp.fromDate(date);
};

export interface MoodOption {
  tag: string;
  label: string;
  hint: string;
}

export const DAILY_MOOD_OPTIONS: MoodOption[] = [
  { tag: "Sakin", label: "Sakin", hint: "Yavaşlamak ve derin nefes almak" },
  { tag: "Yaratıcı", label: "Yaratıcı", hint: "Ellerinle yeni bir şey üretmek" },
  { tag: "Meraklı", label: "Meraklı", hint: "Yeni bir deneyim keşfetmek" },
  { tag: "Sosyal", label: "Sosyal", hint: "Sıcak bir masada tanışmak" },
  { tag: "Dingin", label: "Dingin", hint: "Kendi içine küçük bir mola" },
];

export const MOCK_STORIES: StoryItem[] = [
  {
    storyId: "story-mascot-ilham",
    type: "MASCOT",
    title: "İlham Notu",
    thumbnailUrl: "",
    mediaUrl: "",
    caption:
      "Bu hafta acele etmeyenlerin haftası! Yeni bir atölye masasında kendine keyifli bir mola ver.",
    actionEventId: null,
    order: 1,
    expiresAt: daysFromNow(7),
    posterStyle: {
      frameColor: "#006EE9",
      cardColor: "#D8F6FF",
      inkColor: "#000181",
      headline: "Haftanın İlhamı",
      layout: "mascot-buddy",
      mascotId: "dopamine-blue",
      speechText:
        "Selam dostum! Ben İlham. Bugün kendine küçük bir yaratıcı mola ayırmaya ne dersin?",
    },
  },
  {
    storyId: "story-sicak-sarap",
    type: "EVENT_TEASER",
    title: "Sıcak Şarap Mumu",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=400&q=80",
    mediaUrl:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1080&q=85",
    caption:
      "Tarçın, yıldız anason ve yakut tonlarında kendi kadeh sıcak şarap mumunu tasarladığımız sıcacık kış buluşması.",
    actionEventId: "evt-sicak-sarap-mumu",
    order: 2,
    expiresAt: daysFromNow(5),
    posterStyle: {
      frameColor: "#000181",
      cardColor: "#FFE96B",
      inkColor: "#0D1042",
      headline: "Sıcak Şarap Mumu Atölyesi",
      layout: "event-poster",
      workshopArtKey: "mulled-wine-candle",
      badgeText: "KONTENJAN AÇIK",
      eyebrow: "KIŞ ÖZEL ATÖLYE",
      metaSubline: "Beşirli · 850 TL · ✦ 1.063 P",
    },
  },
  {
    storyId: "story-tarot-vitray",
    type: "EVENT_TEASER",
    title: "Tarot Vitray",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
    mediaUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1080&q=85",
    caption:
      "Işıkla parlayan cam boyalarıyla kendi tarot kartını vitray tekniğiyle boyuyoruz. Hiç çizim deneyimi gerekmez.",
    actionEventId: "evt-tarot-vitray",
    order: 3,
    expiresAt: daysFromNow(8),
    posterStyle: {
      frameColor: "#83E7FF",
      cardColor: "#DCF0FF",
      inkColor: "#0D1042",
      headline: "Tarot Vitray Atölyesi",
      layout: "event-poster",
      workshopArtKey: "tarot-vitray",
      badgeText: "YENİ ATÖLYE",
      eyebrow: "YENİ SEZON",
      metaSubline: "Ortaköy · 950 TL · ✦ 1.188 P",
    },
  },
  {
    storyId: "story-mascot-seri",
    type: "MASCOT",
    title: "7 Gün Serisi",
    thumbnailUrl: "",
    mediaUrl: "",
    caption:
      "Günün Kartını 7 gün üst üste açtığında 7. gün +22 Puan seri bonusu hesabına eklenir.",
    actionEventId: null,
    order: 4,
    expiresAt: daysFromNow(14),
    posterStyle: {
      frameColor: "#E8A0FF",
      cardColor: "#FFFBE0",
      inkColor: "#000181",
      headline: "7 Gün Seri Bonusu",
      layout: "mascot-buddy",
      mascotId: "serotonin-yellow",
      speechText:
        "Hey-hey! Günün kartını 7 gün üst üste çektiğinde +22 Puan bonus seni bekliyor :)",
    },
  },
  {
    storyId: "story-vision-board",
    type: "EVENT_TEASER",
    title: "Vision Board",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80",
    mediaUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1080&q=85",
    caption:
      "Yeni yıl hayallerini dergi kesitleri, polaroidler ve el yapımı çıkartmalarla kendi ilham panona dönüştür.",
    actionEventId: "evt-vision-board",
    order: 5,
    expiresAt: daysFromNow(10),
    posterStyle: {
      frameColor: "#D0FFA4",
      cardColor: "#96FFB8",
      inkColor: "#0D1042",
      headline: "Vision Board Atölyesi",
      layout: "event-poster",
      workshopArtKey: "vision-board",
      badgeText: "POPÜLER",
      eyebrow: "YENİ YIL RİTÜELİ",
      metaSubline: "Moda · 760 TL · ✦ 950 P",
    },
  },
  {
    storyId: "story-papirus-portre",
    type: "EVENT_TEASER",
    title: "Papirüs Portre",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80",
    mediaUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1080&q=85",
    caption:
      "Dokulu gerçek papirüs kağıdına canlı pastel renklerle kendi modern otoportreni boyadığımız özgün sanat akşamı.",
    actionEventId: "evt-papirus-portre",
    order: 6,
    expiresAt: daysFromNow(12),
    posterStyle: {
      frameColor: "#006EE9",
      cardColor: "#B5EEFF",
      inkColor: "#0D1042",
      headline: "Papirüs Kağıdına Portre Boyama",
      layout: "event-poster",
      workshopArtKey: "papyrus-portrait",
      badgeText: "SINIRLI YER",
      eyebrow: "SANAT BULUŞMASI",
      metaSubline: "Galata · 900 TL · ✦ 1.125 P",
    },
  },
  {
    storyId: "story-mascot-ritim",
    type: "MASCOT",
    title: "Mola Zamanı",
    thumbnailUrl: "",
    mediaUrl: "",
    caption:
      "Arkadaşını davet ettiğinde ilk atölyesinde sana +190, ona +125 puan tanımlanır.",
    actionEventId: null,
    order: 7,
    expiresAt: daysFromNow(14),
    posterStyle: {
      frameColor: "#7B61FF",
      cardColor: "#FFECF4",
      inkColor: "#000181",
      headline: "Birlikte Daha Güzel",
      layout: "mascot-buddy",
      mascotId: "oxytocine-pink",
      speechText:
        "Selam! Birlikte üretmek ruhuna iyi gelir. Davet kodunu yakın bir arkadaşına göndermeyi unutma!",
    },
  },
];

export const MOCK_DAILY_CARDS: DailyCard[] = [
  {
    cardId: "card-sakin-1",
    moodTag: "Sakin",
    cardTitle: "Yavaşlığın Zarafeti",
    message:
      "Bugün her şeyi yetiştirmek zorunda değilsin. Sadece sıcak bir ışığın yanında derin bir nefes almak bile güne anlam katar.",
    suggestedEventId: "evt-sicak-sarap-mumu",
    illustrationUrl:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80",
  },
  {
    cardId: "card-yaratici-1",
    moodTag: "Yaratıcı",
    cardTitle: "Kusurlu Çizginin Güzelliği",
    message:
      "Mükemmel olanı beklemek yerine ilk fırça izini bırak. En unutulmaz parçalar, ellerin düşünmeyi bırakıp hissetmeye başladığı anda ortaya çıkar.",
    suggestedEventId: "evt-papirus-portre",
    illustrationUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
  },
  {
    cardId: "card-merakli-1",
    moodTag: "Meraklı",
    cardTitle: "Tanımadığın Bir Sokak",
    message:
      "Bugün alışık olduğun rotanın bir köşesinden farklı sap. Küçük bir merak, seni uzun zamandır aradığın bir ilhamla karşılaştırabilir.",
    suggestedEventId: "evt-tarot-vitray",
    illustrationUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
  },
  {
    cardId: "card-sosyal-1",
    moodTag: "Sosyal",
    cardTitle: "Aynı Masanın Sıcaklığı",
    message:
      "Bazı sohbetler yalnızca birlikte hayal kurarken açılır. Yeni bir yüzle göz göze gelmek için kendine küçük bir alan aç.",
    suggestedEventId: "evt-vision-board",
    illustrationUrl:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80",
  },
  {
    cardId: "card-dingin-1",
    moodTag: "Dingin",
    cardTitle: "İçindeki Sessiz Atölye",
    message:
      "Dışarıdaki gürültüyü bir süreliğine kıs. Kendi ritmine döndüğünde neye evet, neye hayır demek istediğin kendiliğinden berraklaşır.",
    suggestedEventId: "evt-sicak-sarap-mumu",
    illustrationUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
  },
];

export const MOCK_UPCOMING_EVENTS: EventItem[] = [
  {
    eventId: "evt-sicak-sarap-mumu",
    title: "Sıcak Şarap Mumu Atölyesi",
    eyebrow: "KIŞ ÖZEL ATÖLYE",
    workshopArtKey: "mulled-wine-candle",
    description:
      "Şarap kadehinde yakut tonları, tarçın çubuğu, yıldız anason ve baharatlı kış esanslarıyla kendi sıcak şarap mumunu tasarlıyoruz.",
    date: daysFromNow(4, 19, 0),
    status: "UPCOMING",
    capacity: 16,
    registeredCount: 12,
    priceTRY: 850,
    pricePoints: tryToPoints(850),
    rewardPoints: calculateAttendanceReward(850, 1),
    location: {
      venueName: "Atölye Manifest Beşirli",
      address: "Beşirli Mah. Sahil Yolu No:42",
      lat: 41.0034,
      lng: 39.6712,
    },
    coverImageUrl:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=960&q=80",
    badgeTemplateId: "badge-sicak-sarap-mumu",
    badgeIconUrl:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=240&q=80",
  },
  {
    eventId: "evt-tarot-vitray",
    title: "Tarot Vitray Atölyesi",
    eyebrow: "YENİ SEZON",
    workshopArtKey: "tarot-vitray",
    description:
      "Seçtiğin tarot arketipini şeffaf cam üzerine kontür ve canlı vitray boyalarıyla işleyerek pencere kenarında ışıldayan bir parça üretiyoruz.",
    date: daysFromNow(7, 15, 0),
    status: "UPCOMING",
    capacity: 14,
    registeredCount: 9,
    priceTRY: 950,
    pricePoints: tryToPoints(950),
    rewardPoints: calculateAttendanceReward(950, 1),
    location: {
      venueName: "Cam & Işık Stüdyosu",
      address: "Ortaköy Çarşı Sk. No:18",
      lat: 41.0473,
      lng: 29.0268,
    },
    coverImageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=960&q=80",
    badgeTemplateId: "badge-tarot-vitray",
    badgeIconUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=240&q=80",
  },
  {
    eventId: "evt-vision-board",
    title: "Vision Board Atölyesi",
    eyebrow: "YENİ YIL RİTÜELİ",
    workshopArtKey: "vision-board",
    description:
      "Yeni dönem hedeflerini, estetik dergi kesitleri, polaroidler, washi bantlar ve sıcak sohbet eşliğinde kişisel ilham panona dönüştür.",
    date: daysFromNow(11, 14, 0),
    status: "UPCOMING",
    capacity: 16,
    registeredCount: 10,
    priceTRY: 760,
    pricePoints: tryToPoints(760),
    rewardPoints: calculateAttendanceReward(760, 1),
    location: {
      venueName: "Kolektif Masa Moda",
      address: "Moda Cad. Bahçe İçi No:9",
      lat: 40.9856,
      lng: 29.0281,
    },
    coverImageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=960&q=80",
    badgeTemplateId: "badge-vision-board",
    badgeIconUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=240&q=80",
  },
  {
    eventId: "evt-papirus-portre",
    title: "Papirüs Kağıdına Portre Boyama",
    eyebrow: "SANAT BULUŞMASI",
    workshopArtKey: "papyrus-portrait",
    description:
      "El yapımı dokulu papirüs kağıdına guaj ve akrilik pastel tonlarla kendi modern otoportreni boyadığın özgür bir sanat buluşması.",
    date: daysFromNow(15, 16, 30),
    status: "UPCOMING",
    capacity: 12,
    registeredCount: 5,
    priceTRY: 900,
    pricePoints: tryToPoints(900),
    rewardPoints: calculateAttendanceReward(900, 1),
    location: {
      venueName: "Galata Eskiz Atölyesi",
      address: "Mumhane Cad. No:24",
      lat: 41.0241,
      lng: 28.9776,
    },
    coverImageUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=960&q=80",
    badgeTemplateId: "badge-papirus-portre",
    badgeIconUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=240&q=80",
  },
];

export const MOCK_POINT_HISTORY: PointHistoryEntry[] = [
  {
    txId: "tx-attendance-autumn",
    type: "EARN",
    source: "EVENT_ATTENDANCE",
    amount: 1000,
    description: "Önceki atölye katılımları & seri birikimi",
    relatedId: "evt-sonbahar-comlek",
    createdAt: daysFromNow(-3, 18, 30),
  },
  {
    txId: "tx-welcome",
    type: "EARN",
    source: "WELCOME_BONUS",
    amount: 65,
    description: "Your Path Social Club Hoş Geldin Bonusu",
    relatedId: null,
    createdAt: daysFromNow(-7, 10, 15),
  },
];

export const MOCK_TICKETS: TicketItem[] = [
  {
    ticketId: "tkt-demo-active-01",
    userId: "demo_member_001",
    eventId: "evt-vision-board",
    eventTitle: "Vision Board Atölyesi",
    eventDate: daysFromNow(11, 14, 0),
    venueName: "Kolektif Masa Moda",
    paymentMethod: "TRY",
    amountPaid: 760,
    qrCodeValue: "YP-VISION-DEMO01-A94F2B",
    status: "ACTIVE",
    purchasedAt: daysFromNow(-1, 14, 20),
    checkedInAt: null,
  },
  {
    ticketId: "tkt-demo-checked-01",
    userId: "demo_member_001",
    eventId: "evt-sonbahar-comlek",
    eventTitle: "Sonbahar Çömlek & Bitki Çayı Buluşması",
    eventDate: daysFromNow(-10, 16, 0),
    venueName: "Kil & Keten Stüdyo",
    paymentMethod: "TRY",
    amountPaid: 850,
    qrCodeValue: "YP-SONBAH-DEMO01-C12E88",
    status: "CHECKED_IN",
    purchasedAt: daysFromNow(-16, 11, 5),
    checkedInAt: daysFromNow(-10, 16, 12),
  },
];

export const MOCK_EARNED_BADGES: EarnedBadge[] = [
  {
    badgeId: "badge-zeytin-sabun",
    eventId: "evt-zeytin-sabun",
    title: "Zeytin Dalı & Doğal Sabun Atölyesi",
    spiralStep: 1,
    iconUrl:
      "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=360&q=80",
    googlePhotosAlbumUrl: "https://photos.app.goo.gl/your-path-zeytin-sabun",
    unlockedAt: daysFromNow(-28, 15, 20),
  },
  {
    badgeId: "badge-sonbahar-comlek",
    eventId: "evt-sonbahar-comlek",
    title: "Sonbahar Çömlek & Bitki Çayı Buluşması",
    spiralStep: 2,
    iconUrl:
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=360&q=80",
    googlePhotosAlbumUrl: "https://photos.app.goo.gl/your-path-sonbahar-comlek",
    unlockedAt: daysFromNow(-10, 16, 12),
  },
];
