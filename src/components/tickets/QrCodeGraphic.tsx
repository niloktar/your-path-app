import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import QRCode from "qrcode";
import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "@/theme";

interface QrCodeGraphicProps {
  value: string;
  size?: number;
  foregroundColor?: string;
  backgroundColor?: string;
  quietZoneModules?: number;
}

/**
 * `qrcode` matris üreticisi + `react-native-svg` ile iOS, Android ve Web'de
 * taranabilir, yüksek çözünürlüklü vektörel QR kod bileşeni.
 */
export function QrCodeGraphic({
  value,
  size = 220,
  foregroundColor = colors.inkPrimary,
  backgroundColor = "#FFFFFF",
  quietZoneModules = 3,
}: QrCodeGraphicProps) {
  const { pathData, totalModules } = useMemo(() => {
    const safeValue = value?.trim() || "YOUR-PATH-TICKET";
    const qr = QRCode.create(safeValue, { errorCorrectionLevel: "M" });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const parts: string[] = [];

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (data[row * count + col]) {
          const x = col + quietZoneModules;
          const y = row + quietZoneModules;
          parts.push(`M${x} ${y}h1v1h-1z`);
        }
      }
    }

    return {
      pathData: parts.join(""),
      totalModules: count + quietZoneModules * 2,
    };
  }, [value, quietZoneModules]);

  return (
    <View style={[styles.frame, { width: size, height: size, backgroundColor }]}>
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${totalModules} ${totalModules}`}
      >
        <Rect
          x={0}
          y={0}
          width={totalModules}
          height={totalModules}
          fill={backgroundColor}
        />
        <Path d={pathData} fill={foregroundColor} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
