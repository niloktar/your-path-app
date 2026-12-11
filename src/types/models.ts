import type { Timestamp, FieldValue } from "firebase/firestore";
import type { SpiralLevelNumber } from "@/constants/economy";
import type { AvatarId } from "@/components/ui/ClubAvatar";
import type { StoryMascotId } from "@/components/stories/StoryMascotArt";
import type { WorkshopArtKey } from "@/components/events/WorkshopPosterArt";

/**
 * Firestore Şema Tipleri — PROJECT_SPEC.md Bölüm 5 ile birebir uyumludur.
 */

export interface UserProfile {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  /** YYYY-MM-DD formatında doğum tarihi */
  birthDate: string;
  /** İllüstratif kulüp karakter avatarı */
  avatarId?: AvatarId;
  pointsBalance: number;
  completedEventCount: number;
  spiralLevel: SpiralLevelNumber;
  referralCode: string;
  referredBy: string | null;
  referralRewardClaimed: boolean;
  fcmToken: string;
  /** YYYY-MM-DD formatında son günlük ritüel tarihi */
  lastDailyRitualDate: string | null;
  createdAt: Timestamp | FieldValue | string | null;
}

export type PointTransactionType = "EARN" | "SPEND";

export type PointTransactionSource =
  | "WELCOME_BONUS"
  | "EVENT_ATTENDANCE"
  | "TICKET_PURCHASE"
  | "REFERRAL"
  | "DAILY_RITUAL"
  | "BIRTHDAY_GIFT"
  | "TICKET_REFUND";

export interface PointHistoryEntry {
  txId: string;
  type: PointTransactionType;
  source: PointTransactionSource | string;
  amount: number;
  description: string;
  relatedId: string | null;
  createdAt: Timestamp | null;
}

export interface EarnedBadge {
  badgeId: string;
  eventId: string;
  title: string;
  spiralStep: number;
  iconUrl: string;
  googlePhotosAlbumUrl: string | null;
  unlockedAt: Timestamp | null;
}

export type EventStatus = "UPCOMING" | "COMPLETED" | "CANCELLED";

export interface EventLocation {
  venueName: string;
  address: string;
  lat: number;
  lng: number;
}

export interface EventItem {
  eventId: string;
  title: string;
  description: string;
  date: Timestamp;
  status: EventStatus;
  capacity: number;
  registeredCount: number;
  priceTRY: number;
  pricePoints: number;
  rewardPoints: number;
  location: EventLocation;
  coverImageUrl: string;
  badgeTemplateId: string;
  badgeIconUrl: string;
  /** 3. foto tarzı özel illüstratif atölye posteri anahtarı */
  workshopArtKey?: WorkshopArtKey;
  /** Poster kartı üst etiketi (örn. "KIŞ ÖZEL ATÖLYE") */
  eyebrow?: string;
}

export type TicketPaymentMethod = "POINTS" | "TRY";
export type TicketStatus = "ACTIVE" | "CHECKED_IN" | "CANCELLED";

export interface TicketItem {
  ticketId: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  eventDate: Timestamp;
  venueName: string;
  paymentMethod: TicketPaymentMethod;
  amountPaid: number;
  qrCodeValue: string;
  status: TicketStatus;
  purchasedAt: Timestamp;
  checkedInAt: Timestamp | null;
}

export type StoryType = "MASCOT" | "EVENT_TEASER";

export interface StoryPosterStyle {
  /** Dış renk çerçevesi */
  frameColor: string;
  /** İç yuvarlatılmış poster kartı */
  cardColor: string;
  /** Vurgu metin rengi */
  inkColor: string;
  /** Poster içi büyük vurgu başlığı */
  headline?: string;
  /** Story görünüm düzeni */
  layout?:
    | "mascot-buddy"
    | "event-poster"
    | "poster-type"
    | "inset-media"
    | "full-bleed";
  /** 2. foto tarzı maskot karakteri */
  mascotId?: StoryMascotId;
  /** Maskot konuşma balonu metni */
  speechText?: string;
  /** 3. foto tarzı etkinlik illüstrasyon anahtarı */
  workshopArtKey?: WorkshopArtKey;
  /** 3. foto sol üst rozet metni (örn. "KONTENJAN AÇIK") */
  badgeText?: string;
  /** 3. foto küçük üst kategori metni (örn. "KIŞ ÖZEL ATÖLYE") */
  eyebrow?: string;
  /** 3. foto alt meta satırı (örn. "15 Ara · Beşirli · 850 TL") */
  metaSubline?: string;
}

export interface StoryItem {
  storyId: string;
  type: StoryType;
  title: string;
  thumbnailUrl: string;
  mediaUrl: string;
  caption: string;
  actionEventId: string | null;
  order: number;
  expiresAt: Timestamp;
  /** 4. foto "Simply Pop" tarzı renk bloklu story poster teması */
  posterStyle?: StoryPosterStyle;
}

export interface DailyCard {
  cardId: string;
  moodTag: string;
  cardTitle: string;
  message: string;
  suggestedEventId: string | null;
  illustrationUrl: string;
}

export interface SignUpInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  /** YYYY-MM-DD */
  birthDate: string;
  /** Seçilen karakter avatarı */
  avatarId?: AvatarId;
  /** Opsiyonel davet kodu veya davet eden UID */
  referredBy?: string;
}
