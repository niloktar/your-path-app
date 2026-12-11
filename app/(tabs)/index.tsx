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
import { ClubAvatar } from "@/components/ui/ClubAvatar";
import { PeekingBlobFace } from "@/components/ui/PeekingMascot";
import { PointsBadge } from "@/components/ui/PointsBadge";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { DailyRitualCard } from "@/components/home/DailyRitualCard";
import { NotificationsModal } from "@/components/home/NotificationsModal";
import { StoryRow } from "@/components/home/StoryRow";
import { StoryViewerModal } from "@/components/home/StoryViewerModal";
import { UpcomingEventCard } from "@/components/home/UpcomingEventCard";
import { getSpiralLevelInfo } from "@/constants/economy";
import {
  fetchActiveStories,
  fetchDailyCards,
  fetchUpcomingEvents,
} from "@/services/homeService";
import type { DailyCard, EventItem, StoryItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing, typography } from "@/theme";
import { isBirthdayToday } from "@/utils/date";

/**
 * Referans sağ telefon estetiğinde Ana Sayfa:
 * - Temiz beyaz üst bar (sol: ClubAvatar + "Merhaba, [firstName]", sağ: bildirim + Powdered Lime puan rozeti)
 * - Yatay Simply Pop story balonları
 * - Powdered Lime (#D6FC8E) Günün Kartı hero alanı (el sallayan maskotlu)
 * - 2 sütunlu pastel Bento hızlı erişim kartları (Puan Geçmişi & Spiral Rotam)
 * - Yaklaşan Etkinlikler akışı
 */
export default function HomeScreen() {
  const router = useRouter();
  const {
    userProfile,
    isDemoMode,
    recordLocalRitualCompletion,
    demoEventRegistrationDelta,
  } = useAuth();

  const [stories, setStories] = useState<StoryItem[]>([]);
  const [dailyCards, setDailyCards] = useState<DailyCard[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [storyViewerVisible, setStoryViewerVisible] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [seenStoryIds, setSeenStoryIds] = useState<Set<string>>(new Set());
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const firstName = userProfile?.firstName || "Yolcu";
  const pointsBalance = userProfile?.pointsBalance ?? 0;
  const completedCount = userProfile?.completedEventCount ?? 0;
  const uid = userProfile?.uid || "guest";
  const isBirthday = isBirthdayToday(userProfile?.birthDate);
  const levelInfo = getSpiralLevelInfo(userProfile?.spiralLevel ?? 1);

  const loadHomeData = useCallback(async () => {
    const [fetchedStories, fetchedCards, fetchedEvents] = await Promise.all([
      fetchActiveStories(isDemoMode),
      fetchDailyCards(isDemoMode),
      fetchUpcomingEvents(isDemoMode),
    ]);

    setStories(fetchedStories);
    setDailyCards(fetchedCards);
    setEvents(fetchedEvents);
    setLoading(false);
  }, [isDemoMode]);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHomeData();
    setRefreshing(false);
  };

  const handleOpenStory = (index: number) => {
    setSelectedStoryIndex(index);
    setStoryViewerVisible(true);
  };

  const handleStoryViewed = useCallback((storyId: string) => {
    setSeenStoryIds((prev) => {
      if (prev.has(storyId)) return prev;
      const next = new Set(prev);
      next.add(storyId);
      return next;
    });
  }, []);

  const handleNavigateToEvent = useCallback(
    (eventId: string) => {
      router.push(`/event/${eventId}`);
    },
    [router]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* 1. Temiz Beyaz Sabit Üst Bar (Sol Avatar + Karşılama | Sağ Bildirim + Puan) */}
      <View style={styles.topHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profilime git"
          onPress={() => router.push("/(tabs)/journey")}
          style={({ pressed }) => [styles.userRow, pressed && styles.pressed]}
        >
          <ClubAvatar
            avatarId={userProfile?.avatarId}
            seed={uid}
            size={42}
            borderColor={colors.navy}
            borderWidth={1.8}
          />
          <View style={styles.greetingBlock}>
            <Text style={styles.greetingText} numberOfLines={1}>
              Merhaba, {firstName}
            </Text>
            <Text style={styles.welcomeLabel}>Tekrar hoş geldin</Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            testID="notifications-button"
            accessibilityRole="button"
            accessibilityLabel="Bildirimler"
            onPress={() => setNotificationsOpen(true)}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="notifications-outline"
              size={19}
              color={colors.inkPrimary}
            />
            {isBirthday ? <View style={styles.bellDot} /> : null}
          </Pressable>

          <PointsBadge
            points={pointsBalance}
            onPress={() => router.push("/point-history")}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.navy}
          />
        }
      >
        {/* 2. Yatay Simply Pop Story Balonları */}
        {stories.length > 0 ? (
          <StoryRow
            stories={stories}
            seenIds={seenStoryIds}
            onSelectStory={handleOpenStory}
          />
        ) : (
          <View style={styles.topSpacer} />
        )}

        <View style={styles.mainContent}>
          {/* 3. Powdered Lime Günün Kartı Hero Alanı (El Sallayan Maskotlu) */}
          <DailyRitualCard
            uid={uid}
            firstName={firstName}
            isBirthday={isBirthday}
            lastDailyRitualDate={userProfile?.lastDailyRitualDate}
            isDemoMode={isDemoMode}
            dailyCards={dailyCards}
            onRitualClaimed={recordLocalRitualCompletion}
            onNavigateToEvent={handleNavigateToEvent}
          />

          {/* 4. 2 Sütunlu Pastel Bento Kartları (Referans: Task Management / AI Suggestions) */}
          <View style={styles.bentoRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/point-history")}
              style={({ pressed }) => [
                styles.bentoCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.bentoIconHex, styles.bentoIconViolet]}>
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={colors.navy}
                />
              </View>
              <Text style={styles.bentoTitle}>Puan{"\n"}Geçmişi</Text>
              <Text style={styles.bentoSub}>
                ✦ {pointsBalance.toLocaleString("tr-TR")} Puan
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/journey")}
              style={({ pressed }) => [
                styles.bentoCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.bentoIconHex, styles.bentoIconSky]}>
                <Ionicons
                  name="compass"
                  size={18}
                  color={colors.navy}
                />
              </View>
              <Text style={styles.bentoTitle}>Spiral{"\n"}Rotam</Text>
              <Text style={styles.bentoSub}>
                {completedCount} Etkinlik · {levelInfo.title}
              </Text>
            </Pressable>
          </View>

          {/* 5. Yaklaşan Etkinlikler Bölümü */}
          <View style={styles.eventsSectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Yaklaşan Etkinlikler</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/events")}
              hitSlop={8}
              style={({ pressed }) => [
                styles.seeAllButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.seeAllText}>Tümü</Text>
              <Ionicons
                name="arrow-forward"
                size={14}
                color={colors.blueRaspberry}
              />
            </Pressable>
          </View>

          {/* Referans "My Task" Mint+Violet İlerleme Şeridi */}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/journey")}
            style={({ pressed }) => [
              styles.progressBanner,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.progressBannerLeft}>
              <Text style={styles.progressBannerTitle}>
                {levelInfo.ringLabel} · {levelInfo.title} ({levelInfo.multiplier}x)
              </Text>
              <View style={styles.bannerTrack}>
                <View
                  style={[
                    styles.bannerFill,
                    {
                      width: `${Math.min(100, Math.max(14, Math.round((completedCount / 9) * 100)))}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressBannerSub}>
                1 TL = 1.25 Puan · Her 3 atölyede yeni spiral halkası
              </Text>
            </View>

            <View pointerEvents="none" style={styles.peekingCorner}>
              <PeekingBlobFace size={50} bgColor="#EED6FF" />
            </View>
          </Pressable>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.navy} />
            </View>
          ) : events.length === 0 ? (
            <SurfaceCard variant="sand" style={styles.emptyEventsCard}>
              <Ionicons
                name="calendar-outline"
                size={24}
                color={colors.blueRaspberry}
              />
              <Text style={styles.emptyEventsTitle}>Yeni atölyeler yolda</Text>
              <Text style={styles.emptyEventsBody}>
                Yaklaşan etkinlikler eklendiğinde burada ilk sen göreceksin.
              </Text>
            </SurfaceCard>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={296}
              snapToAlignment="start"
              contentContainerStyle={styles.eventsCarouselContent}
              style={styles.eventsCarousel}
            >
              {events.map((event, idx) => {
                const adjustedEvent: EventItem = isDemoMode
                  ? {
                      ...event,
                      registeredCount:
                        event.registeredCount +
                        (demoEventRegistrationDelta[event.eventId] ?? 0),
                    }
                  : event;

                return (
                  <UpcomingEventCard
                    key={event.eventId}
                    event={adjustedEvent}
                    index={idx}
                    variant="carousel"
                    onPress={(selected) =>
                      handleNavigateToEvent(selected.eventId)
                    }
                  />
                );
              })}
            </ScrollView>
          )}
        </View>
      </ScrollView>

      <StoryViewerModal
        visible={storyViewerVisible}
        stories={stories}
        initialIndex={selectedStoryIndex}
        onClose={() => setStoryViewerVisible(false)}
        onStoryViewed={handleStoryViewed}
        onNavigateToEvent={handleNavigateToEvent}
      />

      <NotificationsModal
        visible={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        firstName={firstName}
        isBirthday={isBirthday}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs + 2,
    paddingBottom: spacing.sm + 2,
    backgroundColor: "#FFFFFF",
    gap: spacing.xs + 2,
  },
  userRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  greetingBlock: {
    flex: 1,
  },
  greetingText: {
    fontFamily: fonts.sansBold,
    fontSize: 15.5,
    lineHeight: 20,
    color: colors.inkPrimary,
  },
  welcomeLabel: {
    fontFamily: fonts.sansRegular,
    fontSize: 12,
    color: colors.inkMuted,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: "#F4F6FB",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bellDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.blueRaspberry,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
  scrollContent: {
    paddingBottom: 112,
    backgroundColor: "#FFFFFF",
  },
  topSpacer: {
    height: spacing.md,
  },
  mainContent: {
    paddingHorizontal: spacing.xl,
  },
  // 2 sütunlu Bento kartlar
  bentoRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  bentoCard: {
    flex: 1,
    backgroundColor: "#F6F8FC",
    borderRadius: 22,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: "#EAEEF8",
  },
  bentoIconHex: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm + 2,
  },
  bentoIconViolet: {
    backgroundColor: "#EED6FF",
  },
  bentoIconSky: {
    backgroundColor: "#C8EAFF",
  },
  bentoTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 17,
    lineHeight: 21,
    color: colors.inkPrimary,
    marginBottom: 4,
  },
  bentoSub: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkMuted,
  },
  // Yaklaşan Etkinlikler
  eventsSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm + 2,
  },
  sectionTitle: {
    ...typography.h2,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  seeAllText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.blueRaspberry,
  },
  // Mint + Violet Peeking Banner (Referans "My Task" kartı)
  progressBanner: {
    backgroundColor: "#B7F5C8",
    borderRadius: 22,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    position: "relative",
    ...shadows.soft,
  },
  progressBannerLeft: {
    flex: 1,
    paddingRight: 44,
  },
  progressBannerTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.inkPrimary,
    marginBottom: 8,
  },
  bannerTrack: {
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    overflow: "hidden",
    marginBottom: 7,
  },
  bannerFill: {
    height: "100%",
    backgroundColor: colors.violet,
    borderRadius: radii.pill,
  },
  progressBannerSub: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkSecondary,
  },
  peekingCorner: {
    position: "absolute",
    right: 6,
    bottom: -2,
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: "center",
  },
  emptyEventsCard: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    gap: spacing.xs,
  },
  emptyEventsTitle: {
    ...typography.h3,
    textAlign: "center",
  },
  emptyEventsBody: {
    ...typography.body,
    fontSize: 13,
    textAlign: "center",
    maxWidth: 260,
  },
  eventsCarousel: {
    marginHorizontal: -spacing.xl,
  },
  eventsCarouselContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    gap: 14,
  },
});
