import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { CachedImage } from "@/components/ui/CachedImage";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { getSpiralLevelForCount, SPIRAL_LEVELS } from "@/constants/economy";
import type { EarnedBadge } from "@/types/models";
import { colors, fonts, radii, spacing, typography } from "@/theme";

interface SpiralJourneyMapProps {
  badges: EarnedBadge[];
  completedEventCount: number;
  onSelectBadge: (badge: EarnedBadge) => void;
}

const CANVAS_SIZE = 320;
const CENTER = CANVAS_SIZE / 2;
const TOTAL_STOPS = 12;

interface SpiralNode {
  step: number;
  x: number;
  y: number;
  theta: number;
  level: 1 | 2 | 3 | 4;
}

/**
 * Merkezden dışa doğru büyüyen Arşimet spirali geometrisi üretir (12 durak · 4 Halka).
 */
function buildSpiralGeometry() {
  const startTheta = 0.75;
  const endTheta = Math.PI * 5.05;
  const a = 24;
  const b = 6.9;

  const pointAt = (theta: number) => {
    const r = a + b * theta;
    return {
      x: CENTER + r * Math.cos(theta - Math.PI / 2),
      y: CENTER + r * Math.sin(theta - Math.PI / 2),
    };
  };

  // Tüm spiral yolu (kesikli arka plan çizgisi)
  const samples = 180;
  const fullCommands: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = startTheta + (endTheta - startTheta) * (i / samples);
    const pt = pointAt(t);
    fullCommands.push(
      `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
    );
  }

  // 12 etkinlik durağının koordinatları
  const nodes: SpiralNode[] = [];
  for (let step = 1; step <= TOTAL_STOPS; step++) {
    const ratio = (step - 1) / (TOTAL_STOPS - 1);
    const theta = startTheta + (endTheta - startTheta) * ratio;
    const pt = pointAt(theta);
    nodes.push({
      step,
      x: pt.x,
      y: pt.y,
      theta,
      level: getSpiralLevelForCount(step),
    });
  }

  const buildProgressPath = (unlockedSteps: number): string => {
    if (unlockedSteps <= 0) return "";
    const clampedSteps = Math.min(TOTAL_STOPS, unlockedSteps);
    const targetTheta = nodes[clampedSteps - 1].theta;
    const segSamples = Math.max(12, Math.round(clampedSteps * 15));
    const cmds: string[] = [];
    for (let i = 0; i <= segSamples; i++) {
      const t = startTheta + (targetTheta - startTheta) * (i / segSamples);
      const pt = pointAt(t);
      cmds.push(`${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    return cmds.join(" ");
  };

  return {
    fullPath: fullCommands.join(" "),
    nodes,
    buildProgressPath,
  };
}

export function SpiralJourneyMap({
  badges,
  completedEventCount,
  onSelectBadge,
}: SpiralJourneyMapProps) {
  const { fullPath, nodes, buildProgressPath } = useMemo(
    () => buildSpiralGeometry(),
    []
  );

  const badgeByStep = useMemo(() => {
    const map = new Map<number, EarnedBadge>();
    badges.forEach((badge, idx) => {
      const step = badge.spiralStep > 0 ? badge.spiralStep : idx + 1;
      map.set(step, badge);
    });
    return map;
  }, [badges]);

  const unlockedCount = Math.max(completedEventCount, badges.length);
  const progressPath = useMemo(
    () => buildProgressPath(unlockedCount),
    [buildProgressPath, unlockedCount]
  );

  return (
    <SurfaceCard style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>SPİRAL İLERLEME HARİTASI</Text>
          <Text style={styles.title}>Atölye Rotan</Text>
        </View>
        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            {unlockedCount} / {TOTAL_STOPS} Madalya
          </Text>
        </View>
      </View>

      <Text style={styles.subtitle}>
        Katıldığın her atölye spiral üzerinde yeni bir madalya açar. Açılmış
        madalyalara dokunarak etkinlik özetini ve Google Fotoğraflar albümünü
        görebilirsin.
      </Text>

      {/* İnteraktif SVG Spiral Sahnesi */}
      <View style={styles.canvasWrap}>
        <View style={styles.canvasStage}>
          <Svg
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
          >
            {/* İnce konsantrik halka rehberleri */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={46}
              stroke={colors.borderHairline}
              strokeWidth={0.8}
              strokeDasharray="3 5"
              fill="none"
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={94}
              stroke={colors.borderHairline}
              strokeWidth={0.8}
              strokeDasharray="3 5"
              fill="none"
            />
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={142}
              stroke={colors.borderHairline}
              strokeWidth={0.8}
              strokeDasharray="3 5"
              fill="none"
            />

            {/* Gelecek Kilitli Spiral Yolu */}
            <Path
              d={fullPath}
              stroke={colors.borderStrong}
              strokeWidth={2}
              strokeDasharray="5 6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Tamamlanmış Spiral İlerleme Çizgisi */}
            {progressPath ? (
              <Path
                d={progressPath}
                stroke={colors.terracotta}
                strokeWidth={3}
                strokeLinecap="round"
                fill="none"
              />
            ) : null}

            {/* Merkez Noktası */}
            <Circle cx={CENTER} cy={CENTER} r={4} fill={colors.brass} />
          </Svg>

          {/* Spiral Üzerindeki Etkileşimli Madalya / Durak Noktaları */}
          {nodes.map((node) => {
            const badge = badgeByStep.get(node.step);
            const isUnlocked = Boolean(badge);
            const isNextStop = !isUnlocked && node.step === unlockedCount + 1;
            const nodeSize = isUnlocked ? 36 : isNextStop ? 30 : 24;

            if (isUnlocked && badge) {
              return (
                <Pressable
                  key={node.step}
                  testID={`spiral-medal-${node.step}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${badge.title} madalyasını aç`}
                  onPress={() => onSelectBadge(badge)}
                  style={({ pressed }) => [
                    styles.unlockedNode,
                    {
                      width: nodeSize,
                      height: nodeSize,
                      left: node.x - nodeSize / 2,
                      top: node.y - nodeSize / 2,
                    },
                    pressed && styles.nodePressed,
                  ]}
                >
                  {badge.iconUrl ? (
                    <CachedImage
                      uri={badge.iconUrl}
                      style={styles.medalImage}
                      accessibilityLabel={badge.title}
                    />
                  ) : (
                    <Text style={styles.medalStar}>✦</Text>
                  )}
                  <View style={styles.stepMicroBadge}>
                    <Text style={styles.stepMicroText}>{node.step}</Text>
                  </View>
                </Pressable>
              );
            }

            return (
              <View
                key={node.step}
                style={[
                  styles.lockedNode,
                  isNextStop && styles.nextNode,
                  {
                    width: nodeSize,
                    height: nodeSize,
                    left: node.x - nodeSize / 2,
                    top: node.y - nodeSize / 2,
                  },
                ]}
              >
                {isNextStop ? (
                  <Text style={styles.nextNodeText}>{node.step}</Text>
                ) : (
                  <Ionicons
                    name="lock-closed"
                    size={10}
                    color={colors.inkMuted}
                  />
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* 4 Halka Efsanesi */}
      <View style={styles.ringsLegend}>
        {([1, 2, 3, 4] as const).map((lvl) => {
          const info = SPIRAL_LEVELS[lvl];
          const active = getSpiralLevelForCount(unlockedCount) >= lvl;
          return (
            <View
              key={lvl}
              style={[styles.ringPill, active && styles.ringPillActive]}
            >
              <Text
                style={[
                  styles.ringPillText,
                  active && styles.ringPillTextActive,
                ]}
              >
                {lvl}. {info.title} ({info.multiplier}x)
              </Text>
            </View>
          );
        })}
      </View>

      {/* Açılmış Madalyalar Hızlı Erişim Şeridi */}
      {badges.length > 0 ? (
        <View style={styles.unlockedListBlock}>
          <Text style={styles.unlockedListLabel}>AÇILMIŞ MADALYALARIN</Text>
          <View style={styles.unlockedListStack}>
            {badges.map((badge) => (
              <Pressable
                key={badge.badgeId}
                testID={`badge-list-item-${badge.eventId}`}
                accessibilityRole="button"
                onPress={() => onSelectBadge(badge)}
                style={({ pressed }) => [
                  styles.badgeRow,
                  pressed && styles.badgeRowPressed,
                ]}
              >
                <View style={styles.badgeThumbWrap}>
                  {badge.iconUrl ? (
                    <CachedImage
                      uri={badge.iconUrl}
                      style={styles.badgeThumb}
                    />
                  ) : (
                    <Text style={styles.medalStar}>✦</Text>
                  )}
                </View>
                <View style={styles.badgeRowInfo}>
                  <Text style={styles.badgeRowTitle} numberOfLines={1}>
                    {badge.title}
                  </Text>
                  <Text style={styles.badgeRowSub}>
                    Adım #{badge.spiralStep}
                    {badge.googlePhotosAlbumUrl
                      ? " · Fotoğraf albümü açık"
                      : ""}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.terracotta}
                />
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.emptyHintBox}>
          <Text style={styles.emptyHintText}>
            İlk etkinliğine check-in yaptığında 1. madalyan ve etkinlik fotoğraf
            albümün burada açılacak.
          </Text>
        </View>
      )}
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
    marginBottom: spacing.xs,
  },
  eyebrow: {
    ...typography.eyebrow,
    fontSize: 10,
    marginBottom: 2,
  },
  title: {
    ...typography.h2,
  },
  counterPill: {
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.terracottaBorder,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  counterText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: colors.terracottaDark,
  },
  subtitle: {
    ...typography.caption,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.inkSecondary,
    marginBottom: spacing.md,
  },
  canvasWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: spacing.xs,
  },
  canvasStage: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    position: "relative",
  },
  unlockedNode: {
    position: "absolute",
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    borderWidth: 2.5,
    borderColor: colors.terracotta,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  nodePressed: {
    transform: [{ scale: 0.92 }],
  },
  medalImage: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
  },
  medalStar: {
    color: colors.brass,
    fontSize: 14,
  },
  stepMicroBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: radii.pill,
    backgroundColor: colors.terracotta,
    borderWidth: 1.5,
    borderColor: colors.bgPaper,
    alignItems: "center",
    justifyContent: "center",
  },
  stepMicroText: {
    fontFamily: fonts.sansBold,
    fontSize: 9,
    color: colors.inkOnAccent,
  },
  lockedNode: {
    position: "absolute",
    borderRadius: radii.pill,
    backgroundColor: colors.bgSand,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  nextNode: {
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.terracotta,
  },
  nextNodeText: {
    fontFamily: fonts.sansBold,
    fontSize: 11.5,
    color: colors.terracottaDark,
  },
  ringsLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  ringPill: {
    backgroundColor: colors.bgSand,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  ringPillActive: {
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.terracottaBorder,
  },
  ringPillText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.inkMuted,
  },
  ringPillTextActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.terracottaDark,
  },
  unlockedListBlock: {
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: spacing.md,
  },
  unlockedListLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: colors.inkMuted,
    marginBottom: spacing.xs,
  },
  unlockedListStack: {
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  badgeRowPressed: {
    opacity: 0.8,
  },
  badgeThumbWrap: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    overflow: "hidden",
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1.5,
    borderColor: colors.terracottaBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeThumb: {
    width: "100%",
    height: "100%",
  },
  badgeRowInfo: {
    flex: 1,
  },
  badgeRowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.inkPrimary,
  },
  badgeRowSub: {
    ...typography.caption,
    fontSize: 11.5,
    color: colors.inkSecondary,
  },
  emptyHintBox: {
    backgroundColor: colors.bgSand,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  emptyHintText: {
    ...typography.caption,
    color: colors.inkSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
});
