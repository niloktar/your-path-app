/**
 * Your Path Social Club — Admin Paneli Yapılandırma Şablonu
 *
 * Bu dosyayı `admin/config.js` olarak kopyalayıp kendi Firebase Web SDK ve
 * Cloudflare R2 (S3 uyumlu presign endpoint) bilgilerinizi girin.
 * `admin/config.js` dosyası `.gitignore` içinde korunmaktadır.
 */
window.YOUR_PATH_ADMIN_CONFIG = {
  firebase: {
    apiKey: "your-firebase-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.firebasestorage.app",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:0000000000000000",
    functionsRegion: "us-central1",
  },
  r2: {
    // PROJECT_SPEC.md Bölüm 6 — Cloudflare R2 Public CDN URL
    publicBaseUrl: "https://media.yourpathclub.com",
    // S3 uyumlu presigned PUT URL üreten Worker / API endpoint'i
    // Beklenen yanıt: { uploadUrl: "https://...", publicUrl: "https://media.yourpathclub.com/events/..." }
    presignEndpoint: "https://api.yourpathclub.com/r2/presign",
    // Opsiyonel Bearer API anahtarı (gerekiyorsa)
    presignAuthToken: "",
  },
};
