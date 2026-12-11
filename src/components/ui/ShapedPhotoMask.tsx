import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { CachedImage } from "@/components/ui/CachedImage";

export type PhotoMaskShape = "clover" | "scallop" | "hexagon" | "squircle";

interface ShapedPhotoMaskProps {
  uri: string | null | undefined;
  shape: PhotoMaskShape;
  /** Kartın arka plan rengi — dış maske bu renkle doldurulur */
  maskColor: string;
  size?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * 100×100 viewBox içinde `evenodd` kuralıyla ortası oyulmuş eğlenceli geometrik
 * çerçeve yolları (Google Labs / Image 1 kart estetiği).
 * Alt katmanda `expo-image` bellek+disk önbelleği tam çalışmaya devam eder.
 */
function getMaskPath(shape: PhotoMaskShape): string {
  const outer = "M-1 -1 H101 V101 H-1 Z ";

  switch (shape) {
    case "clover":
      // 4 yapraklı yumuşak yonca / bulut kesimi (GenChess / AI Mode stili)
      return (
        outer +
        "M50 8 C66 2, 86 10, 86 28 C96 40, 96 60, 86 72 C86 90, 66 98, 50 92 C34 98, 14 90, 14 72 C4 60, 4 40, 14 28 C14 10, 34 2, 50 8 Z"
      );

    case "scallop":
      // 8 dalgalı çiçek / mühür kesimi (Sparkify / Flow / Daily Listen stili)
      return (
        outer +
        "M50 4 C58 4, 62 11, 70 11 C78 11, 84 18, 84 26 C84 34, 94 38, 94 48 C94 58, 86 64, 86 72 C86 82, 78 88, 70 88 C62 88, 58 96, 50 96 C42 96, 38 88, 30 88 C22 88, 14 82, 14 72 C14 64, 6 58, 6 48 C6 38, 16 34, 16 26 C16 18, 22 11, 30 11 C38 11, 42 4, 50 4 Z"
      );

    case "hexagon":
      // Yuvarlatılmış yumuşak altıgen (Career Dreamer / Jules stili)
      return (
        outer +
        "M42 7 Q50 3 58 7 L86 23 Q94 28 94 37 L94 63 Q94 72 86 77 L58 93 Q50 97 42 93 L14 77 Q6 72 6 63 L6 37 Q6 28 14 23 Z"
      );

    case "squircle":
    default:
      // Büyük yumuşak süper-yuvarlak pencere (Whisk / GenType / Image 2 stili)
      return (
        outer +
        "M26 6 H74 Q94 6 94 26 V74 Q94 94 74 94 H26 Q6 94 6 74 V26 Q6 6 26 6 Z"
      );
  }
}

export function ShapedPhotoMask({
  uri,
  shape,
  maskColor,
  size = 136,
  accessibilityLabel,
  style,
}: ShapedPhotoMaskProps) {
  const path = getMaskPath(shape);

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <CachedImage
        uri={uri}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessibilityLabel={accessibilityLabel}
      />
      <Svg
        pointerEvents="none"
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={StyleSheet.absoluteFill}
      >
        <Path d={path} fill={maskColor} fillRule="evenodd" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    position: "relative",
  },
});
