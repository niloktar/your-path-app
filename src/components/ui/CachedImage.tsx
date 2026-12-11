import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import {
  Image as ExpoImage,
  type ImageContentFit,
  type ImageStyle,
} from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme";

interface CachedImageProps {
  uri: string | null | undefined;
  style?: StyleProp<ImageStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  transition?: number;
  accessibilityLabel?: string;
}

/**
 * `expo-image` tabanlı bellek + disk önbellekli (memory-disk) görsel bileşeni.
 * Cloudflare R2 CDN URL'leri için yüksek performanslı yükleme sağlar.
 */
export function CachedImage({
  uri,
  style,
  fallbackStyle,
  contentFit = "cover",
  transition = 240,
  accessibilityLabel,
}: CachedImageProps) {
  if (!uri) {
    return (
      <View style={[styles.fallback, style as StyleProp<ViewStyle>, fallbackStyle]}>
        <Ionicons name="image-outline" size={22} color={colors.inkMuted} />
      </View>
    );
  }

  return (
    <ExpoImage
      source={{ uri }}
      style={[styles.base, style]}
      contentFit={contentFit}
      cachePolicy="memory-disk"
      transition={transition}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.bgSand,
  },
  fallback: {
    backgroundColor: colors.bgSand,
    alignItems: "center",
    justifyContent: "center",
  },
});
