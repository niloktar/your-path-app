import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from "react-native-svg";

export type AvatarId =
  | "wreath"
  | "pine-tree"
  | "gingerbread"
  | "snowglobe"
  | "ornament"
  | "gift-box"
  | "snowman"
  | "newyear-star";

export interface ClubAvatarMeta {
  id: AvatarId;
  label: string;
  bgColor: string;
}

export const CLUB_AVATARS: ClubAvatarMeta[] = [
  { id: "wreath", label: "Çelenk", bgColor: "#F5B5DA" },
  { id: "pine-tree", label: "Çam", bgColor: "#CDEEFF" },
  { id: "gingerbread", label: "Kurabiye", bgColor: "#FFF0B8" },
  { id: "snowglobe", label: "Kar Küresi", bgColor: "#EAD6FF" },
  { id: "ornament", label: "Süs", bgColor: "#E0FFC7" },
  { id: "gift-box", label: "Hediye", bgColor: "#FFD7EC" },
  { id: "snowman", label: "Kardan", bgColor: "#D6F4FF" },
  { id: "newyear-star", label: "Yıldız", bgColor: "#E4DCFF" },
];

export function getDefaultAvatarForSeed(
  seed: string | null | undefined
): AvatarId {
  if (!seed) return "wreath";
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CLUB_AVATARS[hash % CLUB_AVATARS.length].id;
}

interface ClubAvatarProps {
  avatarId?: AvatarId | string | null;
  seed?: string | null;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
}

const INK = "#4A1E1E";

/**
 * Yeni yıl konseptli, ince koyu konturlu, huzurlu gülümseyen 8 özgün kulüp avatarı.
 * Her kullanıcıya kendi UID'sine göre farklı bir yeni yıl karakteri atanır ve
 * Kayıt / Yolculuğum ekranından dilediği gibi değiştirilebilir.
 */
function PeacefulFace({
  cx = 50,
  cy = 48,
  hairColor = "#EC98EA",
}: {
  cx?: number;
  cy?: number;
  hairColor?: string;
}) {
  return (
    <G>
      <Ellipse
        cx={cx}
        cy={cy}
        rx={17.5}
        ry={13}
        fill="#F8AAB2"
        stroke={INK}
        strokeWidth={2}
      />
      {/* Ortadan ayrık pastel saç perçemi */}
      <Path
        d={`M${cx - 17} ${cy - 1} C${cx - 15} ${cy - 13}, ${cx - 4} ${cy - 13}, ${cx} ${cy - 7} C${cx + 4} ${cy - 13}, ${cx + 15} ${cy - 13}, ${cx + 17} ${cy - 1} C${cx + 11} ${cy - 1}, ${cx + 4} ${cy - 3}, ${cx} ${cy - 6} C${cx - 4} ${cy - 3}, ${cx - 11} ${cy - 1}, ${cx - 17} ${cy - 1} Z`}
        fill={hairColor}
        stroke={INK}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Huzurlu kapalı gözler ve minik gülüş */}
      <Path
        d={`M${cx - 7.5} ${cy + 2} Q${cx - 5.2} ${cy + 5} ${cx - 3} ${cy + 2}`}
        stroke={INK}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={`M${cx + 3} ${cy + 2} Q${cx + 5.2} ${cy + 5} ${cx + 7.5} ${cy + 2}`}
        stroke={INK}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={`M${cx - 1.6} ${cy + 6} Q${cx} ${cy + 8} ${cx + 1.6} ${cy + 6}`}
        stroke={INK}
        strokeWidth={1.7}
        fill="none"
        strokeLinecap="round"
      />
    </G>
  );
}

export function ClubAvatar({
  avatarId,
  seed,
  size = 56,
  borderColor = "#FFFFFF",
  borderWidth = 2,
  style,
}: ClubAvatarProps) {
  const resolvedId: AvatarId = CLUB_AVATARS.some((a) => a.id === avatarId)
    ? (avatarId as AvatarId)
    : getDefaultAvatarForSeed(seed);

  const meta =
    CLUB_AVATARS.find((a) => a.id === resolvedId) ?? CLUB_AVATARS[0];

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: "hidden",
          backgroundColor: meta.bgColor,
          borderColor,
          borderWidth,
          alignItems: "center",
          justifyContent: "center",
        },
        style,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Rect x={0} y={0} width={100} height={100} fill={meta.bgColor} />

        {/* 1. YILBAŞI ÇELENGİ (Referans Foto 1 — Birebir!) */}
        {resolvedId === "wreath" ? (
          <G>
            {/* Bordo-pembe çizgili yılbaşı elbisesi */}
            <Path
              d="M32 72 L68 72 L79 100 L21 100 Z"
              fill="#9E2B25"
              stroke={INK}
              strokeWidth={2}
            />
            <Path d="M42 72 L37 100" stroke="#F8748B" strokeWidth={6} />
            <Path d="M58 72 L63 100" stroke="#F8748B" strokeWidth={6} />
            {/* Çam yeşili pofuduk çelenk halkası */}
            <G fill="#4C8B69" stroke={INK} strokeWidth={2}>
              <Circle cx={50} cy={17} r={12} />
              <Circle cx={67} cy={22} r={12} />
              <Circle cx={78} cy={36} r={12} />
              <Circle cx={80} cy={52} r={12} />
              <Circle cx={70} cy={67} r={12} />
              <Circle cx={50} cy={74} r={12} />
              <Circle cx={30} cy={67} r={12} />
              <Circle cx={20} cy={52} r={12} />
              <Circle cx={22} cy={36} r={12} />
              <Circle cx={33} cy={22} r={12} />
            </G>
            <Circle cx={50} cy={46} r={26} fill="#4C8B69" />
            {/* Çelenk üstü sarı yıldızlar, mercan çiçekler & pembe toplar */}
            <Polygon
              points="43,14 45,19 50,20 46,23 47,28 43,25 39,28 40,23 36,20 41,19"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={1.3}
            />
            <Polygon
              points="77,42 79,47 84,48 80,51 81,56 77,53 73,56 74,51 70,48 75,47"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={1.3}
            />
            <Polygon
              points="28,58 30,63 35,64 31,67 32,72 28,69 24,72 25,67 21,64 26,63"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={1.3}
            />
            <Circle cx={69} cy={24} r={5.5} fill="#FF7C4D" stroke={INK} strokeWidth={1.4} />
            <Circle cx={19} cy={36} r={5} fill="#FF7C4D" stroke={INK} strokeWidth={1.4} />
            <Circle cx={56} cy={72} r={5} fill="#FF7C4D" stroke={INK} strokeWidth={1.4} />
            <Circle cx={58} cy={20} r={3.5} fill="#F8748B" stroke={INK} strokeWidth={1.3} />
            <Circle cx={73} cy={62} r={3.5} fill="#F8748B" stroke={INK} strokeWidth={1.3} />
            <Circle cx={29} cy={24} r={3.5} fill="#EC98EA" stroke={INK} strokeWidth={1.3} />
            <Circle cx={40} cy={74} r={3.5} fill="#EC98EA" stroke={INK} strokeWidth={1.3} />
            <PeacefulFace cx={50} cy={46} hairColor="#EC98EA" />
          </G>
        ) : null}

        {/* 2. YILBAŞI ÇAM AĞACI */}
        {resolvedId === "pine-tree" ? (
          <G>
            <Path
              d="M32 76 L68 76 L76 100 L24 100 Z"
              fill="#E54C56"
              stroke={INK}
              strokeWidth={2}
            />
            <Path d="M44 76 L41 100" stroke="#FFF4D6" strokeWidth={5} />
            <Path d="M56 76 L59 100" stroke="#FFF4D6" strokeWidth={5} />
            {/* Katmanlı çam ağacı başlık */}
            <Path
              d="M50 14 L73 42 L64 42 L80 65 L68 65 L84 82 L16 82 L32 65 L20 65 L36 42 L27 42 Z"
              fill="#3F8E65"
              stroke={INK}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Tepe yıldızı */}
            <Polygon
              points="50,4 53,12 61,12 55,17 57,24 50,20 43,24 45,17 39,12 47,12"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={1.5}
            />
            {/* Ağaç süsleri */}
            <Circle cx={33} cy={60} r={4} fill="#FF7EC6" stroke={INK} strokeWidth={1.4} />
            <Circle cx={68} cy={58} r={4} fill="#83E7FF" stroke={INK} strokeWidth={1.4} />
            <Circle cx={28} cy={76} r={4} fill="#FFE14D" stroke={INK} strokeWidth={1.4} />
            <Circle cx={72} cy={76} r={4} fill="#FF7C4D" stroke={INK} strokeWidth={1.4} />
            <PeacefulFace cx={50} cy={54} hairColor="#FFE14D" />
          </G>
        ) : null}

        {/* 3. ZENCEFİLLİ KURABİYE */}
        {resolvedId === "gingerbread" ? (
          <G>
            <Path
              d="M32 74 L68 74 L78 100 L22 100 Z"
              fill="#4C8B69"
              stroke={INK}
              strokeWidth={2}
            />
            {/* Kurabiye başlık */}
            <Circle cx={50} cy={46} r={32} fill="#C87E4F" stroke={INK} strokeWidth={2.3} />
            {/* Beyaz şekerleme dalgası */}
            <Path
              d="M23 35 Q30 28 37 35 T51 35 T65 35 T77 35"
              stroke="#FFFFFF"
              strokeWidth={3.2}
              fill="none"
              strokeLinecap="round"
            />
            {/* Kırmızı fiyonk */}
            <Polygon points="50,74 37,68 37,80" fill="#E54C56" stroke={INK} strokeWidth={1.7} />
            <Polygon points="50,74 63,68 63,80" fill="#E54C56" stroke={INK} strokeWidth={1.7} />
            <Circle cx={50} cy={74} r={4} fill="#FFE14D" stroke={INK} strokeWidth={1.6} />
            {/* Şekerleme düğmeler */}
            <Circle cx={42} cy={22} r={3.5} fill="#D0FFA4" stroke={INK} strokeWidth={1.3} />
            <Circle cx={58} cy={22} r={3.5} fill="#FF8AC9" stroke={INK} strokeWidth={1.3} />
            <PeacefulFace cx={50} cy={49} hairColor="#99F0C8" />
          </G>
        ) : null}

        {/* 4. KAR KÜRESİ */}
        {resolvedId === "snowglobe" ? (
          <G>
            {/* Altın/lacivert küre tabanı */}
            <Path
              d="M27 76 L73 76 L79 100 L21 100 Z"
              fill="#000181"
              stroke={INK}
              strokeWidth={2.1}
            />
            <Rect x={26} y={73} width={48} height={8} rx={4} fill="#FFE14D" stroke={INK} strokeWidth={1.8} />
            {/* Cam kar küresi kubbesi */}
            <Circle cx={50} cy={46} r={32} fill="#AEE6FF" stroke={INK} strokeWidth={2.3} />
            {/* Parıltı ve kar taneleri */}
            <Path
              d="M28 32 Q34 21 44 19"
              stroke="#FFFFFF"
              strokeWidth={3.2}
              fill="none"
              strokeLinecap="round"
            />
            <Circle cx={67} cy={28} r={3} fill="#FFFFFF" />
            <Circle cx={73} cy={42} r={2.4} fill="#FFFFFF" />
            <Circle cx={27} cy={52} r={2.8} fill="#FFFFFF" />
            <Circle cx={63} cy={65} r={2.5} fill="#FFF09B" />
            <Circle cx={35} cy={65} r={2.5} fill="#FFFFFF" />
            <PeacefulFace cx={50} cy={49} hairColor="#FF8AC9" />
          </G>
        ) : null}

        {/* 5. YILBAŞI SÜS TOPU */}
        {resolvedId === "ornament" ? (
          <G>
            <Path
              d="M34 77 L66 77 L74 100 L26 100 Z"
              fill="#4C8B69"
              stroke={INK}
              strokeWidth={2}
            />
            {/* Altın askı halkası ve kapak */}
            <Circle cx={50} cy={10} r={5} fill="none" stroke="#FFE14D" strokeWidth={2.6} />
            <Rect x={41} y={13} width={18} height={9} rx={3} fill="#FFE14D" stroke={INK} strokeWidth={1.8} />
            {/* Mercan-kırmızı yılbaşı süsü */}
            <Circle cx={50} cy={51} r={31} fill="#EB4F5C" stroke={INK} strokeWidth={2.3} />
            {/* Süs üstünde pastel şerit */}
            <Path
              d="M21 59 Q50 69 79 59"
              stroke="#D0FFA4"
              strokeWidth={4}
              fill="none"
            />
            <Circle cx={34} cy={29} r={3.5} fill="#83E7FF" />
            <Circle cx={66} cy={29} r={3.5} fill="#FFE14D" />
            <PeacefulFace cx={50} cy={49} hairColor="#83E7FF" />
          </G>
        ) : null}

        {/* 6. HEDİYE PAKETİ */}
        {resolvedId === "gift-box" ? (
          <G>
            <Path
              d="M32 76 L68 76 L76 100 L24 100 Z"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={2}
            />
            {/* Üst kurdele fiyonk */}
            <Ellipse cx={39} cy={20} rx={12} ry={8} fill="#FF6EB8" stroke={INK} strokeWidth={2} />
            <Ellipse cx={61} cy={20} rx={12} ry={8} fill="#FF6EB8" stroke={INK} strokeWidth={2} />
            <Circle cx={50} cy={21} r={5} fill="#D0FFA4" stroke={INK} strokeWidth={1.8} />
            {/* Lila hediye kutusu başlık */}
            <Rect x={20} y={24} width={60} height={54} rx={16} fill="#8E7BFF" stroke={INK} strokeWidth={2.3} />
            {/* Kurdele şeritleri */}
            <Rect x={45} y={24} width={10} height={54} fill="#FF6EB8" />
            <Rect x={20} y={46} width={60} height={10} fill="#FF6EB8" />
            <PeacefulFace cx={50} cy={51} hairColor="#FF964F" />
          </G>
        ) : null}

        {/* 7. KARDAN ADAM */}
        {resolvedId === "snowman" ? (
          <G>
            {/* Kardan gövde ve atkı */}
            <Path
              d="M28 73 L72 73 L79 100 L21 100 Z"
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth={2.1}
            />
            <Rect x={29} y={71} width={42} height={10} rx={5} fill="#E54C56" stroke={INK} strokeWidth={1.8} />
            <Path d="M60 79 L66 95 L56 96 L53 81 Z" fill="#E54C56" stroke={INK} strokeWidth={1.7} />
            {/* Beyaz yuvarlak kardan başlık */}
            <Circle cx={50} cy={49} r={27} fill="#FFFFFF" stroke={INK} strokeWidth={2.3} />
            {/* Yeşil ponponlu kış beresi */}
            <Path
              d="M27 36 C28 19, 72 19, 73 36 Z"
              fill="#4C8B69"
              stroke={INK}
              strokeWidth={2.2}
            />
            <Rect x={24} y={32} width={52} height={8} rx={4} fill="#D0FFA4" stroke={INK} strokeWidth={1.9} />
            <Circle cx={50} cy={15} r={6.5} fill="#FF7EC6" stroke={INK} strokeWidth={1.9} />
            <PeacefulFace cx={50} cy={53} hairColor="#83C9FF" />
          </G>
        ) : null}

        {/* 8. YENİ YIL YILDIZI */}
        {resolvedId === "newyear-star" ? (
          <G>
            <Path
              d="M34 75 L66 75 L76 100 L24 100 Z"
              fill="#000181"
              stroke={INK}
              strokeWidth={2}
            />
            <Path d="M44 75 L40 100" stroke="#D0FFA4" strokeWidth={5} />
            <Path d="M56 75 L60 100" stroke="#D0FFA4" strokeWidth={5} />
            {/* Parlak yeni yıl yıldızı */}
            <Polygon
              points="50,7 61,34 91,36 68,55 76,84 50,68 24,84 32,55 9,36 39,34"
              fill="#FFE14D"
              stroke={INK}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            {/* Konfeti noktaları */}
            <Circle cx={50} cy={22} r={3} fill="#FF6EB8" />
            <Circle cx={74} cy={42} r={3} fill="#83E7FF" />
            <Circle cx={26} cy={42} r={3} fill="#D0FFA4" />
            <PeacefulFace cx={50} cy={50} hairColor="#FF6EB8" />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}
