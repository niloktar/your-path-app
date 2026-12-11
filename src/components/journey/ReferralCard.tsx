import React, { useState } from "react";
import { Platform, Pressable, Share, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { POINT_ECONOMY } from "@/constants/economy";
import { colors, fonts, radii, spacing, typography } from "@/theme";

interface ReferralCardProps {
  referralCode: string;
}

/**
 * Powdered Lime (#D0FFA4) + Sunny Skies (#83E7FF) + Night Skies (#000181)
 * hayal paletinde "Arkadaşını Davet Et" kartı.
 */
export function ReferralCard({ referralCode }: ReferralCardProps) {
  const [copied, setCopied] = useState(false);

  const shareMessage = `Your Path Social Club'a davetlisin! Kayıt olurken "${referralCode}" davet kodumu kullan, ilk ücretli atölyene katıldığında sen +${POINT_ECONOMY.REFERRAL_INVITEE_POINTS} Puan, ben +${POINT_ECONOMY.REFERRAL_INVITER_POINTS} Puan kazanalım.`;

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Kopyalama izin verilmezse sessizce geç
    }
  };

  const handleShare = async () => {
    try {
      if (
        Platform.OS === "web" &&
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: "Your Path Social Club Daveti",
          text: shareMessage,
        });
        return;
      }

      if (Platform.OS === "web") {
        await Clipboard.setStringAsync(shareMessage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
        return;
      }

      await Share.share({
        title: "Your Path Social Club Daveti",
        message: shareMessage,
      });
    } catch {
      // Kullanıcı paylaşımı iptal ettiğinde sessizce kapat
    }
  };

  return (
    <SurfaceCard style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="gift-outline" size={18} color={colors.navy} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>ARKADAŞINI DAVET ET</Text>
          <Text style={styles.title}>Çemberi birlikte büyütelim</Text>
        </View>
      </View>

      <Text style={styles.body}>
        Davet kodunla katılan arkadaşın ilk ücretli atölyesine check-in yaptığında
        sana{" "}
        <Text style={styles.bold}>
          +{POINT_ECONOMY.REFERRAL_INVITER_POINTS} Puan
        </Text>
        , ona{" "}
        <Text style={styles.bold}>
          +{POINT_ECONOMY.REFERRAL_INVITEE_POINTS} Puan
        </Text>{" "}
        tanımlanır.
      </Text>

      <View style={styles.codeBox}>
        <View>
          <Text style={styles.codeLabel}>Kişisel Davet Kodun</Text>
          <Text selectable testID="referral-code-value" style={styles.codeText}>
            {referralCode}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            testID="copy-referral-button"
            accessibilityRole="button"
            accessibilityLabel="Davet kodunu kopyala"
            onPress={handleCopy}
            style={({ pressed }) => [
              styles.copyButton,
              copied && styles.copyButtonDone,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={copied ? "checkmark" : "copy-outline"}
              size={14}
              color={colors.navy}
            />
            <Text style={styles.copyButtonText}>
              {copied ? "Kopyalandı" : "Kopyala"}
            </Text>
          </Pressable>

          <Pressable
            testID="share-referral-button"
            accessibilityRole="button"
            accessibilityLabel="Davet kodunu paylaş"
            onPress={handleShare}
            style={({ pressed }) => [
              styles.shareButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="share-outline"
              size={14}
              color={colors.powderedLime}
            />
            <Text style={styles.shareButtonText}>Paylaş</Text>
          </Pressable>
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.powderedLimeSoft,
    borderColor: colors.navy,
    borderWidth: 1.5,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.sunnySkies,
    borderWidth: 1.5,
    borderColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.blueRaspberry,
    fontSize: 10.5,
    marginBottom: 1,
  },
  title: {
    ...typography.h3,
    color: colors.navy,
    fontSize: 20,
  },
  body: {
    ...typography.body,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.inkSecondary,
    marginBottom: spacing.md,
  },
  bold: {
    fontFamily: fonts.sansBold,
    color: colors.navy,
  },
  codeBox: {
    backgroundColor: colors.bgPaper,
    borderWidth: 1.5,
    borderColor: colors.navy,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  codeLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10.5,
    color: colors.inkMuted,
  },
  codeText: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    letterSpacing: 1.2,
    color: colors.blueRaspberry,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.sunnySkiesSoft,
    borderWidth: 1,
    borderColor: colors.sunnySkies,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  copyButtonDone: {
    backgroundColor: colors.powderedLime,
    borderColor: colors.navy,
  },
  copyButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    color: colors.navy,
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  shareButtonText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    color: colors.powderedLime,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
