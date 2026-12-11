import React from "react";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

/**
 * Referans görseldeki lime kartın sağ altında el sallayan neşeli
 * lila-mavi 4 yapraklı maskot karakter (ince siyah kollar/bacaklar & huzurlu gülüş).
 */
export function WavingCloverMascot({ size = 104 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      {/* Sol el sallayan kol */}
      <Path
        d="M34 56 C18 52, 12 40, 12 32"
        stroke="#0D1042"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Sağ el sallayan kol */}
      <Path
        d="M90 54 C104 50, 110 40, 112 32"
        stroke="#0D1042"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Sol bacak */}
      <Path
        d="M51 82 L47 109 L37 110"
        stroke="#0D1042"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sağ bacak */}
      <Path
        d="M73 82 L75 109 L85 110"
        stroke="#0D1042"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 4 yapraklı pofuduk lila-mavi gövde */}
      <G>
        <Circle cx={49} cy={43} r={19} fill="#95A5FF" />
        <Circle cx={75} cy={45} r={19} fill="#95A5FF" />
        <Circle cx={47} cy={66} r={19} fill="#95A5FF" />
        <Circle cx={73} cy={68} r={19} fill="#95A5FF" />
        <Circle cx={61} cy={55} r={18} fill="#95A5FF" />
      </G>
      {/* Huzurlu kapalı gözler ve gülüş */}
      <Path
        d="M49 52 Q53 56 57 52"
        stroke="#0D1042"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <Path
        d="M66 53 Q70 57 74 53"
        stroke="#0D1042"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <Path
        d="M52 62 Q61 71 71 63"
        stroke="#0D1042"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/**
 * Kapalı günlük ritüel kartında her mod için farklı minimalist pastel maskot karakter:
 * - Sakin: Gökyüzü mavisi pofuduk bulut karakteri
 * - Yaratıcı: Referans el sallayan lila-mavi 4 yapraklı yonca karakteri
 * - Meraklı: Referans lavanta kubbe (dome) + meraklı yıldız karakteri
 * - Sosyal: Pastel pembe-lila 5 yapraklı dans eden çiçek karakteri
 * - Dingin: Mavi zen damlası + dingin meditasyon karakteri
 */
export function MoodMascotCharacter({
  mood,
  size = 108,
}: {
  mood: string;
  size?: number;
}) {
  switch (mood) {
    case "Yaratıcı":
      return <WavingCloverMascot size={size} />;

    case "Sakin":
      return (
        <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          {/* Yumuşak sarkan kollar */}
          <Path
            d="M28 62 C18 68, 17 77, 22 83"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Path
            d="M93 62 C103 68, 104 77, 99 83"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Sakin bacaklar */}
          <Path
            d="M49 82 L47 108 L38 109"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M72 82 L74 108 L83 109"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Pofuduk gökyüzü mavisi bulut gövde */}
          <G>
            <Circle cx={42} cy={58} r={20} fill="#84E3FF" />
            <Circle cx={61} cy={46} r={22} fill="#84E3FF" />
            <Circle cx={80} cy={58} r={20} fill="#84E3FF" />
            <Ellipse cx={61} cy={67} rx={30} ry={17} fill="#84E3FF" />
          </G>
          {/* Huzurlu kapalı gözler + minik gülümseme + yanak */}
          <Path
            d="M48 58 Q52 62 56 58"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M66 58 Q70 62 74 58"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M56 67 Q61 72 66 67"
            stroke="#0D1042"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Circle cx={43} cy={64} r={3.5} fill="#C6F2FF" />
          <Circle cx={79} cy={64} r={3.5} fill="#C6F2FF" />
        </Svg>
      );

    case "Meraklı":
      return (
        <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          {/* Sol el merakla yıldızı işaret ediyor */}
          <Path
            d="M34 62 C22 54, 18 42, 23 32"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Sağ el neşeyle yanda */}
          <Path
            d="M88 64 C99 62, 105 55, 107 47"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Adım atan meraklı bacaklar */}
          <Path
            d="M49 85 L43 108 L34 108"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M72 85 L78 106 L88 103"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Referanstaki lavanta kubbe (dome) gövde */}
          <Path
            d="M31 86 C31 50, 41 34, 61 34 C81 34, 91 50, 91 86 C91 88, 89 90, 86 90 L36 90 C33 90, 31 88, 31 86 Z"
            fill="#E5B8FF"
          />
          {/* Meraklı açık gözler (yukarı-sola bakan) ve tatlı gülüş */}
          <Circle cx={51} cy={58} r={3.2} fill="#0D1042" />
          <Circle cx={70} cy={58} r={3.2} fill="#0D1042" />
          <Path
            d="M46 50 Q51 47 55 50"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M66 50 Q70 47 75 50"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Path
            d="M56 68 Q61 74 66 68"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          {/* Üst solda minik merak ışıltısı */}
          <Path
            d="M25 14 L27 20 L33 22 L27 24 L25 30 L23 24 L17 22 L23 20 Z"
            fill="#0D1042"
          />
        </Svg>
      );

    case "Sosyal":
      return (
        <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          {/* Dans eden açık kollar */}
          <Path
            d="M32 58 C17 50, 12 38, 16 28"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Path
            d="M88 58 C103 50, 108 38, 104 28"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Neşeyle zıplayan bacaklar */}
          <Path
            d="M50 83 L42 106 L33 103"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M70 83 L78 106 L88 103"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 5 yapraklı pastel pembe-lila çiçek gövde */}
          <G>
            <Circle cx={60} cy={36} r={16} fill="#FFB0E4" />
            <Circle cx={80} cy={50} r={16} fill="#FFB0E4" />
            <Circle cx={73} cy={72} r={16} fill="#FFB0E4" />
            <Circle cx={47} cy={72} r={16} fill="#FFB0E4" />
            <Circle cx={40} cy={50} r={16} fill="#FFB0E4" />
            <Circle cx={60} cy={56} r={18} fill="#FFB0E4" />
          </G>
          {/* Neşeli gülen gözler (^ ^) ve kocaman gülüş */}
          <Path
            d="M47 54 Q51 49 55 54"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M65 54 Q69 49 73 54"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M51 62 Q60 73 69 62"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </Svg>
      );

    case "Dingin":
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
          {/* Huzurlu kucaklayıcı kollar */}
          <Path
            d="M35 66 C23 68, 22 79, 32 82"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Path
            d="M85 66 C97 68, 98 79, 88 82"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Dingin bağdaş / küçük ayaklar */}
          <Path
            d="M50 88 L46 108 L37 109"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M70 88 L74 108 L83 109"
            stroke="#0D1042"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Dingin mavi damla/çakıl taşı gövde */}
          <Path
            d="M60 30 C77 30, 88 49, 88 68 C88 83, 76 91, 60 91 C44 91, 32 83, 32 68 C32 49, 43 30, 60 30 Z"
            fill="#78B0FF"
          />
          {/* Üstte minik dingin yıldız */}
          <Path
            d="M60 12 L62 17 L67 19 L62 21 L60 26 L58 21 L53 19 L58 17 Z"
            fill="#0D1042"
          />
          {/* Sakin meditasyon gözleri ve yumuşak gülüş */}
          <Path
            d="M47 60 Q51 64 55 60"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M65 60 Q69 64 73 60"
            stroke="#0D1042"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <Path
            d="M56 70 Q60 74 64 70"
            stroke="#0D1042"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
}

/**
 * Login ekranındaki pastel çiçek doodle'ları (mavi-nane ve lila-pembe).
 */
export function PastelFlowerDoodle({
  size = 64,
  petalColor = "#B8F6E8",
  strokeColor = "#0D1042",
}: {
  size?: number;
  petalColor?: string;
  strokeColor?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <G stroke={strokeColor} strokeWidth={1.8} strokeLinejoin="round">
        <Path
          d="M40 40 C34 22, 46 8, 40 40 Z"
          fill={petalColor}
        />
        <Path
          d="M40 40 C56 20, 72 26, 40 40 Z"
          fill={petalColor}
        />
        <Path
          d="M40 40 C62 42, 72 56, 40 40 Z"
          fill={petalColor}
        />
        <Path
          d="M40 40 C50 62, 38 74, 40 40 Z"
          fill={petalColor}
        />
        <Path
          d="M40 40 C24 62, 10 54, 40 40 Z"
          fill={petalColor}
        />
        <Path
          d="M40 40 C16 38, 12 22, 40 40 Z"
          fill={petalColor}
        />
        <Circle cx={40} cy={40} r={5.5} fill="#FFF09B" />
      </G>
    </Svg>
  );
}

/**
 * Alt kart köşesinden bakan minik neşeli yüz (referans "My Task" kartı).
 */
export function PeekingBlobFace({
  size = 44,
  bgColor = "#E8D5FF",
}: {
  size?: number;
  bgColor?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 56 44" fill="none">
      <Path
        d="M4 44 C4 20, 12 8, 28 8 C44 8, 52 20, 52 44 Z"
        fill={bgColor}
      />
      <Path
        d="M17 24 Q20 28 23 24"
        stroke="#0D1042"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M31 24 Q34 28 37 24"
        stroke="#0D1042"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M24 30 Q27 33 30 30"
        stroke="#0D1042"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
