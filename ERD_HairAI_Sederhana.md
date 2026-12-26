# HairAI — ERD Database Sederhana

**Database:** PostgreSQL  
**ORM:** Django ORM  
**Versi:** Rancangan ERD sederhana untuk MVP

## 1. Tujuan rancangan

Database ini dibuat sesederhana mungkin, tetapi tetap mendukung fitur utama HairAI:

- Pengguna dapat mendaftar dan login menggunakan email.
- Pengguna dapat membuat beberapa sesi konsultasi.
- Pesan pengguna dan jawaban chatbot Ollama tersimpan sebagai riwayat.
- Pengguna dapat mengirim foto untuk dianalisis.
- Hasil analisis bentuk wajah tersimpan.
- Sistem dapat menyimpan rekomendasi model rambut dari katalog.

Nama tabel dan kolom menggunakan Bahasa Indonesia. Nama model rambut seperti *Textured Crop* atau *Two Block* tetap mengikuti nama aslinya karena merupakan nama gaya rambut.

## 2. Daftar tabel

Rancangan MVP ini cukup menggunakan **7 tabel**.

### A. `pengguna`

Menyimpan akun pengguna untuk fitur daftar dan login.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID unik pengguna |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Email untuk login |
| `kata_sandi` | VARCHAR(255) | NOT NULL | Kata sandi yang sudah di-hash Django |
| `nama` | VARCHAR(100) | NOT NULL | Nama pengguna |
| `aktif` | BOOLEAN | DEFAULT TRUE | Status akun |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu akun dibuat |

Catatan:
- Email menjadi identitas login, jadi tidak perlu kolom `username`.
- Kata sandi tidak boleh disimpan dalam bentuk teks biasa. Gunakan mekanisme hashing Django.
- Di Django, gunakan custom user model dan tetapkan `USERNAME_FIELD = "email"`.

### B. `sesi_chat`

Menyimpan satu percakapan atau sesi konsultasi milik pengguna.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID sesi |
| `pengguna_id` | UUID | FK → `pengguna.id`, NOT NULL | Pemilik sesi |
| `judul` | VARCHAR(150) | NULL | Judul percakapan |
| `kategori_gaya` | VARCHAR(10) | NOT NULL | `pria` atau `wanita` |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu sesi dibuat |
| `diubah_pada` | TIMESTAMP | NOT NULL | Waktu aktivitas terakhir |

Aturan:
- Satu pengguna dapat memiliki banyak sesi chat.
- Kategori gaya ditentukan ketika sesi dibuat dan tidak berubah di tengah sesi. Jika ingin mengganti kategori, buat sesi baru.
- `kategori_gaya` adalah pilihan kategori katalog rambut, bukan penentuan identitas pengguna.

### C. `pesan_chat`

Menyimpan semua pesan dalam percakapan, baik pesan pengguna maupun jawaban Ollama.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID pesan |
| `sesi_id` | UUID | FK → `sesi_chat.id`, NOT NULL | Sesi tempat pesan dikirim |
| `pengirim` | VARCHAR(10) | NOT NULL | `pengguna` atau `ollama` |
| `isi_pesan` | TEXT | NULL | Isi teks pesan |
| `foto_id` | UUID | FK → `foto.id`, NULL | Foto yang dilampirkan, jika ada |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu pesan dibuat |

Aturan:
- Pesan yang dikirim pengguna disimpan dengan `pengirim = 'pengguna'`.
- Jawaban dari Ollama disimpan dengan `pengirim = 'ollama'`.
- Simpan jawaban Ollama ke database setelah backend menerima hasil jawaban dari Ollama.
- Dengan cara ini, riwayat chat dapat dimuat kembali tanpa meminta Ollama menghasilkan ulang jawaban lama.
- `isi_pesan` boleh kosong jika pesan hanya berisi foto. Backend harus memvalidasi bahwa pesan memiliki teks atau lampiran foto.

### D. `foto`

Menyimpan informasi file foto yang diunggah pengguna. File gambar tetap disimpan di private media storage, bukan sebagai data biner di PostgreSQL.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID foto |
| `sesi_id` | UUID | FK → `sesi_chat.id`, NOT NULL | Sesi tempat foto dikirim |
| `nama_file` | VARCHAR(255) | NOT NULL | Nama file asli untuk informasi |
| `kunci_file` | VARCHAR(500) | NOT NULL | Lokasi/kunci file di private storage |
| `tipe_file` | VARCHAR(100) | NOT NULL | Contoh: `image/jpeg` |
| `ukuran_file` | BIGINT | NOT NULL | Ukuran file dalam byte |
| `status` | VARCHAR(15) | NOT NULL | `diunggah`, `diproses`, `selesai`, atau `ditolak` |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu foto diunggah |

Aturan:
- Foto dimiliki secara tidak langsung oleh pengguna melalui sesi chat.
- Pastikan backend memeriksa bahwa sesi tersebut benar-benar milik pengguna yang sedang login.
- Jangan menggunakan nama file asli sebagai lokasi penyimpanan file.

### E. `analisis_wajah`

Menyimpan hasil analisis dari foto pengguna.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID analisis |
| `foto_id` | UUID | FK → `foto.id`, UNIQUE, NOT NULL | Foto yang dianalisis |
| `bentuk_wajah` | VARCHAR(20) | NULL | Hasil prediksi bentuk wajah |
| `keyakinan` | DECIMAL(5,4) | NULL | Nilai confidence, rentang 0–1 |
| `versi_model` | VARCHAR(50) | NOT NULL | Versi model yang digunakan |
| `status` | VARCHAR(20) | NOT NULL | `berhasil`, `keyakinan_rendah`, `tanpa_wajah`, atau `gagal` |
| `waktu_proses` | INTEGER | NULL | Lama proses dalam milidetik |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu analisis dibuat |

Catatan:
- Satu foto maksimal memiliki satu hasil analisis utama pada rancangan MVP ini.
- Backend dapat menerjemahkan label keluaran model ke label yang digunakan database, misalnya `round` menjadi `bulat`.
- Jangan menganggap hasil prediksi sebagai kepastian; simpan nilai keyakinan dan statusnya.

### F. `model_rambut`

Menyimpan katalog model rambut yang dapat direkomendasikan.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID model rambut |
| `nama` | VARCHAR(120) | NOT NULL, UNIQUE | Nama model rambut |
| `kategori` | VARCHAR(10) | NOT NULL | `pria` atau `wanita` |
| `deskripsi` | TEXT | NULL | Penjelasan model rambut |
| `panjang` | VARCHAR(20) | NULL | Contoh: `pendek`, `sedang`, `panjang` |
| `perawatan` | VARCHAR(20) | NULL | Contoh: `mudah`, `sedang`, `sulit` |
| `lokasi_gambar` | VARCHAR(500) | NULL | Lokasi gambar katalog |
| `aktif` | BOOLEAN | DEFAULT TRUE | Apakah model masih ditampilkan |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu data dibuat |

Catatan:
- Nama model rambut boleh tetap menggunakan nama populer aslinya.
- Gunakan `aktif = false` untuk menyembunyikan model rambut tanpa menghapus data lama yang mungkin dipakai rekomendasi.

### G. `rekomendasi`

Menghubungkan hasil analisis dengan model rambut yang direkomendasikan.

| Kolom | Tipe data | Aturan | Keterangan |
|---|---|---|---|
| `id` | UUID | PK | ID rekomendasi |
| `analisis_id` | UUID | FK → `analisis_wajah.id`, NOT NULL | Hasil analisis terkait |
| `model_rambut_id` | UUID | FK → `model_rambut.id`, NOT NULL | Model rambut yang disarankan |
| `peringkat` | INTEGER | NOT NULL | Urutan rekomendasi, mulai dari 1 |
| `alasan` | TEXT | NULL | Alasan rekomendasi |
| `dibuat_pada` | TIMESTAMP | NOT NULL | Waktu rekomendasi dibuat |

Aturan:
- Satu hasil analisis dapat memiliki beberapa rekomendasi.
- Satu model rambut dapat muncul pada banyak rekomendasi.
- Kombinasi `analisis_id` dan `peringkat` harus unik agar tidak ada dua rekomendasi pada urutan yang sama.

## 3. Diagram ERD

```mermaid
erDiagram
    PENGGUNA ||--o{ SESI_CHAT : memiliki
    SESI_CHAT ||--o{ PESAN_CHAT : berisi
    SESI_CHAT ||--o{ FOTO : menyimpan
    FOTO ||--o| ANALISIS_WAJAH : dianalisis
    ANALISIS_WAJAH ||--o{ REKOMENDASI : menghasilkan
    MODEL_RAMBUT ||--o{ REKOMENDASI : direkomendasikan
    FOTO o|--o{ PESAN_CHAT : dilampirkan

    PENGGUNA {
        uuid id PK
        string email UK
        string kata_sandi
        string nama
        boolean aktif
        datetime dibuat_pada
    }

    SESI_CHAT {
        uuid id PK
        uuid pengguna_id FK
        string judul
        string kategori_gaya
        datetime dibuat_pada
        datetime diubah_pada
    }

    PESAN_CHAT {
        uuid id PK
        uuid sesi_id FK
        string pengirim
        text isi_pesan
        uuid foto_id FK
        datetime dibuat_pada
    }

    FOTO {
        uuid id PK
        uuid sesi_id FK
        string nama_file
        string kunci_file
        string tipe_file
        bigint ukuran_file
        string status
        datetime dibuat_pada
    }

    ANALISIS_WAJAH {
        uuid id PK
        uuid foto_id FK,UK
        string bentuk_wajah
        decimal keyakinan
        string versi_model
        string status
        int waktu_proses
        datetime dibuat_pada
    }

    MODEL_RAMBUT {
        uuid id PK
        string nama UK
        string kategori
        string deskripsi
        string panjang
        string perawatan
        string lokasi_gambar
        boolean aktif
        datetime dibuat_pada
    }

    REKOMENDASI {
        uuid id PK
        uuid analisis_id FK
        uuid model_rambut_id FK
        int peringkat
        text alasan
        datetime dibuat_pada
    }
```

## 4. Relasi antar tabel

| Relasi | Kardinalitas | Penjelasan |
|---|---|---|
| Pengguna → Sesi Chat | 1 : N | Satu pengguna dapat membuat banyak sesi |
| Sesi Chat → Pesan Chat | 1 : N | Satu sesi memiliki banyak pesan |
| Sesi Chat → Foto | 1 : N | Satu sesi dapat memiliki banyak foto |
| Foto → Analisis Wajah | 1 : 0..1 | Satu foto dapat memiliki satu hasil analisis |
| Analisis Wajah → Rekomendasi | 1 : N | Satu analisis dapat menghasilkan beberapa rekomendasi |
| Model Rambut → Rekomendasi | 1 : N | Satu model rambut dapat direkomendasikan berkali-kali |
| Foto → Pesan Chat | 1 : 0..N | Foto dapat dilampirkan pada pesan terkait |

## 5. Aturan penting database

1. Semua tabel utama menggunakan UUID sebagai primary key.
2. Email pengguna wajib diisi dan harus unik.
3. Kata sandi wajib di-hash menggunakan mekanisme Django.
4. Setiap sesi harus dimiliki oleh pengguna yang login.
5. Pengguna hanya boleh membaca, mengubah, atau menghapus sesi dan pesan miliknya.
6. Pesan pengguna dan jawaban Ollama sama-sama disimpan di `pesan_chat`.
7. Foto disimpan di private storage; database hanya menyimpan lokasi dan metadata file.
8. Hapus riwayat sesi beserta pesan, foto, analisis, dan rekomendasi terkait sesuai aturan penghapusan yang ditetapkan.
9. Jangan menghapus model rambut yang masih dirujuk rekomendasi lama. Nonaktifkan dengan `aktif = false`.
10. Simpan waktu menggunakan timestamp yang memiliki informasi zona waktu.

## 6. Index dan batasan

- `pengguna.email`: UNIQUE.
- `sesi_chat.pengguna_id`: index untuk mengambil sesi milik pengguna.
- `pesan_chat(sesi_id, dibuat_pada)`: index untuk menampilkan riwayat chat secara berurutan.
- `foto.sesi_id`: index untuk mengambil foto dalam sesi.
- `analisis_wajah.foto_id`: UNIQUE.
- `rekomendasi(analisis_id, peringkat)`: UNIQUE.
- `model_rambut(kategori, aktif)`: index untuk filter katalog.
- `analisis_wajah.keyakinan`: validasi nilai antara 0 dan 1.
- `rekomendasi.peringkat`: harus lebih besar atau sama dengan 1.

## 7. Alur penyimpanan chat dan jawaban Ollama

1. Pengguna login menggunakan email dan kata sandi.
2. Pengguna membuat sesi konsultasi dan memilih kategori `pria` atau `wanita`.
3. Pengguna mengirim pesan. Backend menyimpan pesan tersebut ke `pesan_chat` dengan `pengirim = 'pengguna'`.
4. Jika pesan berisi foto, backend menyimpan file ke private storage, membuat data di `foto`, lalu menghubungkannya ke pesan melalui `foto_id`.
5. Jika foto dianalisis, hasilnya disimpan ke `analisis_wajah`. Rekomendasi yang dihasilkan disimpan ke `rekomendasi`.
6. Backend mengirim konteks yang diperlukan ke Ollama.
7. Setelah Ollama mengembalikan jawaban, backend menyimpan jawaban ke `pesan_chat` dengan `pengirim = 'ollama'`.
8. Frontend menampilkan jawaban yang sudah tersimpan.
9. Saat pengguna membuka riwayat, backend mengambil pesan berdasarkan `sesi_id` dan mengurutkannya berdasarkan `dibuat_pada`.

**Penting:** jangan hanya menyimpan jawaban Ollama di state frontend. Simpan ke database dari backend agar riwayat tetap ada setelah halaman dimuat ulang atau pengguna login kembali.

## 8. Tabel yang sengaja tidak digunakan pada MVP

Agar database tidak terlalu kompleks, rancangan ini belum membuat tabel terpisah untuk:

- Preferensi pengguna.
- Penilaian atau ulasan rekomendasi.
- Riwayat versi model AI.
- Pengaturan chatbot.

Preferensi sederhana seperti panjang rambut dan tingkat perawatan dapat ditanyakan saat konsultasi melalui chat terlebih dahulu. Jika nanti perlu disimpan sebagai data terstruktur dan digunakan berulang kali, tabel preferensi bisa ditambahkan.

## 9. Catatan implementasi Django

Dokumen backend HairAI menetapkan Django ORM sebagai pengelola tabel dan migration. Karena itu, gunakan Django ORM sebagai satu-satunya pemilik schema database; jangan menjalankan migration Django dan Prisma pada tabel yang sama.

Untuk login email, buat custom user model sebelum migration pertama. Django tetap membutuhkan mekanisme autentikasi dan hashing password; nama kolom fisik database dapat dibuat berbahasa Indonesia menggunakan `db_column` bila diperlukan.

Rancangan ini adalah ERD konseptual. Sebelum migration dibuat, sesuaikan detail tipe data, nama tabel, aturan penghapusan relasi, dan field bawaan Django dengan implementasi model yang sebenarnya.
