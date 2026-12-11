import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radii, spacing } from "@/theme";

interface PointsBadgeProps {
  points: number;
  onPress?: () => void;
  variant?: "default" | "onNavy";
}

/**
 * Powdered Lime (#D0FFA4) + Night Skies (#000181) puan rozeti
 */
export function PointsBadge({
  points,
  onPress,
  variant = "default",
}: PointsBadgeProps) {
  const isOnNavy = variant === "onNavy";
  const content = (
    <View style={[styles.pill, isOnNavy && styles.pillOnNavy]}>
      <Text style={styles.star}>✦</Text>
      <Text style={styles.amount}>
        {points.toLocaleString("tr-TR")} Puan
      </Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Güncel bakiyeniz ${points} Puan`}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.powderedLime,
    borderWidth: 1.5,
    borderColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
    gap: 5,
  },
  pillOnNavy: {
    backgroundColor: colors.powderedLime,
    borderColor: colors.powderedLime,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  star: {
    fontSize: 13,
    color: colors.blueRaspberry,
  },
  amount: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.navy,
    letterSpacing: 0.1,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
