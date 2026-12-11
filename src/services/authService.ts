import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/config/firebase";
import {
  getDefaultAvatarForSeed,
  type AvatarId,
} from "@/components/ui/ClubAvatar";
import type { SignUpInput, UserProfile } from "@/types/models";
import {
  generateReferralCode,
  normalizeReferralInput,
} from "@/utils/validation";

const USERS_COLLECTION = "users";

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "Bu e-posta adresiyle zaten bir üyelik bulunuyor.";
    case "auth/invalid-email":
      return "Lütfen geçerli bir e-posta adresi girin.";
    case "auth/weak-password":
      return "Şifreniz en az 6 karakterden oluşmalı.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-posta adresi veya şifre hatalı görünüyor.";
    case "auth/too-many-requests":
      return "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.";
    case "auth/network-request-failed":
      return "İnternet bağlantısı kurulamadı. Bağlantınızı kontrol edip tekrar deneyin.";
    case "permission-denied":
      return "Profil oluşturulurken Firestore yetki hatası alındı. Kuralları kontrol edin.";
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.";
  }
}

/**
 * Yeni üye kaydı oluşturur ve `PROJECT_SPEC.md` + `firestore.rules` uyumlu
 * `users/{uid}` dokümanını Firestore'a yazar.
 */
export async function signUpWithEmail(input: SignUpInput): Promise<UserProfile> {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase anahtarları henüz .env dosyasına girilmedi. Gerçek kayıt için .env dosyasını doldurun veya aşağıdaki 'Önizleme Modu' ile ekranları inceleyin."
    );
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const birthDate = input.birthDate.trim();
  const referredBy = normalizeReferralInput(input.referredBy ?? "");

  const credential = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    input.password
  );

  const firebaseUser: User = credential.user;

  await updateProfile(firebaseUser, {
    displayName: `${firstName} ${lastName}`.trim(),
  });

  /**
   * Not: `firestore.rules` gereği istemci tarafında yeni kullanıcı oluşturulurken:
   * - pointsBalance == 0
   * - completedEventCount == 0
   * - spiralLevel == 1
   * olmak zorundadır. Hoş geldin puanı (+65 Puan) sunucu/Cloud Function tarafından eklenir.
   */
  const profileDocument: UserProfile = {
    uid: firebaseUser.uid,
    firstName,
    lastName,
    email: normalizedEmail,
    birthDate,
    avatarId: input.avatarId ?? getDefaultAvatarForSeed(firebaseUser.uid),
    pointsBalance: 0,
    completedEventCount: 0,
    spiralLevel: 1,
    referralCode: generateReferralCode(firstName, firebaseUser.uid),
    referredBy,
    referralRewardClaimed: false,
    fcmToken: "",
    lastDailyRitualDate: null,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, USERS_COLLECTION, firebaseUser.uid), profileDocument);

  return {
    ...profileDocument,
    createdAt: new Date().toISOString(),
  };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Firebase anahtarları henüz .env dosyasına girilmedi. Gerçek giriş için .env dosyasını doldurun veya aşağıdaki 'Önizleme Modu' ile ekranları inceleyin."
    );
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  if (isFirebaseConfigured) {
    await signOut(auth);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const snapshot = await getDoc(doc(db, USERS_COLLECTION, uid));
  if (!snapshot.exists()) return null;
  return snapshot.data() as UserProfile;
}

export async function updateUserAvatar(
  uid: string,
  avatarId: AvatarId
): Promise<void> {
  if (!isFirebaseConfigured) return;
  await updateDoc(doc(db, USERS_COLLECTION, uid), { avatarId });
}

export function subscribeToUserProfile(
  uid: string,
  onProfile: (profile: UserProfile | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const userRef = doc(db, USERS_COLLECTION, uid);
  return onSnapshot(
    userRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onProfile(null);
        return;
      }
      onProfile(snapshot.data() as UserProfile);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}
