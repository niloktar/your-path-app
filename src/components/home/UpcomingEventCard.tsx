import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import {
  PosterBottomFade,
  WORKSHOP_POSTER_IMAGES,
  WORKSHOP_POSTER_THEMES,
  resolveWorkshopArtKey,
} from "@/components/events/WorkshopPosterArt";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { tryToPoints } from "@/constants/economy";
import type { EventItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing } from "@/theme";
import { formatEventDateParts } from "@/utils/date";

interface UpcomingEventCardProps {
  event: EventItem;
  index?: number;
  /** carousel: Ana Sayfa yatay editoryal poster kartı | full: Etkinlikler tam genişlik poster kartı */
  variant?: "carousel" | "full" | "grid";
  onPress: (event: EventItem) => void;
}

/**
 * Gönderilen referans görseldeki tam boy modern editoryal insan karakterli poster kartı:
 * - Tam ekran pastel gradyan & karakter illüstrasyonu (obje/emoji yok)
 * - Sol üstte durum rozeti ("KONTENJAN AÇIK" / "SON 4 YER") + sağ üstte tarih pulu
 * - Altta illüstrasyonla bütünleşen yumuşak geçişli başlık, açıklama ve "İncele" şeridi
 */
export function UpcomingEventCard({
  event,
  index = 0,
  variant = "carousel",
  onPress,
}: UpcomingEventCardProps) {
  const artKey =
    event.workshopArtKey ??
    resolveWorkshopArtKey(`${event.eventId} ${event.title}`, index);
  const theme = WORKSHOP_POSTER_THEMES[artKey];
  const posterImage = WORKSHOP_POSTER_IMAGES[artKey];

  const dateParts = formatEventDateParts(event.date);
  const remainingSpots = Math.max(0, event.capacity - event.registeredCount);
  const isFull = remainingSpots === 0;
  const pointsPrice = event.pricePoints || tryToPoints(event.priceTRY);
  const isCarousel = variant === "carousel";
  const isDarkBottom = theme.darkBottom;

  const statusText = isFull
    ? "DOLU"
    : remainingSpots <= 5
      ? `SON ${remainingSpots} YER`
      : theme.badgeText;

  return (
    <Pressable
      testID={`event-card-${event.eventId}`}
      accessibilityRole="button"
      accessibilityLabel={`${event.title} etkinliğini incele`}
      onPress={() => onPress(event)}
      style={({ pressed }) => [
        styles.card,
        isCarousel ? styles.cardCarousel : styles.cardFull,
        { backgroundColor: theme.gradMid },
        pressed && styles.cardPressed,
      ]}
    >
      {/* Tam Boy Editoryal Karakter Poster Görseli */}
      <Image
        source={posterImage}
        style={styles.posterBgImage}
        resizeMode="cover"
        accessibilityLabel={event.title}
      />

      {/* Üst Satır: Sol Üst Durum Rozeti + Sağ Üst Tarih */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.statusBadge,
            theme.badgeDark ? styles.statusBadgeDark : styles.statusBadgeLight,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              theme.badgeDark ? styles.statusTextDark : styles.statusTextLight,
            ]}
          >
            {statusText}
          </Text>
        </View>

        <View style={styles.datePill}>
          <Text style={styles.dateText}>
            {dateParts.dayNumber} {dateParts.monthShort}
          </Text>
        </View>
      </View>

      {/* Orta Boşluk: Karakter İllüstrasyonu Net Görünsün */}
      <View style={styles.artSpacer} />

      {/* Alt Poster Bilgi & Aksiyon Alanı (Referans 3 Kartla Birebir Aynı Akışkan Fade) */}
      <View style={styles.bottomArea}>
        <View pointerEvents="none" style={styles.bottomFadeWrap}>
          <PosterBottomFade
            darkBottom={isDarkBottom}
            idSuffix={`card_${event.eventId}_${variant}`}
          />
        </View>

        <View style={styles.bottomContent}>
          <Text
            style={[
              styles.eyebrow,
              isDarkBottom ? styles.eyebrowLight : styles.eyebrowDark,
            ]}
            numberOfLines={1}
          >
            {event.eyebrow || theme.eyebrow}
          </Text>

          <Text
            style={[
              styles.title,
              isDarkBottom ? styles.textWhite : styles.textInk,
            ]}
            numberOfLines={2}
          >
            {event.title}
          </Text>

          <Text
            style={[
              styles.description,
              isDarkBottom ? styles.descWhite : styles.descInk,
            ]}
            numberOfLines={2}
          >
            {event.description}
          </Text>

          <View
            style={[
              styles.bottomStrip,
              isDarkBottom ? styles.bottomStripDark : styles.bottomStripLight,
            ]}
          >
            <View style={styles.stripLeft}>
              <View
                style={[
                  styles.stripIconBox,
                  { backgroundColor: theme.iconBg },
                ]}
              >
                <SpiralMark
                  size={16}
                  color="#FFFFFF"
                  accentColor={theme.iconAccent}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.stripTextCol}>
                <Text
                  style={[
                    styles.venueText,
                    isDarkBottom ? styles.textWhite : styles.textInk,
                  ]}
                  numberOfLines={1}
                >
                  {event.location.venueName}
                </Text>
                <Text
                  style={[
                    styles.priceText,
                    isDarkBottom ? styles.priceWhite : styles.priceNavy,
                  ]}
                  numberOfLines={1}
                >
                  {event.priceTRY.toLocaleString("tr-TR")} TL · ✦{" "}
                  {pointsPrice.toLocaleString("tr-TR")} P
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.openPill,
                isDarkBottom ? styles.openPillFrosted : styles.openPillNavy,
              ]}
            >
              <Text
                style={[
                  styles.openPillText,
                  isDarkBottom
                    ? styles.openPillTextLight
                    : styles.openPillTextLime,
                ]}
              >
                İncele
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    overflow: "hidden",
    justifyContent: "space-between",
    position: "relative",
    ...shadows.floating,
  },
  cardCarousel: {
    width: 286,
    height: 410,
  },
  cardFull: {
    width: "100%",
    height: 430,
  },
  cardPressed: {
    transform: [{ scale: 0.982 }],
    opacity: 0.95,
  },
  posterBgImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    zIndex: 3,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusBadgeDark: {
    backgroundColor: "rgba(13, 16, 66, 0.72)",
  },
  statusBadgeLight: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
  },
  statusText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  statusTextDark: {
    color: "#FFFFFF",
  },
  statusTextLight: {
    color: colors.inkPrimary,
  },
  datePill: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dateText: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 0.4,
    color: colors.inkPrimary,
  },
  artSpacer: {
    flex: 1,
  },
  bottomArea: {
    position: "relative",
    zIndex: 3,
  },
  bottomFadeWrap: {
    position: "absolute",
    top: -34,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  bottomContent: {
    position: "relative",
    zIndex: 2,
    paddingHorizontal: spacing.md + 2,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1,
    marginBottom: 2,
  },
  eyebrowDark: {
    color: colors.inkPrimary,
    opacity: 0.68,
  },
  eyebrowLight: {
    color: "#FFFFFF",
    opacity: 0.86,
  },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 19,
    lineHeight: 23,
    marginBottom: 3,
  },
  textInk: {
    color: colors.inkPrimary,
  },
  textWhite: {
    color: "#FFFFFF",
  },
  description: {
    fontFamily: fonts.sansRegular,
    fontSize: 12,
    lineHeight: 16.5,
    marginBottom: spacing.sm + 2,
  },
  descInk: {
    color: colors.inkSecondary,
  },
  descWhite: {
    color: "rgba(255, 255, 255, 0.9)",
  },
  bottomStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs + 2,
    paddingTop: spacing.xs + 4,
    borderTopWidth: 1,
  },
  bottomStripLight: {
    borderTopColor: "rgba(13, 16, 66, 0.1)",
  },
  bottomStripDark: {
    borderTopColor: "rgba(255, 255, 255, 0.22)",
  },
  stripLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 2,
  },
  stripIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  stripTextCol: {
    flex: 1,
  },
  venueText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
  },
  priceText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
  },
  priceNavy: {
    color: colors.navy,
  },
  priceWhite: {
    color: "#D6FC8E",
  },
  openPill: {
    borderRadius: radii.pill,
    paddingHorizontal: 15,
    paddingVertical: 7,
  },
  openPillNavy: {
    backgroundColor: colors.navy,
  },
  openPillFrosted: {
    backgroundColor: "rgba(255, 255, 255, 0.28)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.55)",
  },
  openPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
  },
  openPillTextLime: {
    color: colors.powderedLime,
  },
  openPillTextLight: {
    color: "#FFFFFF",
  },
});
