const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rootDir = escapeRegex(path.resolve(__dirname));

// Only exclude top-level Firebase Cloud Functions & Admin HTML folders (never node_modules/firebase/functions)
config.resolver.blockList = [
  new RegExp(`^${rootDir}[/\\\\]functions[/\\\\].*`),
  new RegExp(`^${rootDir}[/\\\\]admin[/\\\\].*`),
];

// Firebase JS SDK compatibility with Metro package exports
config.resolver.sourceExts = [...(config.resolver.sourceExts || []), "cjs"];

module.exports = config;
