const appJson = require("./app.json");

/**
 * Dinamik baseUrl desteği:
 * - Yerel geliştirme / Expo Go: EXPO_BASE_URL boş -> kök dizin ("/")
 * - GitHub Pages proje reposu: EXPO_BASE_URL="/<repo-adi>" -> tüm Expo Router & asset yolları otomatik uyumlu
 */
module.exports = () => {
  const rawBase = (process.env.EXPO_BASE_URL || "").trim();
  const normalizedBase =
    rawBase && rawBase !== "/"
      ? `/${rawBase.replace(/^\/+|\/+$/g, "")}`
      : "";

  return {
    ...appJson.expo,
    experiments: {
      ...(appJson.expo.experiments || {}),
      ...(normalizedBase ? { baseUrl: normalizedBase } : {}),
    },
  };
};
