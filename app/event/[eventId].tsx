import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { WORKSHOP_POSTER_IMAGES } from "@/components/events/WorkshopPosterArt";
import { CachedImage } from "@/components/ui/CachedImage";
import { ClubAvatar } from "@/components/ui/ClubAvatar";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { TicketQrModal } from "@/components/tickets/TicketQrModal";
import {
  calculateAttendanceReward,
  getSpiralLevelInfo,
  POINT_ECONOMY,
  tryToPoints,
} from "@/constants/economy";
import {
  fetchEventById,
  redeemEventTicketWithPoints,
} from "@/services/ticketService";
import type { EventItem, TicketItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { formatEventDateParts } from "@/utils/date";
import { openLocationInMaps } from "@/utils/maps";

type PricingMode = "TRY" | "POINTS";

export default function EventDetailScreen() {
  const router = useRouter();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const {
    userProfile,
    isDemoMode,
    demoEventRegistrationDelta,
    redeemDemoTicketWithPoints,
    registerDemoTicketWithTRY,
  } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [pricingMode, setPricingMode] = useState<PricingMode>("TRY");
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [tryConfirmVisible, setTryConfirmVisible] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    qrCodeValue: string;
    remainingPoints?: number;
    method: PricingMode;
    ticket?: TicketItem;
  } | null>(null);
  const [qrPreviewTicket, setQrPreviewTicket] = useState<TicketItem | null>(
    null
  );

  useEffect(() => {
    let active = true;
    if (!eventId) {
      setLoading(false);
      return;
    }

    fetchEventById(eventId, isDemoMode).then((data) => {
      if (!active) return;
      setEvent(data);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [eventId, isDemoMode]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="small" color={colors.terracotta} />
      </SafeAreaView>
    );
  }

  if (!event) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.notFoundTitle}>Etkinlik bulunamadı</Text>
        <EditorialButton
          label="Geri Dön"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.notFoundBtn}
        />
      </SafeAreaView>
    );
  }

  const dateParts = formatEventDateParts(event.date);
  const effectiveRegistered =
    event.registeredCount +
    (isDemoMode ? demoEventRegistrationDelta[event.eventId] ?? 0 : 0);
  const capacity = Math.max(1, event.capacity);
  const remainingSpots = Math.max(0, capacity - effectiveRegistered);
  const occupancyPercent = Math.min(
    100,
    Math.round((effectiveRegistered / capacity) * 100)
  );
  const isFull = remainingSpots === 0 || event.status !== "UPCOMING";

  const pricePoints = event.pricePoints || tryToPoints(event.priceTRY);
  const pointsBalance = userProfile?.pointsBalance ?? 0;
  const missingPoints = Math.max(0, pricePoints - pointsBalance);
  const hasEnoughPoints = pointsBalance >= pricePoints;

  const spiralLevelInfo = getSpiralLevelInfo(userProfile?.spiralLevel ?? 1);
  const attendanceReward = calculateAttendanceReward(
    event.priceTRY,
    spiralLevelInfo.level
  );

  const handleOpenMaps = async () => {
    await openLocationInMaps({
      lat: event.location.lat,
      lng: event.location.lng,
      label: event.location.venueName,
    });
  };

  const handleRedeemWithPoints = async () => {
    setActionError(null);
    if (!hasEnoughPoints || isFull) return;

    setSubmitting(true);
    try {
      if (isDemoMode) {
        const createdTicket = redeemDemoTicketWithPoints(event);
        setSuccessInfo({
          qrCodeValue: createdTicket.qrCodeValue,
          remainingPoints: pointsBalance - pricePoints,
          method: "POINTS",
          ticket: createdTicket,
        });
      } else {
        const result = await redeemEventTicketWithPoints(event.eventId);
        setEvent((prev) =>
          prev
            ? { ...prev, registeredCount: prev.registeredCount + 1 }
            : prev
        );
        setSuccessInfo({
          qrCodeValue: result.qrCodeValue,
          remainingPoints: result.remainingPoints,
          method: "POINTS",
        });
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Puanla bilet alınırken bir hata oluştu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmTryRegistration = () => {
    setActionError(null);
    setTryConfirmVisible(false);

    if (isDemoMode) {
      try {
        const createdTicket = registerDemoTicketWithTRY(event);
        setSuccessInfo({
          qrCodeValue: createdTicket.qrCodeValue,
          method: "TRY",
          ticket: createdTicket,
        });
      } catch (error) {
        setActionError(
          error instanceof Error ? error.message : "Kayıt tamamlanamadı."
        );
      }
      return;
    }

    setActionError(
      "TL ile ödeme entegrasyonu canlı ödeme sağlayıcısı bağlandığında aktif olacaktır. Puan bakiyenle anında bilet alabilirsin."
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Kapak Görseli & Üst Kontroller */}
        <View style={styles.heroWrap}>
          {event.workshopArtKey ? (
            <Image
              source={WORKSHOP_POSTER_IMAGES[event.workshopArtKey]}
              style={styles.heroImage}
              resizeMode="cover"
              accessibilityLabel={event.title}
            />
          ) : (
            <CachedImage
              uri={event.coverImageUrl}
              style={styles.heroImage}
              accessibilityLabel={event.title}
            />
          )}
          <View pointerEvents="none" style={styles.heroTopScrim} />

          <SafeAreaView edges={["top"]} style={styles.heroTopBar}>
            <Pressable
              testID="event-back-button"
              accessibilityRole="button"
              accessibilityLabel="Geri dön"
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.heroBackBtn,
                pressed && styles.pressed,
              ]}
              hitSlop={10}
            >
              <Ionicons
                name="arrow-back"
                size={20}
                color={colors.inkPrimary}
              />
            </Pressable>

            <View style={styles.heroDatePill}>
              <Text style={styles.heroDateDay}>{dateParts.dayNumber}</Text>
              <Text style={styles.heroDateMonth}>{dateParts.monthShort}</Text>
            </View>
          </SafeAreaView>
        </View>

        {/* Image 1 Sağ Ekran Tarzı Elektrik Mor İçerik Gövdesi */}
        <View style={styles.contentSheet}>
          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.metaRowsOnPurple}>
            <View style={styles.metaRowPurple}>
              <Ionicons
                name="location-outline"
                size={16}
                color="rgba(255,255,255,0.88)"
              />
              <Text style={styles.metaTextPurple} numberOfLines={1}>
                {event.location.venueName}
              </Text>
              <Pressable
                testID="open-maps-button"
                accessibilityRole="button"
                accessibilityLabel="Mekanı haritada aç"
                onPress={handleOpenMaps}
                style={({ pressed }) => [
                  styles.mapButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="navigate-outline"
                  size={13}
                  color={colors.purple}
                />
                <Text style={styles.mapButtonText}>Haritada Aç</Text>
              </Pressable>
            </View>

            {event.location.address ? (
              <Text style={styles.addressSubtle}>{event.location.address}</Text>
            ) : null}

            <View style={styles.metaRowPurple}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color="rgba(255,255,255,0.88)"
              />
              <Text style={styles.metaTextPurple}>{dateParts.fullLabel}</Text>
            </View>
          </View>

          {/* Yarı Saydam İstatistik & Katılımcı Avatar Şeridi (Image 1 Sağ Ekran) */}
          <View style={styles.purpleStatsCard}>
            <View style={styles.purpleStatsTop}>
              <View style={styles.statCol}>
                <Text style={styles.statColLabel}>Kalan Yer</Text>
                <Text style={styles.statColValue}>
                  {isFull ? "Dolu" : `${remainingSpots} yer`}
                </Text>
              </View>

              <View style={styles.statColDivider} />

              <View style={styles.statColWide}>
                <Text style={styles.statColLabel}>
                  {effectiveRegistered} / {capacity} katılımcı
                </Text>
                <View style={styles.joinedAvatarsRow}>
                  <ClubAvatar
                    avatarId="wreath"
                    size={26}
                    borderColor="#FFFFFF"
                    borderWidth={1.5}
                  />
                  <ClubAvatar
                    avatarId="pine-tree"
                    size={26}
                    borderColor="#FFFFFF"
                    borderWidth={1.5}
                    style={styles.stackedAvatar}
                  />
                  <ClubAvatar
                    avatarId="snowglobe"
                    size={26}
                    borderColor="#FFFFFF"
                    borderWidth={1.5}
                    style={styles.stackedAvatar}
                  />
                  {effectiveRegistered > 3 ? (
                    <View style={styles.moreCountPill}>
                      <Text style={styles.moreCountText}>
                        +{effectiveRegistered - 3}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${occupancyPercent}%` },
                ]}
              />
            </View>
          </View>

          {/* Açıklama */}
          <View style={styles.descriptionBlock}>
            <Text style={styles.sectionHeading}>Atölye Hakkında</Text>
            <Text style={styles.descriptionText}>{event.description}</Text>
          </View>

          {/* Spiral & İptal Politikası Notu */}
          <View style={styles.infoNoteCard}>
            <View style={styles.infoNoteRow}>
              <Text style={styles.infoStar}>✦</Text>
              <Text style={styles.infoNoteText}>
                Ücretli katılımda QR check-in sonrası{" "}
                <Text style={styles.infoBold}>
                  +{attendanceReward} Puan ({spiralLevelInfo.multiplier}x{" "}
                  {spiralLevelInfo.title})
                </Text>{" "}
                ve spiral rozeti açılır. Puanla alınan biletlerde de spiral
                rozeti ve fotoğraf albümü açılır.
              </Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoNoteRow}>
              <Ionicons
                name="time-outline"
                size={15}
                color="rgba(255,255,255,0.8)"
                style={styles.infoIcon}
              />
              <Text style={styles.infoNoteText}>
                Etkinliğe {POINT_ECONOMY.FULL_REFUND_MIN_HOURS} saatten fazla
                kala iptallerde puanın %100’ü iade edilir.
              </Text>
            </View>
          </View>

          {actionError ? (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.error}
              />
              <Text style={styles.errorBannerText}>{actionError}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Sabit Alt Kayıt Barı — Fiyat ile Gör | Puan ile Gör Toggle */}
      <SafeAreaView edges={["bottom"]} style={styles.bottomBar}>
        {/* Toggle Geçişi */}
        <View style={styles.toggleTrack}>
          <Pressable
            testID="toggle-price-try"
            accessibilityRole="tab"
            accessibilityState={{ selected: pricingMode === "TRY" }}
            onPress={() => {
              setPricingMode("TRY");
              setActionError(null);
            }}
            style={[
              styles.toggleOption,
              pricingMode === "TRY" && styles.toggleOptionActive,
            ]}
          >
            <Text
              style={[
                styles.toggleLabel,
                pricingMode === "TRY" && styles.toggleLabelActive,
              ]}
            >
              Fiyat ile Gör
            </Text>
          </Pressable>

          <Pressable
            testID="toggle-price-points"
            accessibilityRole="tab"
            accessibilityState={{ selected: pricingMode === "POINTS" }}
            onPress={() => {
              setPricingMode("POINTS");
              setActionError(null);
            }}
            style={[
              styles.toggleOption,
              pricingMode === "POINTS" && styles.toggleOptionActive,
            ]}
          >
            <Text
              style={[
                styles.toggleLabel,
                pricingMode === "POINTS" && styles.toggleLabelActive,
              ]}
            >
              ✦ Puan ile Gör
            </Text>
          </Pressable>
        </View>

        {/* Fiyat & CTA Satırı */}
        <View style={styles.ctaRow}>
          <View style={styles.priceBlock}>
            {pricingMode === "TRY" ? (
              <>
                <Text style={styles.priceCaption}>Katılım Ücreti</Text>
                <Text style={styles.priceValue}>
                  {event.priceTRY.toLocaleString("tr-TR")} TL
                </Text>
                <Text style={styles.priceSub}>
                  Katılımda +✦ {attendanceReward} Puan
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.priceCaption}>
                  1 TL = {POINT_ECONOMY.CONVERSION_RATE} Puan
                </Text>
                <Text style={styles.priceValuePoints}>
                  ✦ {pricePoints.toLocaleString("tr-TR")} Puan
                </Text>
                <Text style={styles.priceSub}>
                  Bakiyen: ✦ {pointsBalance.toLocaleString("tr-TR")} Puan
                </Text>
              </>
            )}
          </View>

          <View style={styles.ctaButtonWrap}>
            {pricingMode === "TRY" ? (
              <EditorialButton
                testID="register-try-button"
                label={isFull ? "Kontenjan Doldu" : "Kayıt Ol"}
                disabled={isFull}
                onPress={() => setTryConfirmVisible(true)}
              />
            ) : hasEnoughPoints && !isFull ? (
              <EditorialButton
                testID="redeem-points-button"
                label="Puanla Bilet Al"
                loading={submitting}
                onPress={handleRedeemWithPoints}
              />
            ) : (
              <Pressable
                testID="insufficient-points-button"
                accessibilityRole="button"
                accessibilityState={{ disabled: true }}
                disabled
                style={styles.disabledPointsButton}
              >
                <Text style={styles.disabledPointsLabel}>
                  {isFull
                    ? "Kontenjan Doldu"
                    : `Eksik: ${missingPoints.toLocaleString("tr-TR")} Puan`}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </SafeAreaView>

      {/* TRY Kayıt Onay Modalı */}
      <Modal
        visible={tryConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTryConfirmVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setTryConfirmVisible(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalEyebrow}>ATÖLYE KAYDI</Text>
            <Text style={styles.modalTitle}>{event.title}</Text>
            <Text style={styles.modalBody}>
              {event.priceTRY.toLocaleString("tr-TR")} TL katılım ücretiyle
              yerini ayırtmak üzeresin. Check-in sonrası hesabına +
              {attendanceReward} Puan tanımlanır.
            </Text>

            <View style={styles.modalActions}>
              <EditorialButton
                label="Vazgeç"
                variant="secondary"
                onPress={() => setTryConfirmVisible(false)}
                style={styles.modalBtnHalf}
              />
              <EditorialButton
                testID="confirm-try-registration"
                label="Kaydı Onayla"
                onPress={handleConfirmTryRegistration}
                style={styles.modalBtnHalf}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Başarılı Bilet Alım Modalı */}
      <Modal
        visible={Boolean(successInfo)}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessInfo(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSuccessInfo(null)}
        >
          <Pressable
            testID="ticket-success-modal"
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark" size={26} color={colors.sage} />
            </View>
            <Text style={styles.modalEyebrow}>BİLETİN HAZIR</Text>
            <Text style={styles.modalTitle}>Yerini ayırttık!</Text>
            <Text style={styles.modalBody}>
              {successInfo?.method === "POINTS"
                ? `Puanlarınla biletin oluşturuldu. Güncel bakiyen: ✦ ${(
                    successInfo.remainingPoints ?? 0
                  ).toLocaleString("tr-TR")} Puan.`
                : "Kaydın tamamlandı. Etkinlik girişinde kullanacağın QR biletin Biletlerim sekmesine eklendi."}
            </Text>

            <View style={styles.successQrPill}>
              <Text style={styles.successQrText}>
                {successInfo?.qrCodeValue}
              </Text>
            </View>

            <View style={styles.successActions}>
              {successInfo?.ticket ? (
                <EditorialButton
                  testID="open-new-ticket-qr"
                  label="QR Kodu Göster"
                  variant="secondary"
                  onPress={() => {
                    const ticket = successInfo.ticket!;
                    setSuccessInfo(null);
                    setQrPreviewTicket(ticket);
                  }}
                />
              ) : null}

              <EditorialButton
                testID="go-to-my-tickets"
                label="Biletlerime Git"
                onPress={() => {
                  setSuccessInfo(null);
                  router.push("/(tabs)/tickets");
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Yeni Bilet QR Önizleme */}
      <TicketQrModal
        visible={Boolean(qrPreviewTicket)}
        ticket={qrPreviewTicket}
        onClose={() => setQrPreviewTicket(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.purple,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  notFoundTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  notFoundBtn: {
    minWidth: 160,
  },
  scrollContent: {
    paddingBottom: 175,
    backgroundColor: colors.purple,
  },
  heroWrap: {
    width: "100%",
    height: 290,
    backgroundColor: colors.bgPeach,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroTopScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 110,
    backgroundColor: "rgba(30, 26, 43, 0.24)",
  },
  heroTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  heroBackBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroDatePill: {
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 50,
  },
  heroDateDay: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    lineHeight: 22,
    color: colors.inkPrimary,
  },
  heroDateMonth: {
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1,
    color: colors.orange,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  contentSheet: {
    marginTop: -28,
    backgroundColor: colors.purple,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 34,
    color: "#FFFFFF",
    marginBottom: spacing.md,
  },
  metaRowsOnPurple: {
    gap: 8,
    marginBottom: spacing.lg,
  },
  metaRowPurple: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  metaTextPurple: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: "#FFFFFF",
    flexShrink: 1,
  },
  addressSubtle: {
    fontFamily: fonts.sansRegular,
    fontSize: 12.5,
    color: "rgba(255, 255, 255, 0.78)",
    marginLeft: 24,
    marginTop: -4,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: "auto",
  },
  mapButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
    color: colors.purple,
  },
  purpleStatsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  purpleStatsTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm + 2,
    gap: spacing.md,
  },
  statCol: {
    minWidth: 88,
  },
  statColWide: {
    flex: 1,
  },
  statColDivider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  statColLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 4,
  },
  statColValue: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    color: colors.yellow,
  },
  joinedAvatarsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stackedAvatar: {
    marginLeft: -8,
  },
  moreCountPill: {
    marginLeft: -6,
    backgroundColor: colors.powderedLime,
    borderWidth: 1.5,
    borderColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  moreCountText: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    color: colors.navy,
  },
  progressTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.yellow,
    borderRadius: radii.pill,
  },
  descriptionBlock: {
    marginBottom: spacing.lg,
  },
  sectionHeading: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 19,
    color: "#FFFFFF",
    marginBottom: spacing.xs,
  },
  descriptionText: {
    fontFamily: fonts.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: "rgba(255, 255, 255, 0.9)",
  },
  infoNoteCard: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoNoteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
  },
  infoStar: {
    color: colors.yellow,
    fontSize: 13,
    marginTop: 2,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoNoteText: {
    flex: 1,
    fontFamily: fonts.sansRegular,
    fontSize: 12.5,
    lineHeight: 19,
    color: "rgba(255, 255, 255, 0.9)",
  },
  infoBold: {
    fontFamily: fonts.sansBold,
    color: "#FFFFFF",
  },
  infoDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    marginVertical: spacing.sm,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    backgroundColor: colors.errorSoft,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.error,
  },
  // Sabit Alt Bar
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bgPaper,
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    ...shadows.floating,
  },
  toggleTrack: {
    flexDirection: "row",
    backgroundColor: colors.bgSand,
    borderRadius: radii.pill,
    padding: 3,
    marginBottom: spacing.sm + 2,
  },
  toggleOption: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleOptionActive: {
    backgroundColor: colors.bgPaper,
    ...shadows.soft,
  },
  toggleLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12.5,
    color: colors.inkMuted,
  },
  toggleLabelActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.terracottaDark,
  },
  ctaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  priceBlock: {
    flex: 1,
  },
  priceCaption: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.inkMuted,
  },
  priceValue: {
    fontFamily: fonts.serifBold,
    fontSize: 26,
    lineHeight: 30,
    color: colors.inkPrimary,
  },
  priceValuePoints: {
    fontFamily: fonts.serifBold,
    fontSize: 25,
    lineHeight: 30,
    color: colors.terracottaDark,
  },
  priceSub: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkSecondary,
  },
  ctaButtonWrap: {
    minWidth: 162,
  },
  disabledPointsButton: {
    minHeight: 52,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.bgSand,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledPointsLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.inkMuted,
    textAlign: "center",
  },
  // Modallar
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.bgOverlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  modalCard: {
    width: "100%",
    maxWidth: 370,
    backgroundColor: colors.bgPaper,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    ...shadows.floating,
  },
  modalEyebrow: {
    ...typography.eyebrow,
    fontSize: 10.5,
    marginBottom: 4,
  },
  modalTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  modalBody: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  modalBtnHalf: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  successIconCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.sageSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  successQrPill: {
    backgroundColor: colors.bgSand,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  successQrText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.inkPrimary,
  },
  successActions: {
    gap: spacing.sm,
  },
});
