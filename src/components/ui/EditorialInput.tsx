import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, radii, spacing, typography } from "@/theme";

interface EditorialInputProps extends Omit<TextInputProps, "style"> {
  label: string;
  optionalTag?: string;
  helperText?: string;
  error?: string | null;
  isPassword?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function EditorialInput({
  label,
  optionalTag,
  helperText,
  error,
  isPassword = false,
  leftIcon,
  onFocus,
  onBlur,
  ...textInputProps
}: EditorialInputProps) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {optionalTag ? (
          <Text style={styles.optionalTag}>{optionalTag}</Text>
        ) : null}
      </View>

      <View
        style={[
          styles.inputContainer,
          focused && styles.inputContainerFocused,
          Boolean(error) && styles.inputContainerError,
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={focused ? colors.terracotta : colors.inkMuted}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          placeholderTextColor={colors.inkMuted}
          secureTextEntry={isPassword && !passwordVisible}
          selectionColor={colors.terracotta}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={styles.input}
          {...textInputProps}
        />

        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? "Şifreyi gizle" : "Şifreyi göster"}
            hitSlop={10}
            onPress={() => setPasswordVisible((prev) => !prev)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={19}
              color={colors.inkMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    ...typography.label,
    color: colors.inkPrimary,
  },
  optionalTag: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.inkMuted,
    backgroundColor: colors.bgSand,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  inputContainer: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md - 2,
  },
  inputContainerFocused: {
    borderColor: colors.borderFocus,
    backgroundColor: "#FFFFFF",
  },
  inputContainerError: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  leftIcon: {
    marginRight: spacing.xs + 2,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sansRegular,
    fontSize: 15,
    color: colors.inkPrimary,
    paddingVertical: 12,
  },
  eyeButton: {
    paddingLeft: spacing.xs,
  },
  helperText: {
    ...typography.caption,
    marginTop: 5,
    color: colors.inkMuted,
  },
  errorText: {
    ...typography.caption,
    marginTop: 5,
    color: colors.error,
    fontFamily: fonts.sansMedium,
  },
});
