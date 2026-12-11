import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  MysticBadgeArt,
  type MysticBadgeVariant,
} from "@/components/badges/MysticBadgeArt";
import { colors, fonts, radii, shadows, spacing } from "@/theme";

interface BadgeUnlockedModalProps {
  visible: boolean;
  onClose: () => void;
  variant: MysticBadgeVariant;
  shape?: "arch" | "circle";
  eyebrow?: string;
  headline: string;
  title?: string;
  description: string;
  highlightPill?: string | null;
  primaryButtonLabel?: string;
  secondaryButtonLabel?: string;
  onSecondaryPress?: () => void;
  locked?: boolean;
}

/**
 * 2. referans görselin sol telefonundaki canlı mavi (#1F6BFF)
 * "Badge Unlocked!" / "Günün Kartı Açıldı!" kutlama çekmecesi.
 * Üstte beyaz sticker çerçeveli mistik rozet illüstrasyonu, ortada büyük beyaz başlık,
 * altta tam genişlik beyaz "Kaydet" pill butonu.
 */
export function BadgeUnlockedModal({
  visible,
  onClose,
  variant,
  shape,
  eyebrow,
  headline,
  title,
  description,
  highlightPill,
  primaryButtonLabel = "Kaydet",
  secondaryButtonLabel,
  onSecondaryPress,
  locked = false,
}: BadgeUnlockedModalProps) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          testID="badge-unlocked-modal"
          style={styles.blueCard}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Kapatma X */}
          <Pressable
            testID="badge-unlocked-close"
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            onPress={onClose}
            style={styles.closeIconBtn}
            hitSlop={10}
          >
            <Ionicons name="close" size={18} color="#FFFFFF" />
          </Pressable>

          {/* Büyük Beyaz Çerçeveli Mistik Rozet İllüstrasyonu */}
          <View style={styles.artWrap}>
            <MysticBadgeArt
              variant={variant}
              shape={shape}
              size={168}
              showWhiteBorder
              locked={locked}
            />
          </View>

          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}

          {/* Büyük Kalın Beyaz Başlık ("Badge Unlocked!" / "Günün Kartı Açıldı!") */}
          <Text style={styles.headline}>{headline}</Text>

          {title ? <Text style={styles.cardTitle}>{title}</Text> : null}

          <Text style={styles.description}>{description}</Text>

          {highlightPill ? (
            <View style={styles.rewardPill}>
              <Text style={styles.rewardPillText}>{highlightPill}</Text>
            </View>
          ) : null}

          {/* Opsiyonel İkincil Aksiyon (Google Fotoğraflar Albümü / Önerilen Atölye) */}
          {secondaryButtonLabel && onSecondaryPress ? (
            <Pressable
              testID="badge-unlocked-secondary"
              accessibilityRole="button"
              onPress={onSecondaryPress}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="sparkles-outline"
                size={15}
                color={colors.powderedLime}
              />
              <Text style={styles.secondaryBtnText}>
                {secondaryButtonLabel}
              </Text>
              <Ionicons
                name="arrow-forward"
                size={15}
                color={colors.powderedLime}
              />
            </Pressable>
          ) : null}

          {/* Alt Tam Genişlik Saf Beyaz "Kaydet" Pill Butonu (Referans Sol Telefon) */}
          <Pressable
            testID="badge-unlocked-save"
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.saveWhiteBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.saveWhiteBtnText}>{primaryButtonLabel}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(13, 16, 66, 0.56)",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  blueCard: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    backgroundColor: "#1F6BFF",
    borderRadius: 34,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    alignItems: "center",
    position: "relative",
    ...shadows.floating,
  },
  closeIconBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  artWrap: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.powderedLime,
    marginBottom: 4,
  },
  headline: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 38,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: spacing.xs + 2,
    letterSpacing: -0.3,
  },
  cardTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: colors.powderedLime,
    textAlign: "center",
    marginBottom: 6,
  },
  description: {
    fontFamily: fonts.sansRegular,
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(255, 255, 255, 0.92)",
    textAlign: "center",
    maxWidth: 310,
    marginBottom: spacing.md,
  },
  rewardPill: {
    backgroundColor: colors.powderedLime,
    borderRadius: radii.pill,
    paddingHorizontal: 15,
    paddingVertical: 7,
    marginBottom: spacing.md,
  },
  rewardPillText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    color: colors.navy,
  },
  secondaryBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "rgba(0, 1, 129, 0.32)",
    borderWidth: 1.5,
    borderColor: "rgba(208, 255, 164, 0.7)",
    borderRadius: radii.pill,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  secondaryBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: colors.powderedLime,
  },
  saveWhiteBtn: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  saveWhiteBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    color: colors.inkPrimary,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
