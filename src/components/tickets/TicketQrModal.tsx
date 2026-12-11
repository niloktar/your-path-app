import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { QrCodeGraphic } from "@/components/tickets/QrCodeGraphic";
import { SpiralMark } from "@/components/ui/SpiralMark";
import type { TicketItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { formatEventDateParts } from "@/utils/date";

interface TicketQrModalProps {
  visible: boolean;
  ticket: TicketItem | null;
  onClose: () => void;
}

/**
 * Aktif bilete tıklandığında `qrCodeValue` değerini büyük, net bir QR kod
 * olarak gösteren editoryal bilet kartı modalı.
 */
export function TicketQrModal({
  visible,
  ticket,
  onClose,
}: TicketQrModalProps) {
  if (!visible || !ticket) return null;

  const dateParts = formatEventDateParts(ticket.eventDate);
  const isPoints = ticket.paymentMethod === "POINTS";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          testID="ticket-qr-modal"
          style={styles.card}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Üst Başlık */}
          <View style={styles.topRow}>
            <View style={styles.brandBadge}>
              <SpiralMark size={18} />
              <Text style={styles.brandText}>GİRİŞ BİLETİ</Text>
            </View>

            <Pressable
              testID="ticket-qr-close"
              accessibilityRole="button"
              accessibilityLabel="QR biletini kapat"
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.pressed,
              ]}
              hitSlop={10}
            >
              <Ionicons name="close" size={18} color={colors.inkPrimary} />
            </Pressable>
          </View>

          <Text style={styles.eventTitle}>{ticket.eventTitle}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons
                name="calendar-outline"
                size={13}
                color={colors.terracotta}
              />
              <Text style={styles.metaChipText}>{dateParts.fullLabel}</Text>
            </View>
            {ticket.venueName ? (
              <View style={styles.metaChip}>
                <Ionicons
                  name="location-outline"
                  size={13}
                  color={colors.terracotta}
                />
                <Text style={styles.metaChipText}>{ticket.venueName}</Text>
              </View>
            ) : null}
          </View>

          {/* Perfore Bilet Ayracı */}
          <View style={styles.perforationRow}>
            <View style={styles.notchLeft} />
            <View style={styles.dashedLine} />
            <View style={styles.notchRight} />
          </View>

          {/* Büyük QR Kod Alanı */}
          <View style={styles.qrSection}>
            <View style={styles.qrOuterFrame}>
              <QrCodeGraphic value={ticket.qrCodeValue} size={220} />
            </View>

            <View style={styles.codePill}>
              <Text selectable style={styles.codeText}>
                {ticket.qrCodeValue}
              </Text>
            </View>

            <Text style={styles.helperText}>
              Atölye girişinde bu QR kodu görevliye göstermen yeterli.
            </Text>
          </View>

          {/* Ödeme Bilgisi Alt Satır */}
          <View style={styles.paymentFooter}>
            <Text style={styles.paymentLabel}>Ödeme Yöntemi</Text>
            <View
              style={[
                styles.paymentBadge,
                isPoints ? styles.paymentBadgePoints : styles.paymentBadgeTry,
              ]}
            >
              <Text
                style={[
                  styles.paymentBadgeText,
                  isPoints
                    ? styles.paymentBadgeTextPoints
                    : styles.paymentBadgeTextTry,
                ]}
              >
                {isPoints
                  ? `✦ ${ticket.amountPaid.toLocaleString("tr-TR")} Puan`
                  : `${ticket.amountPaid.toLocaleString("tr-TR")} TL`}
              </Text>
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
    backgroundColor: "rgba(28, 22, 18, 0.62)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.bgPaper,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    overflow: "hidden",
    ...shadows.floating,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  brandText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.terracotta,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.bgSand,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  eventTitle: {
    ...typography.h2,
    fontSize: 23,
    lineHeight: 28,
    marginBottom: spacing.sm,
  },
  metaRow: {
    gap: 6,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaChipText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.inkSecondary,
  },
  perforationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: -spacing.xl,
    marginVertical: spacing.lg,
  },
  notchLeft: {
    width: 14,
    height: 28,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: "rgba(28, 22, 18, 0.62)",
  },
  notchRight: {
    width: 14,
    height: 28,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    backgroundColor: "rgba(28, 22, 18, 0.62)",
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    marginHorizontal: spacing.xs,
  },
  qrSection: {
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  qrOuterFrame: {
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    marginBottom: spacing.md,
  },
  codePill: {
    backgroundColor: colors.bgSand,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    marginBottom: spacing.xs,
  },
  codeText: {
    fontFamily: fonts.sansBold,
    fontSize: 12.5,
    letterSpacing: 1.1,
    color: colors.inkPrimary,
  },
  helperText: {
    ...typography.caption,
    textAlign: "center",
    color: colors.inkMuted,
    maxWidth: 250,
  },
  paymentFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: spacing.sm,
  },
  paymentLabel: {
    ...typography.caption,
    fontSize: 12.5,
  },
  paymentBadge: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  paymentBadgePoints: {
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.terracottaBorder,
  },
  paymentBadgeTry: {
    backgroundColor: colors.bgSand,
  },
  paymentBadgeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12.5,
  },
  paymentBadgeTextPoints: {
    color: colors.terracottaDark,
  },
  paymentBadgeTextTry: {
    color: colors.inkPrimary,
  },
});
