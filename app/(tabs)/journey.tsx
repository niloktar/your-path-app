import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { AvatarPicker } from "@/components/ui/AvatarPicker";
import {
  ClubAvatar,
  getDefaultAvatarForSeed,
} from "@/components/ui/ClubAvatar";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { PointsBadge } from "@/components/ui/PointsBadge";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { BadgeDetailSheet } from "@/components/journey/BadgeDetailSheet";
import { BadgesShowcaseGrid } from "@/components/journey/BadgesShowcaseGrid";
import { ReferralCard } from "@/components/journey/ReferralCard";
import { SpiralJourneyMap } from "@/components/journey/SpiralJourneyMap";
import { getSpiralLevelInfo } from "@/constants/economy";
import { fetchPointHistory } from "@/services/homeService";
import {
  fetchEarnedBadges,
  subscribeToEarnedBadges,
} from "@/services/journeyService";
import type { EarnedBadge, PointHistoryEntry } from "@/types/models";
import { colors, fonts, radii, spacing, typography } from "@/theme";
import { formatHistoryDate, getTodayDateKey } from "@/utils/date";

export default function JourneyScreen() {
  const router = useRouter();
  const {
    userProfile,
    isAdmin,
    isDemoMode,
    demoEarnedBadges,
    demoPointHistory,
    updateAvatar,
    toggleDemoAdminMode,
    signOut,
  } = useAuth();

  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [recentHistory, setRecentHistory] = useState<PointHistoryEntry[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<EarnedBadge | null>(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const uid = userProfile?.uid;

  useEffect(() => {
    if (isDemoMode) {
      setBadges(demoEarnedBadges);
      setRecentHistory(demoPointHistory.slice(0, 4));
      return;
    }

    if (!uid) {
      setBadges([]);
      setRecentHistory([]);
      return;
    }

    const unsubscribeBadges = subscribeToEarnedBadges(uid, setBadges);
    fetchPointHistory(uid, false).then((items) =>
      setRecentHistory(items.slice(0, 4))
    );

    return () => unsubscribeBadges();
  }, [isDemoMode, demoEarnedBadges, demoPointHistory, uid]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (isDemoMode) {
      setBadges(demoEarnedBadges);
      setRecentHistory(demoPointHistory.slice(0, 4));
    } else if (uid) {
      const [latestBadges, latestHistory] = await Promise.all([
        fetchEarnedBadges(uid, false),
        fetchPointHistory(uid, false),
      ]);
      setBadges(latestBadges);
      setRecentHistory(latestHistory.slice(0, 4));
    }
    setRefreshing(false);
  }, [isDemoMode, demoEarnedBadges, demoPointHistory, uid]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  const fullName = userProfile
    ? `${userProfile.firstName} ${userProfile.lastName}`.trim()
    : "Kulüp Üyesi";
  const levelInfo = getSpiralLevelInfo(userProfile?.spiralLevel ?? 1);
  const pointsBalance = userProfile?.pointsBalance ?? 0;
  const completedCount = userProfile?.completedEventCount ?? 0;
  const hasSpecialFrame = levelInfo.level >= 2;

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
        {/* Sayfa Başlığı */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>PROFİL & SPİRAL ROTA</Text>
          <Text style={styles.title}>Yolculuğum</Text>
        </View>

        {/* 1. Üye Kimlik & Spiral Seviyesi Kartı */}
        <SurfaceCard style={styles.profileCard}>
          <View style={styles.profileTop}>
            <Pressable
              testID="toggle-avatar-picker"
              accessibilityRole="button"
              accessibilityLabel="Karakter avatarını değiştir"
              onPress={() => setAvatarPickerOpen((prev) => !prev)}
              style={[
                styles.avatarOuter,
                hasSpecialFrame && styles.avatarOuterElevated,
              ]}
            >
              <ClubAvatar
                avatarId={userProfile?.avatarId}
                seed={uid}
                size={64}
                borderColor={hasSpecialFrame ? colors.yellow : colors.bgPaper}
                borderWidth={2.5}
              />
              <View style={styles.avatarEditBadge}>
                <Ionicons name="color-palette" size={11} color="#FFFFFF" />
              </View>
            </Pressable>

            <View style={styles.profileIdentity}>
              <Text style={styles.memberName}>{fullName}</Text>
              <Text style={styles.memberEmail}>
                {userProfile?.email ?? "—"}
              </Text>
              <View style={styles.levelBadgeInline}>
                <Text style={styles.levelBadgeText}>
                  {levelInfo.ringLabel} · {levelInfo.title}
                </Text>
              </View>
            </View>
          </View>

          {avatarPickerOpen ? (
            <View style={styles.avatarPickerBox}>
              <AvatarPicker
                selectedId={
                  userProfile?.avatarId ?? getDefaultAvatarForSeed(uid)
                }
                onSelect={(nextId) => {
                  updateAvatar(nextId);
                }}
                title="Kulüp Avatarını Değiştir"
                compact
              />
            </View>
          ) : null}

          <View style={styles.perkStrip}>
            <Text style={styles.perkStar}>✦</Text>
            <Text style={styles.perkText}>{levelInfo.perk}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Toplam Puan</Text>
              <View style={styles.pointsInline}>
                <PointsBadge
                  points={pointsBalance}
                  onPress={() => router.push("/point-history")}
                />
              </View>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Tamamlanan Atölye</Text>
              <Text style={styles.statValue}>{completedCount} Etkinlik</Text>
              <Text style={styles.statSub}>
                {levelInfo.multiplier}x katılım çarpanı
              </Text>
            </View>
          </View>
        </SurfaceCard>

        {/* 2. 4'lü Pastel Özet Kartları (Foto 2 Sağ Telefon Pillars) */}
        <View style={styles.pillarsGrid}>
          <Pressable
            onPress={() => router.push("/point-history")}
            style={[styles.pillarTile, styles.pillarLime]}
          >
            <Text style={styles.pillarLabel}>Toplam Puan</Text>
            <Text style={styles.pillarValue}>
              ✦ {pointsBalance.toLocaleString("tr-TR")}
            </Text>
          </Pressable>

          <View style={[styles.pillarTile, styles.pillarSky]}>
            <Text style={styles.pillarLabel}>Katılım</Text>
            <Text style={styles.pillarValue}>{completedCount} Atölye</Text>
          </View>

          <View style={[styles.pillarTile, styles.pillarViolet]}>
            <Text style={styles.pillarLabel}>Spiral Çarpan</Text>
            <Text style={styles.pillarValue}>{levelInfo.multiplier}x</Text>
          </View>

          <View style={[styles.pillarTile, styles.pillarButter]}>
            <Text style={styles.pillarLabel}>Madalyalar</Text>
            <Text style={styles.pillarValue}>{badges.length} Açık</Text>
          </View>
        </View>

        {/* 3. Rozetler Vitrini (Foto 2 Orta Telefon 2 Sütunlu Grid) */}
        <BadgesShowcaseGrid
          completedEventCount={completedCount}
          hasDailyRitualToday={
            userProfile?.lastDailyRitualDate === getTodayDateKey()
          }
          referralRewardClaimed={Boolean(userProfile?.referralRewardClaimed)}
          firstName={userProfile?.firstName || "Yolcu"}
        />

        {/* 4. Arkadaşını Davet Et Kartı */}
        <ReferralCard referralCode={userProfile?.referralCode ?? "YP-CLUB"} />

        {/* 5. İnteraktif SVG Spiral İlerleme Haritası */}
        <SpiralJourneyMap
          badges={badges}
          completedEventCount={completedCount}
          onSelectBadge={(badge) => setSelectedBadge(badge)}
        />

        {/* 4. Puan Geçmişi Önizlemesi & Tam Ekran Bağlantısı */}
        <SurfaceCard style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <View>
              <Text style={styles.eyebrow}>PUAN HAREKETLERİ</Text>
              <Text style={styles.historyTitle}>Puan Geçmişi</Text>
            </View>
            <Pressable
              testID="open-full-point-history"
              accessibilityRole="button"
              onPress={() => router.push("/point-history")}
              style={({ pressed }) => [
                styles.seeAllLink,
                pressed && styles.pressed,
              ]}
              hitSlop={8}
            >
              <Text style={styles.seeAllText}>Tümü</Text>
              <Ionicons
                name="arrow-forward"
                size={14}
                color={colors.terracotta}
              />
            </Pressable>
          </View>

          {recentHistory.length === 0 ? (
            <Text style={styles.historyEmptyText}>
              Henüz puan hareketin bulunmuyor.
            </Text>
          ) : (
            <View style={styles.historyList}>
              {recentHistory.map((item, idx) => {
                const isEarn = item.type === "EARN";
                const isLast = idx === recentHistory.length - 1;
                return (
                  <View
                    key={item.txId}
                    style={[
                      styles.historyRow,
                      isLast && styles.historyRowLast,
                    ]}
                  >
                    <View
                      style={[
                        styles.historyDot,
                        isEarn ? styles.historyDotEarn : styles.historyDotSpend,
                      ]}
                    >
                      <Ionicons
                        name={isEarn ? "add" : "remove"}
                        size={14}
                        color={isEarn ? colors.sage : colors.inkSecondary}
                      />
                    </View>

                    <View style={styles.historyInfo}>
                      <Text style={styles.historyDesc} numberOfLines={1}>
                        {item.description}
                      </Text>
                      <Text style={styles.historyDate}>
                        {formatHistoryDate(item.createdAt)}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.historyAmount,
                        isEarn
                          ? styles.historyAmountEarn
                          : styles.historyAmountSpend,
                      ]}
                    >
                      {isEarn ? "+" : "-"}
                      {item.amount.toLocaleString("tr-TR")}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </SurfaceCard>

        {/* 5. Yönetici QR Check-in Girişi (Yalnızca Admin Yetkililere Görünür) */}
        {isAdmin ? (
          <SurfaceCard style={styles.adminCard}>
            <View style={styles.adminTopRow}>
              <View style={styles.adminIconCircle}>
                <Ionicons
                  name="qr-code-outline"
                  size={20}
                  color={colors.bgCanvas}
                />
              </View>
              <View style={styles.adminTextBlock}>
                <Text style={styles.adminEyebrow}>YÖNETİCİ ARACI</Text>
                <Text style={styles.adminTitle}>Etkinlik Kapı QR Check-in</Text>
              </View>
            </View>
            <Text style={styles.adminDesc}>
              Organizasyon gününde katılımcı biletlerini okutarak spiral
              rozetlerini, fotoğraf albümlerini ve katılım puanlarını anında
              onayla.
            </Text>
            <EditorialButton
              testID="open-admin-checkin"
              label="QR Check-in Ekranını Aç"
              onPress={() => router.push("/admin-checkin")}
            />
          </SurfaceCard>
        ) : null}

        {/* Üyelik Bilgileri Özeti */}
        <SurfaceCard variant="sand" style={styles.detailsCard}>
          <Text style={styles.detailsHeading}>Üyelik Bilgileri</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Doğum Tarihi</Text>
            <Text style={styles.detailValue}>
              {userProfile?.birthDate ?? "—"}
            </Text>
          </View>

          <View style={[styles.detailRow, styles.detailRowLast]}>
            <Text style={styles.detailKey}>Davet Eden</Text>
            <Text style={styles.detailValue}>
              {userProfile?.referredBy ?? "Belirtilmedi"}
            </Text>
          </View>
        </SurfaceCard>

        {/* Sadece Önizleme Modunda Admin QR Check-in Test Anahtarı */}
        {isDemoMode ? (
          <SurfaceCard variant="sand" style={styles.demoAdminToggleCard}>
            <View style={styles.demoAdminRow}>
              <View style={styles.demoAdminInfo}>
                <Text style={styles.demoAdminTitle}>
                  Önizleme: Yönetici Yetkisi
                </Text>
                <Text style={styles.demoAdminSub}>
                  Admin QR Check-in akışını test etmek için açabilirsiniz
                </Text>
              </View>
              <Switch
                testID="demo-admin-switch"
                value={isAdmin}
                onValueChange={toggleDemoAdminMode}
                trackColor={{
                  false: colors.borderStrong,
                  true: colors.terracotta,
                }}
                thumbColor={colors.bgPaper}
              />
            </View>
          </SurfaceCard>
        ) : null}

        <EditorialButton
          testID="sign-out-button"
          label={isDemoMode ? "Önizlemeden Çık" : "Çıkış Yap"}
          variant="secondary"
          onPress={handleSignOut}
          loading={signingOut}
          style={styles.signOutButton}
        />
      </ScrollView>

      {/* Rozet Detay & Google Fotoğraflar Albümü Bottom Sheet */}
      <BadgeDetailSheet
        visible={Boolean(selectedBadge)}
        badge={selectedBadge}
        onClose={() => setSelectedBadge(null)}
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
    fontSize: 10,
    marginBottom: 4,
  },
  title: {
    ...typography.display,
    fontSize: 34,
    lineHeight: 40,
  },
  profileCard: {
    marginBottom: spacing.lg,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  avatarOuter: {
    padding: 2,
    borderRadius: radii.pill,
    position: "relative",
  },
  avatarOuterElevated: {
    borderWidth: 2.5,
    borderColor: colors.yellow,
    padding: 3,
  },
  avatarEditBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.purple,
    borderWidth: 2,
    borderColor: colors.bgPaper,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPickerBox: {
    backgroundColor: colors.bgCanvas,
    borderRadius: radii.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderHairline,
  },
  profileIdentity: {
    flex: 1,
  },
  memberName: {
    ...typography.h2,
    marginBottom: 2,
  },
  memberEmail: {
    ...typography.caption,
    fontSize: 12.5,
    color: colors.inkMuted,
    marginBottom: 6,
  },
  levelBadgeInline: {
    alignSelf: "flex-start",
    backgroundColor: colors.bgSand,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  levelBadgeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    color: colors.terracottaDark,
  },
  perkStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.bgCanvas,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    marginBottom: spacing.md,
  },
  perkStar: {
    color: colors.brass,
    fontSize: 12,
  },
  perkText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.inkSecondary,
  },
  statsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.borderHairline,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  statBox: {
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderHairline,
  },
  statLabel: {
    ...typography.caption,
    marginBottom: 5,
  },
  statValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.inkPrimary,
  },
  statSub: {
    ...typography.caption,
    color: colors.terracotta,
    marginTop: 2,
  },
  pointsInline: {
    alignSelf: "flex-start",
  },
  // Foto 2 Sağ Telefon 4'lü Pastel Pillars
  pillarsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.sm,
    marginBottom: spacing.lg,
  },
  pillarTile: {
    width: "48%",
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pillarLime: {
    backgroundColor: "#D6FC8E",
  },
  pillarSky: {
    backgroundColor: "#A6E8FF",
  },
  pillarViolet: {
    backgroundColor: "#E8C6FF",
  },
  pillarButter: {
    backgroundColor: "#FFE89E",
  },
  pillarLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.inkSecondary,
    marginBottom: 4,
  },
  pillarValue: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    color: colors.inkPrimary,
  },
  historyCard: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  historyTitle: {
    ...typography.h2,
  },
  seeAllLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingBottom: 2,
  },
  seeAllText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.terracotta,
  },
  pressed: {
    opacity: 0.75,
  },
  historyEmptyText: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  historyList: {
    gap: 2,
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  historyRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  historyDot: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  historyDotEarn: {
    backgroundColor: colors.sageSoft,
  },
  historyDotSpend: {
    backgroundColor: colors.bgSand,
  },
  historyInfo: {
    flex: 1,
  },
  historyDesc: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  historyDate: {
    ...typography.caption,
    fontSize: 11,
  },
  historyAmount: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
  },
  historyAmountEarn: {
    color: colors.sage,
  },
  historyAmountSpend: {
    color: colors.inkSecondary,
  },
  // Admin Kartı (Night Skies Lacivert)
  adminCard: {
    backgroundColor: colors.navy,
    borderColor: colors.blueRaspberry,
    marginBottom: spacing.lg,
  },
  adminTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  adminIconCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: "rgba(208, 255, 164, 0.2)",
    borderWidth: 1,
    borderColor: colors.powderedLime,
    alignItems: "center",
    justifyContent: "center",
  },
  adminTextBlock: {
    flex: 1,
  },
  adminEyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: colors.powderedLime,
  },
  adminTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: "#FFFFFF",
  },
  adminDesc: {
    fontFamily: fonts.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255, 255, 255, 0.84)",
    marginBottom: spacing.md,
  },
  detailsCard: {
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  detailsHeading: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderHairline,
  },
  detailRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  detailKey: {
    ...typography.body,
    fontSize: 13,
    color: colors.inkSecondary,
  },
  detailValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  demoAdminToggleCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  demoAdminRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  demoAdminInfo: {
    flex: 1,
  },
  demoAdminTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  demoAdminSub: {
    ...typography.caption,
    fontSize: 11.5,
  },
  signOutButton: {
    marginBottom: spacing.md,
  },
});
