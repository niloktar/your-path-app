import { Linking, Platform } from "react-native";

/**
 * Verilen koordinatlarla cihazın varsayılan harita uygulamasını
 * (iOS Apple Maps, Android Google Maps, Web Google Maps) açar.
 */
export async function openLocationInMaps(params: {
  lat: number;
  lng: number;
  label?: string;
}): Promise<boolean> {
  const { lat, lng, label } = params;
  const encodedLabel = encodeURIComponent(label || "Etkinlik Konumu");

  const webFallbackUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const primaryUrl = Platform.select({
    ios: `maps://?ll=${lat},${lng}&q=${encodedLabel}`,
    android: `geo:${lat},${lng}?q=${lat},${lng}(${encodedLabel})`,
    default: webFallbackUrl,
  });

  try {
    if (primaryUrl && Platform.OS !== "web") {
      const canOpen = await Linking.canOpenURL(primaryUrl);
      if (canOpen) {
        await Linking.openURL(primaryUrl);
        return true;
      }
    }
    await Linking.openURL(webFallbackUrl);
    return true;
  } catch {
    return false;
  }
}
