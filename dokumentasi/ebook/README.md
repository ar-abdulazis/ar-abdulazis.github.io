# 📖 Panduan Lengkap: `README.md` untuk Update Konten Manual

Berikut adalah file `README.md` lengkap yang berfungsi sebagai **catatan pribadi** Anda. Isinya mencakup **semua langkah manual** yang harus dilakukan saat update konten — ebook, blog, dan video — plus pengingat file JSON mana yang harus diedit.

Saya buat **satu file `README.md`** di root repo, dengan **struktur per-konten** agar mudah dicari. Setiap bagian berisi: **kapan update**, **file apa yang diedit**, **langkah demi langkah**, dan **checklist**.

---

## 📄 `/README.md`

````markdown
# 📚 Panduan Update Konten — ar.abdulazis.github.io

> **Catatan pribadi** untuk mengingat langkah-langkah update konten yang masih manual.
> Setiap kali update konten, buka file ini dan ikuti checklist-nya.

---

## 🗺️ Peta Konten

| Konten     | Lokasi File           | Sumber Data                          | Update                       |
| ---------- | --------------------- | ------------------------------------ | ---------------------------- |
| **Blog**   | `/dokumentasi/blog/`  | Blogspot (RSS)                       | 🤖 Otomatis (GitHub Actions) |
| **Ebook**  | `/dokumentasi/ebook/` | Manual (`ebooks.json`) + PDF di repo | ✍️ Manual                    |
| **Video**  | `/dokumentasi/video/` | YouTube (RSS)                        | 🤖 Otomatis (GitHub Actions) |
| **Proyek** | `/index.html`         | Manual (HTML)                        | ✍️ Manual                    |
| **Karir**  | `/index.html`         | Manual (HTML)                        | ✍️ Manual                    |

**Legenda:**

- 🤖 **Otomatis** — tidak perlu intervensi manual (GitHub Actions handle)
- ✍️ **Manual** — harus edit file & push sendiri

---

## 📕 EBOOK — Update Manual

### Kapan Update?

- ✅ Upload ebook baru (gratis)
- ✅ Upload sample ebook premium baru
- ✅ Ubah harga / rating / jumlah terjual ebook premium
- ✅ Ubah deskripsi / highlights / testimonial
- ✅ Sembunyikan ebook tertentu (misal: sedang revisi)

### File yang Harus Diedit

| File                                  | Fungsi                         |             Wajib?              |
| ------------------------------------- | ------------------------------ | :-----------------------------: |
| `dokumentasi/ebook/ebooks.json`       | Metadata semua ebook           |          ✅ **Wajib**           |
| `dokumentasi/ebook/files/*.pdf`       | File PDF (gratis / sample)     | ✅ **Wajib** (kalau ebook baru) |
| `dokumentasi/ebook/files/cover-*.png` | Sampul ebook (opsional)        |           ⚪ Opsional           |
| Lynk.id dashboard                     | Produk premium (kalau premium) |  ✅ **Wajib** (kalau premium)   |

---

### 🔵 Skenario 1: Tambah Ebook Gratis Baru

**Langkah:**

1. **Upload PDF** ke folder `dokumentasi/ebook/files/`
   - Nama file: `nama-ebook.pdf` (lowercase, pakai tanda hubung)
   - Contoh: `panduan-git-dasar.pdf`

2. **(Opsional) Upload sampul** ke folder yang sama
   - Nama file: `cover-nama-ebook.png`
   - Ukuran ideal: 1600×2000 px (rasio buku)

3. **Buka** `dokumentasi/ebook/ebooks.json`

4. **Tambahkan objek baru** di array `ebooks` (paling atas, biar muncul pertama):

   ```json
   {
     "id": "ebook-git-dasar",
     "title": "Panduan Git Dasar",
     "excerpt": "Pengenalan Git untuk pemula — dari commit pertama sampai kolaborasi di GitHub.",
     "category": "linux",
     "pages": 40,
     "readTime": "± 1.5 jam",
     "type": "gratis",
     "thumbnail": "files/cover-git-dasar.png",
     "file": "files/panduan-git-dasar.pdf",
     "author": "Abdul Azis",
     "publisher": "Code Index™",
     "edition": "Edisi 1 · 2026",
     "highlights": [
       "Konsep dasar Git & version control",
       "Commit, branch, merge, dan push",
       "Kolaborasi di GitHub",
       "Studi kasus proyek nyata"
     ]
   }
   ```
````

5. **Update** field `last_updated` di paling atas `ebooks.json`:

   ```json
   "last_updated": "2026-12-14T12:00:00Z"
   ```

6. **Push** ke GitHub:

   ```bash
   git add dokumentasi/ebook/files/panduan-git-dasar.pdf
   git add dokumentasi/ebook/files/cover-git-dasar.png
   git add dokumentasi/ebook/ebooks.json
   git commit -m "feat(ebook): tambah ebook Panduan Git Dasar"
   git push origin main
   ```

7. **Test** di `/dokumentasi/ebook/` → pastikan ebook baru muncul

---

### 🟡 Skenario 2: Tambah Ebook Premium Baru (via Lynk.id)

**Langkah:**

1. **Upload PDF sample** ke `dokumentasi/ebook/files/`
   - Nama file: `nama-ebook-sample.pdf`
   - Isi: 10 halaman pertama saja (bukan full)

2. **Upload PDF full** ke **Google Drive**
   - Set akses: **"Anyone with the link"**
   - Matikan opsi download/print/copy (Settings → hilangkan centang)

3. **Buat produk di Lynk.id**
   - Buka [lynk.id](https://lynk.id) → **Add New Block** → **Digital Product**
   - Upload cover, isi judul, deskripsi, harga
   - Di bagian **Platform**, tempel link Google Drive
   - Simpan → **Copy link produk**

4. **(Opsional) Upload sampul** ke `dokumentasi/ebook/files/`
   - Nama: `cover-nama-ebook.png`

5. **Buka** `dokumentasi/ebook/ebooks.json`

6. **Tambahkan objek baru** di array `ebooks`:

   ```json
   {
     "id": "ebook-git-lanjutan",
     "title": "Git Lanjutan — Kolaborasi Tim",
     "excerpt": "Dari branch, merge, conflict resolution, sampai code review — panduan lengkap kerja tim dengan Git.",
     "category": "linux",
     "pages": 120,
     "readTime": "± 4 jam",
     "type": "premium",
     "thumbnail": "files/cover-git-lanjutan.png",
     "file": "files/nama-ebook-sample.pdf",
     "buyUrl": "https://lynk.id/ar.abdulazis/git-lanjutan",
     "price": "Rp 75.000",
     "author": "Abdul Azis",
     "publisher": "Code Index™",
     "edition": "Edisi 1 · 2026",
     "rating": 5.0,
     "ratingCount": 1,
     "soldCount": 1,
     "highlights": [
       "Branching strategy (Git Flow)",
       "Merge vs rebase",
       "Resolve conflict dengan tenang",
       "Code review yang efektif"
     ],
     "testimonial": {
       "text": "Akhirnya tim kami tidak lagi takut merge conflict.",
       "author": "Seorang Team Lead"
     },
     "guarantee": "File dijamin bisa diakses. Ada masalah? Hubungi saya untuk solusi."
   }
   ```

7. **Update** `last_updated` di `ebooks.json`

8. **Push**:

   ```bash
   git add dokumentasi/ebook/files/nama-ebook-sample.pdf
   git add dokumentasi/ebook/files/cover-git-lanjutan.png
   git add dokumentasi/ebook/ebooks.json
   git commit -m "feat(ebook): tambah ebook premium Git Lanjutan"
   git push origin main
   ```

9. **Test** di `/dokumentasi/ebook/` → pastikan muncul dengan badge **PREMIUM**, rating, dan tombol **Beli**

---

### 🟢 Skenario 3: Update Data Ebook Premium (Rating, Terjual, Harga)

**Kapan:** Setiap ada penjualan baru di Lynk.id, atau seminggu sekali.

**Langkah:**

1. **Buka dashboard Lynk.id** → lihat statistik produk:
   - Jumlah terjual
   - Rating rata-rata
   - Jumlah ulasan

2. **Buka** `dokumentasi/ebook/ebooks.json`

3. **Cari** ebook premium yang mau di-update (berdasarkan `id`)

4. **Update field** berikut:

   ```json
   "rating": 4.9,           ← rating rata-rata (1 desimal)
   "ratingCount": 27,       ← jumlah ulasan
   "soldCount": 143,        ← jumlah terjual
   "price": "Rp 50.000",    ← kalau harga berubah
   ```

5. **Update** `last_updated` di atas

6. **Push**:
   ```bash
   git add dokumentasi/ebook/ebooks.json
   git commit -m "chore(ebook): update statistik Termux Handbook"
   git push origin main
   ```

---

### 🔴 Skenario 4: Sembunyikan / Hapus Ebook

**Kapan:** Ebook sedang revisi, atau memang mau dihapus.

**Opsi A — Sembunyikan sementara (tanpa hapus data):**

1. Buka `ebooks.json`
2. Tambahkan field `"hidden": true` di objek ebook yang mau disembunyikan:
   ```json
   {
     "id": "ebook-lama",
     "title": "Ebook Lama",
     ...
     "hidden": true
   }
   ```
3. **Catatan:** Saat ini `ebook.js` **belum** support field `hidden`. Kalau mau, saya bisa tambahkan filter `hidden` di `ebook.js`. Bilang saja.

**Opsi B — Hapus permanen:**

1. Buka `ebooks.json`
2. **Hapus** objek ebook dari array `ebooks`
3. **Hapus** file PDF-nya dari `dokumentasi/ebook/files/`
4. Push

---

### ✅ Checklist Update Ebook

Copy-paste ini setiap kali update ebook:

```
[ ] PDF sudah di-upload ke dokumentasi/ebook/files/
[ ] (Premium) Sample PDF sudah di-upload
[ ] (Premium) Full PDF sudah di-upload ke Google Drive
[ ] (Premium) Produk sudah dibuat di Lynk.id
[ ] (Premium) Link Lynk.id sudah di-copy
[ ] (Opsional) Sampul sudah di-upload
[ ] ebooks.json sudah di-update (objek baru / edit objek lama)
[ ] last_updated di ebooks.json sudah di-update
[ ] Push ke GitHub
[ ] Test di /dokumentasi/ebook/
```

---

## 📝 BLOG — Update Otomatis (via GitHub Actions)

### Kapan Update?

- ✅ Setiap kali Anda posting artikel baru di Blogspot
- ✅ Setiap kali Anda edit artikel di Blogspot
- ✅ Tidak perlu manual edit `posts-auto.json`

### Cara Kerja

1. Anda posting artikel di [codeindex-dev.blogspot.com](https://codeindex-dev.blogspot.com)
2. **Tiap hari jam 05:00 WIB**, GitHub Actions otomatis:
   - Fetch RSS blogspot
   - Generate `posts-auto.json`
   - Commit & push otomatis
3. Halaman `/dokumentasi/blog/` otomatis menampilkan artikel baru

### Kalau Mau Trigger Manual (Tidak Tunggu Cron)

1. Buka repo GitHub → tab **Actions**
2. Klik **Update Blog Posts** (sidebar kiri)
3. Klik **Run workflow** → **Run workflow**
4. Tunggu ~30 detik → refresh halaman blog

### Kapan Harus Edit Manual `posts-override.json`?

**Hanya kalau mau:**

- Sembunyikan artikel tertentu dari portfolio
- Ubah kategori artikel (misal: dari `DASAR` jadi `web`)
- Ubah excerpt custom
- Ubah thumbnail custom

**Format `posts-override.json`:**

```json
{
  "last_updated": "2026-12-14T00:00:00Z",
  "hidden": ["tag:blogger.com,1999:blog-xxx.post-123"],
  "override": {
    "tag:blogger.com,1999:blog-xxx.post-456": {
      "category": "web",
      "thumbnail": "https://custom-thumbnail.jpg",
      "excerpt": "Deskripsi custom yang lebih menarik..."
    }
  }
}
```

**Cara dapat ID artikel:** buka `posts-auto.json` → cari field `id` artikel yang mau di-override.

### ✅ Checklist Blog

```
[ ] Artikel sudah diposting di Blogspot
[ ] (Opsional) Trigger manual GitHub Actions kalau tidak mau tunggu cron
[ ] (Opsional) Edit posts-override.json kalau mau sembunyikan/override
[ ] Test di /dokumentasi/blog/
```

---

## 🎬 VIDEO — Update Otomatis (via GitHub Actions)

### Kapan Update?

- ✅ Setiap kali Anda upload video baru di YouTube
- ✅ Tidak perlu manual edit `videos.json`

### Cara Kerja

1. Anda upload video di channel YouTube
2. **Tiap hari jam 05:00 WIB**, GitHub Actions otomatis:
   - Fetch RSS YouTube
   - Generate `videos.json`
   - Commit & push otomatis
3. Halaman `/dokumentasi/video/` otomatis menampilkan video baru

### Kalau Mau Trigger Manual

Sama seperti blog:

1. Buka repo → tab **Actions**
2. Klik **Update Videos** → **Run workflow**

### ✅ Checklist Video

```
[ ] Video sudah di-upload ke YouTube
[ ] (Opsional) Trigger manual GitHub Actions
[ ] Test di /dokumentasi/video/
```

---

## 🏠 PROYEK & KARIR — Update Manual (di `index.html`)

### Kapan Update?

- ✅ Tambah proyek baru
- ✅ Update deskripsi proyek
- ✅ Tambah milestone karir baru
- ✅ Update CV / link

### File yang Harus Diedit

| File         | Bagian                                 |
| ------------ | -------------------------------------- |
| `index.html` | Section `#proyek` (card proyek)        |
| `index.html` | Section `#karir` (timeline horizontal) |

### Cara Update Proyek

1. Buka `index.html`
2. Cari `<section id="proyek">`
3. Cari `<div class="project-grid">`
4. Copy satu `<article class="project-card reveal" data-category="web">` ... `</article>`
5. Edit:
   - `data-category` → `web`, `garment`, atau `dokumentasi`
   - `project-id` → `#007`, `#008`, dst.
   - `project-cat` → kategori teks
   - `h3` → judul proyek
   - `p` → deskripsi
   - `skill-tags li` → teknologi
   - `href` → link proyek
6. Push

### Cara Update Karir

1. Buka `index.html`
2. Cari `<section id="karir">`
3. Cari `<div class="htimeline-track" id="htimeline">`
4. Copy satu `<article class="htimeline-item">` ... `</article>`
5. Edit tahun, judul, deskripsi, tags
6. Push

### ✅ Checklist Proyek & Karir

```
[ ] Edit index.html section #proyek atau #karir
[ ] Push ke GitHub
[ ] Test di /
```

---

## ⚠️ PENTING — Jangan Lupa Update `last_updated`!

Setiap file JSON yang diedit manual **harus** update field `last_updated` di paling atas:

**`ebooks.json`:**

```json
{
  "last_updated": "2026-12-14T12:00:00Z",   ← UPDATE INI
  "ebooks": [...]
}
```

**`posts-override.json`:**

```json
{
  "last_updated": "2026-12-14T00:00:00Z",   ← UPDATE INI
  "hidden": [...],
  "override": {...}
}
```

> **Kenapa penting?** Field ini muncul di footer halaman (`// terakhir diperbarui`) — pengunjung tahu kapan terakhir Anda update konten.

---

## 🚀 Cara Push (via GitHub Desktop)

Karena Anda pakai **GitHub Desktop**, langkahnya:

1. **Buka GitHub Desktop**
2. Pastikan repo `ar-abdulazis.github.io` aktif
3. Lihat perubahan di sidebar kiri (**Changes**)
4. Isi **Summary** (judul commit) — misal: `feat(ebook): tambah Panduan Git Dasar`
5. Isi **Description** (opsional) — detail perubahan
6. Klik **Commit to main**
7. Klik **Push origin** (kanan atas)

---

## 📋 Jadwal Update Rutin (Rekomendasi)

| Frekuensi                    | Apa yang Dicek                                       |
| ---------------------------- | ---------------------------------------------------- |
| **Setiap posting**           | Blog / Video (otomatis — tidak perlu apa-apa)        |
| **Setiap tambah ebook**      | `ebooks.json` + upload PDF                           |
| **Seminggu sekali**          | Cek statistik Lynk.id → update `rating`, `soldCount` |
| **Sebulan sekali**           | Cek link proyek masih valid, update CV               |
| **Saat ada perubahan besar** | Update `last_updated` semua JSON, test semua halaman |

---

## 🔍 Cara Cek Kalau Ada yang Rusak

Kalau halaman tidak muncul atau error:

1. **Buka DevTools** (F12) → tab **Console**
2. Lihat error merah:
   - `404` → file tidak ada, cek path
   - `JSON parse error` → `ebooks.json` / `posts-auto.json` format rusak (cek koma, kutip)
   - `Failed to fetch` → file JSON tidak ada atau path salah
3. **Validasi JSON** di [jsonlint.com](https://jsonlint.com) — copy-paste isi JSON, klik Validate

---

## 📞 Kalau Butuh Bantuan

Kalau ada error yang tidak terpecahkan:

1. Cek console error
2. Cek GitHub Actions log (tab **Actions** → klik run terakhir)
3. Validasi JSON
4. Kalau masih bingung, tanya saya dengan sertakan:
   - Screenshot error
   - File yang diedit
   - Langkah yang sudah dilakukan

---

## 📜 Riwayat Update

| Tanggal    | Konten | Aksi                            |
| ---------- | ------ | ------------------------------- |
| 2026-12-14 | Ebook  | Tambah Termux Handbook (gratis) |
| 2026-12-14 | Blog   | Setup GitHub Actions auto-fetch |
| 2026-12-14 | README | Buat panduan ini                |

> **Tips:** Update tabel riwayat ini setiap kali ada perubahan besar, agar Anda ingat apa yang sudah dikerjakan.

---

**Terakhir diperbarui:** 2026-12-14
**Dibuat oleh:** ar.abdulazis

```

---

## 📋 Cara Pakai README Ini

1. **Simpan** file di atas sebagai `README.md` di **root repo** (sejajar `index.html`)
2. **Setiap kali update konten**, buka `README.md` → cari bagian yang sesuai (Ebook / Blog / Video / Proyek)
3. **Ikuti checklist** di bagian bawah setiap skenario
4. **Jangan lupa** update `last_updated` di JSON
5. **Push** via GitHub Desktop

---

## 🎯 Yang Bisa Ditambahkan Nanti

Kalau Anda mau, saya bisa:

1. **Update `ebook.js`** — support field `"hidden": true` (sembunyikan ebook tanpa hapus)
2. **Update `README.md`** — tambah bagian Video & Blog saat sudah diimplementasi
3. **Buat `CONTRIBUTING.md`** — kalau nanti ada kolaborator
4. **Buat `CHANGELOG.md`** — catatan versi/rilis

---

**Mau saya lanjut ke Video sekarang?** Atau ada yang perlu di-tweak dulu di README ini? 📖✨
```
