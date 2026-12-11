import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Timestamp } from "firebase/firestore";
import {
  auth,
  isFirebaseConfigured,
  type ConfirmCheckInResponse,
} from "@/config/firebase";
import {
  calculateAttendanceReward,
  getSpiralLevelForCount,
  POINT_ECONOMY,
  SPIRAL_LEVELS,
} from "@/constants/economy";
import {
  MOCK_EARNED_BADGES,
  MOCK_POINT_HISTORY,
  MOCK_TICKETS,
  MOCK_UPCOMING_EVENTS,
} from "@/data/mockHomeData";
import {
  mapFirebaseAuthError,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  subscribeToUserProfile,
  updateUserAvatar,
} from "@/services/authService";
import {
  getDefaultAvatarForSeed,
  type AvatarId,
} from "@/components/ui/ClubAvatar";
import type {
  EarnedBadge,
  EventItem,
  PointHistoryEntry,
  SignUpInput,
  TicketItem,
  UserProfile,
} from "@/types/models";
import {
  generateReferralCode,
  normalizeReferralInput,
} from "@/utils/validation";

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  isFirebaseConfigured: boolean;
  demoPointHistory: PointHistoryEntry[];
  demoTickets: TicketItem[];
  demoEarnedBadges: EarnedBadge[];
  demoEventRegistrationDelta: Record<string, number>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  enterDemoMode: (customInput?: Partial<SignUpInput>) => void;
  updateAvatar: (avatarId: AvatarId) => Promise<void>;
  toggleDemoAdminMode: () => void;
  recordLocalRitualCompletion: (
    dateKey: string,
    awardedPoints: number,
    moodLabel: string
  ) => void;
  redeemDemoTicketWithPoints: (event: EventItem) => TicketItem;
  registerDemoTicketWithTRY: (event: EventItem) => TicketItem;
  confirmDemoCheckIn: (qrCodeValue: string) => ConfirmCheckInResponse;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function buildDemoProfile(input?: Partial<SignUpInput>): UserProfile {
  const isCustomSignup = Boolean(input?.firstName || input?.email);
  const firstName = input?.firstName?.trim() || "Nil";
  const lastName = input?.lastName?.trim() || "Aydın";
  const email = input?.email?.trim().toLowerCase() || "nil@yourpathclub.com";
  const birthDate = input?.birthDate?.trim() || "1997-04-18";
  const demoUid = "demo_member_001";

  return {
    uid: demoUid,
    firstName,
    lastName,
    email,
    birthDate,
    avatarId:
      input?.avatarId ??
      (isCustomSignup ? getDefaultAvatarForSeed(email) : "wreath"),
    pointsBalance: isCustomSignup ? 65 : 1065,
    completedEventCount: isCustomSignup ? 0 : 2,
    spiralLevel: 1,
    referralCode: generateReferralCode(firstName, demoUid),
    referredBy: normalizeReferralInput(input?.referredBy ?? ""),
    referralRewardClaimed: false,
    fcmToken: "",
    lastDailyRitualDate: null,
    createdAt: new Date().toISOString(),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [isDemoAdmin, setIsDemoAdmin] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoPointHistory, setDemoPointHistory] =
    useState<PointHistoryEntry[]>(MOCK_POINT_HISTORY);
  const [demoTickets, setDemoTickets] = useState<TicketItem[]>(MOCK_TICKETS);
  const [demoEarnedBadges, setDemoEarnedBadges] =
    useState<EarnedBadge[]>(MOCK_EARNED_BADGES);
  const [demoEventRegistrationDelta, setDemoEventRegistrationDelta] = useState<
    Record<string, number>
  >({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }

    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(firebaseUser);

      if (!firebaseUser) {
        setUserProfile(null);
        setIsFirebaseAdmin(false);
        setIsLoading(false);
        return;
      }

      setIsDemoMode(false);

      // Firebase Custom Claim (`request.auth.token.admin == true`) kontrolü
      firebaseUser
        .getIdTokenResult()
        .then((tokenResult) => {
          setIsFirebaseAdmin(tokenResult.claims?.admin === true);
        })
        .catch(() => {
          setIsFirebaseAdmin(false);
        });

      unsubscribeProfile = subscribeToUserProfile(
        firebaseUser.uid,
        (profile) => {
          setUserProfile(profile);
          setIsLoading(false);
        },
        () => {
          setIsLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    try {
      const created = await signUpWithEmail(input);
      setUserProfile(created);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoMode) {
      setIsDemoMode(false);
      setIsDemoAdmin(false);
      setUserProfile(null);
      setDemoPointHistory(MOCK_POINT_HISTORY);
      setDemoTickets(MOCK_TICKETS);
      setDemoEarnedBadges(MOCK_EARNED_BADGES);
      setDemoEventRegistrationDelta({});
      return;
    }
    await signOutUser();
    setUser(null);
    setUserProfile(null);
    setIsFirebaseAdmin(false);
  }, [isDemoMode]);

  const enterDemoMode = useCallback((customInput?: Partial<SignUpInput>) => {
    const isCustomSignup = Boolean(customInput?.firstName || customInput?.email);
    setUserProfile(buildDemoProfile(customInput));
    setDemoPointHistory(
      isCustomSignup
        ? [MOCK_POINT_HISTORY[MOCK_POINT_HISTORY.length - 1]]
        : MOCK_POINT_HISTORY
    );
    setDemoTickets(isCustomSignup ? [] : MOCK_TICKETS);
    setDemoEarnedBadges(isCustomSignup ? [] : MOCK_EARNED_BADGES);
    setDemoEventRegistrationDelta({});
    setIsDemoAdmin(false);
    setIsDemoMode(true);
  }, []);

  const toggleDemoAdminMode = useCallback(() => {
    if (!isDemoMode) return;
    setIsDemoAdmin((prev) => !prev);
  }, [isDemoMode]);

  const updateAvatar = useCallback(
    async (avatarId: AvatarId) => {
      setUserProfile((prev) => (prev ? { ...prev, avatarId } : prev));
      if (!isDemoMode && user?.uid) {
        await updateUserAvatar(user.uid, avatarId);
      }
    },
    [isDemoMode, user?.uid]
  );

  const recordLocalRitualCompletion = useCallback(
    (dateKey: string, awardedPoints: number, moodLabel: string) => {
      setUserProfile((prev) => {
        if (!prev) return prev;
        if (prev.lastDailyRitualDate === dateKey) return prev;
        return {
          ...prev,
          lastDailyRitualDate: dateKey,
          pointsBalance: isDemoMode
            ? prev.pointsBalance + awardedPoints
            : prev.pointsBalance,
        };
      });

      if (isDemoMode && awardedPoints > 0) {
        const entry: PointHistoryEntry = {
          txId: `tx-ritual-${dateKey}`,
          type: "EARN",
          source: "DAILY_RITUAL",
          amount: awardedPoints,
          description: `Günün Kartı ritüeli (${moodLabel})`,
          relatedId: dateKey,
          createdAt: Timestamp.now(),
        };
        setDemoPointHistory((prev) => [
          entry,
          ...prev.filter((item) => item.txId !== entry.txId),
        ]);
      }
    },
    [isDemoMode]
  );

  const redeemDemoTicketWithPoints = useCallback(
    (event: EventItem): TicketItem => {
      const requiredPoints =
        event.pricePoints ??
        Math.round(event.priceTRY * POINT_ECONOMY.CONVERSION_RATE);
      const currentBalance = userProfile?.pointsBalance ?? 0;
      const uid = userProfile?.uid ?? "demo_member_001";

      const currentRegistered =
        event.registeredCount + (demoEventRegistrationDelta[event.eventId] ?? 0);
      if (currentRegistered >= event.capacity) {
        throw new Error("Etkinlik kontenjanı dolmuştur.");
      }

      if (currentBalance < requiredPoints) {
        const missing = requiredPoints - currentBalance;
        throw new Error(
          `Yetersiz puan bakiyesi. Eksik tutar: ${missing} Puan.`
        );
      }

      const ticketId = `tkt_${Date.now().toString(36)}`;
      const qrCodeValue = `YP-${event.eventId}-${uid.slice(0, 6)}-${ticketId.slice(-6)}`.toUpperCase();

      const newTicket: TicketItem = {
        ticketId,
        userId: uid,
        eventId: event.eventId,
        eventTitle: event.title,
        eventDate: event.date,
        venueName: event.location.venueName,
        paymentMethod: "POINTS",
        amountPaid: requiredPoints,
        qrCodeValue,
        status: "ACTIVE",
        purchasedAt: Timestamp.now(),
        checkedInAt: null,
      };

      setUserProfile((prev) =>
        prev
          ? { ...prev, pointsBalance: prev.pointsBalance - requiredPoints }
          : prev
      );
      setDemoTickets((prev) => [newTicket, ...prev]);
      setDemoEventRegistrationDelta((prev) => ({
        ...prev,
        [event.eventId]: (prev[event.eventId] ?? 0) + 1,
      }));
      setDemoPointHistory((prev) => [
        {
          txId: `tx-spend-${ticketId}`,
          type: "SPEND",
          source: "TICKET_PURCHASE",
          amount: requiredPoints,
          description: `${event.title} bileti (Puan ile)`,
          relatedId: event.eventId,
          createdAt: Timestamp.now(),
        },
        ...prev,
      ]);

      return newTicket;
    },
    [userProfile, demoEventRegistrationDelta]
  );

  const registerDemoTicketWithTRY = useCallback(
    (event: EventItem): TicketItem => {
      const uid = userProfile?.uid ?? "demo_member_001";
      const currentRegistered =
        event.registeredCount + (demoEventRegistrationDelta[event.eventId] ?? 0);
      if (currentRegistered >= event.capacity) {
        throw new Error("Etkinlik kontenjanı dolmuştur.");
      }

      const ticketId = `tkt_${Date.now().toString(36)}`;
      const qrCodeValue = `YP-${event.eventId}-${uid.slice(0, 6)}-${ticketId.slice(-6)}`.toUpperCase();

      const newTicket: TicketItem = {
        ticketId,
        userId: uid,
        eventId: event.eventId,
        eventTitle: event.title,
        eventDate: event.date,
        venueName: event.location.venueName,
        paymentMethod: "TRY",
        amountPaid: event.priceTRY,
        qrCodeValue,
        status: "ACTIVE",
        purchasedAt: Timestamp.now(),
        checkedInAt: null,
      };

      setDemoTickets((prev) => [newTicket, ...prev]);
      setDemoEventRegistrationDelta((prev) => ({
        ...prev,
        [event.eventId]: (prev[event.eventId] ?? 0) + 1,
      }));

      return newTicket;
    },
    [userProfile, demoEventRegistrationDelta]
  );

  /**
   * Önizleme Modu için `functions/src/index.ts` -> `confirmEventCheckIn` simülasyonu.
   * Bileti CHECKED_IN yapar, spiral adımını ve seviyesini yükseltir,
   * TRY biletse katılım puanı ekler ve Google Fotoğraflar albümlü yeni rozeti açar.
   */
  const confirmDemoCheckIn = useCallback(
    (rawQr: string): ConfirmCheckInResponse => {
      const normalized = rawQr.trim().toUpperCase();
      if (!normalized) {
        throw new Error("QR kod değeri okunamadı.");
      }

      const ticket = demoTickets.find(
        (t) => t.qrCodeValue.toUpperCase() === normalized
      );
      if (!ticket) {
        throw new Error("Geçersiz QR kod: Bilet bulunamadı.");
      }
      if (ticket.status === "CHECKED_IN") {
        throw new Error("Bu bilet daha önce okutulmuş.");
      }
      if (ticket.status !== "ACTIVE") {
        throw new Error("Bilet aktif durumda değil.");
      }

      const matchedEvent = MOCK_UPCOMING_EVENTS.find(
        (e) => e.eventId === ticket.eventId
      );
      const newCompletedCount = (userProfile?.completedEventCount ?? 0) + 1;
      const newSpiralLevel = getSpiralLevelForCount(newCompletedCount);
      const multiplier = SPIRAL_LEVELS[newSpiralLevel].multiplier;

      let earnedPoints = 0;
      if (ticket.paymentMethod === "TRY") {
        const priceTRY = matchedEvent?.priceTRY ?? ticket.amountPaid;
        earnedPoints = calculateAttendanceReward(priceTRY, newSpiralLevel);
      }

      const albumUrl = `https://photos.app.goo.gl/your-path-${ticket.eventId}`;

      setDemoTickets((prev) =>
        prev.map((item) =>
          item.ticketId === ticket.ticketId
            ? {
                ...item,
                status: "CHECKED_IN",
                checkedInAt: Timestamp.now(),
              }
            : item
        )
      );

      setDemoEarnedBadges((prev) => {
        if (prev.some((b) => b.eventId === ticket.eventId)) return prev;
        return [
          ...prev,
          {
            badgeId: matchedEvent?.badgeTemplateId ?? `badge_${ticket.eventId}`,
            eventId: ticket.eventId,
            title: ticket.eventTitle,
            spiralStep: newCompletedCount,
            iconUrl:
              matchedEvent?.badgeIconUrl ?? matchedEvent?.coverImageUrl ?? "",
            googlePhotosAlbumUrl: albumUrl,
            unlockedAt: Timestamp.now(),
          },
        ];
      });

      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              completedEventCount: newCompletedCount,
              spiralLevel: newSpiralLevel,
              pointsBalance: prev.pointsBalance + earnedPoints,
            }
          : prev
      );

      if (earnedPoints > 0) {
        setDemoPointHistory((prev) => [
          {
            txId: `tx-checkin-${ticket.ticketId}`,
            type: "EARN",
            source: "EVENT_ATTENDANCE",
            amount: earnedPoints,
            description: `${ticket.eventTitle} katılım puanı (${multiplier}x Spiral)`,
            relatedId: ticket.eventId,
            createdAt: Timestamp.now(),
          },
          ...prev,
        ]);
      }

      return {
        success: true,
        attendeeName: userProfile?.firstName ?? "Üye",
        spiralStep: newCompletedCount,
        spiralLevel: newSpiralLevel,
        earnedPoints,
        albumUnlocked: true,
      };
    },
    [demoTickets, userProfile]
  );

  const isAdmin = isDemoMode ? isDemoAdmin : isFirebaseAdmin;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      userProfile,
      isAuthenticated: Boolean(user || isDemoMode),
      isAdmin,
      isDemoMode,
      isLoading,
      isFirebaseConfigured,
      demoPointHistory,
      demoTickets,
      demoEarnedBadges,
      demoEventRegistrationDelta,
      signIn,
      signUp,
      signOut,
      enterDemoMode,
      updateAvatar,
      toggleDemoAdminMode,
      recordLocalRitualCompletion,
      redeemDemoTicketWithPoints,
      registerDemoTicketWithTRY,
      confirmDemoCheckIn,
    }),
    [
      user,
      userProfile,
      isAdmin,
      isDemoMode,
      isLoading,
      demoPointHistory,
      demoTickets,
      demoEarnedBadges,
      demoEventRegistrationDelta,
      signIn,
      signUp,
      signOut,
      enterDemoMode,
      updateAvatar,
      toggleDemoAdminMode,
      recordLocalRitualCompletion,
      redeemDemoTicketWithPoints,
      registerDemoTicketWithTRY,
      confirmDemoCheckIn,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth yalnızca AuthProvider içinde kullanılabilir.");
  }
  return ctx;
}
