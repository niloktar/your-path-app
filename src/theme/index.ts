import { Platform } from "react-native";

/**
 * Your Path Social Club — Dream Pop Pastel & Lacivert Renk Paleti
 * - Night Skies (Lacivert):  #000181
 * - Blue Raspberry:          #006EE9
 * - Sunny Skies:             #83E7FF
 * - Powdered Lime:           #D0FFA4
 * - Violet / Lavender:       #E8A0FF
 * - Butter Cream:            #FFF09B
 */

export const colors = {
  // Temiz Krem-Beyaz & Buz Mavisi Yüzeyler (Şeftali/Turuncu yok)
  bgCanvas: "#FAFAF4",
  bgPeach: "#F6F7FF",
  bgPaper: "#FFFFFF",
  bgSand: "#EFF5FF",
  bgSandDeep: "#DCEBFF",
  bgOverlay: "rgba(0, 1, 80, 0.56)",

  // Ana Hayal Paleti
  navy: "#000181",
  navyDark: "#00015E",
  blueRaspberry: "#006EE9",
  blueRaspberryDark: "#0056BC",
  sunnySkies: "#83E7FF",
  sunnySkiesSoft: "#DCF7FF",
  powderedLime: "#D0FFA4",
  powderedLimeSoft: "#EAFFD6",
  violet: "#E8A0FF",
  violetSoft: "#F7E3FF",
  lavender: "#8A76F5",
  butterYellow: "#FFF09B",

  // Eski bileşen tokenları için uyumlu eşlemeler (tamamen yeni palete yönlendirildi)
  green: "#000181",
  greenDark: "#00015E",
  greenSoft: "#D0FFA4",

  purple: "#006EE9",
  purpleDark: "#000181",
  purpleSoft: "#F3DDFF",

  orange: "#006EE9",
  orangeDark: "#000181",
  orangeSoft: "#DCF7FF",
  orangeBorder: "#83E7FF",

  pink: "#E8A0FF",
  pinkSoft: "#F5D6FF",
  pinkLight: "#FAF0FF",
  raspberry: "#000181",

  yellow: "#D0FFA4",
  yellowSoft: "#FFF3B0",

  sky: "#83E7FF",
  skySoft: "#DCF7FF",
  cobalt: "#000181",

  terracotta: "#006EE9",
  terracottaDark: "#000181",
  terracottaLight: "#83E7FF",
  terracottaSoft: "#E6F4FF",
  terracottaBorder: "#9AD0FF",

  // Mürekkep & Metin tonları (Lacivert tabanlı yüksek okunurluk)
  inkPrimary: "#0D1042",
  inkSecondary: "#404572",
  inkMuted: "#747AA3",
  inkOnAccent: "#FFFFFF",

  // Çizgiler & Sınırlar
  borderHairline: "#E1E6F5",
  borderStrong: "#C3CCE8",
  borderFocus: "#006EE9",

  // Durum renkleri
  sage: "#168049",
  sageSoft: "#D0FFA4",
  brass: "#006EE9",
  brassSoft: "#FFF3B0",

  error: "#D6335C",
  errorSoft: "#FFE6EE",
  warning: "#B87A00",
  warningSoft: "#FFF5CC",
} as const;

export const fonts = {
  displayBold: "Fredoka_700Bold",
  displaySemiBold: "Fredoka_600SemiBold",
  displayMedium: "Fredoka_500Medium",

  posterSerif: "Fraunces_700Bold_Italic",
  posterSerifRegular: "Fraunces_700Bold",

  serifRegular: "Fredoka_500Medium",
  serifMedium: "Fredoka_500Medium",
  serifSemiBold: "Fredoka_600SemiBold",
  serifBold: "Fredoka_700Bold",
  serifItalic: "Fraunces_700Bold_Italic",

  sansRegular: "PlusJakartaSans_400Regular",
  sansMedium: "PlusJakartaSans_500Medium",
  sansSemiBold: "PlusJakartaSans_600SemiBold",
  sansBold: "PlusJakartaSans_700Bold",
} as const;

export const typography = {
  display: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.3,
    color: colors.inkPrimary,
  },
  h1: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.2,
    color: colors.inkPrimary,
  },
  h2: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.inkPrimary,
  },
  h3: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.inkPrimary,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    textTransform: "uppercase" as const,
    color: colors.blueRaspberry,
  },
  body: {
    fontFamily: fonts.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.inkSecondary,
  },
  bodyMedium: {
    fontFamily: fonts.sansMedium,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.inkPrimary,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkPrimary,
  },
  caption: {
    fontFamily: fonts.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkMuted,
  },
  button: {
    fontFamily: fonts.sansBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 44,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const shadows = {
  soft: Platform.select({
    ios: {
      shadowColor: "#000181",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: "0px 8px 22px rgba(0, 1, 129, 0.08)",
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: "#000181",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
    },
    android: {
      elevation: 6,
    },
    default: {
      boxShadow: "0px 12px 28px rgba(0, 1, 129, 0.18)",
    },
  }),
} as const;

export const theme = {
  colors,
  fonts,
  typography,
  spacing,
  radii,
  shadows,
} as const;
