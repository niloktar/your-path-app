import React from "react";
import { type ImageSourcePropType } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export type WorkshopArtKey =
  | "mulled-wine-candle"
  | "tarot-vitray"
  | "vision-board"
  | "papyrus-portrait";

/**
 * Her atölye türüne özel çizgisiz, pastel tenli, modern editoryal karakter posterleri
 * (Gönderilen referans görseldeki 3 editoryal posterin birebir stilinde).
 */
export const WORKSHOP_POSTER_IMAGES: Record<WorkshopArtKey, ImageSourcePropType> = {
  "mulled-wine-candle": require("../../../assets/workshops/mulled-wine-candle.jpg"),
  "tarot-vitray": require("../../../assets/workshops/tarot-vitray.jpg"),
  "vision-board": require("../../../assets/workshops/vision-board.jpg"),
  "papyrus-portrait": require("../../../assets/workshops/papyrus-portrait.jpg"),
};

export interface WorkshopPosterTheme {
  artKey: WorkshopArtKey;
  eyebrow: string;
  badgeText: string;
  badgeDark: boolean;
  /** Alt tipografi alanı koyu zemin üzerinde mi (3. referans kart stili) */
  darkBottom: boolean;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  blobTintA: string;
  blobTintB: string;
  iconBg: string;
  iconAccent: string;
}

export const WORKSHOP_POSTER_THEMES: Record<WorkshopArtKey, WorkshopPosterTheme> = {
  "mulled-wine-candle": {
    artKey: "mulled-wine-candle",
    eyebrow: "KIŞ ÖZEL ATÖLYE",
    badgeText: "KONTENJAN AÇIK",
    badgeDark: true,
    darkBottom: false,
    gradStart: "#FFE96B",
    gradMid: "#FFE8F8",
    gradEnd: "#F5C6FF",
    blobTintA: "#FFF494",
    blobTintB: "#E8A0FF",
    iconBg: "#1D42B8",
    iconAccent: "#D6FC8E",
  },
  "tarot-vitray": {
    artKey: "tarot-vitray",
    eyebrow: "YENİ SEZON",
    badgeText: "YENİ ATÖLYE",
    badgeDark: true,
    darkBottom: false,
    gradStart: "#DCF0FF",
    gradMid: "#EEF5FF",
    gradEnd: "#E0E6FF",
    blobTintA: "#95D8FF",
    blobTintB: "#E8A0FF",
    iconBg: "#000181",
    iconAccent: "#83E7FF",
  },
  "vision-board": {
    artKey: "vision-board",
    eyebrow: "YENİ YIL RİTÜELİ",
    badgeText: "POPÜLER",
    badgeDark: false,
    darkBottom: true,
    gradStart: "#96FFB8",
    gradMid: "#FFD4F8",
    gradEnd: "#7C82BA",
    blobTintA: "#D0FFA4",
    blobTintB: "#7C82BA",
    iconBg: "#4B3BFF",
    iconAccent: "#FFF09B",
  },
  "papyrus-portrait": {
    artKey: "papyrus-portrait",
    eyebrow: "SANAT BULUŞMASI",
    badgeText: "SINIRLI YER",
    badgeDark: true,
    darkBottom: false,
    gradStart: "#B5EEFF",
    gradMid: "#F2E4FF",
    gradEnd: "#E3F2FF",
    blobTintA: "#83E7FF",
    blobTintB: "#E8A0FF",
    iconBg: "#006EE9",
    iconAccent: "#D6FC8E",
  },
};

export function resolveWorkshopArtKey(
  eventIdOrTitle?: string | null,
  fallbackIndex = 0
): WorkshopArtKey {
  const s = (eventIdOrTitle ?? "").toLowerCase();
  if (s.includes("sarap") || s.includes("mum") || s.includes("mulled")) {
    return "mulled-wine-candle";
  }
  if (s.includes("tarot") || s.includes("vitray")) {
    return "tarot-vitray";
  }
  if (s.includes("vision") || s.includes("board") || s.includes("pano")) {
    return "vision-board";
  }
  if (s.includes("papir") || s.includes("portre")) {
    return "papyrus-portrait";
  }
  const order: WorkshopArtKey[] = [
    "mulled-wine-candle",
    "tarot-vitray",
    "vision-board",
    "papyrus-portrait",
  ];
  return order[Math.abs(fallbackIndex) % order.length];
}

/**
 * Poster alt tipografi okunabilirliği için yumuşak şeffaf geçiş katmanı.
 */
export function PosterBottomFade({
  darkBottom,
  idSuffix,
}: {
  darkBottom: boolean;
  idSuffix: string;
}) {
  const safeId = idSuffix.replace(/[^a-zA-Z0-9_-]/g, "");
  const fadeColor = darkBottom ? "#3F4178" : "#FFFFFF";
  const midOpacity = darkBottom ? "0.62" : "0.52";
  const endOpacity = darkBottom ? "0.92" : "0.86";

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 320 220"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0 }}
    >
      <Defs>
        <LinearGradient id={`fade_${safeId}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={fadeColor} stopOpacity="0" />
          <Stop offset="42%" stopColor={fadeColor} stopOpacity={midOpacity} />
          <Stop offset="100%" stopColor={fadeColor} stopOpacity={endOpacity} />
        </LinearGradient>
      </Defs>
      <Rect width="320" height="220" fill={`url(#fade_${safeId})`} />
    </Svg>
  );
}

export function PosterGradientBackdrop({
  theme,
  idSuffix,
}: {
  theme: WorkshopPosterTheme;
  idSuffix: string;
}) {
  const safeId = idSuffix.replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 320 440"
      preserveAspectRatio="none"
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <Defs>
        <LinearGradient id={`bg_${safeId}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor={theme.gradStart} />
          <Stop offset="52%" stopColor={theme.gradMid} />
          <Stop offset="100%" stopColor={theme.gradEnd} />
        </LinearGradient>
        <RadialGradient id={`blobA_${safeId}`} cx="20%" cy="18%" r="55%">
          <Stop offset="0%" stopColor={theme.blobTintA} stopOpacity="0.85" />
          <Stop offset="100%" stopColor={theme.blobTintA} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="320" height="440" fill={`url(#bg_${safeId})`} />
      <Rect width="320" height="440" fill={`url(#blobA_${safeId})`} />
    </Svg>
  );
}
