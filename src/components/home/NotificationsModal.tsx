import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { POINT_ECONOMY } from "@/constants/economy";
import { colors, fonts, radii, spacing, typography } from "@/theme";

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
  firstName: string;
  isBirthday: boolean;
}

export function NotificationsModal({
  visible,
  onClose,
  firstName,
  isBirthday,
}: NotificationsModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.eyebrow}>KULÜP NOTLARI</Text>
              <Text style={styles.title}>Bildirimler</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bildirimleri kapat"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={18} color={colors.inkPrimary} />
            </Pressable>
          </View>

          <View style={styles.list}>
            {isBirthday ? (
              <View style={[styles.item, styles.birthdayItem]}>
                <View style={styles.itemIcon}>
                  <Ionicons name="gift-outline" size={18} color={colors.brass} />
                </View>
                <View style={styles.itemText}>
                  <Text style={styles.itemTitle}>
                    İyi ki doğdun, {firstName}!
                  </Text>
                  <Text style={styles.itemBody}>
                    Doğum günü hediyen +{POINT_ECONOMY.BIRTHDAY_GIFT_POINTS}{" "}
                    Puan özel kutlama kartıyla seni bekliyor.
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.item}>
              <View style={styles.itemIcon}>
                <SpiralMark size={18} />
              </View>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>
                  Your Path Social Club’a hoş geldin
                </Text>
                <Text style={styles.itemBody}>
                  Her gün Günün Kartını çekerek +{POINT_ECONOMY.DAILY_RITUAL_POINTS}{" "}
                  Puan biriktirebilir, atölyelere puanla katılabilirsin.
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.bgOverlay,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.bgCanvas,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    borderTopWidth: 1,
    borderColor: colors.borderHairline,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.borderStrong,
    alignSelf: "center",
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  eyebrow: {
    ...typography.eyebrow,
    fontSize: 10,
    marginBottom: 2,
  },
  title: {
    ...typography.h2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    gap: spacing.sm,
  },
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  birthdayItem: {
    backgroundColor: colors.brassSoft,
    borderColor: colors.terracottaBorder,
  },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSand,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  itemText: {
    flex: 1,
    gap: 3,
  },
  itemTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.inkPrimary,
  },
  itemBody: {
    ...typography.caption,
    color: colors.inkSecondary,
    lineHeight: 18,
  },
});
