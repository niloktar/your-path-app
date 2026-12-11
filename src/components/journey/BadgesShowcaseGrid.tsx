import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  BADGE_SHOWCASE_CATALOG,
  MysticBadgeArt,
  type ShowcaseBadgeSpec,
} from "@/components/badges/MysticBadgeArt";
import { BadgeUnlockedModal } from "@/components/badges/BadgeUnlockedModal";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { colors, fonts, radii, spacing, typography } from "@/theme";

interface BadgesShowcaseGridProps {
  completedEventCount: number;
  hasDailyRitualToday: boolean;
  referralRewardClaimed: boolean;
  firstName: string;
}

/**
 * 2. referans görselin orta telefonundaki 2 sütunlu "Rozetler" vitrini:
 * Açılmış rozetler canlı renkli, kilitli rozetler soluk pastel görünür;
 * her rozetin altında başlık + mavi "Detay" butonu yer alır.
 */
export function BadgesShowcaseGrid({
  completedEventCount,
  hasDailyRitualToday,
  referralRewardClaimed,
  firstName,
}: BadgesShowcaseGridProps) {
  const [activeSpec, setActiveSpec] = useState<{
    spec: ShowcaseBadgeSpec;
    unlocked: boolean;
  } | null>(null);

  const isSpecUnlocked = (spec: ShowcaseBadgeSpec): boolean => {
    switch (spec.id) {
      case "starter":
        return completedEventCount >= 1;
      case "powerful":
        return hasDailyRitualToday || completedEventCount >= 2;
      case "level-up":
        return completedEventCount >= 3;
      case "combo":
        return completedEventCount >= 6;
      case "master":
        return referralRewardClaimed;
      case "disciplined":
        return completedEventCount >= 9;
      default:
        return false;
    }
  };

  const unlockedTotal = BADGE_SHOWCASE_CATALOG.filter(isSpecUnlocked).length;

  return (
    <SurfaceCard style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Rozetler</Text>
          <Text style={styles.subtitle}>
            {BADGE_SHOWCASE_CATALOG.length} rozetten {unlockedTotal} tanesi açık
          </Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>
            {unlockedTotal} / {BADGE_SHOWCASE_CATALOG.length}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        {BADGE_SHOWCASE_CATALOG.map((spec) => {
          const unlocked = isSpecUnlocked(spec);
          return (
            <Pressable
              key={spec.id}
              testID={`showcase-badge-${spec.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${spec.title} rozetini incele`}
              onPress={() => setActiveSpec({ spec, unlocked })}
              style={({ pressed }) => [
                styles.gridItem,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.artContainer}>
                <MysticBadgeArt
                  variant={spec.variant}
                  shape={spec.shape}
                  size={126}
                  locked={!unlocked}
                />
              </View>

              <View style={styles.itemFooter}>
                <Text
                  style={[
                    styles.itemTitle,
                    !unlocked && styles.itemTitleLocked,
                  ]}
                  numberOfLines={1}
                >
                  {spec.title}
                </Text>

                <View style={styles.infoPill}>
                  <Text style={styles.infoPillText}>Detay</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Mavi "Rozet Açıldı!" / Detay Modalı */}
      <BadgeUnlockedModal
        visible={Boolean(activeSpec)}
        onClose={() => setActiveSpec(null)}
        variant={activeSpec?.spec.variant ?? "powerful-hand"}
        shape={activeSpec?.spec.shape ?? "arch"}
        eyebrow={activeSpec?.unlocked ? "KULÜP ROZETİ" : "KİLİTLİ ROZET"}
        headline={
          activeSpec?.unlocked ? "Rozet\nAçıldı!" : activeSpec?.spec.title ?? ""
        }
        title={
          activeSpec?.unlocked
            ? `${firstName}, harikasın · ${activeSpec.spec.title}`
            : undefined
        }
        description={
          activeSpec?.unlocked
            ? activeSpec.spec.subtitle
            : activeSpec?.spec.unlockRule ?? ""
        }
        highlightPill={
          activeSpec?.unlocked ? "✦ Profilinde aktif" : "Henüz kilitli"
        }
        primaryButtonLabel={activeSpec?.unlocked ? "Kaydet" : "Anladım"}
        locked={activeSpec ? !activeSpec.unlocked : false}
      />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 26,
    lineHeight: 30,
  },
  subtitle: {
    ...typography.caption,
    fontSize: 13,
    color: colors.inkMuted,
    marginTop: 2,
  },
  countPill: {
    backgroundColor: colors.powderedLime,
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  countPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    color: colors.navy,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.lg,
  },
  gridItem: {
    width: "47.5%",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  artContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs + 2,
  },
  itemFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  itemTitle: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.inkPrimary,
  },
  itemTitleLocked: {
    color: colors.inkMuted,
  },
  infoPill: {
    backgroundColor: "#1F6BFF",
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  infoPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: "#FFFFFF",
  },
});
