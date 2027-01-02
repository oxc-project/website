import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const sponsorsDir = join(rootDir, "sponsors");

const sponsorsJson = JSON.parse(readFileSync(join(rootDir, "sponsors/sponsors.json"), "utf-8"));

// Tier thresholds based on sponsorkit.config.js
const TIER_THRESHOLDS = {
  gold: 500,
  silver: 200,
  bronze: 100,
  supporters: 20,
};

function getSponsorTier(monthlyDollars) {
  if (monthlyDollars >= TIER_THRESHOLDS.gold) return "gold";
  if (monthlyDollars >= TIER_THRESHOLDS.silver) return "silver";
  if (monthlyDollars >= TIER_THRESHOLDS.bronze) return "bronze";
  return "backers";
}

// Backers are shown at 40x40 px (w-10 h-10 in the theme's Sponsors.vue), but the
// avatar URLs point at 460-512 px originals of up to ~700 KB. Ask the image hosts
// for a 96 px version, which stays sharp on 2x screens.
const BACKER_AVATAR_SIZE = 96;

function resizeAvatar(url, size) {
  if (url.startsWith("https://images.opencollective.com/")) {
    const resized = new URL(url);
    resized.pathname = resized.pathname.replace(/\/(avatar|logo)\/\d+\.png$/, `/$1/${size}.png`);
    return resized.toString();
  }
  if (url.startsWith("https://avatars.githubusercontent.com/")) {
    const resized = new URL(url);
    resized.searchParams.set("s", String(size));
    return resized.toString();
  }
  return url;
}

function createSponsorItem(entry) {
  const sponsor = entry.sponsor;
  const name = sponsor.name || sponsor.login;
  const url = sponsor.linkUrl;
  const img = sponsor.avatarUrl;

  return { name, url, img };
}

// Group sponsors by tier
const tiers = {
  gold: [],
  silver: [],
  bronze: [],
  backers: [],
};

for (const entry of sponsorsJson) {
  const monthlyDollars = entry.monthlyDollars || 0;
  const tier = getSponsorTier(monthlyDollars);
  const item = createSponsorItem(entry);
  tiers[tier].push(item);
}

// Build output
const output = [];

if (tiers.gold.length > 0) {
  output.push({
    tier: "Gold Sponsors",
    size: "big",
    items: tiers.gold,
  });
}

if (tiers.silver.length > 0) {
  output.push({
    tier: "Silver Sponsors",
    size: "big",
    items: tiers.silver,
  });
}

if (tiers.bronze.length > 0) {
  output.push({
    tier: "Bronze Sponsors",
    size: "medium",
    items: tiers.bronze,
  });
}

if (tiers.backers.length > 0) {
  output.push({
    tier: "Backers",
    size: "avatar",
    items: tiers.backers.map((item) => ({
      ...item,
      img: resizeAvatar(item.img, BACKER_AVATAR_SIZE),
    })),
  });
}

// Generate TypeScript file
const tsContent = `/**
 * OXC Sponsor Data
 * Generated from sponsors/sponsors.json
 */

import type { SponsorTier } from "@voidzero-dev/vitepress-theme/src/types/sponsors";

export const sponsors: SponsorTier[] = ${JSON.stringify(output, null, 2)};
`;

writeFileSync(join(rootDir, ".vitepress/theme/landing/sponsors.ts"), tsContent);

console.log("Generated sponsors.ts");
console.log(`  Gold: ${tiers.gold.length}`);
console.log(`  Silver: ${tiers.silver.length}`);
console.log(`  Bronze: ${tiers.bronze.length}`);
console.log(`  Backers: ${tiers.backers.length}`);

// Copy sponsors.svg to public if it exists
const svgSource = join(sponsorsDir, "sponsors.svg");
const svgDest = join(rootDir, "public/sponsors.svg");
if (existsSync(svgSource)) {
  copyFileSync(svgSource, svgDest);
  console.log("Copied sponsors.svg to public/");
}
