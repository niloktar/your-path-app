import React from "react";
import { Linking } from "react-native";
import { BadgeUnlockedModal } from "@/components/badges/BadgeUnlockedModal";
import { getBadgeVariantForStep } from "@/components/badges/MysticBadgeArt";
import type { EarnedBadge } from "@/types/models";
import { formatHistoryDate } from "@/utils/date";

interface BadgeDetailSheetProps {
  visible: boolean;
  badge: EarnedBadge | null;
  onClose: () => void;
}

/**
 * Spiral üzerindeki açılmış madalyaya tıklandığında 2. referans görseldeki
 * canlı mavi "Rozet Açıldı!" kutlama çekmecesini açar ve yalnızca o etkinliğe
 * katılan kullanıcıya açık olan Google Fotoğraflar albümüne yönlendirir.
 */
export function BadgeDetailSheet({
  visible,
  badge,
  onClose,
}: BadgeDetailSheetProps) {
  if (!visible || !badge) return null;

  const handleOpenAlbum = async () => {
    if (!badge.googlePhotosAlbumUrl) return;
    try {
      await Linking.openURL(badge.googlePhotosAlbumUrl);
    } catch {
      // Harici tarayıcı açılamazsa sessizce geç
    }
  };

  const variant = getBadgeVariantForStep(badge.spiralStep);
  const shape =
    variant === "starter-rainbow" || variant === "powerful-hand"
      ? "arch"
      : "circle";

  return (
    <BadgeUnlockedModal
      visible={visible}
      onClose={onClose}
      variant={variant}
      shape={shape}
      eyebrow={`✦ SPİRAL ADIMI #${badge.spiralStep}`}
      headline={"Rozet\nAçıldı!"}
      title={badge.title}
      description={`Katılım tarihi: ${formatHistoryDate(badge.unlockedAt)}. ${
        badge.googlePhotosAlbumUrl
          ? "Bu atölyede çekilen özel fotoğraf albümü hesabına açıldı!"
          : "Etkinlik fotoğraf albümü hazırlandığında buradan açabileceksin."
      }`}
      highlightPill={`Spiral Madalyası #${badge.spiralStep}`}
      secondaryButtonLabel={
        badge.googlePhotosAlbumUrl
          ? "Etkinlik Fotoğraf Albümünü Aç"
          : undefined
      }
      onSecondaryPress={badge.googlePhotosAlbumUrl ? handleOpenAlbum : undefined}
      primaryButtonLabel="Kaydet"
    />
  );
}
