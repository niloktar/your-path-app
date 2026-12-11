import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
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
import { UpcomingEventCard } from "@/components/home/UpcomingEventCard";
import { fetchUpcomingEvents } from "@/services/homeService";
import type { EventItem } from "@/types/models";
import { colors, spacing, typography } from "@/theme";

export default function EventsScreen() {
  const router = useRouter();
  const { isDemoMode, demoEventRegistrationDelta } = useAuth();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadEvents = useCallback(async () => {
    const data = await fetchUpcomingEvents(isDemoMode);
    setEvents(data);
    setLoading(false);
  }, [isDemoMode]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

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
          <Text style={styles.eyebrow}>ATÖLYE TAKVİMİ</Text>
          <Text style={styles.title}>Etkinlikler</Text>
          <Text style={styles.subtitle}>
            Yaklaşan yaratıcı atölyeleri incele, mekanı haritada aç ve dilersen
            TL, dilersen puan bakiyenle yerini ayırt.
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.terracotta} />
          </View>
        ) : events.length === 0 ? (
          <SurfaceCard variant="sand" style={styles.emptyCard}>
            <Ionicons
              name="calendar-outline"
              size={26}
              color={colors.terracotta}
            />
            <Text style={styles.emptyTitle}>Yaklaşan etkinlik bulunamadı</Text>
            <Text style={styles.emptyBody}>
              Yeni atölyeler takvime eklendiğinde burada listelenecektir.
            </Text>
          </SurfaceCard>
        ) : (
          <View style={styles.list}>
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
                  variant="full"
                  onPress={(selected) =>
                    router.push(`/event/${selected.eventId}`)
                  }
                />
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
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 112,
  },
  header: {
    marginBottom: spacing.xl,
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
    fontSize: 13.5,
    textAlign: "center",
    maxWidth: 270,
  },
  list: {
    gap: spacing.lg,
  },
});
