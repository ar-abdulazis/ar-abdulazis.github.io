#!/usr/bin/env node
/**
 * fetch-blogspot.js
 * Fetch RSS dari blogspot → generate posts-auto.json
 *
 * Cara pakai:
 *   node scripts/fetch-blogspot.js
 *
 * Output:
 *   dokumentasi/blog/posts-auto.json
 */

const fs = require("fs");
const path = require("path");

// ============================================================
// KONFIGURASI
// ============================================================
const BLOG_URL = "https://codeindex-dev.blogspot.com";
const RSS_URL = `${BLOG_URL}/feeds/posts/default?alt=json&max-results=50`;
const OUTPUT_PATH = path.join(__dirname, "..", "dokumentasi", "blog", "posts-auto.json");

// Mapping label blogspot → kategori portfolio
// Label di blogspot: DASAR, MENENGAH, LANJUT
const CATEGORY_MAP = {
  "dasar": "dasar",
  "menengah": "menengah",
  "lanjut": "lanjut",
  "pemula": "dasar",
  "advanced": "lanjut",
  "intermediate": "menengah",
  "beginner": "dasar",
};

// Mapping label blogspot → tag portfolio (lowercase)
const TAG_MAP = {
  "termux": "termux",
  "linux": "linux",
  "html": "html",
  "css": "css",
  "javascript": "javascript",
  "python": "python",
  "bash": "bash",
  "shell": "shell",
  "blogger": "blogger",
  "blogspot": "blogspot",
  "seo": "seo",
  "ai": "ai",
  "garmen": "garmen",
  "pola": "pola",
};

// ============================================================
// HELPER
// ============================================================

/**
 * Ambil thumbnail dari entry RSS
 * Coba beberapa sumber: media$thumbnail, lalu img di content
 */
function extractThumbnail(entry) {
  // 1. Coba dari media$thumbnail (paling andal)
  if (entry.media$thumbnail && entry.media$thumbnail.url) {
    // Blogspot thumbnail default s72-c (72px crop) → ganti ke s400 (400px)
    return entry.media$thumbnail.url.replace(/\/s72-c\//, "/s400/");
  }

  // 2. Coba dari content — ambil <img> pertama
  const content = entry.content?.$t || entry.summary?.$t || "";
  const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match) {
    return match[1].replace(/\/s72-c\//, "/s400/");
  }

  // 3. Tidak ada thumbnail
  return "";
}

/**
 * Ambil excerpt (ringkasan) dari content
 */
function extractExcerpt(entry, maxLength = 160) {
  const content = entry.summary?.$t || entry.content?.$t || "";
  // Strip HTML tags
  let text = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  if (text.length <= maxLength) return text;
  // Potong di kata terakhir, jangan di tengah kata
  return text.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
}

/**
 * Ambil link artikel
 */
function extractLink(entry) {
  const links = entry.link || [];
  const alt = links.find((l) => l.rel === "alternate");
  return alt ? alt.href : "";
}

/**
 * Ambil tanggal publikasi (format YYYY-MM-DD)
 */
function extractDate(entry) {
  const published = entry.published?.$t || entry.updated?.$t;
  if (!published) return new Date().toISOString().split("T")[0];
  return published.split("T")[0];
}

/**
 * Ambil label → map ke kategori
 */
function extractCategory(entry) {
  const labels = entry.category || [];
  if (labels.length === 0) return "dasar"; // default

  for (const label of labels) {
    const mapped = CATEGORY_MAP[label.term.toLowerCase()];
    if (mapped) return mapped;
  }

  // Kalau tidak ada yang match, pakai label pertama (lowercase)
  return labels[0].term.toLowerCase();
}

/**
 * Ambil label → map ke tags
 */
function extractTags(entry) {
  const labels = entry.category || [];
  const tags = [];

  for (const label of labels) {
    const term = label.term.toLowerCase();
    const mapped = TAG_MAP[term];
    if (mapped) tags.push(mapped);
    else tags.push(term);
  }

  // Ambil maksimal 4 tag, buang duplikat
  return [...new Set(tags)].slice(0, 4);
}

/**
 * Ambil judul
 */
function extractTitle(entry) {
  return entry.title?.$t || "Tanpa judul";
}

/**
 * Ambil ID unik
 */
function extractId(entry) {
  return entry.id?.$t || `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Estimasi waktu baca (kata / 200 wpm)
 */
function estimateReadTime(entry) {
  const content = entry.content?.$t || entry.summary?.$t || "";
  const text = content.replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// ============================================================
// MAIN
// ============================================================

async function main() {
  console.log("📡 Fetching:", RSS_URL);

  try {
    const res = await fetch(RSS_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; portfolio-blog-fetcher/1.0)",
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const entries = data.feed?.entry || [];

    console.log(`📝 Found ${entries.length} posts`);

    const posts = entries
      .map((entry) => ({
        id: extractId(entry),
        title: extractTitle(entry),
        url: extractLink(entry),
        thumbnail: extractThumbnail(entry),
        excerpt: extractExcerpt(entry),
        date: extractDate(entry),
        category: extractCategory(entry),
        tags: extractTags(entry),
        readTime: estimateReadTime(entry),
      }))
      .filter((p) => p.url); // hanya yang punya URL

    // Sort: terbaru dulu
    posts.sort((a, b) => (a.date < b.date ? 1 : -1));

    const output = {
      last_updated: new Date().toISOString(),
      source: BLOG_URL,
      total: posts.length,
      posts,
    };

    // Pastikan folder output ada
    const outputDir = path.dirname(OUTPUT_PATH);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), "utf-8");
    console.log(`✅ Generated: ${OUTPUT_PATH}`);
    console.log(`📊 Total: ${posts.length} posts`);
    console.log(`🕐 Last updated: ${output.last_updated}`);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

main();