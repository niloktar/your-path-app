import React from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CachedImage } from "@/components/ui/CachedImage";
import { SpiralMark } from "@/components/ui/SpiralMark";
import {
  STORY_MASCOT_THEMES,
  StoryMascotArt,
} from "@/components/stories/StoryMascotArt";
import {
  WORKSHOP_POSTER_IMAGES,
  WORKSHOP_POSTER_THEMES,
} from "@/components/events/WorkshopPosterArt";
import type { StoryItem } from "@/types/models";
import { colors, fonts, radii, spacing } from "@/theme";

interface StoryRowProps {
  stories: StoryItem[];
  seenIds: Set<string>;
  onSelectStory: (index: number) => void;
}

const RING_PALETTE = [
  colors.blueRaspberry,
  colors.navy,
  colors.sunnySkies,
  colors.violet,
  colors.powderedLime,
];

/**
 * Story Balonları:
 * - MASCOT story'ler: 2. foto tarzı tatlı pastel maskot karakterli yuvarlak balon.
 * - EVENT_TEASER story'ler: 3. foto tarzı pastel gradyan + atölye illüstrasyonlu yuvarlak balon.
 * - Özel R2 görseller: CachedImage ile önbellekli fotoğraf.
 */
export function StoryRow({ stories, seenIds, onSelectStory }: StoryRowProps) {
  if (stories.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {stories.map((story, index) => {
          const isSeen = seenIds.has(story.storyId);
          const isMascot = story.type === "MASCOT";
          const poster = story.posterStyle;
          const ringColor = isSeen
            ? colors.borderStrong
            : poster?.frameColor || RING_PALETTE[index % RING_PALETTE.length];

          const mascotTheme = poster?.mascotId
            ? STORY_MASCOT_THEMES[poster.mascotId]
            : null;
          const workshopTheme = poster?.workshopArtKey
            ? WORKSHOP_POSTER_THEMES[poster.workshopArtKey]
            : null;

          return (
            <Pressable
              key={story.storyId}
              testID={`story-bubble-${story.storyId}`}
              accessibilityRole="button"
              accessibilityLabel={`${story.title} hikayesini aç`}
              onPress={() => onSelectStory(index)}
              style={({ pressed }) => [
                styles.storyItem,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.ring, { borderColor: ringColor }]}>
                <View style={styles.ringInner}>
                  {poster?.layout === "mascot-buddy" &&
                  poster.mascotId &&
                  mascotTheme ? (
                    <View
                      style={[
                        styles.mascotThumb,
                        { backgroundColor: mascotTheme.bg },
                      ]}
                    >
                      <StoryMascotArt
                        mascotId={poster.mascotId}
                        size={60}
                        showFloatingProps={false}
                      />
                    </View>
                  ) : poster?.layout === "event-poster" &&
                    poster.workshopArtKey &&
                    workshopTheme ? (
                    <Image
                      source={WORKSHOP_POSTER_IMAGES[poster.workshopArtKey]}
                      style={styles.avatar}
                      resizeMode="cover"
                      accessibilityLabel={story.title}
                    />
                  ) : poster?.layout === "poster-type" ? (
                    <View
                      style={[
                        styles.posterThumb,
                        { backgroundColor: poster.cardColor },
                      ]}
                    >
                      <Text
                        style={[
                          styles.posterThumbText,
                          { color: poster.inkColor },
                        ]}
                        numberOfLines={2}
                      >
                        {story.title}
                      </Text>
                    </View>
                  ) : (
                    <CachedImage
                      uri={story.thumbnailUrl || story.mediaUrl}
                      style={styles.avatar}
                      accessibilityLabel={story.title}
                    />
                  )}
                </View>

                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor: isMascot
                        ? colors.blueRaspberry
                        : colors.navy,
                    },
                  ]}
                >
                  {isMascot ? (
                    <SpiralMark
                      size={12}
                      color="#FFFFFF"
                      accentColor={colors.powderedLime}
                      strokeWidth={2.5}
                    />
                  ) : (
                    <Ionicons
                      name="sparkles"
                      size={10}
                      color={colors.powderedLime}
                    />
                  )}
                </View>
              </View>

              <Text
                style={[styles.storyTitle, isSeen && styles.storyTitleSeen]}
                numberOfLines={2}
              >
                {story.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  storyItem: {
    width: 80,
    alignItems: "center",
  },
  pressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.9,
  },
  ring: {
    width: 76,
    height: 76,
    borderRadius: radii.pill,
    padding: 3,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    backgroundColor: colors.bgPaper,
  },
  ringInner: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
    backgroundColor: colors.bgCanvas,
    padding: 2,
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
  },
  mascotThumb: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    paddingTop: 4,
  },
  workshopThumb: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  workshopThumbBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  workshopThumbArt: {
    position: "relative",
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  posterThumb: {
    width: "100%",
    height: "100%",
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  posterThumbText: {
    fontFamily: fonts.posterSerif,
    fontSize: 9.5,
    lineHeight: 11.5,
    textAlign: "center",
  },
  typeBadge: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 23,
    height: 23,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  storyTitle: {
    marginTop: 7,
    fontFamily: fonts.sansSemiBold,
    fontSize: 11.5,
    lineHeight: 15,
    color: colors.inkPrimary,
    textAlign: "center",
  },
  storyTitleSeen: {
    color: colors.inkMuted,
  },
});
