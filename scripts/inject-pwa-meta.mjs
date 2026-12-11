import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(process.cwd(), "dist");
const rawBase = (process.env.EXPO_BASE_URL || "").trim();
const baseUrl =
  rawBase && rawBase !== "/" ? `/${rawBase.replace(/^\/+|\/+$/g, "")}` : "";

const indexPath = path.join(distDir, "index.html");
if (!fs.existsSync(indexPath)) {
  console.error("dist/index.html bulunamadı.");
  process.exit(1);
}

let html = fs.readFileSync(indexPath, "utf8");

const pwaHeadTags = [
  `<meta name="apple-mobile-web-app-capable" content="yes" />`,
  `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`,
  `<meta name="apple-mobile-web-app-title" content="Your Path" />`,
  `<link rel="manifest" href="${baseUrl}/manifest.json" />`,
  `<link rel="apple-touch-icon" href="${baseUrl}/apple-touch-icon.png" />`,
  `<link rel="icon" type="image/png" href="${baseUrl}/favicon.png" />`,
].join("\n    ");

if (!html.includes('rel="manifest"')) {
  html = html.replace("</head>", `    ${pwaHeadTags}\n  </head>`);
  fs.writeFileSync(indexPath, html, "utf8");
}

// GitHub Pages SPA yönlendirmesi için 404.html & .nojekyll
fs.copyFileSync(indexPath, path.join(distDir, "404.html"));
fs.writeFileSync(path.join(distDir, ".nojekyll"), "");

// manifest.json start_url & scope alanlarını baseUrl ile eşitle
const manifestPath = path.join(distDir, "manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.start_url = `${baseUrl}/`;
  manifest.scope = `${baseUrl}/`;
  manifest.icons = [
    {
      src: `${baseUrl}/icon-192.png`,
      sizes: "192x192",
      type: "image/png",
      purpose: "any maskable",
    },
    {
      src: `${baseUrl}/icon-512.png`,
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable",
    },
  ];
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
}

console.log(`PWA meta & SPA files ready (baseUrl="${baseUrl || "/"}")`);
