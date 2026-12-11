import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  Timestamp,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import {
  db,
  isFirebaseConfigured,
  redeemTicketWithPointsFn,
  type RedeemTicketResponse,
} from "@/config/firebase";
import { POINT_ECONOMY } from "@/constants/economy";
import { MOCK_TICKETS, MOCK_UPCOMING_EVENTS } from "@/data/mockHomeData";
import type { EventItem, TicketItem } from "@/types/models";
import { toDateObject } from "@/utils/date";

function mapEventSnapshot(id: string, data: Record<string, unknown>): EventItem {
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

  const location = (data.location as Record<string, unknown> | undefined) ?? {};

  return {
    eventId: (data.eventId as string) || id,
    title: (data.title as string) || "Atölye",
    description: (data.description as string) || "",
    date: data.date as Timestamp,
    status:
      data.status === "COMPLETED" || data.status === "CANCELLED"
        ? data.status
        : "UPCOMING",
    capacity: typeof data.capacity === "number" ? data.capacity : 16,
    registeredCount:
      typeof data.registeredCount === "number" ? data.registeredCount : 0,
    priceTRY,
    pricePoints,
    rewardPoints,
    location: {
      venueName: (location.venueName as string) || "Mekan duyurulacak",
      address: (location.address as string) || "",
      lat: typeof location.lat === "number" ? location.lat : 0,
      lng: typeof location.lng === "number" ? location.lng : 0,
    },
    coverImageUrl: (data.coverImageUrl as string) || "",
    badgeTemplateId: (data.badgeTemplateId as string) || "",
    badgeIconUrl: (data.badgeIconUrl as string) || "",
  };
}

function mapTicketSnapshot(id: string, data: Record<string, unknown>): TicketItem {
  return {
    ticketId: (data.ticketId as string) || id,
    userId: (data.userId as string) || "",
    eventId: (data.eventId as string) || "",
    eventTitle: (data.eventTitle as string) || "Atölye Bileti",
    eventDate: data.eventDate as Timestamp,
    venueName: (data.venueName as string) || "",
    paymentMethod: data.paymentMethod === "POINTS" ? "POINTS" : "TRY",
    amountPaid: typeof data.amountPaid === "number" ? data.amountPaid : 0,
    qrCodeValue: (data.qrCodeValue as string) || "",
    status:
      data.status === "CHECKED_IN" || data.status === "CANCELLED"
        ? data.status
        : "ACTIVE",
    purchasedAt: data.purchasedAt as Timestamp,
    checkedInAt: (data.checkedInAt as Timestamp | null) ?? null,
  };
}

function sortTicketsNewestFirst(items: TicketItem[]): TicketItem[] {
  return [...items].sort((a, b) => {
    const tA = toDateObject(a.purchasedAt)?.getTime() ?? 0;
    const tB = toDateObject(b.purchasedAt)?.getTime() ?? 0;
    return tB - tA;
  });
}

/**
 * Tek bir etkinlik dokümanını (`events/{eventId}`) çeker.
 */
export async function fetchEventById(
  eventId: string,
  useMockFallback = false
): Promise<EventItem | null> {
  if (!isFirebaseConfigured || useMockFallback) {
    return MOCK_UPCOMING_EVENTS.find((e) => e.eventId === eventId) ?? null;
  }

  try {
    const snap = await getDoc(doc(db, "events", eventId));
    if (!snap.exists()) return null;
    return mapEventSnapshot(snap.id, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

/**
 * Firestore `tickets` koleksiyonundan yalnızca `userId == uid` biletlerini çeker.
 * (`firestore.rules` gereği userId filtresi zorunludur.)
 */
export async function fetchUserTickets(
  uid: string,
  useMockFallback = false
): Promise<TicketItem[]> {
  if (!isFirebaseConfigured || useMockFallback) {
    return sortTicketsNewestFirst(MOCK_TICKETS);
  }

  try {
    const ticketsQuery = query(
      collection(db, "tickets"),
      where("userId", "==", uid)
    );
    const snapshot = await getDocs(ticketsQuery);
    const items = snapshot.docs.map((d) =>
      mapTicketSnapshot(d.id, d.data() as Record<string, unknown>)
    );
    return sortTicketsNewestFirst(items);
  } catch {
    return [];
  }
}

export function subscribeToUserTickets(
  uid: string,
  onTickets: (tickets: TicketItem[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const ticketsQuery = query(
    collection(db, "tickets"),
    where("userId", "==", uid)
  );

  return onSnapshot(
    ticketsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapTicketSnapshot(d.id, d.data() as Record<string, unknown>)
      );
      onTickets(sortTicketsNewestFirst(items));
    },
    (error) => {
      onError?.(error);
    }
  );
}

/**
 * `functions/src/index.ts` içindeki `redeemTicketWithPoints` Cloud Function'ını çağırır.
 */
export async function redeemEventTicketWithPoints(
  eventId: string
): Promise<RedeemTicketResponse> {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase bağlantısı yapılandırılmadığı için canlı puan harcaması yapılamadı."
    );
  }

  try {
    const result = await redeemTicketWithPointsFn({ eventId });
    return result.data;
  } catch (error) {
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }
    throw new Error("Puanla bilet alınırken bir sorun oluştu. Lütfen tekrar dene.");
  }
}
