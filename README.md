<<<<<<< HEAD
<<<<<<< HEAD
# HairAI — Sistem Rekomendasi Gaya Rambut Berbasis Analisis Bentuk Wajah & AI Assistant

HairAI adalah aplikasi web konsultasi gaya rambut cerdas yang menggabungkan **Computer Vision (YOLO11n-cls & Face Detection)**, **Large Language Model lokal (Ollama `qwen3.5:4b`)**, dan **katalog gaya rambut 3 sudut pandang** untuk membantu pengguna menemukan potongan rambut yang sesuai dengan bentuk wajah mereka.

---

## 1. Project Overview

### Permasalahan yang Diselesaikan
Banyak orang kesulitan menentukan gaya rambut yang cocok karena tidak mengetahui bentuk wajahnya secara objektif, sementara penjelasan teks saja sering sulit dipahami saat dibawa ke barbershop atau salon.

### Tujuan Pengembangan
1. Menyediakan analisis bentuk wajah otomatis dari foto selfie menggunakan model klasifikasi terlatih (*5 kategori: Oval, Round, Square, Heart, Oblong*).
2. Menyediakan asisten konsultasi interaktif berbasis LLM lokal (**Ollama**) yang terhubung langsung dengan katalog gaya rambut terkurasi.
3. Menyajikan gambar referensi gaya rambut 3 sudut pandang (*tampak depan, samping, dan belakang*) sesuai hasil analisis dan preferensi gender pengguna.

### Cara Kerja Aplikasi Secara Umum
1. Pengguna mendaftar atau masuk menggunakan akun manual (email & kata sandi) atau **Google OAuth 2.0**.
2. Pengguna memilih preferensi kategori (**Pria** / **Wanita**) pada halaman **Obrolan AI** atau langsung menggunakan fitur **Deteksi Wajah**.
3. Saat foto diunggah, backend menjalankan **Face Detection** (YOLO Face / fallback OpenCV Haar Cascade) untuk memvalidasi dan memotong area wajah, lalu **FaceShapeClassifier (YOLO11n-cls)** mengklasifikasikan bentuk wajah beserta tingkat keyakinan (*confidence score*).
4. Backend mengambil daftar gaya rambut yang relevan dari database (`model_rambut`) dan mengirim konteks percakapan + data katalog ke **Ollama (`qwen3.5:4b`)**.
5. Ollama memberikan penjelasan rekomendasi yang personal, dan sistem melampirkan foto referensi dari `hairstyle_dataset/` serta menyimpan seluruh sesi dan pesan ke database.

---

## 2. Main Features

Fitur yang telah diimplementasikan pada project HairAI:

- **Autentikasi Lengkap & Keamanan Akun:**
  - Registrasi manual (username, email unik, kata sandi ter-hash) dan login berbasis **JWT (`SimpleJWT`)** dengan mekanisme *auto-refresh token*.
  - Login & Registrasi **Google OAuth 2.0** (`django-allauth` + `dj-rest-auth`) dengan pengisian profil otomatis.
  - Fitur **Lupa Kata Sandi & Reset Kata Sandi** berbasis token acak sekali pakai (berlaku 15 menit, disimpan sebagai hash SHA-256).
- **Deteksi Wajah & Klasifikasi Bentuk Wajah:**
  - Upload foto wajah (atau kamera) pada halaman **Deteksi Wajah** (`/deteksi`) maupun langsung di dalam **Obrolan AI** (`/`).
  - Klasifikasi 5 bentuk wajah: `Oval`, `Round`, `Square`, `Heart`, dan `Oblong`.
  - Halaman **Hasil Analisis** (`/result`) dan **Ringkasan Konsultasi** (`/chat/summary`).
- **AI Hair Assistant (Ollama `qwen3.5:4b`):**
  - Chatbot interaktif dengan riwayat percakapan persisten per pengguna dan per sesi di database.
  - Sidebar riwayat obrolan (*hover-to-preview*, pencarian obrolan, buat obrolan baru, hapus sesi, dan manajemen akun).
  - Dukungan **Voice Prompt** (input suara ke teks) dan pratinjau gambar referensi ukuran penuh (*lightbox modal*).
- **Katalog Referensi Gaya Rambut (60 Model):**
  - 60 gaya rambut terkurasi (5 bentuk wajah × 2 gender × 6 gaya rambut) lengkap dengan gambar referensi 3 sudut pandang di `hairstyle_dataset/`.
- **Antarmuka Modern & Responsif:**
  - Tema **Monokrom Mode Terang & Mode Gelap** dengan animasi transisi *water-ripple*.
  - Animasi halus menggunakan **GSAP**, **Framer Motion**, dan **Lenis Smooth Scroll**, serta halaman **FAQ** (`/faq`).

---

## 3. Technology Stack

| Layer | Teknologi | Versi / Detail Implementasi |
| :--- | :--- | :--- |
| **Frontend** | React + Vite | `react ^18.3.1`, `vite ^6.4.6`, `react-router-dom ^7.18.5` |
| **Styling & Animasi** | Tailwind CSS, Framer Motion, GSAP, Lenis | `tailwindcss ^3.4.10`, `framer-motion ^14.14.0`, `gsap ^3.15.1`, `lenis ^1.3.28` |
| **Backend** | Django + Django REST Framework | `Django >=5.1.0,<5.2.0`, `djangorestframework >=3.15.2`, `django-cors-headers >=4.4.0` |
| **Autentikasi** | SimpleJWT, django-allauth, dj-rest-auth | `djangorestframework-simplejwt >=5.5.0`, `django-allauth[socialaccount] >=65.0.0`, `dj-rest-auth[with_social] >=7.0.0` |
| **Database** | PostgreSQL (opsi SQLite fallback dev) | `psycopg[binary] >=3.2.0` |
| **Face Detection** | Ultralytics YOLO Face / OpenCV Haar Cascade | `opencv-python >=4.10.0`, `ultralytics >=8.3.0` |
| **Face Classification** | Ultralytics YOLO11n-cls + PyTorch | `torch >=2.4.0`, `torchvision >=0.19.0`, model `yolo11n-cls-v1` (`best.pt`) |
| **LLM Runtime** | Ollama | Model default `qwen3.5:4b` via REST API (`http://localhost:11434`) |
| **Testing Tools** | Django Test Runner & Puppeteer Core | `manage.py test`, `puppeteer-core ^25.18.1` (`frontend/test-runner.js`) |

---

## 4. Project Architecture

```mermaid
flowchart LR
    User["Pengguna (Browser)"] -->|"React + Vite (:5173)"| FE["Frontend SPA"]
    FE -->|"REST API + JWT (:8000)"| BE["Django REST Backend"]
    BE -->|"ORM (psycopg)"| DB[("PostgreSQL Database")]
    BE -->|"1. Deteksi Wajah"| FD["FaceDetector (YOLO Face / OpenCV Haar)"]
    FD -->|"2. Crop Wajah"| CLS["FaceShapeClassifier (YOLO11n-cls best.pt)"]
    BE -->|"3. Konteks + Katalog"| LLM["Ollama (:11434 / qwen3.5:4b)"]
    BE -->|"4. Gambar Referensi"| DS["hairstyle_dataset/ (60 JPG)"]
```

**Alur Integrasi:**
- **Frontend** berkomunikasi dengan **Backend** melalui REST API `/api/v1/*` menggunakan `JWT Bearer Token`.
- **Backend** mengelola autentikasi, penyimpanan foto privat (`media_private/`), pipeline AI (`backend/ai/`), dan persistensi data ke **PostgreSQL** (`pengguna`, `sesi_chat`, `pesan_chat`, `foto`, `analisis_wajah`, `model_rambut`, `rekomendasi`).
- **Ollama** berjalan sebagai layanan terpisah di port `11434` untuk menghasilkan respons konsultasi bahasa natural yang dibatasi pada katalog `model_rambut`.

---

## 5. Project Structure

```text
PROJECT HAIR AI/
├── backend/                     # Backend Django + DRF
│   ├── ai/                      # Pipeline AI (face_detector, classifier, llm_client, recommender)
│   ├── apps/                    # Aplikasi modular Django:
│   │   ├── accounts/            # Autentikasi JWT, Google OAuth, Reset Password (tabel pengguna)
│   │   ├── hairstyles/          # Katalog gaya rambut & command sync_hairstyle_catalog
│   │   ├── uploads/             # Manajemen unggahan foto privat
│   │   ├── face_analysis/       # Endpoint analisis bentuk wajah
│   │   ├── recommendations/     # Rekomendasi & feedback gaya rambut
│   │   └── chat/                # Sesi obrolan, pesan chat, dan ringkasan konsultasi
│   ├── config/                  # Settings (base, development), URLs, WSGI/ASGI
│   ├── .env.example             # Template environment variables backend
│   ├── manage.py                # CLI manajemen Django
│   └── requirements.txt         # Daftar dependencies Python
├── frontend/                    # Frontend React + Vite
│   ├── public/                  # Aset statis publik
│   ├── src/
│   │   ├── app/                 # Konfigurasi router SPA
│   │   ├── components/          # Komponen UI, auth, chat, layout
│   │   ├── hooks/               # Custom React hooks (useChat, dll.)
│   │   ├── layouts/             # MainLayout dengan Navbar & Lenis
│   │   ├── pages/               # ChatPage, AnalysisPage, ResultPage, AuthPage, FaqPage, dll.
│   │   ├── services/            # Klien API & layanan autentikasi/chat
│   │   └── utils/               # Helper tema (Light/Dark ripple), dll.
│   ├── package.json             # Dependencies & script Vite
│   ├── test-runner.js           # Skrip pengujian end-to-end Puppeteer
│   └── vite.config.js           # Konfigurasi Vite
├── hairstyle_dataset/           # 60 gambar referensi gaya rambut (5 bentuk wajah × male/female)
├── training/                    # Skrip training & benchmark model YOLO11n-cls
├── dataset/                     # Dataset training Face_ShapeV1 (hanya untuk training ulang)
├── runs/                        # Output hasil training model YOLO (berisi weights/best.pt)
├── reports/                     # Laporan audit dataset
├── README.md                    # Halaman utama dokumentasi repository
└── RUNNING_GUIDE.md             # Panduan instalasi & menjalankan aplikasi langkah demi langkah
```

---

## 6. Installation Overview

Secara garis besar, langkah menjalankan HairAI dari awal adalah:
1. Clone repository dari GitHub.
2. Siapkan **PostgreSQL** dan buat database `hairai`.
3. Instal dependencies **Backend** (`python -m venv .venv`, `pip install -r requirements.txt`), salin `backend/.env.example` ke `backend/.env`, jalankan `migrate` dan `sync_hairstyle_catalog`.
4. Siapkan model AI terlatih (`best.pt`) dan pastikan **Ollama** menjalankan model `qwen3.5:4b`.
5. Instal dependencies **Frontend** (`npm install`), siapkan `frontend/.env`, lalu jalankan `npm run dev`.

Untuk instruksi lengkap langkah demi langkah (khususnya di Windows PowerShell), ikuti panduan di **[RUNNING_GUIDE.md](./RUNNING_GUIDE.md)**.

---

## 7. Environment Configuration

Konfigurasi aplikasi tidak disimpan ke repository demi keamanan.
- **Backend:** Gunakan [`backend/.env.example`](./backend/.env.example) sebagai template untuk membuat `backend/.env`. Variabel utamanya meliputi `DJANGO_SECRET_KEY`, kredensial PostgreSQL (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`), `OLLAMA_HOST`, `LLM_MODEL`, serta variabel opsional untuk Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`) dan SMTP reset password (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`).
- **Frontend:** Buat `frontend/.env` berisi `VITE_API_BASE_URL` (default `http://localhost:8000`) dan `VITE_GOOGLE_CLIENT_ID` (opsional jika menggunakan tombol Google OAuth).

---

## 8. AI Model and Dataset

### Model AI yang Digunakan
1. **Face Shape Classifier (`best.pt` — `yolo11n-cls-v1`):**
   - Model utama hasil *fine-tuning* `YOLO11n-cls` pada dataset `Face_ShapeV1` untuk mengklasifikasikan 5 bentuk wajah (`Heart`, `Oblong`, `Oval`, `Round`, `Square`).
   - *Catatan:* File `yolo11n-cls.pt` di root hanyalah *base pretrained weight* ImageNet, **bukan** model klasifikasi bentuk wajah final HairAI.
   - **Lokasi pencarian otomatis (`backend/ai/classifier.py`):**
     1. Environment variable `FACE_SHAPE_MODEL_PATH`
     2. `backend/ai/weights/best.pt`
     3. `training/best.pt`
     4. `runs/classify/hairai_faceshape_v1/weights/best.pt` *(lokasi hasil training default)*
     5. `runs/classify/benchmark_1epoch/weights/best.pt`
2. **Face Detector (`yolov8n-face.pt` / OpenCV Haar Cascade):**
   - Mendeteksi wajah pada foto unggahan sebelum diklasifikasikan. Jika file `backend/ai/weights/yolov8n-face.pt` belum ada, sistem otomatis menggunakan fallback **OpenCV Haar Cascade** bawaan `opencv-python`.
3. **LLM Assistant (`qwen3.5:4b` via Ollama):**
   - Diunduh langsung melalui Ollama (`ollama pull qwen3.5:4b`).

### Tautan Unduhan Eksternal (Model & Dataset)
Model terlatih disediakan secara terpisah agar dosen/penguji dapat langsung menjalankan fitur analisis wajah **tanpa perlu melakukan training ulang**:

- [Download Trained Model (`best.pt`)](ISI_LINK_GOOGLE_DRIVE_MODEL) — Simpan ke `runs/classify/hairai_faceshape_v1/weights/best.pt` atau `backend/ai/weights/best.pt`.
- [Download Dataset Training (`Face_ShapeV1`)](ISI_LINK_GOOGLE_DRIVE_DATASET) — Opsional, **hanya diperlukan jika ingin melakukan training ulang** di folder `dataset/Face_ShapeV1/`.

*(Pastikan folder `hairstyle_dataset/` tetap tersedia karena berisi 60 gambar referensi gaya rambut yang digunakan saat runtime).*

---

## Dataset and AI Model Requirements

HairAI menggunakan model Machine Learning yang telah melalui proses training untuk melakukan deteksi dan klasifikasi bentuk wajah.

### Dataset

Dataset training digunakan selama proses pengembangan dan pelatihan model AI. Dataset tidak perlu diunduh untuk menjalankan aplikasi dalam mode inference, selama model terlatih sudah tersedia.

Dataset dapat disediakan secara terpisah melalui Google Drive untuk keperluan penelitian, pengembangan, dan training ulang.

### Trained AI Model

Model AI yang telah dilatih diperlukan agar fitur analisis bentuk wajah dapat digunakan tanpa melakukan training ulang.

Model dapat diunduh melalui tautan berikut:

- Trained Model: [Google Drive - Model AI](ISI_LINK_GOOGLE_DRIVE)

### Important Notes

- Dataset training tidak wajib untuk menjalankan aplikasi.
- Model AI terlatih wajib tersedia untuk fitur analisis wajah.
- Training ulang model tidak diperlukan untuk penggunaan aplikasi normal.
- Pastikan model ditempatkan pada direktori yang sesuai dengan konfigurasi backend.

---

## 9. API Overview

Seluruh endpoint utama berada di bawah prefix `/api/v1/` (didefinisikan di `backend/config/urls.py`):

| Kelompok | Endpoint Utama | Fungsi |
| :--- | :--- | :--- |
| **Health** | `GET /health/`, `GET /api/v1/health/` | Memeriksa koneksi database & status kesiapan AI (`detector`, `classifier`, `ollama`). |
| **Autentikasi** | `POST /api/v1/auth/register/`, `login/`, `logout/`, `google/`, `password-reset/request/`, `password-reset/confirm/`, `token/refresh/`, `GET /api/v1/auth/me/` | Registrasi, login JWT, Google OAuth 2.0, reset kata sandi, dan profil pengguna. |
| **Analisis Wajah** | `POST /api/v1/analyses/`, `GET /api/v1/analyses/<uuid:pk>/` | Upload foto wajah, deteksi wajah, klasifikasi bentuk wajah, dan detail hasil analisis. |
| **Chat AI** | `GET/POST /api/v1/chat/sessions/`, `GET/PATCH/DELETE /api/v1/chat/sessions/<pk>/`, `GET/POST /api/v1/chat/sessions/<session_id>/messages/`, `GET /api/v1/chat/sessions/<pk>/summary/` | Manajemen sesi obrolan, pengiriman pesan/foto ke Ollama, riwayat chat, dan ringkasan konsultasi. |
| **Katalog Rambut** | `GET /api/v1/styles/`, `GET /api/v1/styles/<slug>/` | Daftar gaya rambut berdasarkan bentuk wajah & gender serta detail gaya rambut. |
| **Media & Feedback** | `GET /api/v1/images/<uuid:pk>/file/`, `POST /api/v1/recommendations/<uuid:pk>/feedback/` | Akses gambar unggahan privat dan pengiriman feedback rekomendasi. |

---

## 10. Testing

### Backend (Django Unit & Integration Tests)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py test
```

### Frontend (Build Check & E2E Puppeteer)
```powershell
cd frontend
npm run build
```
Untuk menjalankan skrip pengujian end-to-end (`frontend/test-runner.js`, pastikan backend dan frontend/Chrome sudah siap):
```powershell
cd frontend
node test-runner.js
```

---

## 11. Documentation

Daftar dokumen yang tersedia di root project (file dokumentasi internal selain `README.md` diabaikan dari tracking Git sesuai `.gitignore` jika Anda memilih menyimpannya lokal):

- [`RUNNING_GUIDE.md`](./RUNNING_GUIDE.md) — Panduan instalasi & menjalankan aplikasi lengkap.
- [`BACKEND.md`](./BACKEND.md) — Spesifikasi arsitektur backend Django & layanan AI.
- [`FRONTEND.md`](./FRONTEND.md) — Spesifikasi struktur & alur frontend React.
- [`PRD.md`](./PRD.md) — Product Requirements Document HairAI.
- [`ERD_HairAI_Sederhana.md`](./ERD_HairAI_Sederhana.md) — Desain skema database 7 tabel HairAI.
- [`DATASET_AUDIT_REPORT.md`](./DATASET_AUDIT_REPORT.md) — Laporan audit dataset & distribusi kelas bentuk wajah.
- [`HAIRAI_DESIGN_SYSTEM.md`](./HAIRAI_DESIGN_SYSTEM.md) — Panduan sistem desain UI HairAI.

---

## 12. License and Credits

- **Lisensi:** Belum ditentukan (*License not yet specified*).
- **Pengembang:** Tim Pengembang Project HairAI (2026).
=======
# project_AI
>>>>>>> c418878 (Initial commit)
=======
# project AI
>>>>>>> a420099 (Fix project name formatting in README)
