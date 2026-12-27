
Update `videos.json` bisa lewat **dua jalur**:

1. **Manual** — jalankan `node scripts/fetch-youtube.js` di lokal, lalu commit & push.
2. **Otomatis** — GitHub Actions (`.github/workflows/update-videos.yml`) jalan:
   - **Cron harian** jam 05:00 WIB (22:00 UTC), atau
   - **Manual** dari tab **Actions → Update Videos → Run workflow**, atau
   - **Otomatis** saat `scripts/fetch-youtube.js` atau workflow itu sendiri diubah (push).

### File Penting

| File | Fungsi | Siapa yang Edit |
|------|--------|-----------------|
| `dokumentasi/video/videos.json` | Metadata video (generated) | 🔄 GitHub Actions / `node scripts/fetch-youtube.js` |
| `scripts/fetch-youtube.js` | Fetch RSS YouTube → tulis `videos.json` | ✏️ Anda (channel, mapping kategori) |
| `.github/workflows/update-videos.yml` | Cron + trigger manual Actions | ✏️ Anda (jadwal, trigger) |
| `dokumentasi/video/index.html` | Halaman galeri video | ✏️ Anda (teks / judul) |
| `assets/js/video.js` | Logika render + filter + modal | ✏️ Anda (tampilan) |
| `assets/css/video.css` | Styling kartu + modal | ✏️ Anda (tampilan) |

> 💡 `videos-override.json` **belum ada** dan **belum didukung** `video.js`.
> Semua video dari RSS channel tampil apa adanya. Kalau nanti perlu
> sembunyikan/override video, fitur ini bisa ditambahkan.

### Kapan Update?

| Skenario | Otomatis? | Aksi |
|----------|:---------:|------|
| Upload video baru di YouTube | ✅ Ya | Tunggu cron harian, atau trigger manual Actions |
| Edit judul/deskripsi di YouTube | ✅ Ya | Tunggu cron / trigger manual Actions |
| Hapus video di YouTube | ✅ Ya | Tunggu cron / trigger manual Actions (video hilang dari RSS) |
| Ubah kategori (keyword) | ⚠️ Sebagian | Edit `CATEGORY_KEYWORDS` di script → push → Actions jalan otomatis |
| Ubah Channel ID / handle | ⚠️ Sebagian | Edit `CHANNEL_ID` + `CHANNEL_HANDLE` → push → Actions jalan otomatis |
| Ubah jadwal cron | ✅ Ya | Edit `cron` di workflow → push |
| Ubah teks halaman video | ❌ Tidak | Edit `dokumentasi/video/index.html` → push |
| Ubah tampilan kartu/modal | ❌ Tidak | Edit `assets/css/video.css` / `assets/js/video.js` → push |
| Jalankan manual di lokal | ✅ Ya | `node scripts/fetch-youtube.js` → commit → push |

---

### 🔄 Skenario 1: Upload Video Baru di YouTube

**Langkah:**

1. **Upload video** ke channel **Code Index**:
   - **Judul** — jelas & deskriptif
   - **Deskripsi** — isi kata kunci untuk deteksi kategori otomatis
     (`tutorial`, `cara`, `live`, `termux`, `linux`, `garmen`, dll.)
   - **Thumbnail** — upload custom (1280×720) atau biarkan YouTube pilih
   - **Publish** (Public)
2. **Tunggu** salah satu:
   - **Cron harian** — tiap hari 05:00 WIB (22:00 UTC), atau
   - **Trigger manual**: repo GitHub → tab **Actions** → **Update Videos** →
     **Run workflow** → **Run workflow** → tunggu ~30 detik.
3. **Tunggu** GitHub Pages build (1–2 menit).
4. **Refresh** `/dokumentasi/video/` dengan **Ctrl+Shift+R** → video baru muncul.

**Tidak perlu** edit file apapun. **Tidak perlu** push manual.

> ⚠️ RSS YouTube hanya berisi **15 video terbaru**. Kalau channel sudah
> punya >15 video, video lama tidak akan muncul di `videos.json` — perlu
> YouTube Data API untuk mengambil semuanya (lebih kompleks).

---

### 🖥️ Skenario 2: Update Manual di Lokal

**Kapan:** Ingin update cepat tanpa menunggu cron, atau testing sebelum push.

**Langkah:**

1. Buka terminal di root repo.
2. Jalankan:
   ```bash
   node scripts/fetch-youtube.js