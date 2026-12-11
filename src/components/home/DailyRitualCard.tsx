import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BadgeUnlockedModal } from "@/components/badges/BadgeUnlockedModal";
import {
  MysticBadgeArt,
  type MysticBadgeVariant,
} from "@/components/badges/MysticBadgeArt";
import { MoodMascotCharacter } from "@/components/ui/PeekingMascot";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { POINT_ECONOMY } from "@/constants/economy";
import { DAILY_MOOD_OPTIONS } from "@/data/mockHomeData";
import {
  claimDailyRitualReward,
  selectDailyCardForMood,
} from "@/services/homeService";
import type { DailyCard } from "@/types/models";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { getTodayDateKey } from "@/utils/date";

interface DailyRitualCardProps {
  uid: string;
  firstName: string;
  isBirthday: boolean;
  lastDailyRitualDate: string | null | undefined;
  isDemoMode: boolean;
  dailyCards: DailyCard[];
  onRitualClaimed: (
    dateKey: string,
    awardedPoints: number,
    moodLabel: string
  ) => void;
  onNavigateToEvent: (eventId: string) => void;
}

const sessionRevealedCache = new Map<
  string,
  { mood: string; card: DailyCard; rewardMessage: string | null }
>();

const MOOD_REVEALED_BG: Record<string, string> = {
  Sakin: "#A6E8FF",     // Sunny Skies
  Yaratıcı: "#EDC2FF",  // Pastel Violet
  Meraklı: "#B9C5FF",   // Periwinkle
  Sosyal: "#D6FC8E",    // Powdered Lime
  Dingin: "#FFF09B",    // Butter Cream
};

interface MoodVisualConfig {
  variant: MysticBadgeVariant;
  shape: "arch" | "circle";
}

const MOOD_VISUAL_MAP: Record<string, MoodVisualConfig> = {
  Sakin: { variant: "dream-clouds", shape: "circle" },
  Yaratıcı: { variant: "powerful-hand", shape: "arch" },
  Meraklı: { variant: "mystic-eye", shape: "circle" },
  Sosyal: { variant: "daisy-bloom", shape: "circle" },
  Dingin: { variant: "starter-rainbow", shape: "arch" },
};

function getMoodVisual(moodTag: string | null | undefined): MoodVisualConfig {
  if (moodTag && MOOD_VISUAL_MAP[moodTag]) {
    return MOOD_VISUAL_MAP[moodTag];
  }
  return MOOD_VISUAL_MAP.Sakin;
}

/**
 * Referans görselin sağ telefonundaki Powdered Lime (#D6FC8E) hero kartı +
 * el sallayan lila-mavi 4 yapraklı maskot karakter + 3D kart çevirme animasyonu.
 */
export function DailyRitualCard({
  uid,
  firstName,
  isBirthday,
  lastDailyRitualDate,
  isDemoMode,
  dailyCards,
  onRitualClaimed,
  onNavigateToEvent,
}: DailyRitualCardProps) {
  const todayKey = getTodayDateKey();
  const cacheKey = `${uid}:${todayKey}`;
  const alreadyClaimedToday = lastDailyRitualDate === todayKey;
  const cached = alreadyClaimedToday
    ? sessionRevealedCache.get(cacheKey)
    : undefined;

  const [selectedMood, setSelectedMood] = useState<string>(
    cached?.mood ?? DAILY_MOOD_OPTIONS[0].tag
  );
  const [revealedCard, setRevealedCard] = useState<DailyCard | null>(
    cached?.card ?? null
  );
  const [isFlipped, setIsFlipped] = useState(Boolean(cached));
  const [claiming, setClaiming] = useState(false);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [rewardMessage, setRewardMessage] = useState<string | null>(
    cached?.rewardMessage ?? null
  );
  const [revealedHeight, setRevealedHeight] = useState<number>(250);

  const flipAnim = useRef(new Animated.Value(cached ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(flipAnim, {
      toValue: isFlipped ? 1 : 0,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isFlipped, flipAnim]);

  const handleDrawCard = async () => {
    if (claiming) return;

    const chosenCard = selectDailyCardForMood(dailyCards, selectedMood);
    setRevealedCard(chosenCard);
    setIsFlipped(true);
    setCelebrationOpen(true);

    if (alreadyClaimedToday) {
      const msg = "Bugünün ritüel puanını aldın · Yarın yeni kartla görüşürüz";
      setRewardMessage(msg);
      sessionRevealedCache.set(cacheKey, {
        mood: selectedMood,
        card: chosenCard,
        rewardMessage: msg,
      });
      return;
    }

    setClaiming(true);
    try {
      const result = await claimDailyRitualReward({
        uid,
        moodTag: selectedMood,
        cardId: chosenCard.cardId,
        lastDailyRitualDate,
        isDemoMode,
      });

      if (result.alreadyClaimed) {
        const msg = "Bugünün ritüel puanını zaten aldın";
        setRewardMessage(msg);
        sessionRevealedCache.set(cacheKey, {
          mood: selectedMood,
          card: chosenCard,
          rewardMessage: msg,
        });
      } else {
        onRitualClaimed(result.dateKey, result.awardedPoints, selectedMood);
        const streakSuffix =
          result.streakCount === 7 ? " (7 gün seri bonusu!)" : "";
        const msg = `✦ +${result.awardedPoints} Puan günün ritüelinden kazanıldı${streakSuffix}`;
        setRewardMessage(msg);
        sessionRevealedCache.set(cacheKey, {
          mood: selectedMood,
          card: chosenCard,
          rewardMessage: msg,
        });
      }
    } finally {
      setClaiming(false);
    }
  };

  const handleFlipBack = () => {
    setIsFlipped(false);
  };

  // Doğum Günü Özel Kutlama Kartı
  if (isBirthday) {
    return (
      <SurfaceCard style={styles.birthdayCard}>
        <View pointerEvents="none" style={styles.birthdayWatermark}>
          <SpiralMark
            size={130}
            color={colors.navy}
            accentColor={colors.powderedLime}
            strokeWidth={1.3}
          />
        </View>

        <View style={styles.birthdayBadgeRow}>
          <View style={styles.birthdayPill}>
            <Ionicons name="sparkles" size={12} color={colors.navy} />
            <Text style={styles.birthdayPillText}>DOĞUM GÜNÜ ÖZEL KARTI</Text>
          </View>
        </View>

        <Text style={styles.birthdayTitle}>İyi ki doğdun, {firstName}!</Text>
        <Text style={styles.birthdayBody}>
          Yeni yaşının sana bol ilham, sıcak sofralar ve yaratıcı buluşmalar
          getirmesini diliyoruz. Kulübün hediyesi olarak hesabına doğum günü
          puanın tanımlanır.
        </Text>

        <View style={styles.birthdayRewardBox}>
          <Text style={styles.birthdayRewardStar}>✦</Text>
          <Text style={styles.birthdayRewardText}>
            +{POINT_ECONOMY.BIRTHDAY_GIFT_POINTS} Puan Doğum Günü Hediyesi
          </Text>
        </View>
      </SurfaceCard>
    );
  }

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });
  const closedOpacity = flipAnim.interpolate({
    inputRange: [0, 0.45, 0.55, 1],
    outputRange: [1, 1, 0, 0],
  });
  const revealedOpacity = flipAnim.interpolate({
    inputRange: [0, 0.45, 0.55, 1],
    outputRange: [0, 0, 1, 1],
  });

  const revealedMoodTag = revealedCard?.moodTag ?? selectedMood;
  const revealedMoodVisual = getMoodVisual(revealedMoodTag);

  return (
    <View style={styles.sectionWrapper}>
      {/* 3D Kart Çevirme Alanı — Referans Lime Hero Kartı */}
      <View
        style={[
          styles.flipStage,
          { minHeight: isFlipped ? Math.max(232, revealedHeight) : 232 },
        ]}
      >
        {/* Kapalı Yüz: Powdered Lime Hero Kart + El Sallayan Lila Maskot */}
        <Animated.View
          pointerEvents={isFlipped ? "none" : "auto"}
          style={[
            styles.cardFace,
            {
              opacity: closedOpacity,
              transform: [{ perspective: 1000 }, { rotateY: frontRotate }],
            },
          ]}
        >
          <Pressable
            testID="draw-daily-card-button"
            accessibilityRole="button"
            accessibilityLabel="Günün kartını çek"
            onPress={handleDrawCard}
            style={({ pressed }) => [
              styles.limeHeroCard,
              pressed && styles.limeHeroPressed,
            ]}
          >
            {/* Üst Başlık ve Durum Pulu */}
            <View style={styles.limeTopRow}>
              <Text style={styles.limeHeadline}>
                Modun nasıl?{"\n"}Günün kartını çek
              </Text>
              <View
                style={[
                  styles.statusPill,
                  alreadyClaimedToday
                    ? styles.statusPillDone
                    : styles.statusPillOpen,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    alreadyClaimedToday
                      ? styles.statusPillTextDone
                      : styles.statusPillTextOpen,
                  ]}
                >
                  {alreadyClaimedToday
                    ? "Bugün açıldı ✓"
                    : `✦ +${POINT_ECONOMY.DAILY_RITUAL_POINTS} Puan`}
                </Text>
              </View>
            </View>

            {/* Alt Sol Bilgi + Outline Pill Buton / Alt Sağ El Sallayan Maskot */}
            <View style={styles.limeBottomRow}>
              <View style={styles.limeLeftCol}>
                <Text style={styles.limeSubStrong}>
                  Seçili mod: {selectedMood}
                </Text>
                <Text style={styles.limeSubLight}>
                  {alreadyClaimedToday
                    ? "Bugünün notunu aç"
                    : `Günlük ritüel · +${POINT_ECONOMY.DAILY_RITUAL_POINTS} Puan`}
                </Text>

                <View style={styles.limeOutlineButton}>
                  <Text style={styles.limeOutlineButtonText}>Kartı Çek</Text>
                </View>
              </View>

              <View pointerEvents="none" style={styles.mascotWrap}>
                <MoodMascotCharacter mood={selectedMood} size={110} />
              </View>
            </View>
          </Pressable>
        </Animated.View>

        {/* Açılmış Yüz — Hayal Paletine Uygun Renk Bloklu + Dalgalı Maskeli Kart */}
        <Animated.View
          pointerEvents={isFlipped ? "auto" : "none"}
          onLayout={(event) => {
            const measured = Math.ceil(event.nativeEvent.layout.height);
            if (measured > 0 && Math.abs(measured - revealedHeight) > 2) {
              setRevealedHeight(measured);
            }
          }}
          style={[
            styles.cardFace,
            styles.cardFaceRevealed,
            {
              opacity: revealedOpacity,
              transform: [{ perspective: 1000 }, { rotateY: backRotate }],
            },
          ]}
        >
          {(() => {
            const revealedBg =
              MOOD_REVEALED_BG[revealedCard?.moodTag ?? selectedMood] ??
              "#EDC2FF";
            return (
              <View
                style={[styles.revealedCard, { backgroundColor: revealedBg }]}
              >
                <View style={styles.revealedHeader}>
                  <View style={styles.revealedMoodBadge}>
                    <Text style={styles.revealedMoodText}>
                      ✦ {(revealedCard?.moodTag ?? selectedMood).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.revealedHeaderActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Kutlama ekranını yeniden aç"
                      onPress={() => setCelebrationOpen(true)}
                      hitSlop={8}
                      style={styles.reopenCelebrationBtn}
                    >
                      <Ionicons
                        name="sparkles"
                        size={13}
                        color={colors.navy}
                      />
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Kartı kapat"
                      onPress={handleFlipBack}
                      hitSlop={10}
                      style={styles.resetButton}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={14}
                        color={colors.navy}
                      />
                      <Text style={styles.resetButtonText}>Kapat</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.revealedContentRow}>
                  <View style={styles.revealedTextColumn}>
                    <Text style={styles.revealedTitle}>
                      {revealedCard?.cardTitle ?? "Günün Mesajı"}
                    </Text>
                    <Text style={styles.revealedMessage}>
                      {revealedCard?.message ?? ""}
                    </Text>
                  </View>

                  <View style={styles.revealedStickerWrap}>
                    <MysticBadgeArt
                      variant={revealedMoodVisual.variant}
                      shape={revealedMoodVisual.shape}
                      size={88}
                      showWhiteBorder
                    />
                  </View>
                </View>

                <View style={styles.revealedFooter}>
                  {claiming ? (
                    <View style={styles.rewardRow}>
                      <ActivityIndicator size="small" color={colors.navy} />
                      <Text style={styles.rewardText}>
                        Ritüel puanın kaydediliyor...
                      </Text>
                    </View>
                  ) : rewardMessage ? (
                    <View style={styles.rewardPillTag}>
                      <Text style={styles.rewardText}>{rewardMessage}</Text>
                    </View>
                  ) : null}

                  {revealedCard?.suggestedEventId ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        onNavigateToEvent(revealedCard.suggestedEventId!)
                      }
                      style={({ pressed }) => [
                        styles.suggestedEventBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.suggestedEventText}>
                        Moduna uygun atölyeyi gör
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={14}
                        color={colors.navy}
                      />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })()}
        </Animated.View>
      </View>

      {/* Mod Seçim Çipleri */}
      <View style={styles.moodRow}>
        {DAILY_MOOD_OPTIONS.map((mood) => {
          const isSelected = selectedMood === mood.tag;
          return (
            <Pressable
              key={mood.tag}
              testID={`mood-chip-${mood.tag}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => {
                setSelectedMood(mood.tag);
                if (isFlipped) {
                  setIsFlipped(false);
                }
              }}
              style={({ pressed }) => [
                styles.moodChip,
                isSelected && styles.moodChipSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.moodChipText,
                  isSelected && styles.moodChipTextSelected,
                ]}
              >
                {mood.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Kart Çevrildiğinde Açılan Canlı Mavi "Günün Kartı Açıldı!" Kutlama Ekranı — Seçili Mod Görseliyle Birebir Aynı */}
      <BadgeUnlockedModal
        visible={celebrationOpen && Boolean(revealedCard)}
        onClose={() => setCelebrationOpen(false)}
        variant={revealedMoodVisual.variant}
        shape={revealedMoodVisual.shape}
        eyebrow={`✦ ${revealedMoodTag.toUpperCase()} MODU`}
        headline={"Günün Kartı\nAçıldı!"}
        title={revealedCard?.cardTitle}
        description={revealedCard?.message ?? ""}
        highlightPill={
          rewardMessage ??
          `✦ +${POINT_ECONOMY.DAILY_RITUAL_POINTS} Puan kazandın!`
        }
        secondaryButtonLabel={
          revealedCard?.suggestedEventId
            ? "Moduna uygun atölyeyi gör"
            : undefined
        }
        onSecondaryPress={
          revealedCard?.suggestedEventId
            ? () => {
                const targetId = revealedCard.suggestedEventId!;
                setCelebrationOpen(false);
                onNavigateToEvent(targetId);
              }
            : undefined
        }
        primaryButtonLabel="Kaydet"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionWrapper: {
    marginBottom: spacing.lg,
  },
  flipStage: {
    position: "relative",
    minHeight: 232,
  },
  cardFace: {
    width: "100%",
    backfaceVisibility: "hidden",
  },
  cardFaceRevealed: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  // Referans Powdered Lime Hero Kartı (#D6FC8E)
  limeHeroCard: {
    backgroundColor: "#D6FC8E",
    borderRadius: 28,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    minHeight: 232,
    justifyContent: "space-between",
    overflow: "hidden",
    ...shadows.soft,
  },
  limeHeroPressed: {
    transform: [{ scale: 0.988 }],
  },
  limeTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  limeHeadline: {
    flex: 1,
    fontFamily: fonts.displayBold,
    fontSize: 25,
    lineHeight: 30,
    color: colors.inkPrimary,
    letterSpacing: -0.3,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  statusPillOpen: {
    backgroundColor: colors.navy,
  },
  statusPillDone: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.navy,
  },
  statusPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
  },
  statusPillTextOpen: {
    color: "#D6FC8E",
  },
  statusPillTextDone: {
    color: colors.navy,
  },
  limeBottomRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  limeLeftCol: {
    flex: 1,
    paddingBottom: 4,
  },
  limeSubStrong: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.inkPrimary,
    marginBottom: 2,
  },
  limeSubLight: {
    fontFamily: fonts.sansRegular,
    fontSize: 12,
    color: colors.inkSecondary,
    marginBottom: spacing.md,
  },
  limeOutlineButton: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderColor: colors.inkPrimary,
    borderRadius: radii.pill,
    paddingHorizontal: 22,
    paddingVertical: 9,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  limeOutlineButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  mascotWrap: {
    marginRight: -4,
    marginBottom: -8,
  },
  revealedStickerWrap: {
    transform: [{ rotate: "3deg" }],
  },
  // Mod çipleri
  moodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.sm + 2,
  },
  moodChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  moodChipSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  moodChipText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.inkSecondary,
  },
  moodChipTextSelected: {
    fontFamily: fonts.sansBold,
    color: "#D6FC8E",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  // Açılmış Kart — Temaya Uygun Renk Bloklu + Dalgalı Maskeli
  revealedCard: {
    minHeight: 232,
    borderRadius: 28,
    justifyContent: "space-between",
    padding: spacing.lg,
    borderColor: colors.navy,
    borderWidth: 1.5,
    ...shadows.soft,
  },
  revealedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  revealedMoodBadge: {
    backgroundColor: colors.navy,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  revealedMoodText: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: colors.powderedLime,
  },
  revealedHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reopenCelebrationBtn: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  resetButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
    color: colors.navy,
  },
  revealedContentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  revealedTextColumn: {
    flex: 1,
  },
  revealedTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.inkPrimary,
    marginBottom: 5,
  },
  revealedMessage: {
    fontFamily: fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.inkPrimary,
    opacity: 0.88,
  },
  revealedFooter: {
    gap: spacing.sm,
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  rewardPillTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  rewardText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
    color: colors.navy,
  },
  suggestedEventBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.4,
    borderColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  suggestedEventText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    color: colors.navy,
  },
  // Doğum Günü Kartı
  birthdayCard: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
    borderWidth: 1.5,
    marginBottom: spacing.xl,
    overflow: "hidden",
    position: "relative",
  },
  birthdayWatermark: {
    position: "absolute",
    right: -24,
    top: -24,
    opacity: 0.14,
  },
  birthdayBadgeRow: {
    flexDirection: "row",
    marginBottom: spacing.sm,
  },
  birthdayPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  birthdayPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.navy,
  },
  birthdayTitle: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  birthdayBody: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  birthdayRewardBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    alignSelf: "flex-start",
  },
  birthdayRewardStar: {
    color: colors.powderedLime,
    fontSize: 14,
  },
  birthdayRewardText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.powderedLime,
  },
});
