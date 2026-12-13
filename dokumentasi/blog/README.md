# 📖 `README.md` — Bagian Blog (Lengkap)

Berikut adalah **bagian Blog** untuk `README.md` Anda. Saya buat **lengkap dan detail**, mencakup semua skenario yang mungkin terjadi: posting baru, edit artikel, sembunyikan artikel, override kategori, sampai troubleshooting.

---

## 📄 Bagian Blog untuk `README.md`

Copy-paste bagian ini ke `README.md` Anda, **ganti bagian "BLOG — Update Otomatis"** yang sebelumnya.

```markdown
## 📝 BLOG — Update (Hybrid: Otomatis + Manual)

Blog di portfolio adalah **kurator** dari Blogspot. Konten asli tetap di Blogspot, portfolio hanya menampilkan **kartu** (judul, thumbnail, excerpt, tanggal) dan mengarahkan pengunjung ke Blogspot.

### Arsitektur

```
Blogspot (konten asli)
    ↓ (RSS)
GitHub Actions (cron harian)
    ↓
posts-auto.json (generated)
    ↓
    + posts-override.json (manual, opsional)
    ↓
Halaman blog (/dokumentasi/blog/)
    ↓
Klik kartu → buka Blogspot di tab baru
```

### File Penting

| File | Fungsi | Siapa yang Edit |
|------|--------|-----------------|
| `dokumentasi/blog/posts-auto.json` | Metadata artikel (generated) | 🤖 GitHub Actions |
| `dokumentasi/blog/posts-override.json` | Override manual | ✍️ Anda |
| `scripts/fetch-blogspot.js` | Script fetch RSS | ✍️ Anda (kalau mau ubah mapping) |
| `.github/workflows/update-blog.yml` | Konfigurasi cron | ✍️ Anda (kalau mau ubah jadwal) |
| `assets/js/blog.js` | Logika render | ✍️ Anda (kalau mau ubah tampilan) |
| `assets/css/blog.css` | Styling kartu | ✍️ Anda (kalau mau ubah tampilan) |

### Kapan Update?

| Skenario | Perlu Manual? | Aksi |
|----------|:-------------:|------|
| Posting artikel baru di Blogspot | ❌ Tidak | Otomatis (tunggu cron / trigger manual) |
| Edit artikel di Blogspot | ❌ Tidak | Otomatis (tunggu cron / trigger manual) |
| Hapus artikel di Blogspot | ❌ Tidak | Otomatis (hilang dari RSS) |
| Sembunyikan artikel dari portfolio | ✅ **Ya** | Edit `posts-override.json` |
| Ubah kategori artikel | ✅ **Ya** | Edit `posts-override.json` |
| Ubah thumbnail custom | ✅ **Ya** | Edit `posts-override.json` |
| Ubah excerpt custom | ✅ **Ya** | Edit `posts-override.json` |
| Ubah mapping label → kategori | ✅ **Ya** | Edit `scripts/fetch-blogspot.js` |
| Ubah jadwal cron | ✅ **Ya** | Edit `.github/workflows/update-blog.yml` |

---

### 🔵 Skenario 1: Posting Artikel Baru di Blogspot

**Langkah:**

1. **Buka** [blogger.com](https://www.blogger.com)
2. **Buat postingan baru**:
   - **Judul** — jelas & deskriptif
   - **Label** — `DASAR`, `MENENGAH`, atau `LANJUT` (ini jadi kategori di portfolio)
   - **Konten** — tulis artikel
   - **Gambar sampul** — upload gambar pertama (jadi thumbnail di portfolio)
   - **Deskripsi** — isi meta description (jadi excerpt di portfolio)
3. **Publish**
4. **Tunggu** cron jalan (tiap hari jam 05:00 WIB)
5. **Atau trigger manual** (kalau tidak mau tunggu):
   - Buka repo GitHub → tab **Actions**
   - Klik **Update Blog Posts** (sidebar kiri)
   - Klik **Run workflow** → **Run workflow**
   - Tunggu ~30 detik
6. **Refresh** `/dokumentasi/blog/` → artikel baru muncul

**Tidak perlu** edit file apapun. **Tidak perlu** push. **Tidak perlu** buka GitHub Desktop.

> 💡 **Tips:** Supaya thumbnail muncul, pastikan artikel Blogspot punya **gambar di dalam konten**. Blogspot otomatis ambil gambar pertama sebagai `media$thumbnail` di RSS.

---

### 🟡 Skenario 2: Sembunyikan Artikel dari Portfolio

**Kapan:** Artikel terlalu personal, sudah usang, atau tidak mau ditampilkan di portfolio (tapi tetap ada di Blogspot).

**Langkah:**

1. **Buka** `dokumentasi/blog/posts-auto.json` (di GitHub atau lokal)
2. **Cari** artikel yang mau disembunyikan → copy field `"id"`-nya
   ```json
   {
     "id": "tag:blogger.com,1999:blog-1234567.post-8901234",
     "title": "Artikel yang Mau Disembunyikan",
     ...
   }
   ```
3. **Buka** `dokumentasi/blog/posts-override.json`
4. **Tambahkan** ID ke array `hidden`:
   ```json
   {
     "last_updated": "2026-12-14T12:00:00Z",
     "hidden": [
       "tag:blogger.com,1999:blog-1234567.post-8901234"
     ],
     "override": {}
   }
   ```
5. **Update** `last_updated`
6. **Push** via GitHub Desktop:
   - Summary: `chore(blog): sembunyikan artikel xxx`
   - Commit → Push
7. **Refresh** `/dokumentasi/blog/` → artikel hilang dari daftar

> 💡 **Untuk mengembalikan:** hapus ID dari array `hidden`, push lagi.

---

### 🟢 Skenario 3: Ubah Kategori Artikel

**Kapan:** Artikel Blogspot labelnya `DASAR` tapi Anda mau tampil sebagai `web` di portfolio.

**Langkah:**

1. **Buka** `dokumentasi/blog/posts-auto.json` → cari `"id"` artikel
2. **Buka** `dokumentasi/blog/posts-override.json`
3. **Tambahkan** objek di `override`:
   ```json
   {
     "last_updated": "2026-12-14T12:00:00Z",
     "hidden": [],
     "override": {
       "tag:blogger.com,1999:blog-1234567.post-8901234": {
         "category": "web"
       }
     }
   }
   ```
4. **Update** `last_updated`
5. **Push**
6. **Refresh** → kategori artikel berubah

**Nilai `category` yang tersedia:** `dasar`, `menengah`, `lanjut`, `web`, `otomasi`, `garmen`, `linux` (atau bebas, asal konsisten)

---

### 🟠 Skenario 4: Ubah Thumbnail Custom

**Kapan:** Artikel tidak punya gambar, atau gambar dari Blogspot kurang bagus.

**Langkah:**

1. **Upload gambar** ke `dokumentasi/blog/assets/` (buat folder kalau belum ada)
   - Nama: `thumb-nama-artikel.jpg`
   - Ukuran ideal: 800×450 px (16:9)
2. **Buka** `dokumentasi/blog/posts-override.json`
3. **Tambahkan** override:
   ```json
   {
     "override": {
       "tag:blogger.com,1999:blog-1234567.post-8901234": {
         "thumbnail": "assets/thumb-nama-artikel.jpg"
       }
     }
   }
   ```
4. **Update** `last_updated`
5. **Push**
6. **Refresh** → thumbnail berubah

> 💡 **Path thumbnail:** relatif terhadap `dokumentasi/blog/`. Kalau gambar di `dokumentasi/blog/assets/thumb.jpg`, tulis `"assets/thumb.jpg"`.

---

### 🔴 Skenario 5: Ubah Excerpt Custom

**Kapan:** Excerpt otomatis dari Blogspot terlalu panjang / tidak menarik.

**Langkah:**

1. **Buka** `dokumentasi/blog/posts-override.json`
2. **Tambahkan** override:
   ```json
   {
     "override": {
       "tag:blogger.com,1999:blog-1234567.post-8901234": {
         "excerpt": "Deskripsi custom yang lebih menarik dan padat, maksimal 160 karakter."
       }
     }
   }
   ```
3. **Update** `last_updated`
4. **Push**
5. **Refresh** → excerpt berubah

> 💡 **Bisa gabung** beberapa override sekaligus:
> ```json
> {
>   "override": {
>     "ID-ARTIKEL": {
>       "category": "web",
>       "thumbnail": "assets/thumb.jpg",
>       "excerpt": "Excerpt custom..."
>     }
>   }
> }
> ```

---

### 🟣 Skenario 6: Ubah Mapping Label → Kategori

**Kapan:** Anda mau label Blogspot `TUTORIAL` otomatis jadi kategori `web` (bukan `tutorial`).

**Langkah:**

1. **Buka** `scripts/fetch-blogspot.js`
2. **Cari** objek `CATEGORY_MAP`:
   ```javascript
   const CATEGORY_MAP = {
     "dasar": "dasar",
     "menengah": "menengah",
     "lanjut": "lanjut",
     "pemula": "dasar",
     ...
   };
   ```
3. **Tambahkan** mapping baru:
   ```javascript
   const CATEGORY_MAP = {
     "dasar": "dasar",
     "menengah": "menengah",
     "lanjut": "lanjut",
     "tutorial": "web",        ← baru
     "coding": "web",          ← baru
     "script": "otomasi",      ← baru
     ...
   };
   ```
4. **Push** via GitHub Desktop:
   - Summary: `feat(blog): tambah mapping kategori tutorial → web`
   - Commit → Push
5. **Trigger manual** GitHub Actions (karena `posts-auto.json` perlu di-regenerate):
   - Actions → **Update Blog Posts** → **Run workflow**
6. **Refresh** `/dokumentasi/blog/` → kategori berubah

---

### ⚙️ Skenario 7: Ubah Jadwal Cron

**Kapan:** Anda mau update blog 2x sehari, atau tiap minggu saja.

**Langkah:**

1. **Buka** `.github/workflows/update-blog.yml`
2. **Cari** baris:
   ```yaml
   schedule:
     - cron: '0 22 * * *'   # tiap hari jam 05:00 WIB (22:00 UTC)
   ```
3. **Ubah** sesuai kebutuhan:

   | Jadwal | Cron |
   |--------|------|
   | Tiap hari jam 05:00 WIB | `'0 22 * * *'` |
   | Tiap hari jam 05:00 & 17:00 WIB | `'0 22,10 * * *'` |
   | Tiap Senin jam 05:00 WIB | `'0 22 * * 1'` |
   | Tiap 6 jam | `'0 */6 * * *'` |

   > Format cron: `menit jam hari-bulan bulan hari-minggu`
   > WIB = UTC+7, jadi jam 05:00 WIB = 22:00 UTC (hari sebelumnya)

4. **Push**
5. Cron baru aktif otomatis

---

### 🔍 Skenario 8: Troubleshooting

#### Error: "gagal memuat artikel" di halaman blog

**Penyebab:** `posts-auto.json` tidak ada / rusak.

**Fix:**
1. Cek `posts-auto.json` di repo — apakah ada?
2. Kalau tidak ada → trigger manual GitHub Actions
3. Kalau ada tapi rusak → validasi di [jsonlint.com](https://jsonlint.com)
4. Kalau Actions gagal → cek log di tab **Actions**

#### Error: Actions gagal `HTTP 404`

**Penyebab:** URL RSS Blogspot salah, atau feed dinonaktifkan.

**Fix:**
1. Buka di browser: `https://codeindex-dev.blogspot.com/feeds/posts/default?alt=json&max-results=50`
2. Kalau error → cek setting Blogspot:
   - **Settings** → **Site feed** → **Allow Blog Feed** = **Full**
3. Kalau masih error → cek `BLOG_URL` di `scripts/fetch-blogspot.js`

#### Error: Thumbnail tidak muncul

**Penyebab:** Artikel Blogspot tidak punya gambar.

**Fix:**
1. Upload gambar custom ke `dokumentasi/blog/assets/`
2. Override via `posts-override.json` (lihat Skenario 4)

#### Error: Actions gagal `Permission denied`

**Penyebab:** Workflow tidak punya izin commit.

**Fix:** Pastikan di `.github/workflows/update-blog.yml` ada:
```yaml
permissions:
  contents: write
```

#### Error: Artikel baru tidak muncul meski sudah tunggu cron

**Penyebab:** Cron belum jalan, atau RSS cache.

**Fix:**
1. Trigger manual: Actions → **Update Blog Posts** → **Run workflow**
2. Tunggu 1-2 menit (GitHub Pages build)
3. Refresh dengan **Ctrl+Shift+R** (hard refresh)

---

### 📊 Cara Cek ID Artikel

Untuk override/hide, Anda perlu **ID artikel**. Cara ceknya:

1. Buka `dokumentasi/blog/posts-auto.json` di GitHub
2. Cari artikel yang mau di-override
3. Copy field `"id"` — formatnya seperti:
   ```
   tag:blogger.com,1999:blog-1234567.post-8901234
   ```

**Atau via browser:**
1. Buka `/dokumentasi/blog/`
2. Klik kanan kartu artikel → **Inspect**
3. Cari `<a href="...">` — ID tidak ada di HTML, harus dari JSON

> 💡 **Rekomendasi:** buka `posts-auto.json` di GitHub, pakai **Ctrl+F** untuk cari judul artikel, lalu copy `id`-nya.

---

### ✅ Checklist Update Blog

**Untuk posting artikel baru:**
```
[ ] Posting artikel di Blogspot (dengan label + gambar)
[ ] Publish
[ ] (Opsional) Trigger manual GitHub Actions
[ ] Tunggu cron / refresh
[ ] Test di /dokumentasi/blog/
```

**Untuk sembunyikan/override artikel:**
```
[ ] Cari ID artikel di posts-auto.json
[ ] Edit posts-override.json (hidden / override)
[ ] Update last_updated di posts-override.json
[ ] Push via GitHub Desktop
[ ] Test di /dokumentasi/blog/
```

**Untuk ubah mapping kategori:**
```
[ ] Edit scripts/fetch-blogspot.js (CATEGORY_MAP)
[ ] Push
[ ] Trigger manual GitHub Actions
[ ] Test di /dokumentasi/blog/
```

---

### 📋 Struktur `posts-override.json` — Referensi Cepat

```json
{
  "last_updated": "2026-12-14T12:00:00Z",
  "hidden": [
    "tag:blogger.com,1999:blog-1234567.post-111",
    "tag:blogger.com,1999:blog-1234567.post-222"
  ],
  "override": {
    "tag:blogger.com,1999:blog-1234567.post-333": {
      "category": "web",
      "thumbnail": "assets/thumb-artikel-333.jpg",
      "excerpt": "Excerpt custom untuk artikel 333..."
    },
    "tag:blogger.com,1999:blog-1234567.post-444": {
      "category": "garmen"
    }
  }
}
```

**Field yang bisa di-override:**
- `title` — judul
- `excerpt` — ringkasan
- `thumbnail` — path gambar
- `category` — kategori
- `tags` — array tag
- `date` — tanggal (format `YYYY-MM-DD`)
- `readTime` — estimasi waktu baca (angka, menit)

---

### 🎯 Tips Blog

1. **Label Blogspot** = kategori portfolio. Konsisten pakai `DASAR`/`MENENGAH`/`LANJUT` atau topik (`web`/`otomasi`/`garmen`/`linux`).
2. **Gambar pertama** di artikel = thumbnail otomatis. Upload gambar yang menarik.
3. **Meta description** Blogspot = excerpt otomatis. Isi dengan ringkasan 1-2 kalimat.
4. **Jangan edit `posts-auto.json` manual** — akan ditimpa GitHub Actions. Selalu edit `posts-override.json`.
5. **Cek RSS Blogspot** secara berkala: `https://codeindex-dev.blogspot.com/feeds/posts/default?alt=json`
```

---

## 📋 Ringkasan Yang Berubah

| Bagian | Status |
|--------|--------|
| **Arsitektur blog** | ✅ Dijelaskan (diagram alur) |
| **File penting** | ✅ Tabel lengkap (siapa edit apa) |
| **Kapan update** | ✅ Tabel skenario (perlu manual / tidak) |
| **8 skenario update** | ✅ Detail langkah demi langkah |
| **Troubleshooting** | ✅ 5 error umum + fix |
| **Cara cek ID artikel** | ✅ 2 cara |
| **Checklist** | ✅ 3 checklist (posting, override, mapping) |
| **Struktur override JSON** | ✅ Referensi + field yang bisa di-override |
| **Tips** | ✅ 5 tips penting |

---

## 🎯 Yang Bisa Ditambahkan Nanti

Kalau Anda mau, saya bisa:
1. **Update `blog.js`** — support field `"hidden": true` di `posts-override.json` (sembunyikan tanpa hapus dari array)
2. **Tambah fitur preview** — tombol "preview" di `posts-override.json` untuk lihat perubahan sebelum push
3. **Buat `README-BLOG.md` terpisah** — kalau bagian blog terlalu panjang untuk `README.md` utama

**Mau saya lanjut ke bagian Video untuk `README.md`?** Atau ada yang perlu di-tweak dulu di bagian Blog? 📖✨