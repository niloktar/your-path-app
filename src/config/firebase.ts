import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  type Firestore,
} from "firebase/firestore";
import {
  getFunctions,
  httpsCallable,
  connectFunctionsEmulator,
  type Functions,
} from "firebase/functions";

/**
 * Firebase & Cloudflare R2 Yapılandırması
 * Ortam değişkenleri `.env` dosyasından EXPO_PUBLIC_* önekiyle okunur.
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "",
};

export const FIREBASE_FUNCTIONS_REGION =
  process.env.EXPO_PUBLIC_FIREBASE_FUNCTIONS_REGION || "us-central1";

export const R2_MEDIA_BASE_URL =
  process.env.EXPO_PUBLIC_R2_MEDIA_BASE_URL || "https://media.yourpathclub.com";

const PLACEHOLDER_VALUES = new Set([
  "",
  "your-firebase-api-key",
  "your-project-id",
  "your-project.firebaseapp.com",
]);

/**
 * Gerçek Firebase anahtarlarının `.env` içinde tanımlı olup olmadığını kontrol eder.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !PLACEHOLDER_VALUES.has(firebaseConfig.apiKey) &&
    !PLACEHOLDER_VALUES.has(firebaseConfig.projectId)
);

function createFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(
    isFirebaseConfigured
      ? firebaseConfig
      : {
          apiKey: "demo-unconfigured-key",
          authDomain: "demo-unconfigured.firebaseapp.com",
          projectId: "demo-unconfigured",
          storageBucket: "demo-unconfigured.appspot.com",
          messagingSenderId: "000000000000",
          appId: "1:000000000000:web:0000000000000000",
        }
  );
}

function createAuthInstance(firebaseApp: FirebaseApp): FirebaseAuth.Auth {
  if (Platform.OS === "web") {
    return FirebaseAuth.getAuth(firebaseApp);
  }

  // Native (iOS / Android) için AsyncStorage oturum kalıcılığı
  const getReactNativePersistence = (
    FirebaseAuth as unknown as {
      getReactNativePersistence?: (
        storage: typeof AsyncStorage
      ) => FirebaseAuth.Persistence;
    }
  ).getReactNativePersistence;

  if (typeof getReactNativePersistence === "function") {
    try {
      return FirebaseAuth.initializeAuth(firebaseApp, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      return FirebaseAuth.getAuth(firebaseApp);
    }
  }

  return FirebaseAuth.getAuth(firebaseApp);
}

export const app: FirebaseApp = createFirebaseApp();
export const auth: FirebaseAuth.Auth = createAuthInstance(app);
export const db: Firestore = getFirestore(app);
export const functions: Functions = getFunctions(app, FIREBASE_FUNCTIONS_REGION);

// İsteğe bağlı lokal Firebase Emulator bağlantısı
const useEmulator = process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === "true";
let emulatorConnected = false;

if (useEmulator && !emulatorConnected) {
  emulatorConnected = true;
  const host = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
  try {
    FirebaseAuth.connectAuthEmulator(auth, `http://${host}:9099`, {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, host, 8080);
    connectFunctionsEmulator(functions, host, 5001);
  } catch {
    // Hot reload sırasında zaten bağlıysa sessizce devam et
  }
}

/**
 * Mevcut `functions/src/index.ts` Cloud Functions çağrı tipleri
 * (Aşama 3 ve Aşama 4 ekranları bu yardımcıları doğrudan kullanacaktır.)
 */
export interface RedeemTicketRequest {
  eventId: string;
}

export interface RedeemTicketResponse {
  success: boolean;
  ticketId: string;
  qrCodeValue: string;
  remainingPoints: number;
}

export interface ConfirmCheckInRequest {
  qrCodeValue: string;
}

export interface ConfirmCheckInResponse {
  success: boolean;
  attendeeName: string;
  spiralStep: number;
  spiralLevel: number;
  earnedPoints: number;
  albumUnlocked: boolean;
}

export interface ClaimDailyRitualRequest {
  moodTag: string;
  cardId: string;
  dateKey: string;
}

export interface ClaimDailyRitualResponse {
  success: boolean;
  awardedPoints: number;
  streakCount?: number;
  alreadyClaimed?: boolean;
}

export const redeemTicketWithPointsFn = httpsCallable<
  RedeemTicketRequest,
  RedeemTicketResponse
>(functions, "redeemTicketWithPoints");

export const confirmEventCheckInFn = httpsCallable<
  ConfirmCheckInRequest,
  ConfirmCheckInResponse
>(functions, "confirmEventCheckIn");

export const claimDailyRitualFn = httpsCallable<
  ClaimDailyRitualRequest,
  ClaimDailyRitualResponse
>(functions, "claimDailyRitual");
