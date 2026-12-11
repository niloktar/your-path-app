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
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { getSpiralLevelInfo, POINT_ECONOMY } from "@/constants/economy";
import { fetchPointHistory } from "@/services/homeService";
import type { PointHistoryEntry } from "@/types/models";
import { colors, fonts, radii, spacing, typography } from "@/theme";
import { formatHistoryDate } from "@/utils/date";

function getSourceLabel(source: string): string {
  switch (source) {
    case "WELCOME_BONUS":
      return "Hoş Geldin";
    case "DAILY_RITUAL":
      return "Günlük Ritüel";
    case "EVENT_ATTENDANCE":
      return "Etkinlik Katılımı";
    case "TICKET_PURCHASE":
      return "Bilet Kullanımı";
    case "REFERRAL":
      return "Arkadaş Daveti";
    case "BIRTHDAY_GIFT":
      return "Doğum Günü";
    case "TICKET_REFUND":
      return "Bilet İadesi";
    default:
      return "Kulüp Puanı";
  }
}

export default function PointHistoryScreen() {
  const router = useRouter();
  const { userProfile, isDemoMode, demoPointHistory } = useAuth();

  const [entries, setEntries] = useState<PointHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    if (isDemoMode) {
      setEntries(demoPointHistory);
      setLoading(false);
      return;
    }

    const data = await fetchPointHistory(userProfile?.uid, false);
    setEntries(data);
    setLoading(false);
  }, [isDemoMode, demoPointHistory, userProfile?.uid]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const pointsBalance = userProfile?.pointsBalance ?? 0;
  const levelInfo = getSpiralLevelInfo(userProfile?.spiralLevel ?? 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Üst Geri Dönüş Barı */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri dön"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={20} color={colors.inkPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Puan Geçmişi</Text>
        <View style={styles.topBarSpacer} />
      </View>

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
        {/* Bakiye Özet Kartı */}
        <SurfaceCard style={styles.balanceCard}>
          <View style={styles.balanceTopRow}>
            <Text style={styles.eyebrow}>GÜNCEL BAKİYE</Text>
            <SpiralMark size={26} />
          </View>

          <View style={styles.balanceValueRow}>
            <Text style={styles.balanceStar}>✦</Text>
            <Text style={styles.balanceNumber}>
              {pointsBalance.toLocaleString("tr-TR")}
            </Text>
            <Text style={styles.balanceUnit}>Puan</Text>
          </View>

          <View style={styles.balanceMetaRow}>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>
                1 TL = {POINT_ECONOMY.CONVERSION_RATE} Puan
              </Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>
                {levelInfo.ringLabel} · {levelInfo.multiplier}x
              </Text>
            </View>
          </View>
        </SurfaceCard>

        {/* Hareketler Listesi */}
        <Text style={styles.sectionTitle}>Puan Hareketlerin</Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.terracotta} />
          </View>
        ) : entries.length === 0 ? (
          <SurfaceCard variant="sand" style={styles.emptyCard}>
            <Ionicons
              name="sparkles-outline"
              size={24}
              color={colors.terracotta}
            />
            <Text style={styles.emptyTitle}>Henüz puan hareketin yok</Text>
            <Text style={styles.emptyBody}>
              Günün Kartını açarak günlük +{POINT_ECONOMY.DAILY_RITUAL_POINTS}{" "}
              Puan kazanmaya başlayabilirsin.
            </Text>
          </SurfaceCard>
        ) : (
          <View style={styles.listStack}>
            {entries.map((item) => {
              const isEarn = item.type === "EARN";
              return (
                <SurfaceCard key={item.txId} style={styles.txCard}>
                  <View
                    style={[
                      styles.txIconWrap,
                      isEarn ? styles.txIconEarn : styles.txIconSpend,
                    ]}
                  >
                    <Ionicons
                      name={isEarn ? "add" : "remove"}
                      size={18}
                      color={isEarn ? colors.sage : colors.inkSecondary}
                    />
                  </View>

                  <View style={styles.txInfo}>
                    <Text style={styles.txDesc} numberOfLines={2}>
                      {item.description || getSourceLabel(item.source)}
                    </Text>
                    <View style={styles.txMetaLine}>
                      <Text style={styles.txTag}>
                        {getSourceLabel(item.source)}
                      </Text>
                      <Text style={styles.txDot}>·</Text>
                      <Text style={styles.txDate}>
                        {formatHistoryDate(item.createdAt)}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.txAmount,
                      isEarn ? styles.txAmountEarn : styles.txAmountSpend,
                    ]}
                  >
                    {isEarn ? "+" : "-"}
                    {item.amount.toLocaleString("tr-TR")}
                  </Text>
                </SurfaceCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.bgPaper,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  topBarTitle: {
    ...typography.h3,
  },
  topBarSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  balanceCard: {
    marginBottom: spacing.xl,
  },
  balanceTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  eyebrow: {
    ...typography.eyebrow,
  },
  balanceValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: spacing.md,
  },
  balanceStar: {
    fontSize: 22,
    color: colors.brass,
  },
  balanceNumber: {
    fontFamily: fonts.serifBold,
    fontSize: 44,
    lineHeight: 48,
    color: colors.inkPrimary,
  },
  balanceUnit: {
    fontFamily: fonts.serifMedium,
    fontSize: 20,
    color: colors.inkSecondary,
  },
  balanceMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  metaPill: {
    backgroundColor: colors.bgSand,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  metaPillText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.inkSecondary,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: "center",
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    gap: spacing.xs,
  },
  emptyTitle: {
    ...typography.h3,
    textAlign: "center",
  },
  emptyBody: {
    ...typography.body,
    fontSize: 13,
    textAlign: "center",
    maxWidth: 280,
  },
  listStack: {
    gap: spacing.sm,
  },
  txCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  txIconWrap: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  txIconEarn: {
    backgroundColor: colors.sageSoft,
  },
  txIconSpend: {
    backgroundColor: colors.bgSand,
  },
  txInfo: {
    flex: 1,
    gap: 3,
  },
  txDesc: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.inkPrimary,
    lineHeight: 19,
  },
  txMetaLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  txTag: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.inkSecondary,
  },
  txDot: {
    color: colors.inkMuted,
    fontSize: 11,
  },
  txDate: {
    ...typography.caption,
    fontSize: 11,
  },
  txAmount: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
  },
  txAmountEarn: {
    color: colors.sage,
  },
  txAmountSpend: {
    color: colors.inkSecondary,
  },
});
