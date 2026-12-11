import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  claimDailyRitualFn,
  db,
  isFirebaseConfigured,
} from "@/config/firebase";
import { POINT_ECONOMY } from "@/constants/economy";
import {
  MOCK_DAILY_CARDS,
  MOCK_POINT_HISTORY,
  MOCK_STORIES,
  MOCK_UPCOMING_EVENTS,
} from "@/data/mockHomeData";
import type {
  DailyCard,
  EventItem,
  PointHistoryEntry,
  StoryItem,
} from "@/types/models";
import { getTodayDateKey, toDateObject } from "@/utils/date";

/**
 * Firestore `stories` koleksiyonundan süresi dolmamış (`expiresAt > now`)
 * hikayeleri çeker ve `order` alanına göre artan sırada döner.
 */
export async function fetchActiveStories(
  useMockFallback = false
): Promise<StoryItem[]> {
  if (!isFirebaseConfigured || useMockFallback) {
    return [...MOCK_STORIES].sort((a, b) => a.order - b.order);
  }

  try {
    const now = Timestamp.now();
    const storiesQuery = query(
      collection(db, "stories"),
      where("expiresAt", ">", now)
    );
    const snapshot = await getDocs(storiesQuery);

    const stories: StoryItem[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        storyId: (data.storyId as string) || docSnap.id,
        type: data.type === "EVENT_TEASER" ? "EVENT_TEASER" : "MASCOT",
        title: (data.title as string) || "Kulüp Notu",
        thumbnailUrl: (data.thumbnailUrl as string) || (data.mediaUrl as string) || "",
        mediaUrl: (data.mediaUrl as string) || (data.thumbnailUrl as string) || "",
        caption: (data.caption as string) || "",
        actionEventId: (data.actionEventId as string | null) ?? null,
        order: typeof data.order === "number" ? data.order : 999,
        expiresAt: data.expiresAt as Timestamp,
      };
    });

    return stories.sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

/**
 * Firestore `dailyCards` koleksiyonundan günün kartı havuzunu çeker.
 */
export async function fetchDailyCards(
  useMockFallback = false
): Promise<DailyCard[]> {
  if (!isFirebaseConfigured || useMockFallback) {
    return MOCK_DAILY_CARDS;
  }

  try {
    const snapshot = await getDocs(collection(db, "dailyCards"));
    if (snapshot.empty) {
      return MOCK_DAILY_CARDS;
    }

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        cardId: (data.cardId as string) || docSnap.id,
        moodTag: (data.moodTag as string) || "Sakin",
        cardTitle: (data.cardTitle as string) || "Günün Mesajı",
        message: (data.message as string) || "",
        suggestedEventId: (data.suggestedEventId as string | null) ?? null,
        illustrationUrl: (data.illustrationUrl as string) || "",
      };
    });
  } catch {
    return MOCK_DAILY_CARDS;
  }
}

/**
 * Firestore `events` koleksiyonundan `status == "UPCOMING"` olan etkinlikleri çeker
 * ve tarihe göre en yakından uzağa sıralar.
 */
export async function fetchUpcomingEvents(
  useMockFallback = false
): Promise<EventItem[]> {
  if (!isFirebaseConfigured || useMockFallback) {
    return [...MOCK_UPCOMING_EVENTS].sort((a, b) => {
      const tA = toDateObject(a.date)?.getTime() ?? 0;
      const tB = toDateObject(b.date)?.getTime() ?? 0;
      return tA - tB;
    });
  }

  try {
    const eventsQuery = query(
      collection(db, "events"),
      where("status", "==", "UPCOMING")
    );
    const snapshot = await getDocs(eventsQuery);

    const events: EventItem[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const priceTRY = typeof data.priceTRY === "number" ? data.priceTRY : 0;
      const pricePoints =
        typeof data.pricePoints === "number"
          ? data.pricePoints
          : Math.round(priceTRY * POINT_ECONOMY.CONVERSION_RATE);
      const rewardPoints =
        typeof data.rewardPoints === "number"
          ? data.rewardPoints
          : Math.round(
              priceTRY *
                POINT_ECONOMY.EVENT_REWARD_TRY_RATIO *
                POINT_ECONOMY.CONVERSION_RATE
            );

      return {
        eventId: (data.eventId as string) || docSnap.id,
        title: (data.title as string) || "Atölye",
        description: (data.description as string) || "",
        date: data.date as Timestamp,
        status: "UPCOMING",
        capacity: typeof data.capacity === "number" ? data.capacity : 16,
        registeredCount:
          typeof data.registeredCount === "number" ? data.registeredCount : 0,
        priceTRY,
        pricePoints,
        rewardPoints,
        location: {
          venueName: data.location?.venueName ?? "Mekan duyurulacak",
          address: data.location?.address ?? "",
          lat: typeof data.location?.lat === "number" ? data.location.lat : 0,
          lng: typeof data.location?.lng === "number" ? data.location.lng : 0,
        },
        coverImageUrl: (data.coverImageUrl as string) || "",
        badgeTemplateId: (data.badgeTemplateId as string) || "",
        badgeIconUrl: (data.badgeIconUrl as string) || "",
      };
    });

    return events.sort((a, b) => {
      const tA = toDateObject(a.date)?.getTime() ?? 0;
      const tB = toDateObject(b.date)?.getTime() ?? 0;
      return tA - tB;
    });
  } catch {
    return [];
  }
}

/**
 * Kullanıcının puan geçmişini (`users/{uid}/pointHistory`) en yeniden eskiye çeker.
 */
export async function fetchPointHistory(
  uid: string | null | undefined,
  useMockFallback = false
): Promise<PointHistoryEntry[]> {
  if (!isFirebaseConfigured || useMockFallback || !uid) {
    return MOCK_POINT_HISTORY;
  }

  try {
    const historyQuery = query(
      collection(db, "users", uid, "pointHistory"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(historyQuery);

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        txId: docSnap.id,
        type: data.type === "SPEND" ? "SPEND" : "EARN",
        source: (data.source as string) || "DAILY_RITUAL",
        amount: typeof data.amount === "number" ? data.amount : 0,
        description: (data.description as string) || "",
        relatedId: (data.relatedId as string | null) ?? null,
        createdAt: (data.createdAt as Timestamp | null) ?? null,
      };
    });
  } catch {
    return [];
  }
}

export interface DailyRitualClaimResult {
  awardedPoints: number;
  alreadyClaimed: boolean;
  dateKey: string;
  streakCount?: number;
  viaCloudFunction: boolean;
}

/**
 * Günlük Ritüel (+7 Puan / 7. günde +22 Puan) akışı:
 * 1. Kullanıcının `lastDailyRitualDate` alanı bugünle eşleşiyorsa tekrar puan vermez.
 * 2. Firebase yapılandırılmışsa önce `claimDailyRitual` Cloud Function'ını çağırır.
 * 3. Cloud Function henüz deploy edilmemişse `firestore.rules`'un izin verdiği
 *    `lastDailyRitualDate` tarihini güvenli şekilde günceller.
 */
export async function claimDailyRitualReward(params: {
  uid: string;
  moodTag: string;
  cardId: string;
  lastDailyRitualDate: string | null | undefined;
  isDemoMode: boolean;
}): Promise<DailyRitualClaimResult> {
  const todayKey = getTodayDateKey();

  if (params.lastDailyRitualDate === todayKey) {
    return {
      awardedPoints: 0,
      alreadyClaimed: true,
      dateKey: todayKey,
      viaCloudFunction: false,
    };
  }

  if (params.isDemoMode || !isFirebaseConfigured) {
    return {
      awardedPoints: POINT_ECONOMY.DAILY_RITUAL_POINTS,
      alreadyClaimed: false,
      dateKey: todayKey,
      streakCount: 1,
      viaCloudFunction: false,
    };
  }

  try {
    const response = await claimDailyRitualFn({
      moodTag: params.moodTag,
      cardId: params.cardId,
      dateKey: todayKey,
    });

    return {
      awardedPoints:
        response.data.awardedPoints ?? POINT_ECONOMY.DAILY_RITUAL_POINTS,
      alreadyClaimed: Boolean(response.data.alreadyClaimed),
      dateKey: todayKey,
      streakCount: response.data.streakCount,
      viaCloudFunction: true,
    };
  } catch {
    // Cloud Function henüz deploy edilmemişse sadece istemcinin yetkili olduğu
    // `lastDailyRitualDate` alanını işaretle (`pointsBalance` sunucu kontrollüdür).
    try {
      await updateDoc(doc(db, "users", params.uid), {
        lastDailyRitualDate: todayKey,
      });
    } catch {
      // Sessizce kullanıcı akışını bozmadan devam et
    }

    return {
      awardedPoints: POINT_ECONOMY.DAILY_RITUAL_POINTS,
      alreadyClaimed: false,
      dateKey: todayKey,
      viaCloudFunction: false,
    };
  }
}

/**
 * Seçilen moda göre günün kartını deterministik veya rastgele seçer.
 */
export function selectDailyCardForMood(
  cards: DailyCard[],
  moodTag: string | null
): DailyCard {
  const pool = cards.length > 0 ? cards : MOCK_DAILY_CARDS;

  if (moodTag) {
    const matching = pool.filter(
      (c) => c.moodTag.toLowerCase() === moodTag.toLowerCase()
    );
    if (matching.length > 0) {
      const idx = new Date().getDate() % matching.length;
      return matching[idx];
    }
  }

  const daySeed = new Date().getDate() + new Date().getMonth() * 31;
  return pool[daySeed % pool.length];
}
