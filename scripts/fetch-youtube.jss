#!/usr/bin/env node
/**
 * fetch-youtube.js
 * Fetch RSS YouTube → generate videos.json
 *
 * Cara pakai:
 *   node scripts/fetch-youtube.js
 *
 * Output:
 *   dokumentasi/video/videos.json
 */

const fs = require("fs");
const path = require("path");

// ============================================================
// KONFIGURASI — GANTI CHANNEL_ID DENGAN MILIK ANDA
// ============================================================
const CHANNEL_ID = "UCxxxxxxxxxxxxxxxxxxxxx"; // ← GANTI INI
const CHANNEL_HANDLE = "@ar.abdulazis"; // ← GANTI INI (opsional)
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const OUTPUT_PATH = path.join(
  __dirname,
  "..",
  "dokumentasi",
  "video",
  "videos.json",
);

// Mapping tag YouTube → kategori portfolio
// (YouTube tidak punya "label" seperti Blogspot, jadi kita pakai keyword di judul)
const CATEGORY_KEYWORDS = {
  tutorial: "tutorial",
  cara: "tutorial",
  "how to": "tutorial",
  review: "review",
  ulasan: "review",
  live: "live",
  coding: "coding",
  programming: "coding",
  termux: "termux",
  linux: "linux",
  garmen: "garmen",
  pola: "garmen",
};

// ============================================================
// HELPER
// ============================================================

/**
 * Parse XML sederhana (tanpa library)
 * Untuk RSS YouTube, struktur cukup sederhana
 */
function parseXML(xml) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entryXml = match[1];
    const entry = {};

    // ID
    const idMatch = entryXml.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    entry.videoId = idMatch ? idMatch[1] : "";

    // Title
    const titleMatch = entryXml.match(/<title>([^<]+)<\/title>/);
    entry.title = titleMatch ? decodeXML(titleMatch[1]) : "";

    // Link
    const linkMatch = entryXml.match(/<link rel="alternate" href="([^"]+)"/);
    entry.url = linkMatch
      ? linkMatch[1]
      : `https://www.youtube.com/watch?v=${entry.videoId}`;

    // Published
    const pubMatch = entryXml.match(/<published>([^<]+)<\/published>/);
    entry.published = pubMatch ? pubMatch[1] : "";

    // Thumbnail
    const thumbMatch = entryXml.match(/<media:thumbnail url="([^"]+)"/);
    entry.thumbnail = thumbMatch
      ? thumbMatch[1]
      : `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`;

    // Description
    const descMatch = entryXml.match(
      /<media:description>([\s\S]*?)<\/media:description>/,
    );
    entry.description = descMatch ? decodeXML(descMatch[1]) : "";

    // Views (dari media:statistics)
    const viewsMatch = entryXml.match(/<media:statistics views="(\d+)"/);
    entry.views = viewsMatch ? parseInt(viewsMatch[1], 10) : 0;

    // Rating (dari media:starRating)
    const ratingMatch = entryXml.match(
      /<media:starRating count="(\d+)" average="([\d.]+)"/,
    );
    entry.ratingCount = ratingMatch ? parseInt(ratingMatch[1], 10) : 0;
    entry.rating = ratingMatch ? parseFloat(ratingMatch[2]) : 0;

    entries.push(entry);
  }

  return entries;
}

/**
 * Decode XML entities
 */
function decodeXML(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

/**
 * Tentukan kategori dari judul & deskripsi
 */
function detectCategory(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  for (const [keyword, category] of Object.entries(CATEGORY_KEYWORDS)) {
    if (text.includes(keyword)) return category;
  }
  return "lainnya";
}

/**
 * Format durasi dari ISO 8601 (PT1H2M3S) → "1:02:03"
 * (YouTube RSS tidak selalu punya durasi, tapi kalau ada kita parse)
 */
function formatDuration(isoDuration) {
  if (!isoDuration) return "";
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "";
  const h = parseInt(match[1] || "0", 10);
  const m = parseInt(match[2] || "0", 10);
  const s = parseInt(match[3] || "0", 10);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Ambil durasi dari XML (kalau ada)
 */
function extractDuration(entryXml) {
  const match = entryXml.match(/<yt:duration seconds="(\d+)"/);
  if (match) {
    const total = parseInt(match[1], 10);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  return "";
}

// ============================================================
// MAIN
// ============================================================

async function main() {
  console.log("📡 Fetching:", RSS_URL);

  if (CHANNEL_ID === "UCxxxxxxxxxxxxxxxxxxxxx") {
    console.error("❌ CHANNEL_ID belum di-set!");
    console.error("   Buka scripts/fetch-youtube.js dan ganti CHANNEL_ID.");
    process.exit(1);
  }

  try {
    const res = await fetch(RSS_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; portfolio-video-fetcher/1.0)",
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const xml = await res.text();
    const entries = parseXML(xml);

    console.log(`📹 Found ${entries.length} videos`);

    // Parse durasi dari XML mentah (per entry)
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    const rawEntries = [];
    let match;
    while ((match = entryRegex.exec(xml)) !== null) {
      rawEntries.push(match[1]);
    }

    const videos = entries
      .map((entry, idx) => {
        const duration = extractDuration(rawEntries[idx] || "");
        const category = detectCategory(entry.title, entry.description);

        return {
          id: entry.videoId,
          title: entry.title,
          url: entry.url,
          thumbnail: entry.thumbnail,
          description: entry.description,
          published: entry.published.split("T")[0],
          date: entry.published.split("T")[0],
          duration,
          views: entry.views,
          category,
        };
      })
      .filter((v) => v.id);

    // Sort: terbaru dulu
    videos.sort((a, b) => (a.date < b.date ? 1 : -1));

    const output = {
      last_updated: new Date().toISOString(),
      channel: CHANNEL_HANDLE,
      channel_id: CHANNEL_ID,
      total: videos.length,
      videos,
    };

    // Pastikan folder output ada
    const outputDir = path.dirname(OUTPUT_PATH);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), "utf-8");
    console.log(`✅ Generated: ${OUTPUT_PATH}`);
    console.log(`📊 Total: ${videos.length} videos`);
    console.log(`🕐 Last updated: ${output.last_updated}`);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

main();
