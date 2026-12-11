import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { EditorialInput } from "@/components/ui/EditorialInput";
import { PastelFlowerDoodle } from "@/components/ui/PeekingMascot";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { isValidEmail } from "@/utils/validation";

const ROYAL_BLUE = "#1D42B8";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, isFirebaseConfigured, enterDemoMode } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Yukarı kaydırarak Kayıt Ol ekranına geçiş animasyonu & jesti
  const dragY = useRef(new Animated.Value(0)).current;
  const bounceY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, {
          toValue: -6,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(bounceY, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bounceY]);

  const navigateToRegister = useRef(() => {}).current;
  const triggerRegisterSlide = () => {
    Animated.timing(dragY, {
      toValue: -140,
      duration: 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      dragY.setValue(0);
      router.push("/(auth)/register");
    });
  };
  const triggerRegisterRef = useRef(triggerRegisterSlide);
  triggerRegisterRef.current = triggerRegisterSlide;

  // Web & Mobil Safari PWA için doğrudan dokunmatik / pointer yukarı kaydırma desteği
  useEffect(() => {
    if (Platform.OS !== "web" || showForm) return;
    if (typeof window === "undefined") return;

    let startY: number | null = null;
    let startX: number | null = null;
    let active = false;

    const handleStart = (x: number, y: number) => {
      startX = x;
      startY = y;
      active = true;
    };

    const handleMove = (x: number, y: number) => {
      if (!active || startY === null || startX === null) return;
      const dy = y - startY;
      const dx = x - startX;
      if (dy < -10 && Math.abs(dy) > Math.abs(dx)) {
        dragY.setValue(Math.max(dy * 0.55, -130));
      }
    };

    const handleEnd = (x: number, y: number) => {
      if (!active || startY === null || startX === null) return;
      const dy = y - startY;
      const dx = x - startX;
      active = false;
      startY = null;
      startX = null;

      if (dy < -55 && Math.abs(dy) > Math.abs(dx)) {
        triggerRegisterRef.current();
      } else {
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: false,
          bounciness: 6,
        }).start();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length > 0) {
        handleEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") {
        handleStart(e.clientX, e.clientY);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") {
        handleMove(e.clientX, e.clientY);
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") {
        handleEnd(e.clientX, e.clientY);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [showForm, dragY]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture) =>
        Platform.OS !== "web" &&
        gesture.dy < -14 &&
        Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderMove: (_evt, gesture) => {
        if (gesture.dy < 0) {
          dragY.setValue(Math.max(gesture.dy * 0.55, -130));
        }
      },
      onPanResponderRelease: (_evt, gesture) => {
        if (gesture.dy < -55 || gesture.vy < -0.35) {
          triggerRegisterRef.current();
        } else {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 6,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragY, {
          toValue: 0,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  void navigateToRegister;

  const handleLogin = async () => {
    setFormError(null);
    let hasError = false;

    if (!isValidEmail(email)) {
      setEmailError("Lütfen geçerli bir e-posta adresi girin.");
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (password.length < 6) {
      setPasswordError("Şifreniz en az 6 karakter olmalıdır.");
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Giriş yapılırken bir hata oluştu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* Üst Sağ & Sol Dekoratif Pastel Çiçekler */}
      <View pointerEvents="none" style={styles.flowerRight}>
        <PastelFlowerDoodle
          size={66}
          petalColor="#F2B8FF"
          strokeColor="#0D1042"
        />
      </View>

      <View pointerEvents="none" style={styles.flowerLeft}>
        <PastelFlowerDoodle
          size={92}
          petalColor="#B6F5E8"
          strokeColor="#0D1042"
        />
      </View>

      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {!showForm ? (
          /* REFERANS GÖRSEL KARŞILAMA EKRANI: Kraliyet Mavisi + Eğimli Pastel Stickerlar + Yukarı Kaydırarak Kayıt Ol */
          <View
            style={styles.welcomeLayout}
            {...panResponder.panHandlers}
          >
            <View style={styles.heroTop}>
              <Pressable
                testID="replay-onboarding-button"
                accessibilityRole="button"
                onPress={() => router.push("/(auth)/onboarding")}
                style={({ pressed }) => [
                  styles.introReplayPill,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="sparkles" size={12} color="#D4FB8B" />
                <Text style={styles.introReplayText}>Tanıtımı Gör</Text>
              </Pressable>

              <Text style={styles.heroTitle}>
                Your Path{"\n"}Social Club
              </Text>
              <Text style={styles.heroSubtitle}>
                Güzel buluşmalar, yaratıcı atölyeler ve yeni tanışmalar seni bekliyor.
              </Text>
            </View>

            {/* Eğimli Pastel Pill Stickerlar (atölye · keşfet · buluşmalar) */}
            <View style={styles.stickersStage}>
              <View style={[styles.stickerPill, styles.stickerYellow]}>
                <Text style={[styles.stickerText, styles.stickerYellowText]}>
                  atölye
                </Text>
              </View>

              <View style={styles.stickersBottomRow}>
                <View style={[styles.stickerPill, styles.stickerPink]}>
                  <Text style={[styles.stickerText, styles.stickerPinkText]}>
                    keşfet
                  </Text>
                </View>

                <View style={[styles.stickerPill, styles.stickerMint]}>
                  <Text style={[styles.stickerText, styles.stickerMintText]}>
                    buluşmalar
                  </Text>
                </View>
              </View>
            </View>

            {/* Alt Powdered Lime (#D4FB8B) Kavisli Tepe — Yukarı Kaydır veya Dokun -> Kayıt Ol */}
            <Animated.View
              style={[
                styles.limeHill,
                { transform: [{ translateY: dragY }] },
              ]}
            >
              <View style={styles.swipeHandle} />

              <Pressable
                testID="swipe-up-register-button"
                accessibilityRole="button"
                accessibilityLabel="Yukarı kaydırarak kayıt ekranına geç"
                onPress={triggerRegisterSlide}
                style={({ pressed }) => [
                  styles.arrowCircleBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Animated.View
                  style={[
                    styles.chevronUpStack,
                    { transform: [{ translateY: bounceY }] },
                  ]}
                >
                  <Ionicons
                    name="chevron-up-outline"
                    size={22}
                    color="#FFFFFF"
                    style={styles.chevronUpTop}
                  />
                  <Ionicons
                    name="chevron-up-outline"
                    size={22}
                    color="#FFFFFF"
                    style={styles.chevronUpBottom}
                  />
                </Animated.View>
              </Pressable>

              <Text style={styles.limeActionTitle}>
                Yukarı Kaydır · Kayıt Ol
              </Text>

              <View style={styles.limeLinksRow}>
                <Pressable
                  testID="open-login-form-button"
                  accessibilityRole="button"
                  onPress={() => setShowForm(true)}
                  style={({ pressed }) => [
                    styles.limeOutlinePill,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.limeOutlinePillText}>Giriş Yap</Text>
                </Pressable>

                {!isFirebaseConfigured ? (
                  <Pressable
                    testID="demo-preview-button"
                    accessibilityRole="button"
                    onPress={() => enterDemoMode()}
                    style={({ pressed }) => [
                      styles.limeNavyPill,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.limeNavyPillText}>
                      Önizleme Moduyla İncele
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </Animated.View>
          </View>
        ) : (
          /* GİRİŞ FORMU GÖRÜNÜMÜ */
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formWrapper}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowForm(false)}
                  style={styles.backPill}
                  hitSlop={10}
                >
                  <Ionicons name="arrow-back" size={17} color="#FFFFFF" />
                  <Text style={styles.backPillText}>Geri</Text>
                </Pressable>

                <Text style={styles.formHeroTitle}>Tekrar hoş geldin</Text>
                <Text style={styles.formHeroSub}>
                  Hesabına giriş yap ve atölye yolculuğuna devam et.
                </Text>

                <SurfaceCard style={styles.formCard}>
                  {formError ? (
                    <View style={styles.errorBanner}>
                      <Ionicons
                        name="alert-circle-outline"
                        size={18}
                        color={colors.error}
                      />
                      <Text style={styles.errorBannerText}>{formError}</Text>
                    </View>
                  ) : null}

                  <EditorialInput
                    label="E-posta"
                    placeholder="ornek@yourpathclub.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    leftIcon="mail-outline"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (emailError) setEmailError(null);
                    }}
                    error={emailError}
                  />

                  <EditorialInput
                    label="Şifre"
                    placeholder="••••••••"
                    autoCapitalize="none"
                    autoComplete="password"
                    textContentType="password"
                    leftIcon="lock-closed-outline"
                    isPassword
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (passwordError) setPasswordError(null);
                    }}
                    error={passwordError}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                  />

                  <EditorialButton
                    testID="login-submit-button"
                    label="Giriş Yap"
                    onPress={handleLogin}
                    loading={submitting}
                    style={styles.submitBtn}
                  />

                  <EditorialButton
                    label="Yeni Hesap Oluştur"
                    variant="secondary"
                    onPress={() => router.push("/(auth)/register")}
                    style={styles.secondaryBtn}
                  />
                </SurfaceCard>

                {!isFirebaseConfigured ? (
                  <Pressable
                    onPress={() => enterDemoMode()}
                    style={({ pressed }) => [
                      styles.demoGhostBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.demoGhostText}>
                      ✦ Firebase olmadan Önizleme Moduyla İncele
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ROYAL_BLUE,
    overflow: "hidden",
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  flowerRight: {
    position: "absolute",
    top: 110,
    right: -14,
    zIndex: 0,
  },
  flowerLeft: {
    position: "absolute",
    top: 260,
    left: -26,
    zIndex: 0,
  },
  welcomeLayout: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing.lg,
  },
  heroTop: {
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    zIndex: 2,
  },
  introReplayPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: spacing.md,
  },
  introReplayText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: "#FFFFFF",
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 40,
    lineHeight: 45,
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    lineHeight: 20,
    color: "rgba(255, 255, 255, 0.84)",
    textAlign: "center",
    maxWidth: 270,
  },
  stickersStage: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.md,
    zIndex: 2,
  },
  stickersBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: -6,
  },
  stickerPill: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: radii.pill,
    ...shadows.floating,
  },
  stickerYellow: {
    backgroundColor: "#FFF199",
    transform: [{ rotate: "-10deg" }],
    marginBottom: 4,
    zIndex: 3,
  },
  stickerPink: {
    backgroundColor: "#FFB6DE",
    transform: [{ rotate: "7deg" }],
    zIndex: 2,
  },
  stickerMint: {
    backgroundColor: "#B7F5EC",
    transform: [{ rotate: "5deg" }],
    marginTop: 8,
    zIndex: 1,
  },
  stickerText: {
    fontFamily: fonts.posterSerifRegular,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  stickerYellowText: {
    color: "#9A5A12",
  },
  stickerPinkText: {
    color: "#B4375C",
  },
  stickerMintText: {
    color: colors.navy,
  },
  limeHill: {
    width: "118%",
    backgroundColor: "#D4FB8B",
    borderTopLeftRadius: 240,
    borderTopRightRadius: 240,
    paddingTop: 18,
    paddingBottom: 38,
    paddingHorizontal: "12%",
    alignItems: "center",
    zIndex: 3,
  },
  swipeHandle: {
    width: 44,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: "rgba(0, 1, 129, 0.22)",
    marginBottom: 14,
  },
  arrowCircleBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: ROYAL_BLUE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
    ...shadows.floating,
  },
  chevronUpStack: {
    alignItems: "center",
    justifyContent: "center",
  },
  chevronUpTop: {
    marginBottom: -12,
  },
  chevronUpBottom: {
    marginTop: 0,
  },
  limeActionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    color: colors.navy,
    marginBottom: spacing.md,
  },
  limeLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.xs,
  },
  limeOutlinePill: {
    borderWidth: 1.5,
    borderColor: colors.navy,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  limeOutlinePillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    color: colors.navy,
  },
  limeNavyPill: {
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  limeNavyPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    color: "#D4FB8B",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  // Form görünümü
  formScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
  formWrapper: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
  },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    marginBottom: spacing.lg,
  },
  backPillText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  formHeroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 40,
    color: "#FFFFFF",
    marginBottom: 6,
  },
  formHeroSub: {
    ...typography.body,
    color: "rgba(255, 255, 255, 0.84)",
    marginBottom: spacing.lg,
  },
  formCard: {
    padding: spacing.xl,
    borderRadius: radii.xl,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    backgroundColor: colors.errorSoft,
    borderRadius: radii.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.error,
  },
  submitBtn: {
    marginTop: spacing.xs,
  },
  secondaryBtn: {
    marginTop: spacing.sm,
  },
  demoGhostBtn: {
    marginTop: spacing.lg,
    alignSelf: "center",
    backgroundColor: "rgba(212, 251, 139, 0.18)",
    borderWidth: 1,
    borderColor: "#D4FB8B",
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  demoGhostText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    color: "#D4FB8B",
  },
});
