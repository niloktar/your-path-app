import React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import { colors } from "@/theme";

interface SpiralMarkProps {
  size?: number;
  color?: string;
  accentColor?: string;
  strokeWidth?: number;
}

/**
 * Your Path Social Club — Çizgisel Spiral Yolculuk Amblemi
 * 4 halkalı spiral ilerleme felsefesini yansıtan minimalist SVG işaret.
 */
export function SpiralMark({
  size = 44,
  color = colors.terracotta,
  accentColor = colors.brass,
  strokeWidth = 1.8,
}: SpiralMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 32C32 29.2 34.4 27 37 27C41.2 27 44 30.6 44 35C44 41.2 38.6 46 32 46C23.5 46 17 39.2 17 30.8C17 20.5 25.4 12.5 35.6 12.5C47.8 12.5 57 22.2 57 34.2C57 48.2 45.6 58 31.8 58C18.5 58 8 48.8 7 35.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="32" cy="32" r="2.6" fill={accentColor} />
    </Svg>
  );
}
