import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  CLUB_AVATARS,
  ClubAvatar,
  type AvatarId,
} from "@/components/ui/ClubAvatar";
import { colors, fonts, radii, spacing } from "@/theme";

interface AvatarPickerProps {
  selectedId: AvatarId;
  onSelect: (id: AvatarId) => void;
  title?: string;
  compact?: boolean;
}

export function AvatarPicker({
  selectedId,
  onSelect,
  title = "Karakter Avatarını Seç",
  compact = false,
}: AvatarPickerProps) {
  return (
    <View style={styles.wrapper}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {CLUB_AVATARS.map((item) => {
          const isSelected = item.id === selectedId;
          const size = compact ? 52 : 60;
          return (
            <Pressable
              key={item.id}
              testID={`avatar-option-${item.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${item.label} avatarını seç`}
              onPress={() => onSelect(item.id)}
              style={({ pressed }) => [
                styles.option,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.ring,
                  isSelected ? styles.ringSelected : styles.ringIdle,
                ]}
              >
                <ClubAvatar
                  avatarId={item.id}
                  size={size}
                  borderWidth={0}
                />
                {isSelected ? (
                  <View style={styles.checkBadge}>
                    <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  styles.label,
                  isSelected && styles.labelSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.inkPrimary,
    marginBottom: spacing.xs + 2,
  },
  row: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  option: {
    alignItems: "center",
    width: 68,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  ring: {
    borderRadius: radii.pill,
    padding: 3,
    position: "relative",
  },
  ringIdle: {
    borderWidth: 2,
    borderColor: colors.borderHairline,
  },
  ringSelected: {
    borderWidth: 2.5,
    borderColor: colors.orange,
    backgroundColor: colors.orangeSoft,
  },
  checkBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: colors.green,
    borderWidth: 2,
    borderColor: colors.bgPaper,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    marginTop: 5,
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkMuted,
  },
  labelSelected: {
    fontFamily: fonts.sansBold,
    color: colors.orangeDark,
  },
});
