import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, radii, shadows, spacing, typography } from "@/theme";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface EditorialButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Image 1 stilinde tam yuvarlak (pill) mandalina turuncu birincil ve
 * ince çizgili ikincil butonlar.
 */
export function EditorialButton({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
  testID,
}: EditorialButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "ghost" && styles.ghost,
        pressed && !isDisabled && styles.pressed,
        pressed && variant === "primary" && !isDisabled && styles.primaryPressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" ? colors.inkOnAccent : colors.orange}
        />
      ) : (
        <Text
          style={[
            styles.label,
            variant === "primary" && styles.primaryLabel,
            variant === "secondary" && styles.secondaryLabel,
            variant === "ghost" && styles.ghostLabel,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  primary: {
    backgroundColor: colors.blueRaspberry,
    ...shadows.soft,
  },
  primaryPressed: {
    backgroundColor: colors.navy,
  },
  secondary: {
    backgroundColor: colors.bgPaper,
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  ghost: {
    backgroundColor: "transparent",
    minHeight: 40,
    paddingHorizontal: spacing.sm,
  },
  pressed: {
    transform: [{ scale: 0.975 }],
    opacity: 0.94,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    ...typography.button,
  },
  primaryLabel: {
    color: colors.inkOnAccent,
  },
  secondaryLabel: {
    color: colors.navy,
  },
  ghostLabel: {
    color: colors.blueRaspberry,
  },
});
