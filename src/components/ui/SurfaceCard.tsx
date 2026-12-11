import React from "react";
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, radii, shadows, spacing } from "@/theme";

interface SurfaceCardProps {
  children: React.ReactNode;
  variant?: "paper" | "sand" | "terracottaTint";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SurfaceCard({
  children,
  variant = "paper",
  style,
  testID,
}: SurfaceCardProps) {
  return (
    <View
      testID={testID}
      style={[
        styles.base,
        variant === "paper" && styles.paper,
        variant === "sand" && styles.sand,
        variant === "terracottaTint" && styles.terracottaTint,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
  },
  paper: {
    backgroundColor: colors.bgPaper,
    borderColor: colors.borderHairline,
    ...shadows.soft,
  },
  sand: {
    backgroundColor: colors.bgSand,
    borderColor: colors.borderHairline,
  },
  terracottaTint: {
    backgroundColor: colors.powderedLimeSoft,
    borderColor: colors.navy,
  },
});
