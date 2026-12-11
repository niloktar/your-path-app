import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { AvatarPicker } from "@/components/ui/AvatarPicker";
import type { AvatarId } from "@/components/ui/ClubAvatar";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { EditorialInput } from "@/components/ui/EditorialInput";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { POINT_ECONOMY } from "@/constants/economy";
import { colors, fonts, radii, spacing, typography } from "@/theme";
import {
  formatBirthDateInput,
  isValidEmail,
  validateBirthDate,
} from "@/utils/validation";

interface FieldErrors {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  password?: string | null;
  birthDate?: string | null;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp, isFirebaseConfigured, enterDemoMode } = useAuth();

  const [avatarId, setAvatarId] = useState<AvatarId>("wreath");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateAll = (): boolean => {
    const nextErrors: FieldErrors = {};

    if (firstName.trim().length < 2) {
      nextErrors.firstName = "Adınızı girin (en az 2 karakter).";
    }
    if (lastName.trim().length < 2) {
      nextErrors.lastName = "Soyadınızı girin (en az 2 karakter).";
    }
    if (!isValidEmail(email)) {
      nextErrors.email = "Geçerli bir e-posta adresi girin.";
    }
    if (password.length < 6) {
      nextErrors.password = "Şifreniz en az 6 karakter olmalı.";
    }

    const birthDateError = validateBirthDate(birthDate);
    if (birthDateError) {
      nextErrors.birthDate = birthDateError;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async () => {
    setFormError(null);
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await signUp({
        firstName,
        lastName,
        email,
        password,
        birthDate,
        avatarId,
        referredBy,
      });
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Kayıt tamamlanırken bir hata oluştu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoRegister = () => {
    setFormError(null);
    if (!validateAll()) return;
    enterDemoMode({
      firstName,
      lastName,
      email,
      birthDate,
      avatarId,
      referredBy,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Giriş ekranına dön"
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={12}
            >
              <Ionicons
                name="arrow-back"
                size={18}
                color={colors.inkPrimary}
              />
              <Text style={styles.backLabel}>Giriş Yap</Text>
            </Pressable>

            <View style={styles.header}>
              <Text style={styles.eyebrow}>YENİ ÜYELİK · 1. HALKA</Text>
              <Text style={styles.title}>Kulübe katıl!</Text>
              <Text style={styles.subtitle}>
                Karakter avatarını seç, atölyelere katıldıkça spiral halkalarını
                aç ve 1 TL = {POINT_ECONOMY.CONVERSION_RATE} Puan ekonomisine
                katıl.
              </Text>
            </View>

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

              {/* Karakter Avatar Seçici (Foto 2 & 3) */}
              <AvatarPicker
                selectedId={avatarId}
                onSelect={setAvatarId}
                title="Karakter Avatarını Seç"
                compact
              />

              <View style={styles.nameRow}>
                <View style={styles.nameColumn}>
                  <EditorialInput
                    label="Ad"
                    placeholder="Nil"
                    autoCapitalize="words"
                    autoComplete="given-name"
                    textContentType="givenName"
                    value={firstName}
                    onChangeText={(text) => {
                      setFirstName(text);
                      if (errors.firstName) {
                        setErrors((prev) => ({ ...prev, firstName: null }));
                      }
                    }}
                    error={errors.firstName}
                  />
                </View>

                <View style={styles.nameColumn}>
                  <EditorialInput
                    label="Soyad"
                    placeholder="Aydın"
                    autoCapitalize="words"
                    autoComplete="family-name"
                    textContentType="familyName"
                    value={lastName}
                    onChangeText={(text) => {
                      setLastName(text);
                      if (errors.lastName) {
                        setErrors((prev) => ({ ...prev, lastName: null }));
                      }
                    }}
                    error={errors.lastName}
                  />
                </View>
              </View>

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
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: null }));
                  }
                }}
                error={errors.email}
              />

              <EditorialInput
                label="Şifre"
                placeholder="En az 6 karakter"
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                leftIcon="lock-closed-outline"
                isPassword
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: null }));
                  }
                }}
                error={errors.password}
              />

              <EditorialInput
                label="Doğum Tarihi"
                placeholder="YYYY-AA-GG (örn. 1997-04-18)"
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                leftIcon="calendar-outline"
                helperText={`Doğum gününde +${POINT_ECONOMY.BIRTHDAY_GIFT_POINTS} Puan kutlama hediyesi tanımlanır.`}
                value={birthDate}
                onChangeText={(text) => {
                  const formatted = formatBirthDateInput(text);
                  setBirthDate(formatted);
                  if (errors.birthDate) {
                    setErrors((prev) => ({ ...prev, birthDate: null }));
                  }
                }}
                error={errors.birthDate}
              />

              <EditorialInput
                label="Davet Kodu"
                optionalTag="Opsiyonel"
                placeholder="Örn. YP-ELIF4K8"
                autoCapitalize="characters"
                autoCorrect={false}
                leftIcon="gift-outline"
                helperText={`İlk ücretli etkinliğine katıldığında sana +${POINT_ECONOMY.REFERRAL_INVITEE_POINTS}, davet edene +${POINT_ECONOMY.REFERRAL_INVITER_POINTS} Puan kazandırır.`}
                value={referredBy}
                onChangeText={(text) => setReferredBy(text.toUpperCase())}
              />

              <View style={styles.economyNote}>
                <Text style={styles.economyStar}>✦</Text>
                <Text style={styles.economyText}>
                  İlk halkan{" "}
                  <Text style={styles.economyBold}>Yolcu (1.0x)</Text> olarak
                  açılır. Kulüp puan ekonomisi:{" "}
                  <Text style={styles.economyBold}>1 TL = 1.25 Puan</Text>.
                </Text>
              </View>

              <EditorialButton
                testID="register-submit-button"
                label="Üyeliği Tamamla"
                onPress={handleRegister}
                loading={submitting}
              />

              {!isFirebaseConfigured ? (
                <EditorialButton
                  testID="register-demo-button"
                  label="Formu Önizleme Modunda Dene"
                  variant="secondary"
                  onPress={handleDemoRegister}
                  style={styles.demoSecondaryButton}
                />
              ) : null}
            </SurfaceCard>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Zaten hesabın var mı?</Text>
              <Link href="/(auth)/login" asChild>
                <Pressable hitSlop={8}>
                  <Text style={styles.footerLink}>Giriş Yap</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  container: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  backLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.inkPrimary,
  },
  header: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    ...typography.eyebrow,
    marginBottom: 4,
  },
  title: {
    ...typography.display,
    color: colors.navy,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    fontSize: 13.5,
    lineHeight: 20,
  },
  formCard: {
    padding: spacing.xl,
    borderRadius: radii.xl,
  },
  nameRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  nameColumn: {
    flex: 1,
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
  economyNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    backgroundColor: colors.purpleSoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },
  economyStar: {
    color: colors.purple,
    fontSize: 13,
    marginTop: 1,
  },
  economyText: {
    flex: 1,
    ...typography.caption,
    color: colors.inkSecondary,
    lineHeight: 18,
  },
  economyBold: {
    fontFamily: fonts.sansBold,
    color: colors.inkPrimary,
  },
  demoSecondaryButton: {
    marginTop: spacing.sm,
    minHeight: 46,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.xl,
    gap: 6,
  },
  footerText: {
    ...typography.body,
    fontSize: 14,
  },
  footerLink: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.purple,
    textDecorationLine: "underline",
  },
});
