import React from "react";
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
} from "react-native-svg";

export type OnboardingSlideArtId = "signup" | "workshops" | "points" | "invite";

/**
 * 1. referans görseldeki modern editoryal ince çizgili karakter illüstrasyonları
 * (Hayal paletimize uyumlu: Lacivert, Kraliyet Mavisi, Lila, Nane, Sarı, Pembe — turuncu/şeftali yok).
 */
export function OnboardingIllustration({
  variant,
  width = 270,
  height = 250,
}: {
  variant: OnboardingSlideArtId;
  width?: number;
  height?: number;
}) {
  switch (variant) {
    case "signup":
      // Slide 1 (Pastel Sky-Lavender arka plan): Hemen Kayıt Ol — profil kartı & kulüp daveti tutan karakter
      return (
        <Svg width={width} height={height} viewBox="0 0 280 260" fill="none">
          {/* Arka dekoratif pastel bulut/daire */}
          <Circle cx={142} cy={126} r={86} fill="#FFFFFF" opacity={0.62} />

          {/* Yüzen profil / üyelik kartı (sağ üst) */}
          <G transform="rotate(6 196 72)">
            <Rect
              x={152}
              y={44}
              width={86}
              height={58}
              rx={12}
              fill="#D6FC8E"
              stroke="#0D1042"
              strokeWidth={1.8}
            />
            <Circle
              cx={174}
              cy={73}
              r={13}
              fill="#E8A0FF"
              stroke="#0D1042"
              strokeWidth={1.6}
            />
            <Circle cx={170} cy={71} r={1.6} fill="#0D1042" />
            <Circle cx={178} cy={71} r={1.6} fill="#0D1042" />
            <Path
              d="M171 77 Q174 80 177 77"
              stroke="#0D1042"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <Line
              x1={194}
              y1={66}
              x2={226}
              y2={66}
              stroke="#0D1042"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <Line
              x1={194}
              y1={76}
              x2={218}
              y2={76}
              stroke="#0D1042"
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.65}
            />
          </G>

          {/* Sol üst onay rozeti */}
          <Circle
            cx={62}
            cy={74}
            r={16}
            fill="#FFF09B"
            stroke="#0D1042"
            strokeWidth={1.8}
          />
          <Path
            d="M55 74 L60 79 L70 68"
            stroke="#0D1042"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Bacaklar & Ayakkabılar */}
          <Path
            d="M108 164 L96 226 L116 228 L130 166 Z"
            fill="#0D1042"
          />
          <Path
            d="M132 164 L152 226 L132 230 L114 168 Z"
            fill="#1D42B8"
          />
          <Path
            d="M72 234 C72 226, 86 222, 98 222 L116 226 L116 240 L72 240 Z"
            fill="#F6B4FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M132 226 L152 222 L168 232 L168 240 L132 240 Z"
            fill="#F6B4FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Yüksek topuz + serbest dalgalı at kuyruğu (arkada) */}
          <Circle cx={116} cy={35} r={11} fill="#0D1042" />
          <Path
            d="M111 36 C96 42, 88 56, 94 72 C98 82, 108 82, 112 72 Z"
            fill="#0D1042"
          />
          {/* Saç tokası (Powdered Lime) */}
          <Ellipse
            cx={118}
            cy={43}
            rx={6.5}
            ry={3}
            transform="rotate(-22 118 43)"
            fill="#D6FC8E"
          />

          {/* Gövde (Kraliyet Mavisi Kazak) */}
          <Path
            d="M94 102 C96 86, 114 78, 134 80 C152 82, 162 98, 158 134 L154 168 L96 168 Z"
            fill="#4B6BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Açık boyun */}
          <Rect
            x={119}
            y={72}
            width={11}
            height={14}
            rx={5}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.6}
          />
          {/* Profil kartına doğru uzanan el */}
          <Path
            d="M144 98 L174 86 L180 100 L146 116"
            fill="#4B6BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Circle
            cx={180}
            cy={92}
            r={7.5}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.6}
          />
          {/* El sallayan sol kol */}
          <Path
            d="M100 104 L68 122 L76 134 L104 120"
            fill="#4B6BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Circle
            cx={68}
            cy={127}
            r={7.5}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.6}
          />

          {/* Gülümseyen Yüz, Kulak & Modern Kahkül */}
          <Circle
            cx={113}
            cy={63}
            r={4.2}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.5}
          />
          <Circle cx={112} cy={69} r={2.5} fill="#FFF09B" stroke="#0D1042" strokeWidth={1.2} />
          <Circle
            cx={126}
            cy={61}
            r={14}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          {/* Üstte yandan ayrılmış modern saç & kahkül */}
          <Path
            d="M112 58 C111 45, 127 42, 138 50 C140 53, 140 56, 139 58 C134 52, 126 51, 118 56 C115 58, 113 59, 112 58 Z"
            fill="#0D1042"
          />
          <Circle cx={123} cy={61} r={1.7} fill="#0D1042" />
          <Circle cx={133} cy={61} r={1.7} fill="#0D1042" />
          <Circle cx={119} cy={66} r={2.6} fill="#F8A8D8" opacity={0.75} />
          <Circle cx={136} cy={66} r={2.6} fill="#F8A8D8" opacity={0.75} />
          <Path
            d="M124 67 Q128.5 71 133 67"
            stroke="#0D1042"
            strokeWidth={1.6}
            strokeLinecap="round"
          />

          {/* Işıltılar */}
          <Path
            d="M220 144 L223 151 L230 154 L223 157 L220 164 L217 157 L210 154 L217 151 Z"
            fill="#1D42B8"
          />
          <Circle cx={52} cy={176} r={5.5} fill="#83E7FF" />
        </Svg>
      );

    case "workshops":
      // Slide 1 (Butter Cream arka plan): Atölye takvimi & yaratıcı masa kuran karakter
      return (
        <Svg width={width} height={height} viewBox="0 0 280 260" fill="none">
          {/* Arka takvim ızgarası (1. foto sol ekran esintisi) */}
          <G stroke="#7B8CEB" strokeWidth={1.3} opacity={0.7}>
            <Line x1={38} y1={52} x2={182} y2={52} />
            <Line x1={38} y1={82} x2={182} y2={82} />
            <Line x1={38} y1={112} x2={182} y2={112} />
            <Line x1={38} y1={142} x2={182} y2={142} />
            <Line x1={62} y1={32} x2={62} y2={166} />
            <Line x1={96} y1={32} x2={96} y2={166} />
            <Line x1={130} y1={32} x2={130} y2={166} />
            <Line x1={164} y1={32} x2={164} y2={166} />
          </G>
          {/* Seçili atölye günü karesi */}
          <Rect
            x={62}
            y={52}
            width={34}
            height={30}
            rx={4}
            fill="#1D42B8"
            stroke="#0D1042"
            strokeWidth={1.6}
          />
          <Path
            d="M79 59 L81 64 L86 66 L81 68 L79 73 L77 68 L72 66 L77 64 Z"
            fill="#D6FC8E"
          />
          {/* İkinci pastel kare */}
          <Rect
            x={130}
            y={82}
            width={34}
            height={30}
            rx={4}
            fill="#E8A0FF"
            stroke="#0D1042"
            strokeWidth={1.5}
          />

          {/* Hareket çizgisi */}
          <Path
            d="M214 196 C230 184, 240 168, 246 150"
            stroke="#0D1042"
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeDasharray="4 4"
          />

          {/* Karakter: Yürüyen yaratıcı üye */}
          {/* Arka bacak */}
          <Path
            d="M158 158 L208 214 L186 226 L136 168 Z"
            fill="#5673E8"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Ön bacak */}
          <Path
            d="M126 158 L104 226 L128 228 L152 164 Z"
            fill="#7B93F5"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Sol ayakkabı (Powdered Lime) */}
          <Path
            d="M74 232 C74 224, 88 220, 104 220 L126 224 L126 238 L74 238 Z"
            fill="#D6FC8E"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Sağ ayakkabı */}
          <Path
            d="M192 222 L212 208 L224 220 C226 228, 214 242, 200 244 L186 232 Z"
            fill="#D6FC8E"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Üst kazak (Canlı Elektrik Mavi / Gökyüzü) */}
          <Path
            d="M114 96 C114 78, 134 70, 156 72 C176 74, 192 88, 196 112 L198 156 L116 160 Z"
            fill="#83E7FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Takvime uzanan sol kol */}
          <Path
            d="M126 86 L86 72 L78 86 L122 108"
            fill="#83E7FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* El */}
          <Circle
            cx={82}
            cy={76}
            r={8}
            fill="#F9D9E8"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          {/* Koltuk altında eskiz defteri */}
          <Rect
            x={182}
            y={104}
            width={22}
            height={48}
            rx={4}
            fill="#FFFFFF"
            stroke="#0D1042"
            strokeWidth={1.8}
          />
          <Rect
            x={196}
            y={104}
            width={8}
            height={48}
            rx={2}
            fill="#0D1042"
          />

          {/* Kafa + stilize saç */}
          <Circle
            cx={146}
            cy={52}
            r={16}
            fill="#F9D9E8"
            stroke="#0D1042"
            strokeWidth={1.8}
          />
          <Path
            d="M132 50 C130 34, 152 26, 164 40 C168 46, 166 58, 158 64 C154 54, 146 50, 132 50 Z"
            fill="#0D1042"
          />
          <Circle cx={141} cy={52} r={1.8} fill="#0D1042" />
          <Path
            d="M137 59 Q142 62 146 59"
            stroke="#0D1042"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          {/* Küçük yıldız ışıltıları */}
          <Path
            d="M216 58 L219 65 L226 68 L219 71 L216 78 L213 71 L206 68 L213 65 Z"
            fill="#1D42B8"
          />
          <Circle cx={44} cy={196} r={5} fill="#E8A0FF" />
        </Svg>
      );

    case "points":
      // Slide 2 (Periwinkle arka plan): Puan & rozet kutuları taşıyan karakter + tatlı kedi/maskot (1. foto orta ekran esintisi)
      return (
        <Svg width={width} height={height} viewBox="0 0 280 260" fill="none">
          {/* Kedi/Maskot arkadaş (alt sağda — pastel lila & lacivert) */}
          <G>
            {/* Kuyruk */}
            <Path
              d="M208 214 C224 208, 232 192, 224 182"
              stroke="#0D1042"
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* Kedi gövde */}
            <Path
              d="M158 214 C158 196, 174 190, 194 194 C208 197, 214 210, 210 228 L202 240 L194 240 L196 226 L176 226 L174 240 L166 240 L164 224 L152 228 L148 220 Z"
              fill="#FFF09B"
              stroke="#0D1042"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            {/* Kedi kafa + kulaklar */}
            <Path
              d="M148 196 L152 178 L162 186 L174 186 L180 178 L184 196 C184 208, 175 214, 165 214 C155 214, 148 206, 148 196 Z"
              fill="#FFF09B"
              stroke="#0D1042"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle cx={159} cy={197} r={1.8} fill="#0D1042" />
            <Circle cx={171} cy={197} r={1.8} fill="#0D1042" />
            <Path
              d="M162 203 Q165 206 168 203"
              stroke="#0D1042"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </G>

          {/* Karakterin bacakları (Siyah tayt + pembe-lila botlar) */}
          <Path
            d="M132 146 L166 218 L150 224 L116 154 Z"
            fill="#0D1042"
          />
          <Path
            d="M116 146 L94 218 L112 222 L134 152 Z"
            fill="#0D1042"
          />
          {/* Botlar (Pastel Pembe-Lila) */}
          <Path
            d="M68 232 L92 214 L110 220 L102 242 L94 242 L94 234 L68 238 Z"
            fill="#F4A8FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M150 218 L166 214 L182 232 L162 242 L150 232 Z"
            fill="#F4A8FF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Kazak (Kraliyet Mavisi / Periwinkle) */}
          <Path
            d="M108 82 C112 68, 134 64, 152 72 C166 78, 174 96, 170 120 L164 152 L110 150 Z"
            fill="#4C6BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Kol */}
          <Path
            d="M148 92 L120 122 L92 114 L96 100 L124 106 L142 84"
            fill="#4C6BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Uzun siyah saç + yüz */}
          <Path
            d="M114 48 C118 30, 144 26, 154 44 C164 62, 168 82, 154 90 C142 96, 128 84, 128 70 Z"
            fill="#0D1042"
          />
          <Circle
            cx={126}
            cy={56}
            r={13}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          <Circle cx={123} cy={55} r={1.6} fill="#0D1042" />
          <Path
            d="M121 61 Q125 64 129 61"
            stroke="#0D1042"
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Taşınan Puan & Rozet Kutuları (Lime + Sky + Violet) */}
          {/* Üst küçük rozet kutusu */}
          <Rect
            x={64}
            y={38}
            width={48}
            height={42}
            rx={6}
            fill="#D6FC8E"
            stroke="#0D1042"
            strokeWidth={1.8}
          />
          <Circle
            cx={88}
            cy={59}
            r={11}
            fill="#1D42B8"
            stroke="#0D1042"
            strokeWidth={1.5}
          />
          <Path
            d="M88 52 L90 57 L95 59 L90 61 L88 66 L86 61 L81 59 L86 57 Z"
            fill="#FFF09B"
          />

          {/* Alt büyük puan kutusu */}
          <Rect
            x={50}
            y={80}
            width={68}
            height={54}
            rx={8}
            fill="#83E7FF"
            stroke="#0D1042"
            strokeWidth={1.8}
          />
          <Line
            x1={84}
            y1={80}
            x2={84}
            y2={134}
            stroke="#0D1042"
            strokeWidth={1.5}
          />
          <Rect
            x={92}
            y={90}
            width={16}
            height={18}
            rx={3}
            fill="#FFFFFF"
            stroke="#0D1042"
            strokeWidth={1.4}
          />
          {/* Kutuyu tutan eller */}
          <Circle
            cx={48}
            cy={106}
            r={6.5}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.6}
          />
          <Circle
            cx={94}
            cy={112}
            r={6.5}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.6}
          />

          {/* Işıltılar */}
          <Path
            d="M214 66 L217 73 L224 76 L217 79 L214 86 L211 79 L204 76 L211 73 Z"
            fill="#0D1042"
          />
          <Circle cx={196} cy={126} r={5} fill="#D6FC8E" />
        </Svg>
      );

    case "invite":
    default:
      // Slide 3 (Mint-Lime arka plan): Davet kartı & arkadaşını kulübe çağıran karakter (1. foto sağ ekran esintisi)
      return (
        <Svg width={width} height={height} viewBox="0 0 280 260" fill="none">
          {/* Sol üstte yüzen Pastel Pembe-Lila Davet Kartı + Onay İkonu */}
          <Rect
            x={42}
            y={48}
            width={76}
            height={48}
            rx={10}
            fill="#F6B4FF"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          <Rect x={52} y={60} width={16} height={11} rx={3} fill="#FFF09B" stroke="#0D1042" strokeWidth={1.2} />
          <Line x1={52} y1={80} x2={96} y2={80} stroke="#0D1042" strokeWidth={1.6} strokeLinecap="round" />
          <Line x1={52} y1={87} x2={78} y2={87} stroke="#0D1042" strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />

          {/* Onay rozeti */}
          <Circle
            cx={118}
            cy={48}
            r={12}
            fill="#D6FC8E"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          <Path
            d="M113 48 L117 52 L124 44"
            stroke="#0D1042"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dalgalı uzun saç (Pastel Lavanta / Mavi) */}
          <Path
            d="M150 42 C136 42, 128 60, 126 84 C122 108, 108 118, 120 134 C132 146, 178 148, 206 132 C222 122, 212 104, 204 88 C196 72, 182 42, 150 42 Z"
            fill="#8D9EFF"
            stroke="#0D1042"
            strokeWidth={1.8}
          />

          {/* Bacaklar & Topuklu/Bot ayakkabılar */}
          <Rect x={144} y={196} width={14} height={26} fill="#FCE2EE" stroke="#0D1042" strokeWidth={1.6} />
          <Rect x={176} y={196} width={14} height={26} fill="#FCE2EE" stroke="#0D1042" strokeWidth={1.6} />
          <Path
            d="M138 220 L160 220 L160 242 L152 242 L152 234 L138 240 Z"
            fill="#0D1042"
          />
          <Path
            d="M174 220 L196 220 L196 242 L188 242 L188 234 L174 240 Z"
            fill="#0D1042"
          />

          {/* Geniş kesim pantolon (Kraliyet / Deniz Mavisi) */}
          <Path
            d="M134 128 L194 128 L202 204 L170 204 L165 156 L160 204 L126 204 Z"
            fill="#4B7BFF"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Üst ceket (Derin Lacivert) */}
          <Path
            d="M132 78 C134 68, 148 64, 166 66 C184 68, 198 84, 196 128 L132 128 Z"
            fill="#000181"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {/* Yüz */}
          <Ellipse
            cx={160}
            cy={56}
            rx={11}
            ry={14}
            fill="#FCE2EE"
            stroke="#0D1042"
            strokeWidth={1.7}
          />
          <Circle cx={157} cy={55} r={1.6} fill="#0D1042" />
          <Circle cx={165} cy={55} r={1.6} fill="#0D1042" />
          <Path
            d="M158 62 Q161 65 164 62"
            stroke="#0D1042"
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Elindeki telefon */}
          <Rect
            x={168}
            y={94}
            width={16}
            height={26}
            rx={4}
            fill="#F6B4FF"
            stroke="#0D1042"
            strokeWidth={1.6}
          />

          {/* Kolunda şık "Your Path" Atölye Tote Çantası */}
          <Path
            d="M108 134 C108 112, 134 112, 134 134"
            stroke="#0D1042"
            strokeWidth={1.8}
            fill="none"
          />
          <Path
            d="M84 132 L162 132 L156 184 L78 184 Z"
            fill="#FFF7D6"
            stroke="#0D1042"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Çanta üstünde minik spiral imza */}
          <Path
            d="M114 158 C114 152, 124 152, 124 158 C124 166, 108 166, 108 156 C108 146, 130 146, 130 160"
            stroke="#1D42B8"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          {/* Çanta etiketi */}
          <Path
            d="M66 138 L78 138 L78 156 L66 156 Z"
            fill="#FFFFFF"
            stroke="#0D1042"
            strokeWidth={1.5}
          />
          <Path
            d="M72 143 L73.5 147 L77 148 L73.5 149 L72 153 L70.5 149 L67 148 L70.5 147 Z"
            fill="#1D42B8"
          />

          {/* Uçuşan yıldızlar */}
          <Path
            d="M228 60 L231 67 L238 70 L231 73 L228 80 L225 73 L218 70 L225 67 Z"
            fill="#1D42B8"
          />
          <Circle cx={224} cy={176} r={5} fill="#FFF09B" />
        </Svg>
      );
  }
}
