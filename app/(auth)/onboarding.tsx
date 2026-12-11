import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  OnboardingIllustration,
  type OnboardingSlideArtId,
} from "@/components/onboarding/OnboardingIllustrations";
import { markOnboardingSeen } from "@/utils/onboardingStorage";
import { colors, fonts, radii, spacing } from "@/theme";

interface OnboardingSlide {
  id: OnboardingSlideArtId;
  bgColor: string;
  title: string;
  body: string;
  ctaLabel: string;
  showNotificationToggle?: boolean;
  showDirectRegister?: boolean;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: "signup",
    bgColor: "#E4F0FF", // Pastel Sky-Lavender
    title: "Kayıt ol & aramıza katıl",
    body: "Ücretsiz profilini oluştur, kulüp avatarını seç; şehrin en keyifli yaratıcı buluşmalarına hemen başla.",
    ctaLabel: "Devam Et",
    showDirectRegister: true,
  },
  {
    id: "workshops",
    bgColor: "#FFF3CE", // Butter Cream
    title: "Atölyelere katıl",
    body: "Sıcak şarap mumu, tarot vitray, vision board ve papirüs portre masalarında yeni insanlarla buluş.",
    ctaLabel: "Devam Et",
  },
  {
    id: "points",
    bgColor: "#D4DAFF", // Pastel Periwinkle
    title: "Puan biriktir & yüksel",
    body: "Her etkinlik ve günlük ritüel kartıyla puan topla; 1 TL = 1.25 Puan ekonomisiyle biletlerini puanla al.",
    ctaLabel: "Devam Et",
    showNotificationToggle: true,
  },
  {
    id: "invite",
    bgColor: "#CEFFD6", // Soft Mint-Lime
    title: "Arkadaşınla paylaş",
    body: "Kişisel davet kodunu arkadaşlarınla paylaş; ilk buluşmalarında sana +190, ona +125 kulüp puanı eklensin.",
    ctaLabel: "Başlayalım",
  },
];

/**
 * 1. referans görseldeki tam ekran pastel tanıtım (Introduction / Onboarding) akışı:
 * - Üstte parçalı ilerleme çubuğu ve "Geç" butonu
 * - Ortada ince çizgili modern editoryal vektör illüstrasyon
 * - Altta net tipografi, 2. adımda bildirim anahtarı ve koyu lacivert aksiyon butonu
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const finishOnboarding = async (target: "/(auth)/login" | "/(auth)/register" = "/(auth)/login") => {
    await markOnboardingSeen();
    router.replace(target);
  };

  const handleNext = async () => {
    if (!isLast) {
      setStep((prev) => prev + 1);
      return;
    }
    await finishOnboarding();
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep((prev) => prev - 1);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: slide.bgColor }]}>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.container}>
          {/* Üst Parçalı İlerleme Çubuğu (1. foto stili) */}
          <View style={styles.topSection}>
            <View style={styles.progressBarRow}>
              {SLIDES.map((item, idx) => (
                <Pressable
                  key={item.id}
                  onPress={() => setStep(idx)}
                  style={styles.progressTrack}
                  accessibilityRole="button"
                  accessibilityLabel={`${idx + 1}. tanıtım ekranı`}
                >
                  <View
                    style={[
                      styles.progressFill,
                      idx <= step ? styles.progressFillActive : null,
                    ]}
                  />
                </Pressable>
              ))}
            </View>

            <View style={styles.topNavRow}>
              {step > 0 ? (
                <Pressable
                  onPress={handlePrev}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.navGhostBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name="arrow-back"
                    size={16}
                    color={colors.inkPrimary}
                  />
                  <Text style={styles.navGhostText}>Geri</Text>
                </Pressable>
              ) : (
                <View style={styles.brandChip}>
                  <Text style={styles.brandChipText}>✦ YOUR PATH</Text>
                </View>
              )}

              <Pressable
                testID="onboarding-skip-button"
                accessibilityRole="button"
                onPress={() => finishOnboarding("/(auth)/login")}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.navGhostBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.navGhostText}>Geç</Text>
              </Pressable>
            </View>
          </View>

          {/* Orta Editoryal İllüstrasyon Sahnesi */}
          <View style={styles.artStage}>
            <OnboardingIllustration
              variant={slide.id}
              width={290}
              height={270}
            />
          </View>

          {/* Alt Başlık + Açıklama + Aksiyon Alanı */}
          <View style={styles.bottomSection}>
            <Text style={styles.headline}>{slide.title}</Text>
            <Text style={styles.body}>{slide.body}</Text>

            {slide.showNotificationToggle ? (
              <View style={styles.notifToggleBar}>
                <View style={styles.notifLeft}>
                  <Ionicons
                    name="notifications-outline"
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text style={styles.notifLabel}>
                    Etkinlik bildirimlerini aç
                  </Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: "#3D4270", true: "#9AA9FF" }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ) : null}

            <Pressable
              testID={
                isLast ? "onboarding-finish-button" : "onboarding-next-button"
              }
              accessibilityRole="button"
              onPress={handleNext}
              style={({ pressed }) => [
                styles.ctaButton,
                pressed && styles.ctaPressed,
              ]}
            >
              <Text style={styles.ctaText}>{slide.ctaLabel}</Text>
            </Pressable>

            {slide.showDirectRegister ? (
              <Pressable
                testID="onboarding-register-now-button"
                accessibilityRole="button"
                onPress={() => finishOnboarding("/(auth)/register")}
                style={({ pressed }) => [
                  styles.secondaryCtaButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.secondaryCtaText}>Doğrudan Kayıt Ol</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    justifyContent: "space-between",
  },
  topSection: {
    gap: spacing.md,
  },
  progressBarRow: {
    flexDirection: "row",
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: "rgba(13, 16, 66, 0.16)",
    overflow: "hidden",
  },
  progressFill: {
    width: "0%",
    height: "100%",
    backgroundColor: colors.inkPrimary,
    borderRadius: radii.pill,
  },
  progressFillActive: {
    width: "100%",
  },
  topNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandChip: {
    backgroundColor: "rgba(13, 16, 66, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  brandChipText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.inkPrimary,
  },
  navGhostBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  navGhostText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.inkPrimary,
  },
  artStage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  bottomSection: {
    alignItems: "center",
    gap: spacing.sm + 2,
  },
  headline: {
    fontFamily: fonts.displayBold,
    fontSize: 30,
    lineHeight: 35,
    color: colors.inkPrimary,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: fonts.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.inkSecondary,
    textAlign: "center",
    maxWidth: 310,
    marginBottom: spacing.xs,
  },
  notifToggleBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#14162E",
    borderRadius: 16,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 11,
  },
  notifLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  notifLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  ctaButton: {
    width: "100%",
    backgroundColor: "#14162E",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  ctaText: {
    fontFamily: fonts.sansBold,
    fontSize: 15.5,
    color: "#FFFFFF",
  },
  secondaryCtaButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  secondaryCtaText: {
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: colors.inkPrimary,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.75,
  },
});
