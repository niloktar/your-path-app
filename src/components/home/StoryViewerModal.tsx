import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { CachedImage } from "@/components/ui/CachedImage";
import { SpiralMark } from "@/components/ui/SpiralMark";
import {
  STORY_MASCOT_THEMES,
  StoryMascotArt,
} from "@/components/stories/StoryMascotArt";
import {
  PosterBottomFade,
  WORKSHOP_POSTER_IMAGES,
  WORKSHOP_POSTER_THEMES,
  resolveWorkshopArtKey,
} from "@/components/events/WorkshopPosterArt";
import type { StoryItem } from "@/types/models";
import { colors, fonts, radii, shadows, spacing } from "@/theme";
import { isVideoMediaUrl } from "@/utils/date";

const IMAGE_STORY_DURATION_MS = 7500;

function StoryVideoPlayer({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = true;
    instance.play();
  });

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

interface StoryViewerModalProps {
  visible: boolean;
  stories: StoryItem[];
  initialIndex: number;
  onClose: () => void;
  onStoryViewed: (storyId: string) => void;
  onNavigateToEvent: (eventId: string) => void;
}

/**
 * Tam ekran Story Oynatıcısı:
 * 1. `mascot-buddy` (2. fotoğraf tarzı): Pastel arka plan + yüzen ikonlar + beyaz konuşma balonu + tatlı maskot karakter.
 * 2. `event-poster` (3. fotoğraf tarzı): Çok renkli pastel gradyan poster + sol üst rozet + özel atölye illüstrasyonu + alt "İncele" kart şeridi.
 * 3. `full-bleed` (veya özel R2 tasarım): Tam ekran 9:16 Cloudflare R2 görsel/video.
 */
export function StoryViewerModal({
  visible,
  stories,
  initialIndex,
  onClose,
  onStoryViewed,
  onNavigateToEvent,
}: StoryViewerModalProps) {
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
    }
  }, [visible, initialIndex]);

  const activeStory = stories[currentIndex];
  const isVideo = isVideoMediaUrl(activeStory?.mediaUrl);

  useEffect(() => {
    if (!visible || !activeStory) return;
    onStoryViewed(activeStory.storyId);

    progress.setValue(0);
    const duration = isVideo ? 15000 : IMAGE_STORY_DURATION_MS;

    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: false,
    });

    anim.start(({ finished }) => {
      if (!finished) return;
      if (currentIndex < stories.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onClose();
      }
    });

    return () => {
      anim.stop();
    };
  }, [
    visible,
    activeStory,
    currentIndex,
    stories.length,
    isVideo,
    onClose,
    onStoryViewed,
    progress,
  ]);

  if (!visible || !activeStory) return null;

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const poster = activeStory.posterStyle;
  const isMascotBuddy = poster?.layout === "mascot-buddy" && poster.mascotId;
  const isEventPoster = poster?.layout === "event-poster";

  const mascotTheme = isMascotBuddy
    ? STORY_MASCOT_THEMES[poster.mascotId!]
    : null;
  const workshopArtKey = isEventPoster
    ? poster?.workshopArtKey ??
      resolveWorkshopArtKey(activeStory.actionEventId || activeStory.title)
    : null;
  const workshopTheme = workshopArtKey
    ? WORKSHOP_POSTER_THEMES[workshopArtKey]
    : null;

  const isLightChrome = Boolean(isMascotBuddy || isEventPoster);

  const maxFrameWidth = Math.min(width, 440);
  const frameHeight =
    width > 500 ? Math.min(height - 32, maxFrameWidth * (16 / 9)) : height;

  const frameBg = isMascotBuddy
    ? mascotTheme?.bg ?? "#D8F6FF"
    : isEventPoster
      ? workshopTheme?.gradMid ?? "#EEF5FF"
      : poster?.frameColor ?? "#1E1A2B";

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.outerBackdrop}>
        <View
          style={[
            styles.storyFrame,
            {
              width: maxFrameWidth,
              height: frameHeight,
              backgroundColor: frameBg,
              borderRadius: width > 500 ? radii.xl : 0,
            },
          ]}
        >
          {/* 3. Foto Tarzı Tam Boy Editoryal Karakter Poster Görseli */}
          {isEventPoster && workshopArtKey ? (
            <Image
              source={WORKSHOP_POSTER_IMAGES[workshopArtKey]}
              style={styles.fullPosterImage}
              resizeMode="cover"
              accessibilityLabel={activeStory.title}
            />
          ) : null}

          {/* Özel R2 Tam Ekran Görsel / Video */}
          {!isMascotBuddy && !isEventPoster ? (
            <>
              {isVideo ? (
                <StoryVideoPlayer
                  key={activeStory.storyId}
                  uri={activeStory.mediaUrl}
                />
              ) : (
                <CachedImage
                  uri={activeStory.mediaUrl || activeStory.thumbnailUrl}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  accessibilityLabel={activeStory.title}
                />
              )}
              <View pointerEvents="none" style={styles.topScrim} />
              <View pointerEvents="none" style={styles.bottomScrim} />
            </>
          ) : null}

          {/* Sol / Sağ İleri-Geri Dokunma Bölgeleri */}
          <View style={styles.tapZones}>
            <Pressable
              accessibilityLabel="Önceki hikaye"
              style={styles.tapZoneLeft}
              onPress={handlePrev}
            />
            <Pressable
              accessibilityLabel="Sonraki hikaye"
              style={styles.tapZoneRight}
              onPress={handleNext}
            />
          </View>

          {/* Üst İlerleme Çubuğu ve Başlık / Kapat */}
          <SafeAreaView edges={["top"]} style={styles.topChrome}>
            <View style={styles.progressRow}>
              {stories.map((story, idx) => {
                const isDone = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                return (
                  <View
                    key={story.storyId}
                    style={[
                      styles.progressTrack,
                      isLightChrome && styles.progressTrackLight,
                    ]}
                  >
                    {isDone ? (
                      <View
                        style={[
                          styles.progressFill,
                          isLightChrome && styles.progressFillLight,
                          { width: "100%" },
                        ]}
                      />
                    ) : isCurrent ? (
                      <Animated.View
                        style={[
                          styles.progressFill,
                          isLightChrome && styles.progressFillLight,
                          {
                            width: progress.interpolate({
                              inputRange: [0, 1],
                              outputRange: ["0%", "100%"],
                            }),
                          },
                        ]}
                      />
                    ) : null}
                  </View>
                );
              })}
            </View>

            <View style={styles.headerRow}>
              {isEventPoster && workshopTheme ? (
                /* 3. Foto Sol Üst Rozet ("KONTENJAN AÇIK" / "YENİ ATÖLYE") */
                <View
                  style={[
                    styles.posterStatusBadge,
                    workshopTheme.badgeDark
                      ? styles.posterStatusBadgeDark
                      : styles.posterStatusBadgeLight,
                  ]}
                >
                  <Text
                    style={[
                      styles.posterStatusText,
                      workshopTheme.badgeDark
                        ? styles.posterStatusTextDark
                        : styles.posterStatusTextLight,
                    ]}
                  >
                    {poster?.badgeText || workshopTheme.badgeText}
                  </Text>
                </View>
              ) : (
                <View style={styles.headerMeta}>
                  <View
                    style={[
                      styles.miniAvatarWrap,
                      isLightChrome && styles.miniAvatarWrapLight,
                    ]}
                  >
                    <SpiralMark
                      size={18}
                      color={isLightChrome ? colors.navy : "#FFFFFF"}
                      accentColor={
                        isLightChrome ? colors.blueRaspberry : colors.powderedLime
                      }
                    />
                  </View>
                  <View>
                    <Text
                      style={[
                        styles.storyHeaderTitle,
                        isLightChrome && styles.storyHeaderTitleLight,
                      ]}
                    >
                      yourpathclub · {activeStory.title}
                    </Text>
                    <Text
                      style={[
                        styles.storyHeaderSubtitle,
                        isLightChrome && styles.storyHeaderSubtitleLight,
                      ]}
                    >
                      {activeStory.type === "MASCOT"
                        ? "Kulüp Maskotu"
                        : "Etkinlik Duyurusu"}
                    </Text>
                  </View>
                </View>
              )}

              <Pressable
                testID="story-close-button"
                accessibilityRole="button"
                accessibilityLabel="Hikayeyi kapat"
                onPress={onClose}
                style={({ pressed }) => [
                  styles.closeButton,
                  isLightChrome && styles.closeButtonLight,
                  pressed && styles.pressed,
                ]}
                hitSlop={12}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={isLightChrome ? "#FFFFFF" : "#FFFFFF"}
                />
              </Pressable>
            </View>
          </SafeAreaView>

          {/* ORTA SAHNE: 2. Foto Maskot Konuşma Balonu VEYA 3. Foto Etkinlik İllüstrasyonu */}
          {isMascotBuddy && poster?.mascotId ? (
            <View pointerEvents="none" style={styles.mascotBuddyStage}>
              <View style={styles.speechBubble}>
                <Text style={styles.speechEyebrow}>
                  ✦ {(poster.headline || activeStory.title).toUpperCase()}
                </Text>
                <Text style={styles.speechBody}>
                  {poster.speechText || activeStory.caption}
                </Text>
                <View style={styles.speechTail} />
              </View>

              <StoryMascotArt
                mascotId={poster.mascotId}
                size={235}
                showFloatingProps
              />
            </View>
          ) : isEventPoster ? (
            <View pointerEvents="none" style={styles.eventPosterArtStage} />
          ) : null}

          {/* ALT SAHNE */}
          <SafeAreaView edges={["bottom"]} style={styles.bottomChrome}>
            {isEventPoster && workshopTheme ? (
              /* 3. Foto Alt Poster Bilgi & "İncele" Uygulama Şeridi (Akışkan Fade) */
              <View style={styles.eventPosterFooterWrap}>
                <View pointerEvents="none" style={styles.storyBottomFade}>
                  <PosterBottomFade
                    darkBottom={workshopTheme.darkBottom}
                    idSuffix={`story_fade_${activeStory.storyId}`}
                  />
                </View>

                <View style={styles.eventPosterFooter}>
                  <Text
                    style={[
                      styles.eventPosterEyebrow,
                      workshopTheme.darkBottom && styles.lightTextMuted,
                    ]}
                  >
                    {poster?.eyebrow || workshopTheme.eyebrow}
                  </Text>

                  <Text
                    style={[
                      styles.eventPosterTitle,
                      workshopTheme.darkBottom && styles.lightText,
                    ]}
                  >
                    {poster?.headline || activeStory.title}
                  </Text>

                  {activeStory.caption ? (
                    <Text
                      style={[
                        styles.eventPosterCaption,
                        workshopTheme.darkBottom && styles.lightTextSoft,
                      ]}
                      numberOfLines={3}
                    >
                      {activeStory.caption}
                    </Text>
                  ) : null}

                  <View
                    style={[
                      styles.eventPosterBottomStrip,
                      workshopTheme.darkBottom &&
                        styles.eventPosterBottomStripDark,
                    ]}
                  >
                    <View style={styles.stripLeft}>
                      <View
                        style={[
                          styles.stripIconBox,
                          { backgroundColor: workshopTheme.iconBg },
                        ]}
                      >
                        <SpiralMark
                          size={19}
                          color="#FFFFFF"
                          accentColor={workshopTheme.iconAccent}
                          strokeWidth={2.2}
                        />
                      </View>
                      <View style={styles.stripMeta}>
                        <Text
                          style={[
                            styles.stripAppName,
                            workshopTheme.darkBottom && styles.lightText,
                          ]}
                          numberOfLines={1}
                        >
                          Your Path · Atölye
                        </Text>
                        <Text
                          style={[
                            styles.stripSubline,
                            workshopTheme.darkBottom && styles.lightTextSoft,
                          ]}
                          numberOfLines={1}
                        >
                          {poster?.metaSubline || "Yerini hemen ayırt"}
                        </Text>
                      </View>
                    </View>

                    {activeStory.actionEventId ? (
                      <Pressable
                        testID="story-event-cta"
                        accessibilityRole="button"
                        onPress={() => {
                          const targetId = activeStory.actionEventId!;
                          onClose();
                          onNavigateToEvent(targetId);
                        }}
                        style={({ pressed }) => [
                          styles.stripOpenPill,
                          workshopTheme.darkBottom &&
                            styles.stripOpenPillFrosted,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.stripOpenText,
                            workshopTheme.darkBottom && styles.lightText,
                          ]}
                        >
                          İncele
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : isMascotBuddy ? (
              <View style={styles.mascotBottomBar}>
                <Text style={styles.mascotBottomNote}>
                  {activeStory.caption}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleNext}
                  style={({ pressed }) => [
                    styles.mascotNextBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.mascotNextText}>
                    {currentIndex < stories.length - 1 ? "Sonraki" : "Kapat"}
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color={colors.powderedLime}
                  />
                </Pressable>
              </View>
            ) : (
              <View style={styles.captionCard}>
                {activeStory.caption ? (
                  <Text style={styles.captionText}>{activeStory.caption}</Text>
                ) : null}

                {activeStory.actionEventId ? (
                  <Pressable
                    testID="story-event-cta"
                    accessibilityRole="button"
                    onPress={() => {
                      const targetId = activeStory.actionEventId!;
                      onClose();
                      onNavigateToEvent(targetId);
                    }}
                    style={({ pressed }) => [
                      styles.eventCtaButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.eventCtaLabel}>Etkinliği İncele</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color={colors.navy}
                    />
                  </Pressable>
                ) : null}
              </View>
            )}
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  outerBackdrop: {
    flex: 1,
    backgroundColor: "#00015E",
    alignItems: "center",
    justifyContent: "center",
  },
  storyFrame: {
    overflow: "hidden",
    justifyContent: "space-between",
  },
  topScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 140,
    backgroundColor: "rgba(13, 16, 66, 0.38)",
  },
  bottomScrim: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
    backgroundColor: "rgba(13, 16, 66, 0.54)",
  },
  tapZones: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row",
    zIndex: 1,
  },
  tapZoneLeft: {
    flex: 1,
  },
  tapZoneRight: {
    flex: 2,
  },
  topChrome: {
    paddingHorizontal: spacing.md + 2,
    paddingTop: spacing.xs,
    zIndex: 3,
  },
  progressRow: {
    flexDirection: "row",
    gap: 5,
    marginBottom: spacing.sm + 2,
  },
  progressTrack: {
    flex: 1,
    height: 3.5,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    overflow: "hidden",
  },
  progressTrackLight: {
    backgroundColor: "rgba(13, 16, 66, 0.16)",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.pill,
  },
  progressFillLight: {
    backgroundColor: colors.inkPrimary,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  miniAvatarWrap: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: "rgba(13, 16, 66, 0.25)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  miniAvatarWrapLight: {
    backgroundColor: "#FFFFFF",
    borderColor: "rgba(13, 16, 66, 0.14)",
  },
  storyHeaderTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 13.5,
    color: "#FFFFFF",
  },
  storyHeaderTitleLight: {
    color: colors.inkPrimary,
  },
  storyHeaderSubtitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: "rgba(255, 255, 255, 0.86)",
  },
  storyHeaderSubtitleLight: {
    color: colors.inkSecondary,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: "rgba(13, 16, 66, 0.34)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonLight: {
    backgroundColor: "rgba(13, 16, 66, 0.55)",
  },
  // 3. Foto Üst Sol Rozet
  posterStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  posterStatusBadgeDark: {
    backgroundColor: "rgba(13, 16, 66, 0.78)",
  },
  posterStatusBadgeLight: {
    backgroundColor: "rgba(255, 255, 255, 0.86)",
  },
  posterStatusText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    letterSpacing: 0.9,
  },
  posterStatusTextDark: {
    color: "#FFFFFF",
  },
  posterStatusTextLight: {
    color: colors.inkPrimary,
  },
  // 2. Foto Maskot Sahnesi
  mascotBuddyStage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    zIndex: 2,
  },
  speechBubble: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 4,
    maxWidth: 310,
    position: "relative",
    ...shadows.soft,
  },
  speechEyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: colors.blueRaspberry,
    marginBottom: 6,
  },
  speechBody: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 23,
    color: colors.inkPrimary,
  },
  speechTail: {
    position: "absolute",
    bottom: -8,
    alignSelf: "center",
    width: 18,
    height: 18,
    backgroundColor: "#FFFFFF",
    transform: [{ rotate: "45deg" }],
    borderRadius: 3,
  },
  mascotBottomBar: {
    backgroundColor: "rgba(255, 255, 255, 0.86)",
    borderRadius: 22,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.soft,
  },
  mascotBottomNote: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSecondary,
  },
  mascotNextBtn: {
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  mascotNextText: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.powderedLime,
  },
  // 3. Foto Etkinlik Poster Sahnesi
  fullPosterImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  eventPosterArtStage: {
    flex: 1,
    zIndex: 2,
  },
  eventPosterFooterWrap: {
    position: "relative",
    marginHorizontal: -spacing.md - 2,
    marginBottom: -spacing.md - 2,
  },
  storyBottomFade: {
    position: "absolute",
    top: -48,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  eventPosterFooter: {
    position: "relative",
    zIndex: 2,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: 6,
  },
  lightText: {
    color: "#FFFFFF",
  },
  lightTextSoft: {
    color: "rgba(255, 255, 255, 0.9)",
  },
  lightTextMuted: {
    color: "rgba(255, 255, 255, 0.8)",
    opacity: 1,
  },
  eventPosterBottomStripDark: {
    borderTopColor: "rgba(255, 255, 255, 0.24)",
  },
  stripOpenPillFrosted: {
    backgroundColor: "rgba(255, 255, 255, 0.28)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.55)",
  },
  eventPosterEyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: colors.navy,
    opacity: 0.72,
  },
  eventPosterTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.inkPrimary,
  },
  eventPosterCaption: {
    fontFamily: fonts.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSecondary,
    marginBottom: 6,
  },
  eventPosterBottomStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(13, 16, 66, 0.1)",
  },
  stripLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  stripIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  stripMeta: {
    flex: 1,
  },
  stripAppName: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.inkPrimary,
  },
  stripSubline: {
    fontFamily: fonts.sansMedium,
    fontSize: 11.5,
    color: colors.inkSecondary,
  },
  stripOpenPill: {
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  stripOpenText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    color: colors.powderedLime,
  },
  bottomChrome: {
    paddingHorizontal: spacing.md + 2,
    paddingBottom: spacing.md + 2,
    zIndex: 3,
  },
  captionCard: {
    backgroundColor: "rgba(13, 16, 66, 0.84)",
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  captionText: {
    fontFamily: fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  eventCtaButton: {
    backgroundColor: colors.powderedLime,
    borderRadius: radii.pill,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  eventCtaLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 14,
    color: colors.navy,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.98 }],
  },
});
