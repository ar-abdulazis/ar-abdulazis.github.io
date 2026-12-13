# 📖 `README.md` — Bagian Video (Lengkap)

Berikut adalah **bagian Video** untuk `README.md` Anda. Saya buat **lengkap dan detail**, mencakup semua skenario yang mungkin terjadi: video baru, sembunyikan video, override kategori, sampai troubleshooting.

---

## 📄 Bagian Video untuk `README.md`

Copy-paste bagian ini ke `README.md` Anda, **setelah bagian Blog**.

```markdown
## 🎬 VIDEO — Update (Hybrid: Otomatis + Manual)

Video di portfolio adalah **galeri** dari channel YouTube. Konten asli tetap di YouTube, portfolio hanya menampilkan **kartu** (thumbnail, judul, durasi, views) dan memutar video langsung di modal.

### Arsitektur
```

YouTube (konten asli)
↓ (RSS)
GitHub Actions (cron harian)
↓
videos.json (generated)
↓
Halaman video (/dokumentasi/video/)
↓
Klik kartu → modal player → putar video

````

### File Penting

| File | Fungsi | Siapa yang Edit |
|------|--------|-----------------|
| `dokumentasi/video/videos.json` | Metadata video (generated) | 🤖 GitHub Actions |
| `dokumentasi/video/videos-override.json` | Override manual (opsional) | ✍️ Anda |
| `scripts/fetch-youtube.js` | Script fetch RSS | ✍️ Anda (kalau mau ubah mapping) |
| `.github/workflows/update-videos.yml` | Konfigurasi cron | ✍️ Anda (kalau mau ubah jadwal) |
| `assets/js/video.js` | Logika render + modal | ✍️ Anda (kalau mau ubah tampilan) |
| `assets/css/video.css` | Styling kartu + modal | ✍️ Anda (kalau mau ubah tampilan) |

> 💡 **`videos-override.json`** belum ada — akan dibuat nanti kalau Anda mau override. Untuk sekarang, cukup pakai `videos.json` generated.

### Kapan Update?

| Skenario | Perlu Manual? | Aksi |
|----------|:-------------:|------|
| Upload video baru di YouTube | ❌ Tidak | Otomatis (tunggu cron / trigger manual) |
| Edit video di YouTube | ❌ Tidak | Otomatis (tunggu cron / trigger manual) |
| Hapus video di YouTube | ❌ Tidak | Otomatis (hilang dari RSS) |
| Sembunyikan video dari portfolio | ✅ **Ya** | Edit `videos-override.json` (perlu setup dulu) |
| Ubah kategori video | ✅ **Ya** | Edit `videos-override.json` atau `CATEGORY_KEYWORDS` |
| Ubah judul tampilan | ✅ **Ya** | Edit `videos-override.json` |
| Ubah mapping kategori | ✅ **Ya** | Edit `scripts/fetch-youtube.js` |
| Ubah jadwal cron | ✅ **Ya** | Edit `.github/workflows/update-videos.yml` |
| Ubah Channel ID | ✅ **Ya** | Edit `scripts/fetch-youtube.js` |

---

### 🔵 Skenario 1: Upload Video Baru di YouTube

**Langkah:**

1. **Upload video** ke channel YouTube Anda:
   - **Judul** — jelas & deskriptif
   - **Deskripsi** — isi dengan kata kunci (untuk deteksi kategori otomatis)
   - **Thumbnail** — upload custom (atau biarkan YouTube pilih)
   - **Tag** — tambahkan tag relevan
2. **Publish** (atau set **Public**)
3. **Tunggu** cron jalan (tiap hari jam 05:00 WIB)
4. **Atau trigger manual** (kalau tidak mau tunggu):
   - Buka repo GitHub → tab **Actions**
   - Klik **Update Videos** (sidebar kiri)
   - Klik **Run workflow** → **Run workflow**
   - Tunggu ~30 detik
5. **Refresh** `/dokumentasi/video/` → video baru muncul

**Tidak perlu** edit file apapun. **Tidak perlu** push. **Tidak perlu** buka GitHub Desktop.

> 💡 **Tips:** Supaya kategori terdeteksi otomatis, gunakan keyword di judul/deskripsi: `tutorial`, `cara`, `review`, `termux`, `linux`, `garmen`, `coding`, dll. (lihat `CATEGORY_KEYWORDS` di `scripts/fetch-youtube.js`)

---

### 🟡 Skenario 2: Sembunyikan Video dari Portfolio

**Kapan:** Video terlalu personal, sudah usang, atau tidak mau ditampilkan di portfolio (tapi tetap ada di YouTube).

**Setup Awal (sekali saja):**

Karena `videos-override.json` belum ada, buat dulu file `dokumentasi/video/videos-override.json`:

```json
{
  "last_updated": "2026-12-14T12:00:00Z",
  "hidden": [],
  "override": {}
}
````

**Langkah Sembunyikan:**

1. **Buka** `dokumentasi/video/videos.json` (di GitHub atau lokal)
2. **Cari** video yang mau disembunyikan → copy field `"id"` (video ID YouTube, 11 karakter):
   ```json
   {
     "id": "dQw4w9WgXcQ",
     "title": "Video yang Mau Disembunyikan",
     ...
   }
   ```
3. **Buka** `dokumentasi/video/videos-override.json`
4. **Tambahkan** ID ke array `hidden`:
   ```json
   {
     "last_updated": "2026-12-14T12:00:00Z",
     "hidden": ["dQw4w9WgXcQ"],
     "override": {}
   }
   ```
5. **Update** `last_updated`
6. **Push** via GitHub Desktop:
   - Summary: `chore(video): sembunyikan video xxx`
   - Commit → Push
7. **Refresh** `/dokumentasi/video/` → video hilang dari daftar

> ⚠️ **Perlu update `video.js`** — saat ini `video.js` **belum** support `videos-override.json`. Kalau mau fitur ini berfungsi, perlu update `video.js` untuk baca & merge override. Bilang saja kalau mau saya buatkan.

**Alternatif tanpa override:** Hapus video dari YouTube (paling simpel, tapi video hilang dari channel).

---

### 🟢 Skenario 3: Ubah Kategori Video

**Kapan:** Video terdeteksi sebagai `lainnya` tapi Anda mau tampil sebagai `tutorial`.

**Opsi A — Ubah di YouTube (paling simpel):**

1. Buka YouTube Studio → edit video
2. Tambahkan keyword di **deskripsi**: `tutorial`, `cara`, `termux`, dll.
3. Simpan
4. Tunggu cron / trigger manual Actions
5. Kategori otomatis berubah

**Opsi B — Override via `videos-override.json`:**

1. Buka `videos.json` → cari `"id"` video
2. Buka `videos-override.json`
3. Tambahkan override:
   ```json
   {
     "last_updated": "2026-12-14T12:00:00Z",
     "hidden": [],
     "override": {
       "dQw4w9WgXcQ": {
         "category": "tutorial"
       }
     }
   }
   ```
4. Push
5. Refresh

> ⚠️ **Sama seperti Skenario 2** — perlu update `video.js` untuk support override.

**Opsi C — Ubah mapping keyword di script:**

1. Buka `scripts/fetch-youtube.js`
2. Cari `CATEGORY_KEYWORDS`:
   ```javascript
   const CATEGORY_KEYWORDS = {
     "tutorial": "tutorial",
     "cara": "tutorial",
     "review": "review",
     ...
   };
   ```
3. Tambahkan keyword baru:
   ```javascript
   const CATEGORY_KEYWORDS = {
     "tutorial": "tutorial",
     "cara": "tutorial",
     "how to": "tutorial",
     "termux": "termux",
     "linux": "linux",
     "garmen": "garmen",
     "pola": "garmen",
     "coding": "coding",         ← baru
     "programming": "coding",    ← baru
     "web": "web",               ← baru
     ...
   };
   ```
4. Push
5. Trigger manual Actions
6. Refresh

---

### 🟣 Skenario 4: Ubah Mapping Keyword → Kategori

**Kapan:** Anda mau keyword `setup` otomatis jadi kategori `tutorial` (bukan `lainnya`).

**Langkah:**

1. **Buka** `scripts/fetch-youtube.js`
2. **Cari** objek `CATEGORY_KEYWORDS`:
   ```javascript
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
   ```
3. **Tambahkan** mapping baru:
   ```javascript
   const CATEGORY_KEYWORDS = {
     "tutorial": "tutorial",
     "cara": "tutorial",
     "how to": "tutorial",
     "review": "review",
     "ulasan": "review",
     "live": "live",
     "coding": "coding",
     "programming": "coding",
     "termux": "termux",
     "linux": "linux",
     "garmen": "garmen",
     "pola": "garmen",
     "setup": "tutorial",      ← baru
     "instalasi": "tutorial",  ← baru
     "tips": "tutorial",       ← baru
   };
   ```
4. **Push** via GitHub Desktop:
   - Summary: `feat(video): tambah mapping keyword setup → tutorial`
   - Commit → Push
5. **Trigger manual** GitHub Actions (karena `videos.json` perlu di-regenerate):
   - Actions → **Update Videos** → **Run workflow**
6. **Refresh** `/dokumentasi/video/` → kategori berubah

---

### 🟠 Skenario 5: Ubah Channel ID

**Kapan:** Anda ganti channel YouTube, atau salah input Channel ID.

**Langkah:**

1. **Buka** `scripts/fetch-youtube.js`
2. **Cari** baris:
   ```javascript
   const CHANNEL_ID = "UCxxxxxxxxxxxxxxxxxxxxx"; // ← GANTI INI
   const CHANNEL_HANDLE = "@ar.abdulazis"; // ← GANTI INI
   ```
3. **Ganti** dengan Channel ID & handle baru:
   ```javascript
   const CHANNEL_ID = "UCxxxxxxxxxxxxxxxxxxxxx";
   const CHANNEL_HANDLE = "@nama-channel-baru";
   ```
4. **Push**
5. **Trigger manual** Actions
6. **Refresh** `/dokumentasi/video/`

**Cara dapat Channel ID:**

1. Buka channel YouTube di browser
2. Ctrl+U (View Source)
3. Ctrl+F → `"channelId":"UC`
4. Copy ID (mulai `UC`, panjang ~24 karakter)

**Atau pakai tool:**

- [commentpicker.com/youtube-channel-id.php](https://commentpicker.com/youtube-channel-id.php)
- Masukkan URL channel → dapat Channel ID

---

### ⚙️ Skenario 6: Ubah Jadwal Cron

**Kapan:** Anda mau update video 2x sehari, atau tiap minggu saja.

**Langkah:**

1. **Buka** `.github/workflows/update-videos.yml`
2. **Cari** baris:
   ```yaml
   schedule:
     - cron: "0 22 * * *" # tiap hari jam 05:00 WIB (22:00 UTC)
   ```
3. **Ubah** sesuai kebutuhan:

   | Jadwal                          | Cron              |
   | ------------------------------- | ----------------- |
   | Tiap hari jam 05:00 WIB         | `'0 22 * * *'`    |
   | Tiap hari jam 05:00 & 17:00 WIB | `'0 22,10 * * *'` |
   | Tiap Senin jam 05:00 WIB        | `'0 22 * * 1'`    |
   | Tiap 6 jam                      | `'0 */6 * * *'`   |

   > Format cron: `menit jam hari-bulan bulan hari-minggu`
   > WIB = UTC+7, jadi jam 05:00 WIB = 22:00 UTC (hari sebelumnya)

4. **Push**
5. Cron baru aktif otomatis

---

### 🔍 Skenario 7: Troubleshooting

#### Error: "gagal memuat video" di halaman video

**Penyebab:** `videos.json` tidak ada / rusak.

**Fix:**

1. Cek `videos.json` di repo — apakah ada?
2. Kalau tidak ada → trigger manual GitHub Actions
3. Kalau ada tapi rusak → validasi di [jsonlint.com](https://jsonlint.com)
4. Kalau Actions gagal → cek log di tab **Actions**

#### Error: Actions gagal `HTTP 404`

**Penyebab:** Channel ID salah, atau RSS YouTube tidak tersedia.

**Fix:**

1. Cek Channel ID di `scripts/fetch-youtube.js`
2. Buka di browser: `https://www.youtube.com/feeds/videos.xml?channel_id=UC...`
3. Kalau error → Channel ID salah atau channel tidak punya RSS

#### Error: Thumbnail tidak muncul

**Penyebab:** URL thumbnail di `videos.json` tidak valid.

**Fix:**

1. Cek `videos.json` — field `thumbnail`
2. Format URL harus: `https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg`
3. Kalau salah, override via `videos-override.json` (perlu update `video.js`)

#### Error: Actions gagal `Permission denied`

**Penyebab:** Workflow tidak punya izin commit.

**Fix:** Pastikan di `.github/workflows/update-videos.yml` ada:

```yaml
permissions:
  contents: write
```

#### Error: Video baru tidak muncul meski sudah tunggu cron

**Penyebab:** Cron belum jalan, atau RSS cache.

**Fix:**

1. Trigger manual: Actions → **Update Videos** → **Run workflow**
2. Tunggu 1-2 menit (GitHub Pages build)
3. Refresh dengan **Ctrl+Shift+R** (hard refresh)

#### Error: Modal video tidak muncul saat klik

**Penyebab:** `video.js` error, atau elemen modal tidak ada di HTML.

**Fix:**

1. Buka DevTools (F12) → tab **Console**
2. Lihat error merah
3. Pastikan `index.html` punya elemen `#video-modal`, `#video-modal-iframe`, dll.
4. Pastikan `video.js` di-load setelah `docs.js`

---

### 📊 Cara Cek Video ID

Untuk override/hide, Anda perlu **video ID**. Cara ceknya:

1. Buka `dokumentasi/video/videos.json` di GitHub
2. Cari video yang mau di-override
3. Copy field `"id"` — formatnya 11 karakter, misal: `dQw4w9WgXcQ`

**Atau dari URL YouTube:**

- `https://www.youtube.com/watch?v=dQw4w9WgXcQ` → ID = `dQw4w9WgXcQ`

---

### ✅ Checklist Update Video

**Untuk upload video baru:**

```
[ ] Video sudah di-upload ke YouTube (Public)
[ ] Judul & deskripsi berisi keyword untuk deteksi kategori
[ ] (Opsional) Trigger manual GitHub Actions
[ ] Tunggu cron / refresh
[ ] Test di /dokumentasi/video/
```

**Untuk sembunyikan/override video (perlu setup `videos-override.json` dulu):**

```
[ ] Buat videos-override.json (kalau belum ada)
[ ] Cari ID video di videos.json
[ ] Edit videos-override.json (hidden / override)
[ ] Update last_updated
[ ] Push via GitHub Desktop
[ ] Test di /dokumentasi/video/
```

**Untuk ubah mapping kategori:**

```
[ ] Edit scripts/fetch-youtube.js (CATEGORY_KEYWORDS)
[ ] Push
[ ] Trigger manual GitHub Actions
[ ] Test di /dokumentasi/video/
```

**Untuk ubah Channel ID:**

```
[ ] Dapat Channel ID baru (Ctrl+U di channel YouTube)
[ ] Edit scripts/fetch-youtube.js (CHANNEL_ID + CHANNEL_HANDLE)
[ ] Push
[ ] Trigger manual GitHub Actions
[ ] Test di /dokumentasi/video/
```

---

### 📋 Struktur `videos-override.json` — Referensi Cepat

```json
{
  "last_updated": "2026-12-14T12:00:00Z",
  "hidden": ["dQw4w9WgXcQ", "abcdefghijk"],
  "override": {
    "lmnopqrstuv": {
      "category": "tutorial",
      "title": "Judul Custom yang Lebih Menarik",
      "thumbnail": "https://custom-thumbnail.jpg"
    },
    "wxyz1234567": {
      "category": "review"
    }
  }
}
```

**Field yang bisa di-override:**

- `title` — judul tampilan
- `description` — deskripsi
- `thumbnail` — URL gambar custom
- `category` — kategori
- `date` — tanggal (format `YYYY-MM-DD`)
- `duration` — durasi (format `M:SS` atau `H:MM:SS`)
- `views` — jumlah views

> ⚠️ **`videos-override.json` belum berfungsi** sampai `video.js` di-update untuk support override. Bilang saja kalau mau saya buatkan update-nya.

---

### 🎯 Tips Video

1. **Keyword di judul/deskripsi** = kategori otomatis. Konsisten pakai `tutorial`, `cara`, `termux`, `linux`, `garmen`, dll.
2. **Thumbnail custom** di YouTube = tampilan lebih menarik di portfolio. Upload thumbnail 1280×720.
3. **Durasi** otomatis dari RSS (kalau tersedia). Kalau tidak ada, kosong.
4. **Views** otomatis dari RSS. Update tiap cron jalan.
5. **Modal player** pakai YouTube Embed — tidak perlu library tambahan.
6. **RSS YouTube limit 15 video terbaru** — kalau mau semua video, perlu YouTube Data API (lebih kompleks).

```

---

## 📋 Ringkasan yang Berubah

| Bagian | Status |
|--------|--------|
| **Arsitektur video** | ✅ Dijelaskan (diagram alur) |
| **File penting** | ✅ Tabel lengkap |
| **Kapan update** | ✅ Tabel skenario |
| **7 skenario update** | ✅ Detail langkah demi langkah |
| **Troubleshooting** | ✅ 6 error umum + fix |
| **Cara cek video ID** | ✅ 2 cara |
| **Checklist** | ✅ 4 checklist (upload, override, mapping, channel) |
| **Struktur override JSON** | ✅ Referensi + field yang bisa di-override |
| **Tips** | ✅ 6 tips penting |

---

## 🎯 Yang Bisa Ditambahkan Nanti

Kalau Anda mau, saya bisa:
1. **Update `video.js`** — support `videos-override.json` (sembunyikan/override tanpa edit script)
2. **Buat `videos-override.json`** — file kosong siap pakai
3. **Tambah fitur "views real-time"** — via YouTube Data API (perlu API key)

---

## 🚀 Langkah Selanjutnya

Setelah `README.md` bagian Video selesai:

1. **SEO Final** — `robots.txt` + `sitemap.xml` + submit Google Search Console
2. **Deploy & Lighthouse audit**
3. **`README.md` bagian Proyek & Karir** — panduan update manual di `index.html`
4. **`README.md` bagian Setup Awal** — panduan kalau ada kolaborator baru

**Mau saya lanjut ke bagian Proyek & Karir untuk `README.md`?** Atau ada yang perlu di-tweak dulu di bagian Video? 🎬✨
```
