import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
  Polygon,
  Rect,
} from "react-native-svg";

export type MysticBadgeVariant =
  | "powerful-hand"
  | "starter-rainbow"
  | "mystic-eye"
  | "daisy-bloom"
  | "dream-clouds"
  | "spiral-crown";

export interface ShowcaseBadgeSpec {
  id: string;
  variant: MysticBadgeVariant;
  shape: "arch" | "circle";
  title: string;
  subtitle: string;
  unlockRule: string;
}

export const BADGE_SHOWCASE_CATALOG: ShowcaseBadgeSpec[] = [
  {
    id: "starter",
    variant: "starter-rainbow",
    shape: "arch",
    title: "İlk Adım",
    subtitle: "İlk atölyene katılarak kulüp çemberine girdin!",
    unlockRule: "1. etkinliğe check-in yaparak açılır.",
  },
  {
    id: "powerful",
    variant: "powerful-hand",
    shape: "arch",
    title: "Ritüel Gücü",
    subtitle: "Günün kartını açtın ve kulüp enerjisini yakaladın!",
    unlockRule: "Günün Kartı ritüelini tamamlayarak açılır.",
  },
  {
    id: "level-up",
    variant: "mystic-eye",
    shape: "circle",
    title: "İz Sürücü",
    subtitle: "2. Halka açıldı · 1.2x puan çarpanı seninle!",
    unlockRule: "3 atölyeye katılarak 2. Halkaya ulaşınca açılır.",
  },
  {
    id: "combo",
    variant: "daisy-bloom",
    shape: "circle",
    title: "Atölye Ruhu",
    subtitle: "6 atölye ile 3. Halka ve 24 saat erken kayıt ayrıcalığı!",
    unlockRule: "6 atölyeye katılarak 3. Halkaya ulaşınca açılır.",
  },
  {
    id: "master",
    variant: "dream-clouds",
    shape: "circle",
    title: "Çember Dostu",
    subtitle: "Arkadaşını kulübe davet ederek çemberi büyüttün!",
    unlockRule: "Davet ettiğin bir arkadaşın ilk atölyesine katılınca açılır.",
  },
  {
    id: "disciplined",
    variant: "spiral-crown",
    shape: "circle",
    title: "Yolun Kendisi",
    subtitle: "9+ atölye ile en yüksek halka ve 1.5x puan çarpanı!",
    unlockRule: "9 atölyeye katılarak 4. Halkaya ulaşınca açılır.",
  },
];

const ALL_VARIANTS: MysticBadgeVariant[] = [
  "starter-rainbow",
  "powerful-hand",
  "mystic-eye",
  "daisy-bloom",
  "dream-clouds",
  "spiral-crown",
];

export function getBadgeVariantForStep(step: number): MysticBadgeVariant {
  return ALL_VARIANTS[Math.max(0, step - 1) % ALL_VARIANTS.length];
}

interface MysticBadgeArtProps {
  variant: MysticBadgeVariant;
  shape?: "arch" | "circle";
  size?: number;
  locked?: boolean;
  showWhiteBorder?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * 2. referans görseldeki kemer (arch) ve daire (circle) kozmik-pop rozet illüstrasyonları.
 */
export function MysticBadgeArt({
  variant,
  shape = variant === "powerful-hand" || variant === "starter-rainbow"
    ? "arch"
    : "circle",
  size = 136,
  locked = false,
  showWhiteBorder = false,
  style,
}: MysticBadgeArtProps) {
  const clipId = `clip_${variant}_${shape}_${size}`;
  const isArch = shape === "arch";

  const archPath =
    "M8 94 L8 46 C8 22, 26 6, 50 6 C74 6, 92 22, 92 46 L92 94 Z";

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          opacity: locked ? 0.34 : 1,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <ClipPath id={clipId}>
            {isArch ? (
              <Path d={archPath} />
            ) : (
              <Circle cx={50} cy={50} r={44} />
            )}
          </ClipPath>
        </Defs>

        {/* Beyaz sticker dış çerçeve (Mavi Unlock Modal için) */}
        {showWhiteBorder ? (
          isArch ? (
            <Path
              d={archPath}
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth={8}
              strokeLinejoin="round"
            />
          ) : (
            <Circle
              cx={50}
              cy={50}
              r={46}
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth={4}
            />
          )
        ) : null}

        <G clipPath={`url(#${clipId})`}>
          {/* 1. POWERFUL HAND — Referans Sol & Sağ Üst Rozet */}
          {variant === "powerful-hand" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#FFE999" />
              {/* Gökkuşağı ışın dilimleri */}
              <Path d="M50 72 L0 10 L35 0 Z" fill="#FF7B6B" />
              <Path d="M50 72 L35 0 L68 0 Z" fill="#FF98C8" />
              <Path d="M50 72 L68 0 L100 18 Z" fill="#83E7FF" />
              <Path d="M50 72 L100 18 L100 68 Z" fill="#9E94FF" />
              <Path d="M50 72 L0 10 L0 68 Z" fill="#FFD166" />
              {/* Pembe mistik el */}
              <Path
                d="M36 96 L33 65 L23 44 C21 39, 27 36, 30 41 L38 54 L36 25 C36 20, 43 20, 44 25 L47 47 L51 19 C52 14, 59 15, 59 20 L58 47 L66 26 C68 21, 74 23, 72 28 L66 53 L75 43 C79 39, 84 44, 80 49 L68 68 L66 96 Z"
                fill="#FF67C4"
                stroke="#0D1042"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
              {/* Avuç içindeki yıldızlı gece küresi */}
              <Circle cx={51} cy={66} r={14} fill="#0D1042" />
              <Circle cx={47} cy={62} r={2} fill="#FFFFFF" />
              <Circle cx={56} cy={65} r={1.6} fill="#D0FFA4" />
              <Circle cx={51} cy={72} r={1.5} fill="#83E7FF" />
              <Polygon
                points="55,58 56,61 59,62 56,63 55,66 54,63 51,62 54,61"
                fill="#FFF09B"
              />
              {/* Alt gece bulutları */}
              <Circle cx={20} cy={92} r={14} fill="#0D1042" />
              <Circle cx={82} cy={90} r={15} fill="#0D1042" />
              <Circle cx={24} cy={26} r={4} fill="#FF5A79" />
              <Polygon
                points="77,24 79,29 84,30 79,31 77,36 75,31 70,30 75,29"
                fill="#FFFFFF"
              />
            </G>
          ) : null}

          {/* 2. STARTER RAINBOW — Referans Sol Üst Rozet */}
          {variant === "starter-rainbow" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#FF737D" />
              <Circle cx={26} cy={30} r={14} fill="#FFE066" />
              <Circle cx={76} cy={28} r={18} fill="#E8A0FF" opacity={0.85} />
              {/* Gökkuşağı kemeri */}
              <Path d="M16 86 A34 34 0 0 1 84 86" stroke="#FFE066" strokeWidth={7} fill="none" />
              <Path d="M23 86 A27 27 0 0 1 77 86" stroke="#D0FFA4" strokeWidth={7} fill="none" />
              <Path d="M30 86 A20 20 0 0 1 70 86" stroke="#83E7FF" strokeWidth={7} fill="none" />
              <Path d="M37 86 A13 13 0 0 1 63 86" stroke="#006EE9" strokeWidth={6} fill="none" />
              {/* Alt platform */}
              <Rect x={12} y={82} width={76} height={16} rx={6} fill="#0D1042" />
              <Polygon
                points="50,36 52,42 58,44 52,46 50,52 48,46 42,44 48,42"
                fill="#FFFFFF"
              />
              <Circle cx={68} cy={46} r={3} fill="#D0FFA4" />
            </G>
          ) : null}

          {/* 3. MYSTIC EYE — Referans Orta Sol Rozet */}
          {variant === "mystic-eye" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#83E7FF" />
              <Path d="M10 100 L10 56 C10 30, 26 16, 50 16 C74 16, 90 30, 90 56 L90 100 Z" fill="#4644D6" />
              <Circle cx={50} cy={47} r={22} fill="#000181" stroke="#E8A0FF" strokeWidth={2} />
              {/* Kozmik göz */}
              <Path
                d="M32 47 Q50 32 68 47 Q50 62 32 47 Z"
                fill="#FFFFFF"
              />
              <Circle cx={50} cy={47} r={7.5} fill="#006EE9" />
              <Circle cx={50} cy={47} r={3.5} fill="#0D1042" />
              <Circle cx={52} cy={45} r={1.6} fill="#FFFFFF" />
              {/* Alt ay fazları */}
              <Rect x={0} y={76} width={100} height={24} fill="#FF6B7D" />
              <Circle cx={50} cy={86} r={6} fill="#FFF09B" />
              <Circle cx={30} cy={86} r={5} fill="#FFFFFF" />
              <Circle cx={70} cy={86} r={5} fill="#FFFFFF" />
              <Polygon
                points="50,18 51.5,22 55.5,23.5 51.5,25 50,29 48.5,25 44.5,23.5 48.5,22"
                fill="#D0FFA4"
              />
            </G>
          ) : null}

          {/* 4. DAISY BLOOM — Referans Sağ Alt Rozet */}
          {variant === "daisy-bloom" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#D0FFA4" />
              <Path d="M18 96 L18 46 C18 26, 32 14, 50 14 C68 14, 82 26, 82 46 L82 96 Z" fill="#2A3492" />
              {/* Büyük papatya yaprakları */}
              <G fill="#FFFFFF">
                <Ellipse cx={50} cy={30} rx={7} ry={13} />
                <Ellipse cx={50} cy={66} rx={7} ry={13} />
                <Ellipse cx={32} cy={48} rx={13} ry={7} />
                <Ellipse cx={68} cy={48} rx={13} ry={7} />
                <Circle cx={38} cy={36} r={8.5} />
                <Circle cx={62} cy={36} r={8.5} />
                <Circle cx={38} cy={60} r={8.5} />
                <Circle cx={62} cy={60} r={8.5} />
              </G>
              <Circle cx={50} cy={48} r={11} fill="#FFE04A" stroke="#0D1042" strokeWidth={1.6} />
              <Polygon
                points="24,24 25.5,28 29.5,29 25.5,30.5 24,34 22.5,30.5 18.5,29 22.5,28"
                fill="#E8A0FF"
              />
              <Circle cx={76} cy={78} r={4} fill="#83E7FF" />
            </G>
          ) : null}

          {/* 5. DREAM CLOUDS — Referans Sol Alt Rozet */}
          {variant === "dream-clouds" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#E8A0FF" />
              <Circle cx={50} cy={44} r={24} fill="#FFF09B" />
              {/* Gülümseyen pastel bulut */}
              <G fill="#FFFFFF">
                <Circle cx={32} cy={64} r={16} />
                <Circle cx={50} cy={58} r={19} />
                <Circle cx={69} cy={64} r={16} />
                <Rect x={24} y={64} width={52} height={16} />
              </G>
              <Path d="M40 64 Q43 68 46 64" stroke="#0D1042" strokeWidth={2} fill="none" strokeLinecap="round" />
              <Path d="M54 64 Q57 68 60 64" stroke="#0D1042" strokeWidth={2} fill="none" strokeLinecap="round" />
              <Path d="M47 70 Q50 73 53 70" stroke="#0D1042" strokeWidth={1.8} fill="none" strokeLinecap="round" />
              <Circle cx={24} cy={28} r={4} fill="#D0FFA4" />
              <Circle cx={76} cy={26} r={3.5} fill="#83E7FF" />
            </G>
          ) : null}

          {/* 6. SPIRAL CROWN — En Yüksek Halka Rozeti */}
          {variant === "spiral-crown" ? (
            <G>
              <Rect x={0} y={0} width={100} height={100} fill="#000181" />
              <Circle cx={50} cy={50} r={34} fill="#006EE9" />
              <Circle cx={50} cy={50} r={24} fill="#83E7FF" />
              <Polygon
                points="50,22 57,41 77,42 61,54 66,73 50,62 34,73 39,54 23,42 43,41"
                fill="#D0FFA4"
                stroke="#0D1042"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <Circle cx={50} cy={50} r={5} fill="#E8A0FF" />
            </G>
          ) : null}
        </G>
      </Svg>
    </View>
  );
}
