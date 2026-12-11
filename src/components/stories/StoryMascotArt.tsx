import React from "react";
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
} from "react-native-svg";

export type StoryMascotId =
  | "dopamine-blue"
  | "serotonin-yellow"
  | "endorphine-lavender"
  | "oxytocine-pink";

export interface StoryMascotTheme {
  bg: string;
  accent: string;
  ring: string;
  name: string;
}

export const STORY_MASCOT_THEMES: Record<StoryMascotId, StoryMascotTheme> = {
  "dopamine-blue": {
    bg: "#D8F6FF",
    accent: "#7CCBFF",
    ring: "#006EE9",
    name: "İlham",
  },
  "serotonin-yellow": {
    bg: "#FFFBE0",
    accent: "#FFE76B",
    ring: "#000181",
    name: "Seri",
  },
  "endorphine-lavender": {
    bg: "#EFE7FF",
    accent: "#A49CFF",
    ring: "#7B61FF",
    name: "Ritim",
  },
  "oxytocine-pink": {
    bg: "#FFECF4",
    accent: "#FFA6CE",
    ring: "#E8A0FF",
    name: "Mola",
  },
};

/**
 * 2. referans görseldeki (Dopamine / Serotonin / Endorphine / Oxytocine)
 * tatlı, yumuşak pastel maskot karakterler — hem story balonlarında hem tam ekran
 * konuşma balonlu maskot story'lerinde kullanılır.
 */
export function StoryMascotArt({
  mascotId,
  size = 160,
  showFloatingProps = false,
}: {
  mascotId: StoryMascotId;
  size?: number;
  showFloatingProps?: boolean;
}) {
  switch (mascotId) {
    case "dopamine-blue":
      // Gözlüklü gökyüzü mavisi tatlı karakter (2. foto "Dopamine")
      return (
        <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
          {showFloatingProps ? (
            <G>
              {/* Üst sağda ampul */}
              <Circle cx={142} cy={30} r={10} fill="#FFE970" />
              <Rect x={138} y={39} width={8} height={5} rx={2} fill="#8FA3C8" />
              <Line x1={142} y1={14} x2={142} y2={18} stroke="#FFE047" strokeWidth={2} strokeLinecap="round" />
              <Line x1={156} y1={24} x2={160} y2={22} stroke="#FFE047" strokeWidth={2} strokeLinecap="round" />
              {/* Üst solda açık kitap */}
              <Path
                d="M20 44 Q32 38 40 44 L40 60 Q32 54 20 60 Z"
                fill="#FFFFFF"
                stroke="#0D1042"
                strokeWidth={1.6}
              />
              <Path
                d="M40 44 Q48 38 60 44 L60 60 Q48 54 40 60 Z"
                fill="#E8F4FF"
                stroke="#0D1042"
                strokeWidth={1.6}
              />
            </G>
          ) : null}

          {/* Bacaklar */}
          <Path d="M74 134 L74 166" stroke="#7CCBFF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M106 134 L106 166" stroke="#7CCBFF" strokeWidth={13} strokeLinecap="round" />
          {/* Kollar (el sallayan) */}
          <Path d="M56 108 C36 106, 26 94, 24 84" stroke="#7CCBFF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M124 108 C144 104, 152 92, 156 80" stroke="#7CCBFF" strokeWidth={13} strokeLinecap="round" />
          {/* Gövde + üstte iki tatlı kulak/tutam */}
          <Ellipse cx={82} cy={62} rx={11} ry={19} transform="rotate(-12 82 62)" fill="#7CCBFF" />
          <Ellipse cx={102} cy={63} rx={10} ry={17} transform="rotate(14 102 63)" fill="#7CCBFF" />
          <Rect x={52} y={70} width={76} height={74} rx={34} fill="#7CCBFF" />

          {/* Yuvarlak gözlük (referans 2. foto) */}
          <Circle cx={74} cy={100} r={14} fill="rgba(255,255,255,0.45)" stroke="#0D1042" strokeWidth={2.4} />
          <Circle cx={106} cy={100} r={14} fill="rgba(255,255,255,0.45)" stroke="#0D1042" strokeWidth={2.4} />
          <Line x1={88} y1={100} x2={92} y2={100} stroke="#0D1042" strokeWidth={2.4} />
          {/* Gözler & gülümseme */}
          <Circle cx={74} cy={100} r={3} fill="#0D1042" />
          <Circle cx={106} cy={100} r={3} fill="#0D1042" />
          <Path d="M84 115 Q90 121 96 115" stroke="#0D1042" strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      );

    case "serotonin-yellow":
      // Güneş sarısı neşeli karakter (2. foto "Serotonin")
      return (
        <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
          {showFloatingProps ? (
            <G>
              {/* Yüzen kalp & yıldız */}
              <Path
                d="M138 30 C138 23, 148 23, 148 30 C148 37, 138 43, 138 43 C138 43, 128 37, 128 30 C128 23, 138 23, 138 30 Z"
                fill="#FF8CC6"
              />
              <Path
                d="M34 32 L36.5 38 L43 40 L36.5 42 L34 48 L31.5 42 L25 40 L31.5 38 Z"
                fill="#7B61FF"
              />
            </G>
          ) : null}

          {/* Zıplayan bacaklar */}
          <Path d="M76 132 L66 164" stroke="#FFE666" strokeWidth={13} strokeLinecap="round" />
          <Path d="M104 132 L114 164" stroke="#FFE666" strokeWidth={13} strokeLinecap="round" />
          {/* Açık neşeli kollar */}
          <Path d="M56 106 C36 98, 26 86, 22 72" stroke="#FFE666" strokeWidth={13} strokeLinecap="round" />
          <Path d="M124 106 C144 98, 154 86, 158 72" stroke="#FFE666" strokeWidth={13} strokeLinecap="round" />
          {/* Pofuduk sarı bulut/kulaklı gövde */}
          <Circle cx={74} cy={68} r={18} fill="#FFE666" />
          <Circle cx={106} cy={68} r={18} fill="#FFE666" />
          <Ellipse cx={90} cy={104} rx={39} ry={37} fill="#FFE666" />

          {/* Kocaman neşeli gözler & gülüş */}
          <Circle cx={76} cy={98} r={3.6} fill="#0D1042" />
          <Circle cx={104} cy={98} r={3.6} fill="#0D1042" />
          <Ellipse cx={67} cy={106} rx={5.5} ry={3.2} fill="#FFB3D9" opacity={0.85} />
          <Ellipse cx={113} cy={106} rx={5.5} ry={3.2} fill="#FFB3D9" opacity={0.85} />
          <Path d="M81 107 Q90 120 99 107 Z" fill="#0D1042" />
        </Svg>
      );

    case "endorphine-lavender":
      // Saç bantlı lila enerjik karakter (2. foto "Endorphine")
      return (
        <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
          {showFloatingProps ? (
            <G>
              {/* Yüzen yıldız & nota */}
              <Path
                d="M142 26 L145 33 L152 36 L145 39 L142 46 L139 39 L132 36 L139 33 Z"
                fill="#D6FC8E"
                stroke="#0D1042"
                strokeWidth={1.2}
              />
              <Circle cx={34} cy={38} r={8} fill="#83E7FF" />
            </G>
          ) : null}

          {/* Bacaklar */}
          <Path d="M74 134 L72 166" stroke="#9F96FF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M106 134 L108 166" stroke="#9F96FF" strokeWidth={13} strokeLinecap="round" />
          {/* Kollar */}
          <Path d="M54 106 C36 96, 26 84, 24 72" stroke="#9F96FF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M126 106 C144 96, 154 84, 156 72" stroke="#9F96FF" strokeWidth={13} strokeLinecap="round" />

          {/* Tavşan-bulut kulaklar + lila gövde */}
          <Ellipse cx={77} cy={58} rx={10} ry={20} transform="rotate(-10 77 58)" fill="#9F96FF" />
          <Ellipse cx={103} cy={58} rx={10} ry={20} transform="rotate(10 103 58)" fill="#9F96FF" />
          <Rect x={52} y={70} width={76} height={74} rx={32} fill="#9F96FF" />

          {/* Spor/Atölye saç bandı (Beyaz + Lacivert çizgi) */}
          <Rect x={52} y={82} width={76} height={11} rx={5} fill="#FFFFFF" />
          <Line x1={55} y1={87.5} x2={125} y2={87.5} stroke="#0D1042" strokeWidth={2} />

          {/* Gözler & neşeli gülüş */}
          <Circle cx={76} cy={106} r={3.4} fill="#0D1042" />
          <Circle cx={104} cy={106} r={3.4} fill="#0D1042" />
          <Path d="M84 115 Q90 122 96 115" stroke="#0D1042" strokeWidth={2.4} strokeLinecap="round" />
          <Circle cx={66} cy={112} r={4} fill="#E8A0FF" />
          <Circle cx={114} cy={112} r={4} fill="#E8A0FF" />
        </Svg>
      );

    case "oxytocine-pink":
    default:
      // Pastel pembe kalp-bulut dingin karakter (2. foto "Oxytocine")
      return (
        <Svg width={size} height={size} viewBox="0 0 180 180" fill="none">
          {showFloatingProps ? (
            <G>
              {/* Uyku bandı / hilal ay */}
              <Path
                d="M144 24 C135 28, 134 40, 144 44 C132 46, 126 36, 130 26 C133 20, 140 20, 144 24 Z"
                fill="#A49CFF"
              />
              <Path
                d="M36 32 L38 37 L43 39 L38 41 L36 46 L34 41 L29 39 L34 37 Z"
                fill="#FF8CC6"
              />
            </G>
          ) : null}

          {/* Bacaklar */}
          <Path d="M76 136 L74 166" stroke="#FFA3CF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M104 136 L106 166" stroke="#FFA3CF" strokeWidth={13} strokeLinecap="round" />
          {/* Yumuşak kollar */}
          <Path d="M52 108 C32 114, 24 104, 22 94" stroke="#FFA3CF" strokeWidth={13} strokeLinecap="round" />
          <Path d="M128 104 C146 92, 152 78, 148 64" stroke="#FFA3CF" strokeWidth={13} strokeLinecap="round" />

          {/* Yumuşak kalp-yastık gövde */}
          <Path
            d="M90 80 C82 62, 48 62, 48 96 C48 124, 72 142, 90 146 C108 142, 132 124, 132 96 C132 62, 98 62, 90 80 Z"
            fill="#FFA3CF"
          />

          {/* Huzurlu kapalı gözler ve tatlı gülümseme */}
          <Path d="M70 100 Q75 105 80 100" stroke="#0D1042" strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M100 100 Q105 105 110 100" stroke="#0D1042" strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M85 110 Q90 115 95 110" stroke="#0D1042" strokeWidth={2.3} strokeLinecap="round" />
          <Circle cx={64} cy={108} r={4.2} fill="#FF7AB8" opacity={0.6} />
          <Circle cx={116} cy={108} r={4.2} fill="#FF7AB8" opacity={0.6} />
        </Svg>
      );
  }
}
