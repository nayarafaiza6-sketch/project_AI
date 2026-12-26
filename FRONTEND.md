# HairAI --- Frontend Development Specification

**Stack:** HTML5, React, Tailwind CSS\
**Visual direction:** Soft Neumorphism\
**Target:** Responsive web, mobile-first\
**Versi:** 1.2

## 1. Tujuan Frontend

Membangun website HairAI multi-halaman yang memperkenalkan produk
melalui landing page, menyediakan beranda aplikasi sebagai pusat
navigasi, menyajikan FAQ dan katalog gaya rambut, serta memiliki area
konsultasi AI khusus. Pengalaman AI tetap menjadi fitur inti, tetapi
keseluruhan website tidak boleh terasa seperti dashboard chatbot saja.

Pengguna dapat berpindah secara konsisten antara landing page, beranda,
FAQ, katalog, dan konsultasi AI tanpa kehilangan identitas visual produk.

## 2. Design System --- Neumorphism

Neumorphism menggunakan permukaan lembut dengan highlight dan shadow.
Gunakan secara selektif agar kontras dan aksesibilitas tetap baik.

### Palet awal

-   Background: `#E9EEF5`
-   Surface: `#E9EEF5`
-   Text primary: `#202938`
-   Text secondary: `#667085`
-   Accent: `#536DFE`
-   Success: `#168A63`
-   Warning: `#B7791F`
-   Danger: `#C24141`

### Contoh utility class

``` html
<div class="rounded-3xl bg-[#E9EEF5]
  shadow-[8px_8px_18px_#c8ced8,-8px_-8px_18px_#ffffff]">
  ...
</div>
```

Inset input:

``` html
<input class="rounded-2xl bg-[#E9EEF5] px-4 py-3
  shadow-[inset_4px_4px_9px_#c8ced8,inset_-4px_-4px_9px_#ffffff]
  outline-none focus:ring-2 focus:ring-indigo-400" />
```

Jangan memakai shadow neumorphic pada semua elemen. Pastikan teks,
tombol, focus state, dan error state tetap jelas. Hormati
`prefers-reduced-motion`.

## 3. Sitemap

-   `/` --- Landing page publik HairAI
-   `/beranda` --- Beranda aplikasi / pusat navigasi pengguna
-   `/chat/select-category` --- Pemilihan kategori gaya rambut sebelum konsultasi
-   `/chat` --- Konsultasi AI HairAI (memerlukan kategori yang sudah dipilih)
-   `/faq` --- FAQ lengkap
-   `/history` --- Riwayat (jika fitur akun aktif)
-   `/styles` --- Katalog gaya rambut
-   `/styles/:slug` --- Detail gaya rambut
-   `/login` dan `/register` --- Autentikasi
-   `/profile` --- Preferensi dan privasi
-   `/admin` --- Admin (dikelola melalui Django Admin atau dashboard
    terpisah)

## 4. Halaman dan Komponen Utama

### A. Shared App Shell, Header, dan Footer

- Header memiliki logo HairAI dan navigasi yang konsisten.
- Navigasi publik minimal: Beranda, Cara Kerja/Keunggulan, Katalog,
  FAQ, dan CTA "Coba HairAI".
- Pada halaman aplikasi, navigasi dapat menampilkan Beranda, Konsultasi
  AI, Katalog, FAQ, Riwayat (jika aktif), dan profil.
- Header responsif; pada layar kecil gunakan menu mobile yang mudah
  diakses.
- Footer global digunakan pada landing page, beranda, FAQ, dan katalog.
- Footer minimal berisi deskripsi singkat HairAI, tautan Beranda,
  Konsultasi AI, Katalog, FAQ, informasi privasi, serta disclaimer AI.
- Jangan membuat tautan kebijakan yang belum memiliki halaman/konten.
- Footer tidak perlu dipaksakan pada layar chat jika mengganggu area
  konsultasi; gunakan layout chat yang fokus dan sediakan akses navigasi
  yang tetap jelas.

### B. Landing Page (`/`)

Tujuan: memperkenalkan HairAI kepada pengunjung dan mengarahkan mereka
untuk mencoba konsultasi AI.

Bagian yang harus dirancang:
- Hero: headline yang jelas, subheadline singkat, CTA utama "Coba
  HairAI" / "Mulai Konsultasi", dan visual pendukung yang relevan.
- Value proposition: masalah yang dibantu HairAI dan manfaat utama.
- Cara kerja: langkah upload foto, analisis bentuk wajah, dan rekomendasi.
- Preview rekomendasi: contoh kartu hairstyle dari katalog.
- Fitur utama: analisis bentuk wajah, rekomendasi berbasis preferensi,
  dan chat lanjutan.
- FAQ preview: beberapa pertanyaan populer dan tautan "Lihat semua FAQ".
- Disclaimer singkat tentang estimasi AI dan rekomendasi gaya.
- Footer global.

Landing page harus punya ritme visual yang menarik dan tidak hanya
menumpuk section berbentuk kartu. Gunakan variasi layout, whitespace,
hierarki tipografi, dan visual hairstyle yang konsisten.

### C. Beranda Aplikasi (`/beranda`)

Tujuan: menjadi halaman awal pengguna di dalam aplikasi, berbeda dari
landing page publik.

Bagian yang harus dirancang:
- Sapaan dan ringkasan singkat fungsi HairAI.
- CTA paling menonjol untuk "Mulai Konsultasi AI".
- Langkah singkat menggunakan HairAI.
- Akses cepat untuk menjelajahi katalog gaya rambut.
- Ringkasan analisis atau aktivitas terakhir hanya jika fitur riwayat
  aktif dan datanya memang tersedia.
- Link cepat menuju FAQ, profil, dan privasi.
- Footer global.

Jangan membuat beranda aplikasi menjadi salinan landing page. Fokusnya
adalah membantu pengguna melanjutkan tindakan, bukan mengulang seluruh
promosi produk.

### D. FAQ (`/faq`)

Tujuan: menjawab pertanyaan pengguna sebelum dan selama menggunakan
HairAI.

Kelompok pertanyaan yang perlu disiapkan:
- Tentang HairAI dan cara kerjanya.
- Cara mengambil atau mengunggah foto yang sesuai.
- Arti bentuk wajah dan confidence hasil analisis.
- Cara rekomendasi gaya rambut dipilih.
- Preferensi panjang rambut dan tingkat perawatan.
- Privasi, penyimpanan, dan penghapusan foto/riwayat.
- Keterbatasan AI dan penjelasan bahwa rekomendasi bukan aturan mutlak.

Gunakan accordion yang keyboard-accessible atau daftar pertanyaan yang
mudah dipindai. Tambahkan CTA menuju konsultasi AI dan footer global.

### E. Pemilihan Kategori dan Konsultasi AI

Sebelum masuk ke halaman chatbot (`/chat`), tampilkan halaman pemilihan
kategori (`/chat/select-category`). Pengguna memilih salah satu:
- **Pria** — rekomendasi dan katalog gaya rambut pria.
- **Wanita** — rekomendasi dan katalog gaya rambut wanita.

Gunakan istilah "kategori gaya rambut" agar pilihan ini dipahami sebagai
preferensi rekomendasi, bukan verifikasi identitas gender. Jangan memilih
kategori secara otomatis berdasarkan foto. Simpan pilihan pada sesi chat
dan teruskan ke backend saat membuat sesi. Jika pengguna membuka `/chat`
tanpa kategori aktif, arahkan kembali ke halaman pemilihan. Sediakan cara
untuk memulai sesi baru dengan kategori berbeda.

### F. Konsultasi AI (`/chat`)

Ini adalah fitur inti HairAI. Halaman chat harus fokus, lapang, dan
memudahkan pengguna mengunggah foto, melihat hasil analisis, serta
melanjutkan percakapan.

### G. Katalog dan detail gaya rambut

Pertahankan halaman `/styles` dan `/styles/:slug` untuk eksplorasi gaya
rambut di luar percakapan AI.

### H. Komponen chat dan rekomendasi

-   `ChatLayout`
-   `ChatHeader`
-   `MessageList`
-   `UserMessage`
-   `AssistantMessage`
-   `ChatComposer`
-   `ImageUploadButton`
-   `ImagePreview`
-   `TypingIndicator`
-   `ErrorBanner`
-   `AnalysisResultCard`
-   `HairstyleRecommendationList`
-   `HairstyleCard`
-   `HairstyleDetail`
-   `PreferenceChips`
-   `StyleCategorySelector`

### Chat Interface

-   `ChatLayout`
-   `ChatHeader`
-   `MessageList`
-   `UserMessage`
-   `AssistantMessage`
-   `ChatComposer`
-   `ImageUploadButton`
-   `ImagePreview`
-   `TypingIndicator`
-   `ErrorBanner`
-   `AnalysisResultCard`
-   `HairstyleRecommendationList`

### Upload

-   Drag-and-drop dan file picker.
-   Preview sebelum upload.
-   Tombol hapus preview.
-   Progress/loading state.
-   Validasi format dan ukuran di client, lalu validasi ulang di server.

## 5. Detail Layout Konsultasi AI

Layout desktop: - Sidebar opsional untuk daftar sesi. - Area pesan di
tengah. - Composer tetap terlihat di bagian bawah. - Panel rekomendasi
dapat muncul di bawah jawaban assistant.

Layout mobile: - Sidebar berubah menjadi drawer. - Composer mengikuti
safe area. - Kartu rekomendasi dapat discroll horizontal. - Tombol
upload mudah dijangkau.

## 6. Alur Upload dan Analisis

1.  Pengguna memilih foto.
2.  Frontend menampilkan preview lokal.
3.  Pengguna menyetujui pengiriman.
4.  Frontend mengirim `multipart/form-data` ke API.
5.  UI menampilkan status "Menganalisis foto...".
6.  Respons API ditampilkan sebagai pesan assistant dan kartu hasil.
7.  Jika gagal, tampilkan alasan yang aman dan tombol coba lagi.

Jangan menampilkan hasil prediksi sebelum API mengembalikannya. Jangan
menyimpan foto ke localStorage.

## 7. API Contract yang Dipakai Frontend

Base URL: `VITE_API_BASE_URL`

  Method   Endpoint                                Kegunaan
  -------- --------------------------------------- -----------------------
  POST     `/api/v1/auth/register/`                Registrasi
  POST     `/api/v1/auth/login/`                   Login
  POST     `/api/v1/auth/logout/`                  Logout
  GET      `/api/v1/styles/?category=male|female`    Katalog per kategori
  GET      `/api/v1/styles/:slug/`                 Detail gaya
  POST     `/api/v1/analyses/`                     Upload dan analisis
  GET      `/api/v1/analyses/:id/`                 Status/hasil analisis
  POST     `/api/v1/chat/sessions/`                Buat sesi (wajib `style_category`)
  GET      `/api/v1/chat/sessions/`                Daftar sesi
  GET      `/api/v1/chat/sessions/:id/messages/`   Pesan sesi
  POST     `/api/v1/chat/sessions/:id/messages/`   Kirim pesan
  DELETE   `/api/v1/images/:id/`                   Hapus gambar
  DELETE   `/api/v1/chat/sessions/:id/`            Hapus sesi

## 8. Struktur Folder React

``` text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   └── router.jsx
│   ├── assets/
│   ├── components/
│   │   ├── chat/
│   │   ├── upload/
│   │   ├── hairstyle/
│   │   └── ui/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── chat.js
│   │   └── analysis.js
│   ├── context/
│   ├── utils/
│   └── main.jsx
├── index.html
├── package.json
└── tailwind.config.js
```

## 9. State dan Error Handling

-   Gunakan state terpisah untuk sesi, pesan, upload, dan status
    analisis.
-   Cegah double-submit ketika request masih berjalan.
-   Tampilkan skeleton/loading state.
-   Tangani `400`, `401`, `403`, `404`, `413`, `429`, dan `500`.
-   Jika token/session kedaluwarsa, arahkan pengguna login kembali.
-   Jangan menaruh access token jangka panjang di localStorage. Utamakan
    cookie `HttpOnly`, `Secure`, dan `SameSite` sesuai deployment.
-   Render konten chatbot sebagai teks/Markdown yang disanitasi; jangan
    render HTML mentah dari model.

## 10. Aksesibilitas dan Responsivitas

-   Gunakan semantic HTML5: `header`, `main`, `nav`, `section`, `form`.
-   Semua input memiliki label.
-   Semua tombol memiliki accessible name.
-   Focus ring terlihat saat navigasi keyboard.
-   Jangan menyampaikan status hanya melalui warna.
-   Alt text untuk gambar katalog.
-   Uji lebar layar 360px, tablet, dan desktop.
-   Kontras teks memenuhi WCAG AA sebisa mungkin; efek neumorphism tidak
    boleh mengorbankannya.

## 11. Environment Variables

``` env
VITE_API_BASE_URL=http://localhost:8000
```

Jangan menyimpan secret API LLM, database password, atau Django secret
key pada frontend.

## 12. Definition of Done

-   Landing page, beranda aplikasi, FAQ, katalog, dan route utama lain
    dapat dibuka.
-   Header dan footer konsisten serta responsif.
-   CTA dari landing page dan beranda menuju konsultasi AI berfungsi.
-   FAQ preview terhubung ke halaman FAQ lengkap.
-   Landing page dan beranda aplikasi memiliki tujuan serta konten yang
    berbeda.
-   Semua route utama dapat dibuka.
-   Upload dan chat terhubung ke backend.
-   Pemilihan kategori wajib dilakukan sebelum sesi chat; kategori diterapkan pada katalog dan konteks chatbot.
-   Loading, empty, success, dan error states tersedia.
-   UI responsif dan bisa digunakan dengan keyboard.
-   Tidak ada secret di bundle frontend.
-   Tidak ada foto pengguna yang disimpan tanpa persetujuan.
