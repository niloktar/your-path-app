import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { TicketQrModal } from "@/components/tickets/TicketQrModal";
import {
  fetchUserTickets,
  subscribeToUserTickets,
} from "@/services/ticketService";
import type { TicketItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { formatEventDateParts, formatHistoryDate } from "@/utils/date";

type TicketFilter = "ALL" | "ACTIVE" | "CHECKED_IN";

export default function TicketsScreen() {
  const router = useRouter();
  const { userProfile, isDemoMode, demoTickets } = useAuth();

  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<TicketFilter>("ALL");
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);

  const uid = userProfile?.uid;

  useEffect(() => {
    if (isDemoMode) {
      setTickets(demoTickets);
      setLoading(false);
      return;
    }

    if (!uid) {
      setTickets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToUserTickets(
      uid,
      (items) => {
        setTickets(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isDemoMode, demoTickets, uid]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (isDemoMode) {
      setTickets(demoTickets);
    } else if (uid) {
      const latest = await fetchUserTickets(uid, false);
      setTickets(latest);
    }
    setRefreshing(false);
  }, [isDemoMode, demoTickets, uid]);

  const activeTickets = tickets.filter((t) => t.status === "ACTIVE");
  const checkedInTickets = tickets.filter((t) => t.status === "CHECKED_IN");

  const showActiveSection =
    (filter === "ALL" || filter === "ACTIVE") && activeTickets.length > 0;
  const showCheckedInSection =
    (filter === "ALL" || filter === "CHECKED_IN") &&
    checkedInTickets.length > 0;

  const isEmptyForFilter = !showActiveSection && !showCheckedInSection;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.terracotta}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>GİRİŞ KARTLARIN</Text>
          <Text style={styles.title}>Biletlerim</Text>
          <Text style={styles.subtitle}>
            Aktif biletine dokunarak atölye girişinde okutacağın QR kodu açabilirsin.
          </Text>
        </View>

        {/* Durum Filtre Çubuğu (Tümü / Aktif / Check-in) */}
        <View style={styles.filterRow}>
          {(
            [
              { key: "ALL", label: `Tümü (${activeTickets.length + checkedInTickets.length})` },
              { key: "ACTIVE", label: `Aktif (${activeTickets.length})` },
              { key: "CHECKED_IN", label: `Katıldıklarım (${checkedInTickets.length})` },
            ] as const
          ).map((item) => {
            const selected = filter === item.key;
            return (
              <Pressable
                key={item.key}
                testID={`tickets-filter-${item.key.toLowerCase()}`}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setFilter(item.key)}
                style={[
                  styles.filterChip,
                  selected && styles.filterChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selected && styles.filterChipTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.terracotta} />
          </View>
        ) : isEmptyForFilter ? (
          <SurfaceCard style={styles.emptyCard}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="qr-code-outline"
                size={26}
                color={colors.terracotta}
              />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === "CHECKED_IN"
                ? "Henüz check-in yapılmış biletin yok"
                : "Henüz aktif biletin yok"}
            </Text>
            <Text style={styles.emptyBody}>
              Yaklaşan atölyeleri keşfedip TL veya puan bakiyenle yerini
              ayırttığında QR biletin burada yer alacak.
            </Text>
            <EditorialButton
              label="Etkinlikleri Keşfet"
              variant="secondary"
              onPress={() => router.push("/(tabs)/events")}
              style={styles.emptyBtn}
            />
          </SurfaceCard>
        ) : (
          <View style={styles.sectionsStack}>
            {/* AKTİF BİLETLER */}
            {showActiveSection ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>AKTİF BİLETLER</Text>
                <View style={styles.cardsStack}>
                  {activeTickets.map((ticket) => {
                    const dateParts = formatEventDateParts(ticket.eventDate);
                    const isPoints = ticket.paymentMethod === "POINTS";

                    return (
                      <Pressable
                        key={ticket.ticketId}
                        testID={`active-ticket-${ticket.ticketId}`}
                        accessibilityRole="button"
                        accessibilityLabel={`${ticket.eventTitle} QR kodunu aç`}
                        onPress={() => setSelectedTicket(ticket)}
                        style={({ pressed }) => [
                          styles.activeTicketCard,
                          pressed && styles.ticketPressed,
                        ]}
                      >
                        <View style={styles.ticketTopRow}>
                          <View style={styles.activeStatusPill}>
                            <View style={styles.activeDot} />
                            <Text style={styles.activeStatusText}>Aktif</Text>
                          </View>

                          <View
                            style={[
                              styles.paymentPill,
                              isPoints
                                ? styles.paymentPillPoints
                                : styles.paymentPillTry,
                            ]}
                          >
                            <Text
                              style={[
                                styles.paymentPillText,
                                isPoints && styles.paymentPillTextPoints,
                              ]}
                            >
                              {isPoints
                                ? `✦ ${ticket.amountPaid.toLocaleString("tr-TR")} Puan`
                                : `${ticket.amountPaid.toLocaleString("tr-TR")} TL`}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.ticketTitle}>
                          {ticket.eventTitle}
                        </Text>

                        <View style={styles.ticketMetaStack}>
                          <View style={styles.metaLine}>
                            <Ionicons
                              name="calendar-outline"
                              size={14}
                              color={colors.terracotta}
                            />
                            <Text style={styles.metaText}>
                              {dateParts.fullLabel}
                            </Text>
                          </View>
                          {ticket.venueName ? (
                            <View style={styles.metaLine}>
                              <Ionicons
                                name="location-outline"
                                size={14}
                                color={colors.inkMuted}
                              />
                              <Text style={styles.metaText}>
                                {ticket.venueName}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <View style={styles.ticketDivider} />

                        <View style={styles.qrFooterRow}>
                          <View style={styles.qrCodeHintGroup}>
                            <Ionicons
                              name="qr-code-outline"
                              size={18}
                              color={colors.terracotta}
                            />
                            <Text style={styles.qrCtaLabel}>
                              QR Kodu Göster
                            </Text>
                          </View>

                          <View style={styles.qrCodeSnippet}>
                            <Text style={styles.qrCodeSnippetText}>
                              {ticket.qrCodeValue.slice(0, 14)}…
                            </Text>
                            <Ionicons
                              name="chevron-forward"
                              size={15}
                              color={colors.terracotta}
                            />
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* CHECKED_IN (KATILDIKLARIM) */}
            {showCheckedInSection ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>KATILDIĞIN ETKİNLİKLER</Text>
                <View style={styles.cardsStack}>
                  {checkedInTickets.map((ticket) => {
                    const dateParts = formatEventDateParts(ticket.eventDate);
                    const isPoints = ticket.paymentMethod === "POINTS";

                    return (
                      <SurfaceCard
                        key={ticket.ticketId}
                        variant="sand"
                        style={styles.checkedInCard}
                      >
                        <View style={styles.ticketTopRow}>
                          <View style={styles.checkedInPill}>
                            <Ionicons
                              name="checkmark-circle"
                              size={13}
                              color={colors.sage}
                            />
                            <Text style={styles.checkedInPillText}>
                              Check-in Yapıldı
                            </Text>
                          </View>

                          <Text style={styles.checkedInPaymentText}>
                            {isPoints
                              ? `✦ ${ticket.amountPaid.toLocaleString("tr-TR")} Puan`
                              : `${ticket.amountPaid.toLocaleString("tr-TR")} TL`}
                          </Text>
                        </View>

                        <Text style={styles.checkedInTitle}>
                          {ticket.eventTitle}
                        </Text>

                        <View style={styles.ticketMetaStack}>
                          <View style={styles.metaLine}>
                            <Ionicons
                              name="calendar-outline"
                              size={13}
                              color={colors.inkMuted}
                            />
                            <Text style={styles.checkedInMetaText}>
                              {dateParts.fullLabel}
                            </Text>
                          </View>
                          {ticket.venueName ? (
                            <View style={styles.metaLine}>
                              <Ionicons
                                name="location-outline"
                                size={13}
                                color={colors.inkMuted}
                              />
                              <Text style={styles.checkedInMetaText}>
                                {ticket.venueName}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        {ticket.checkedInAt ? (
                          <Text style={styles.checkedInTimestamp}>
                            Giriş onayı: {formatHistoryDate(ticket.checkedInAt)}
                          </Text>
                        ) : null}
                      </SurfaceCard>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* Aktif Bilet QR Kod Modalı */}
      <TicketQrModal
        visible={Boolean(selectedTicket)}
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 112,
  },
  header: {
    marginBottom: spacing.lg,
  },
  eyebrow: {
    ...typography.eyebrow,
    marginBottom: 4,
  },
  title: {
    ...typography.display,
    fontSize: 34,
    lineHeight: 40,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  filterChipSelected: {
    backgroundColor: colors.terracotta,
    borderColor: colors.terracotta,
  },
  filterChipText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12.5,
    color: colors.inkSecondary,
  },
  filterChipTextSelected: {
    fontFamily: fonts.sansSemiBold,
    color: colors.inkOnAccent,
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: "center",
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.terracottaBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h2,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  emptyBody: {
    ...typography.body,
    fontSize: 14,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  emptyBtn: {
    minWidth: 190,
  },
  sectionsStack: {
    gap: spacing.xl,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.eyebrow,
    fontSize: 10.5,
    color: colors.inkMuted,
  },
  cardsStack: {
    gap: spacing.md,
  },
  activeTicketCard: {
    backgroundColor: colors.bgPaper,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    padding: spacing.lg,
    ...shadows.soft,
  },
  ticketPressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.94,
  },
  ticketTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  activeStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.terracottaBorder,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.terracotta,
  },
  activeStatusText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: colors.terracottaDark,
  },
  paymentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  paymentPillTry: {
    backgroundColor: colors.bgSand,
  },
  paymentPillPoints: {
    backgroundColor: colors.brassSoft,
  },
  paymentPillText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.inkPrimary,
  },
  paymentPillTextPoints: {
    color: colors.terracottaDark,
  },
  ticketTitle: {
    ...typography.h2,
    fontSize: 22,
    lineHeight: 27,
    marginBottom: spacing.sm,
  },
  ticketMetaStack: {
    gap: 5,
  },
  metaLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.inkSecondary,
  },
  ticketDivider: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    marginVertical: spacing.md,
  },
  qrFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  qrCodeHintGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  qrCtaLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13.5,
    color: colors.terracotta,
  },
  qrCodeSnippet: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  qrCodeSnippetText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkMuted,
  },
  // Checked-in Card
  checkedInCard: {
    padding: spacing.lg,
  },
  checkedInPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.sageSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  checkedInPillText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: colors.sage,
  },
  checkedInPaymentText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.inkMuted,
  },
  checkedInTitle: {
    ...typography.h3,
    fontSize: 20,
    lineHeight: 25,
    color: colors.inkSecondary,
    marginBottom: spacing.xs,
  },
  checkedInMetaText: {
    ...typography.caption,
    fontSize: 12.5,
    color: colors.inkMuted,
  },
  checkedInTimestamp: {
    ...typography.caption,
    marginTop: spacing.sm,
    color: colors.sage,
    fontFamily: fonts.sansMedium,
  },
});
