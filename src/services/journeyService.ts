import {
  collection,
  getDocs,
  onSnapshot,
  Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import {
  confirmEventCheckInFn,
  db,
  isFirebaseConfigured,
  type ConfirmCheckInResponse,
} from "@/config/firebase";
import { MOCK_EARNED_BADGES } from "@/data/mockHomeData";
import type { EarnedBadge } from "@/types/models";

function mapBadgeSnapshot(
  id: string,
  data: Record<string, unknown>
): EarnedBadge {
  return {
    badgeId: (data.badgeId as string) || `badge_${id}`,
    eventId: (data.eventId as string) || id,
    title: (data.title as string) || "Atölye Madalyası",
    spiralStep: typeof data.spiralStep === "number" ? data.spiralStep : 1,
    iconUrl: (data.iconUrl as string) || "",
    googlePhotosAlbumUrl:
      (data.googlePhotosAlbumUrl as string | null) ?? null,
    unlockedAt: (data.unlockedAt as Timestamp | null) ?? null,
  };
}

function sortBySpiralStep(badges: EarnedBadge[]): EarnedBadge[] {
  return [...badges].sort((a, b) => a.spiralStep - b.spiralStep);
}

/**
 * `users/{uid}/earnedBadges` alt koleksiyonundaki açılmış rozetleri çeker.
 */
export async function fetchEarnedBadges(
  uid: string,
  useMockFallback = false
): Promise<EarnedBadge[]> {
  if (!isFirebaseConfigured || useMockFallback) {
    return sortBySpiralStep(MOCK_EARNED_BADGES);
  }

  try {
    const snapshot = await getDocs(collection(db, "users", uid, "earnedBadges"));
    const items = snapshot.docs.map((d) =>
      mapBadgeSnapshot(d.id, d.data() as Record<string, unknown>)
    );
    return sortBySpiralStep(items);
  } catch {
    return [];
  }
}

export function subscribeToEarnedBadges(
  uid: string,
  onBadges: (badges: EarnedBadge[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, "users", uid, "earnedBadges"),
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapBadgeSnapshot(d.id, d.data() as Record<string, unknown>)
      );
      onBadges(sortBySpiralStep(items));
    },
    (error) => {
      onError?.(error);
    }
  );
}

/**
 * `functions/src/index.ts` içindeki `confirmEventCheckIn` Cloud Function'ını çağırır.
 */
export async function confirmCheckInByQr(
  qrCodeValue: string
): Promise<ConfirmCheckInResponse> {
  const normalized = qrCodeValue.trim().toUpperCase();
  if (!normalized) {
    throw new Error("Lütfen geçerli bir QR kod değeri girin.");
  }

  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase bağlantısı henüz yapılandırılmadı. Canlı check-in için .env dosyasını doldurun."
    );
  }

  try {
    const response = await confirmEventCheckInFn({ qrCodeValue: normalized });
    return response.data;
  } catch (error) {
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Check-in onaylanırken bir hata oluştu.");
  }
}
