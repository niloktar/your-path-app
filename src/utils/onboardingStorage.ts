import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_STORAGE_KEY = "your_path_onboarding_seen_v1";

let cachedSeen: boolean | null = null;

export async function hasSeenOnboarding(): Promise<boolean> {
  if (cachedSeen !== null) return cachedSeen;
  try {
    const val = await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY);
    cachedSeen = val === "true";
    return cachedSeen;
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  cachedSeen = true;
  try {
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
  } catch {
    // Web özel pencerede sessizce geç
  }
}

export async function resetOnboardingSeen(): Promise<void> {
  cachedSeen = false;
  try {
    await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    // Yoksay
  }
}
