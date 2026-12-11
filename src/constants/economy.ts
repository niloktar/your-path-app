/**
 * Your Path Social Club — Puan Ekonomisi ve Spiral Kuralları
 * Kaynak: PROJECT_SPEC.md Bölüm 4 (1 TL = 1.25 Puan)
 */

export const POINT_ECONOMY = {
  /** 1 TL = 1.25 Puan algısal dönüşüm oranı */
  CONVERSION_RATE: 1.25,
  /** Ücretli etkinliklerde temel puan kazanım oranı (%15) */
  EVENT_REWARD_TRY_RATIO: 0.15,
  /** İlk kayıt hoş geldin bonusu (Cloud Function / sunucu tarafı) */
  WELCOME_BONUS_POINTS: 65,
  /** Arkadaş daveti — davet eden kullanıcı ödülü */
  REFERRAL_INVITER_POINTS: 190,
  /** Arkadaş daveti — davet edilen yeni üye ödülü */
  REFERRAL_INVITEE_POINTS: 125,
  /** Günlük ritüel / Günün Kartı ödülü */
  DAILY_RITUAL_POINTS: 7,
  /** 7 gün üst üste seri bonusu */
  DAILY_RITUAL_STREAK_7_POINTS: 22,
  /** Doğum günü hediyesi (yılda 1 kez) */
  BIRTHDAY_GIFT_POINTS: 125,
  /** Tam puan iadesi için etkinlik öncesi minimum saat */
  FULL_REFUND_MIN_HOURS: 48,
} as const;

export type SpiralLevelNumber = 1 | 2 | 3 | 4;

export interface SpiralLevelInfo {
  level: SpiralLevelNumber;
  ringLabel: string;
  title: string;
  minEvents: number;
  maxEvents: number | null;
  multiplier: number;
  perk: string;
}

export const SPIRAL_LEVELS: Record<SpiralLevelNumber, SpiralLevelInfo> = {
  1: {
    level: 1,
    ringLabel: "1. Halka",
    title: "Yolcu",
    minEvents: 0,
    maxEvents: 2,
    multiplier: 1.0,
    perk: "1.0x katılım puanı çarpanı",
  },
  2: {
    level: 2,
    ringLabel: "2. Halka",
    title: "İz Sürücü",
    minEvents: 3,
    maxEvents: 5,
    multiplier: 1.2,
    perk: "1.2x çarpan + özel profil çerçevesi",
  },
  3: {
    level: 3,
    ringLabel: "3. Halka",
    title: "Atölye Ruhu",
    minEvents: 6,
    maxEvents: 8,
    multiplier: 1.3,
    perk: "1.3x çarpan + yeni atölyelere 24 saat erken kayıt",
  },
  4: {
    level: 4,
    ringLabel: "4. Halka",
    title: "Yolun Kendisi",
    minEvents: 9,
    maxEvents: null,
    multiplier: 1.5,
    perk: "1.5x çarpan + yılda 1 kez %50 puan indirimi kuponu",
  },
};

/** TL bilet tutarını puana çevirir (1 TL = 1.25 Puan) */
export function tryToPoints(priceTRY: number): number {
  return Math.round(priceTRY * POINT_ECONOMY.CONVERSION_RATE);
}

/** Ücretli etkinlik katılımından kazanılacak puanı hesaplar */
export function calculateAttendanceReward(
  priceTRY: number,
  spiralLevel: SpiralLevelNumber = 1
): number {
  const multiplier = SPIRAL_LEVELS[spiralLevel]?.multiplier ?? 1.0;
  return Math.round(
    priceTRY *
      POINT_ECONOMY.EVENT_REWARD_TRY_RATIO *
      POINT_ECONOMY.CONVERSION_RATE *
      multiplier
  );
}

/** Tamamlanan etkinlik sayısından spiral seviyesini belirler (1–2: Lv1, 3–5: Lv2, 6–8: Lv3, 9+: Lv4) */
export function getSpiralLevelForCount(completedEventCount: number): SpiralLevelNumber {
  if (completedEventCount <= 0) return 1;
  const computed = Math.min(4, Math.floor(completedEventCount / 3) + 1);
  return computed as SpiralLevelNumber;
}

export function getSpiralLevelInfo(level: number): SpiralLevelInfo {
  const clamped = Math.min(4, Math.max(1, Math.round(level))) as SpiralLevelNumber;
  return SPIRAL_LEVELS[clamped];
}

/** Puan formatlayıcı (örn: 1.250 Puan) */
export function formatPoints(points: number): string {
  return `${points.toLocaleString("tr-TR")} Puan`;
}
