#!/usr/bin/env node
/**
 * fetch-youtube.js
 * Fetch RSS YouTube → generate videos.json
 *
 * Channel: Code Index (UC1Pwc34eZxlI6WO3U9qs49g)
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
// KONFIGURASI — CHANNEL YOUTUBE ANDA
// ============================================================
const CHANNEL_ID = "UC1Pwc34eZxlI6WO3U9qs49g";
const CHANNEL_HANDLE = "@codeindex-dev";
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const OUTPUT_PATH = path.join(__dirname, "..", "dokumentasi", "video", "videos.json");

// Mapping keyword di judul/deskripsi → kategori portfolio
const CATEGORY_KEYWORDS = {
  "tutorial": "tutorial",
  "cara": "tutorial",
  "how to": "tutorial",
  "panduan": "tutorial",
  "review": "review",
  "ulasan": "review",
  "live": "live",
  "coding": "coding",
  "programming": "coding",
  "ngoding": "coding",
  "termux": "termux",
  "linux": "linux",
  "garmen": "garmen",
  "pola": "garmen",
  "web": "web",
  "html": "web",
  "css": "web",
  "javascript": "web",
  "python": "coding",
  "otomasi": "otomasi",
  "automation": "otomasi",
  "skrip": "otomasi",
  "script": "otomasi",
};

// ============================================================
// HELPER
// ============================================================

/**
 * Parse XML RSS YouTube (sederhana, tanpa library)
 */
function parseXML(xml) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entryXml = match[1];
    const entry = {};

    // ID video
    const idMatch = entryXml.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    entry.videoId = idMatch ? idMatch[1] : "";

    // Judul
    const titleMatch = entryXml.match(/<title>([^<]+)<\/title>/);
    entry.title = titleMatch ? decodeXML(titleMatch[1]) : "";

    // Link
    const linkMatch = entryXml.match(/<link rel="alternate" href="([^"]+)"/);
    entry.url = linkMatch ? linkMatch[1] : `https://www.youtube.com/watch?v=${entry.videoId}`;

    // Tanggal publish
    const pubMatch = entryXml.match(/<published>([^<]+)<\/published>/);
    entry.published = pubMatch ? pubMatch[1] : "";

    // Thumbnail
    const thumbMatch = entryXml.match(/<media:thumbnail url="([^"]+)"/);
    entry.thumbnail = thumbMatch
      ? thumbMatch[1]
      : `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`;

    // Deskripsi
    const descMatch = entryXml.match(/<media:description>([\s\S]*?)<\/media:description>/);
    entry.description = descMatch ? decodeXML(descMatch[1]) : "";

    // Views (dari media:statistics)
    const viewsMatch = entryXml.match(/<media:statistics views="(\d+)"/);
    entry.views = viewsMatch ? parseInt(viewsMatch[1], 10) : 0;

    // Rating (dari media:starRating)
    const ratingMatch = entryXml.match(/<media:starRating count="(\d+)" average="([\d.]+)"/);
    entry.ratingCount = ratingMatch ? parseInt(ratingMatch[1], 10) : 0;
    entry.rating = ratingMatch ? parseFloat(ratingMatch[2]) : 0;

    // Durasi (dari yt:duration)
    const durMatch = entryXml.match(/<yt:duration seconds="(\d+)"/);
    entry.durationSeconds = durMatch ? parseInt(durMatch[1], 10) : 0;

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
 * Format durasi detik → "M:SS" atau "H:MM:SS"
 */
function formatDuration(seconds) {
  if (!seconds || seconds < 1) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Deteksi kategori dari judul & deskripsi
 */
function detectCategory(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  for (const [keyword, category] of Object.entries(CATEGORY_KEYWORDS)) {
    if (text.includes(keyword)) return category;
  }
  return "lainnya";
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

    const videos = entries
      .map((entry) => {
        const category = detectCategory(entry.title, entry.description);
        const date = entry.published ? entry.published.split("T")[0] : "";

        return {
          id: entry.videoId,
          title: entry.title,
          url: entry.url,
          thumbnail: entry.thumbnail,
          description: entry.description,
          published: entry.published,
          date,
          duration: formatDuration(entry.durationSeconds),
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

    // Tampilkan ringkasan
    if (videos.length > 0) {
      console.log("\n📋 Video terbaru:");
      videos.slice(0, 5).forEach((v, i) => {
        console.log(`   ${i + 1}. ${v.title} (${v.date})`);
      });
      if (videos.length > 5) {
        console.log(`   ... dan ${videos.length - 5} video lainnya`);
      }
    }
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

main();