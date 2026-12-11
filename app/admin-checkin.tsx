import React, { useState } from "react";
import {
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
import { CameraView, useCameraPermissions } from "expo-camera";
import { useAuth } from "@/contexts/AuthContext";
import type { ConfirmCheckInResponse } from "@/config/firebase";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { EditorialInput } from "@/components/ui/EditorialInput";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { getSpiralLevelInfo } from "@/constants/economy";
import { confirmCheckInByQr } from "@/services/journeyService";
import { colors, fonts, radii, spacing, typography } from "@/theme";

export default function AdminCheckInScreen() {
  const router = useRouter();
  const { isAdmin, isDemoMode, demoTickets, confirmDemoCheckIn } = useAuth();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const [qrInput, setQrInput] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ConfirmCheckInResponse | null>(
    null
  );

  // Sadece admin yetkili hesaplara izin verilir
  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.restrictedBox}>
          <View style={styles.restrictedIcon}>
            <Ionicons
              name="shield-outline"
              size={28}
              color={colors.terracotta}
            />
          </View>
          <Text style={styles.restrictedTitle}>Yönetici Yetkisi Gerekli</Text>
          <Text style={styles.restrictedBody}>
            Kapı QR Check-in ekranı yalnızca admin yetkisine sahip kulüp
            hesaplarına açıktır.
          </Text>
          <EditorialButton
            label="Geri Dön"
            variant="secondary"
            onPress={() => router.back()}
            style={styles.restrictedBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  const handleConfirm = async (codeOverride?: string) => {
    const code = (codeOverride ?? qrInput).trim().toUpperCase();
    if (!code) {
      setErrorMessage("Lütfen bir QR kod değeri okutun veya yazın.");
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      const response = isDemoMode
        ? confirmDemoCheckIn(code)
        : await confirmCheckInByQr(code);
      setLastResult(response);
      setQrInput("");
      setScannerOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Check-in doğrulanırken hata oluştu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleCamera = async () => {
    setErrorMessage(null);
    if (Platform.OS === "web") {
      setErrorMessage(
        "Web tarayıcısında kamera yerine aşağıdaki alana QR kodunu yapıştırabilir veya manuel girebilirsiniz."
      );
      return;
    }

    if (!cameraPermission?.granted) {
      const res = await requestCameraPermission();
      if (!res.granted) {
        setErrorMessage(
          "QR okutmak için kamera izni gerekiyor. Kodu elle girerek de onaylayabilirsiniz."
        );
        return;
      }
    }
    setScannerOpen((prev) => !prev);
  };

  const activeDemoTickets = isDemoMode
    ? demoTickets.filter((t) => t.status === "ACTIVE")
    : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Üst Bar */}
      <View style={styles.topBar}>
        <Pressable
          testID="admin-checkin-back"
          accessibilityRole="button"
          accessibilityLabel="Geri dön"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={20} color={colors.inkPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Yönetici QR Check-in</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={styles.eyebrow}>ORGANİZASYON GÜNÜ</Text>
          <Text style={styles.title}>Bilet Doğrulama</Text>
          <Text style={styles.subtitle}>
            Katılımcının biletindeki QR kodu okutun veya kodu manuel girerek
            check-in işlemini tamamlayın.
          </Text>
        </View>

        {/* Kamera Tarayıcı (iOS / Android) */}
        {scannerOpen && Platform.OS !== "web" ? (
          <View style={styles.cameraContainer}>
            <CameraView
              style={styles.cameraView}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={({ data }) => {
                if (submitting || !data) return;
                setQrInput(data.toUpperCase());
                handleConfirm(data);
              }}
            />
            <View style={styles.cameraOverlay}>
              <View style={styles.scanFrame} />
            </View>
          </View>
        ) : null}

        {/* Kod Giriş Kartı */}
        <SurfaceCard style={styles.formCard}>
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.error}
              />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <EditorialInput
            label="Bilet QR Kod Değeri"
            placeholder="YP-EVT-..."
            autoCapitalize="characters"
            autoCorrect={false}
            leftIcon="qr-code-outline"
            value={qrInput}
            onChangeText={(text) => {
              setQrInput(text.toUpperCase());
              if (errorMessage) setErrorMessage(null);
            }}
            returnKeyType="done"
            onSubmitEditing={() => handleConfirm()}
          />

          <View style={styles.buttonStack}>
            <EditorialButton
              testID="confirm-checkin-button"
              label="Check-in Onayla"
              onPress={() => handleConfirm()}
              loading={submitting}
            />

            <EditorialButton
              label={scannerOpen ? "Kamerayı Kapat" : "Kamerayla QR Tara"}
              variant="secondary"
              onPress={handleToggleCamera}
            />
          </View>
        </SurfaceCard>

        {/* Önizleme Modu Hızlı Test Biletleri */}
        {isDemoMode && activeDemoTickets.length > 0 ? (
          <SurfaceCard variant="sand" style={styles.demoHelperCard}>
            <Text style={styles.demoHelperEyebrow}>
              ÖNİZLEME · AKTİF BİLET QR KODLARI
            </Text>
            <Text style={styles.demoHelperDesc}>
              Test etmek için aşağıdaki aktif bilet kodlarından birine dokunup
              check-in onaylayabilirsiniz:
            </Text>
            <View style={styles.demoTicketsStack}>
              {activeDemoTickets.map((ticket) => (
                <Pressable
                  key={ticket.ticketId}
                  testID={`demo-qr-chip-${ticket.ticketId}`}
                  onPress={() => setQrInput(ticket.qrCodeValue)}
                  style={({ pressed }) => [
                    styles.demoQrChip,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.demoQrTextBlock}>
                    <Text style={styles.demoQrEvent} numberOfLines={1}>
                      {ticket.eventTitle}
                    </Text>
                    <Text style={styles.demoQrCode}>{ticket.qrCodeValue}</Text>
                  </View>
                  <Ionicons
                    name="arrow-up-circle-outline"
                    size={18}
                    color={colors.terracotta}
                  />
                </Pressable>
              ))}
            </View>
          </SurfaceCard>
        ) : null}

        {/* Başarılı Check-in Sonuç Kartı */}
        {lastResult ? (
          <SurfaceCard testID="checkin-result-card" style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.resultCheckCircle}>
                <Ionicons name="checkmark" size={22} color={colors.sage} />
              </View>
              <View style={styles.resultTitleGroup}>
                <Text style={styles.resultEyebrow}>CHECK-IN ONAYLANDI</Text>
                <Text style={styles.resultTitle}>
                  Hoş geldin, {lastResult.attendeeName}!
                </Text>
              </View>
            </View>

            <View style={styles.resultGrid}>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatLabel}>Yeni Spiral Adımı</Text>
                <Text style={styles.resultStatValue}>
                  #{lastResult.spiralStep} ·{" "}
                  {getSpiralLevelInfo(lastResult.spiralLevel).title}
                </Text>
              </View>

              <View style={styles.resultStat}>
                <Text style={styles.resultStatLabel}>Katılım Puanı</Text>
                <Text style={styles.resultStatValue}>
                  {lastResult.earnedPoints > 0
                    ? `+✦ ${lastResult.earnedPoints} Puan`
                    : "Puan bileti (0 Puan)"}
                </Text>
              </View>
            </View>

            <View style={styles.albumUnlockRow}>
              <Ionicons
                name={
                  lastResult.albumUnlocked
                    ? "images-outline"
                    : "time-outline"
                }
                size={15}
                color={colors.sage}
              />
              <Text style={styles.albumUnlockText}>
                {lastResult.albumUnlocked
                  ? "Spiral rozeti ve Google Fotoğraflar albümü açıldı."
                  : "Spiral rozeti açıldı (albüm linki henüz eklenmedi)."}
              </Text>
            </View>
          </SurfaceCard>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  topBarTitle: {
    ...typography.h3,
  },
  topBarSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerBlock: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    ...typography.eyebrow,
    fontSize: 10,
    marginBottom: 4,
  },
  title: {
    ...typography.h1,
    marginBottom: 6,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
  },
  cameraContainer: {
    width: "100%",
    height: 250,
    borderRadius: radii.lg,
    overflow: "hidden",
    marginBottom: spacing.md,
    position: "relative",
    backgroundColor: "#1B1613",
  },
  cameraView: {
    flex: 1,
  },
  cameraOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  scanFrame: {
    width: 170,
    height: 170,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.bgPaper,
  },
  formCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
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
  errorText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.error,
  },
  buttonStack: {
    gap: spacing.sm,
  },
  demoHelperCard: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  demoHelperEyebrow: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.terracottaDark,
    marginBottom: 4,
  },
  demoHelperDesc: {
    ...typography.caption,
    color: colors.inkSecondary,
    marginBottom: spacing.sm,
  },
  demoTicketsStack: {
    gap: spacing.xs,
  },
  demoQrChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  demoQrTextBlock: {
    flex: 1,
  },
  demoQrEvent: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12.5,
    color: colors.inkPrimary,
  },
  demoQrCode: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.terracottaDark,
    letterSpacing: 0.6,
  },
  resultCard: {
    backgroundColor: colors.sageSoft,
    borderColor: "#C5D4BE",
    padding: spacing.lg,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  resultCheckCircle: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    alignItems: "center",
    justifyContent: "center",
  },
  resultTitleGroup: {
    flex: 1,
  },
  resultEyebrow: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.sage,
  },
  resultTitle: {
    ...typography.h2,
    fontSize: 22,
  },
  resultGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  resultStat: {
    flex: 1,
    backgroundColor: colors.bgPaper,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  resultStatLabel: {
    ...typography.caption,
    fontSize: 11,
    marginBottom: 2,
  },
  resultStatValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  albumUnlockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  albumUnlockText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 12.5,
    color: colors.sage,
  },
  // Yetkisiz ekran
  restrictedBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  restrictedIcon: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.terracottaSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  restrictedTitle: {
    ...typography.h2,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  restrictedBody: {
    ...typography.body,
    textAlign: "center",
    maxWidth: 300,
    marginBottom: spacing.xl,
  },
  restrictedBtn: {
    minWidth: 160,
  },
});
