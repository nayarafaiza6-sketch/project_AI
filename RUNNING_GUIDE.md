# Panduan Instalasi & Menjalankan HairAI (`RUNNING_GUIDE.md`)

Panduan ini disusun langkah demi langkah untuk menjalankan **HairAI** dari komputer kosong hingga aplikasi siap digunakan dan diuji. Panduan utama menggunakan **Windows PowerShell** (sesuai lingkungan pengembangan project), disertai catatan untuk Linux/macOS bila diperlukan.

### 1. Mengunduh Model

## A. System Requirements

| Software / Komponen | Fungsi | Versi yang Direkomendasikan / Diuji | Tautan Resmi |
| :--- | :--- | :--- | :--- |
| **Sistem Operasi** | Lingkungan menjalankan aplikasi | Windows 10/11 (utama), atau Linux/macOS | — |
| **Python** | Runtime backend Django & AI (`YOLO`/`PyTorch`) | Python `3.12.x` | [python.org/downloads](https://www.python.org/downloads/) |
| **Node.js & npm** | Runtime & package manager frontend Vite/React | Node.js `v20+` / `v24.x` LTS & npm `10+` | [nodejs.org](https://nodejs.org/) |
| **PostgreSQL** | Database utama aplikasi (7 tabel inti) | PostgreSQL `15` / `16` / `17` | [postgresql.org/download](https://www.postgresql.org/download/) |
| **Ollama** | Runtime LLM lokal | Versi terbaru untuk Windows | [ollama.com/download](https://ollama.com/download) |
| **Model LLM Ollama** | Asisten konsultasi AI HairAI | `qwen3.5:4b` | Diunduh via CLI `ollama pull` |
| **Model YOLO Terlatih** | Klasifikasi 5 bentuk wajah (`yolo11n-cls-v1`) | `best.pt` (~3,2 MB) | Tautan eksternal pada Bagian G |
| **Git** | Clone repository | Versi terbaru | [git-scm.com/downloads](https://git-scm.com/downloads) |

Perintah tersebut akan mengunduh model Qwen 3.5 4B ke komputer.

### 2. Memeriksa Model yang Terpasang

Untuk melihat daftar model yang sudah tersedia:

```bash
ollama list
```

Pastikan `qwen3.5:4b` muncul dalam daftar.

### 3. Menjalankan Model Ollama

Jalankan:

```bash
ollama run qwen3.5:4b
```

Jika berhasil, model akan masuk ke sesi interaktif Ollama.

Untuk keluar dari sesi interaktif, gunakan:

```text
/bye
```

**Catatan:** Backend HairAI perlu dapat terhubung ke layanan Ollama. Pastikan Ollama berjalan ketika menggunakan fitur AI pada aplikasi.

---

## B. Clone Repository

Buka **PowerShell**, arahkan ke folder tujuan, lalu clone repository GitHub (ganti `USERNAME` dan `REPOSITORY` dengan URL GitHub sebenarnya):

```powershell
git clone https://github.com/USERNAME/REPOSITORY.git
cd REPOSITORY
```

---

## C. Backend Installation

Jalankan perintah berikut dari root folder project (`REPOSITORY/`):

1. **Masuk ke folder `backend`:**
   ```powershell
   cd backend
   ```

2. **Buat Python virtual environment:**
   ```powershell
   python -m venv .venv
   ```

3. **Aktifkan virtual environment di Windows PowerShell:**
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```
   *(Jika muncul error ExecutionPolicy di Windows, jalankan sekali: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`)*

   > **Catatan Linux/macOS:** Aktifkan dengan `source .venv/bin/activate`.

4. **Upgrade `pip` dan instal seluruh dependencies dari `requirements.txt`:**
   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```

5. **Siapkan file `.env` dari template `.env.example`:**
   ```powershell
   Copy-Item .env.example .env
   ```

6. **Sesuaikan isi `backend/.env`** (jangan gunakan credential produksi asli):
   ```env
   DJANGO_SECRET_KEY=ganti-dengan-secret-key-acak-anda
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

   # Konfigurasi PostgreSQL
   POSTGRES_DB=hairai
   POSTGRES_USER=hairai_user
   POSTGRES_PASSWORD=password_lokal_anda
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432

   # Set False jika ingin memakai PostgreSQL (True hanya untuk fallback SQLite)
   USE_SQLITE_FALLBACK=False

   FRONTEND_ORIGIN=http://localhost:5173
   PRIVATE_MEDIA_ROOT=./media_private

   # Konfigurasi Ollama
   OLLAMA_HOST=http://localhost:11434
   LLM_MODEL=qwen3.5:4b
   LLM_API_KEY=

   # Opsional: Google OAuth 2.0 (jika ingin menguji tombol Lanjutkan dengan Google)
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   GOOGLE_CALLBACK_URL=http://localhost:5173
   ```

7. **Pastikan PostgreSQL sudah berjalan dan database telah dibuat** (lihat Bagian D), lalu jalankan Django migrations:
   ```powershell
   python manage.py migrate
   ```

8. **Sinkronkan katalog 60 gaya rambut ke database:**
   ```powershell
   python manage.py sync_hairstyle_catalog
   ```
   *(Perintah ini mendaftarkan 60 gaya rambut dari `hairstyle_dataset/` ke tabel `model_rambut` agar AI Assistant dan API katalog memiliki data yang valid).*

```text
http://127.0.0.1:8000/
```

## D. PostgreSQL Configuration

1. **Instal PostgreSQL** dari [postgresql.org/download](https://www.postgresql.org/download/) dan pastikan layanan `postgresql` aktif.
2. **Buat user dan database `hairai`** melalui `psql` atau **pgAdmin**:
   ```sql
   CREATE USER hairai_user WITH PASSWORD 'password_lokal_anda';
   CREATE DATABASE hairai OWNER hairai_user;
   GRANT ALL PRIVILEGES ON DATABASE hairai TO hairai_user;
   ```
   *(Catatan: Jika menggunakan PostgreSQL 15+, pastikan user memiliki hak akses schema `public`: `ALTER DATABASE hairai OWNER TO hairai_user;`)*
3. **Pastikan variabel di `backend/.env` cocok:**
   - `USE_SQLITE_FALLBACK=False`
   - `POSTGRES_DB=hairai`, `POSTGRES_USER=hairai_user`, `POSTGRES_PASSWORD=...`, `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5432`.
4. **Jalankan migrasi dan cek koneksi:**
   ```powershell
   python manage.py migrate
   python manage.py check
   ```
   Jika berhasil tanpa error dan muncul `System check identified no issues (0 silenced).`, koneksi database sudah siap.

---

## E. Frontend Installation

Buka terminal baru dari root project (`REPOSITORY/`):

1. **Masuk ke folder `frontend`:**
   ```powershell
   cd frontend
   ```

2. **Instal dependencies menggunakan `npm`:**
   ```powershell
   npm install
   ```

3. **Buat file `frontend/.env`** (buat file baru karena template belum tersedia di folder `frontend`):
   ```env
   VITE_API_BASE_URL=http://localhost:8000
   VITE_GOOGLE_CLIENT_ID=
   ```
   *(Isi `VITE_GOOGLE_CLIENT_ID` hanya jika Anda mengonfigurasi Google OAuth; login & registrasi manual tetap berjalan tanpa variabel ini).*

4. **Jalankan development server Vite:**
   ```powershell
   npm run dev
   ```
   Frontend akan berjalan di **`http://localhost:5173`**.

---

## F. Ollama Installation and Configuration

1. **Instal Ollama** dari [ollama.com/download](https://ollama.com/download) untuk Windows.
2. **Periksa instalasi Ollama:**
   ```powershell
   ollama --version
   ```
3. **Jalankan layanan Ollama** (jika belum otomatis berjalan di system tray):
   ```powershell
   ollama serve
   ```
4. **Unduh model LLM yang digunakan HairAI (`qwen3.5:4b`):**
   ```powershell
   ollama pull qwen3.5:4b
   ```
5. **Pastikan model sudah tersedia:**
   ```powershell
   ollama list
   ```
   Pastikan `qwen3.5:4b` muncul pada daftar.
6. **Uji koneksi Ollama ke endpoint lokal (`http://localhost:11434`):**
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:11434/api/tags"
   ```
   Jika berhasil mengembalikan daftar model, backend siap terhubung ke Ollama melalui `OLLAMA_HOST=http://localhost:11434` dan `LLM_MODEL=qwen3.5:4b` di `backend/.env`.

---

## G. AI Model Setup

Untuk menjalankan fitur analisis wajah **tanpa melakukan training ulang**, siapkan model berikut:

1. **Model Klasifikasi Bentuk Wajah (Wajib untuk fitur analisis):**
   - **Nama file:** `best.pt` (`yolo11n-cls-v1`)
   - **Fungsi:** Mengklasifikasikan 5 bentuk wajah (`Heart`, `Oblong`, `Oval`, `Round`, `Square`).
   - **Unduh model terlatih:** [Download Trained Model (`best.pt`)](ISI_LINK_GOOGLE_DRIVE_MODEL)
   - **Lokasi penyimpanan:** Simpan file `best.pt` ke salah satu lokasi prioritas berikut (pilih salah satu):
     - `backend/ai/weights/best.pt` *(direkomendasikan)*
     - atau `runs/classify/hairai_faceshape_v1/weights/best.pt`
   - *Catatan:* File `yolo11n-cls.pt` di root hanyalah model dasar ImageNet, bukan pengganti `best.pt`.

2. **Model Deteksi Wajah:**
   - **Fungsi:** Mendeteksi dan memotong area wajah dari foto unggahan sebelum diklasifikasikan.
   - **Backend otomatis (`backend/ai/face_detector.py`):** Jika file `backend/ai/weights/yolov8n-face.pt` tidak tersedia, sistem **otomatis menggunakan OpenCV Haar Cascade** bawaan `opencv-python`, sehingga aplikasi tetap langsung berjalan tanpa error.

3. **Cara Memeriksa Model Berhasil Dimuat:**
   Setelah server backend berjalan (`http://localhost:8000`), buka browser atau jalankan di PowerShell:
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:8000/api/v1/health/" | ConvertTo-Json -Depth 5
   ```
   Pastikan pada bagian `ai_services`:
   - `detector.available` bernilai `true`
   - `classifier.available` bernilai `true` dan `classifier.is_benchmark` bernilai `false`

---

## H. Dataset Setup

- **Apakah dataset `Face_ShapeV1` (`dataset/`) diperlukan saat menjalankan aplikasi?**
  **Tidak.** Dataset `dataset/Face_ShapeV1/` **hanya diperlukan jika Anda ingin melakukan training ulang** model menggunakan `training/train.py`. Untuk menjalankan aplikasi dan menguji fitur analisis, cukup gunakan file `best.pt` pada Bagian G.
- **Folder gambar referensi gaya rambut (`hairstyle_dataset/`):**
  Folder `hairstyle_dataset/` berisi 60 file `.jpg` (5 bentuk wajah × `male`/`female` × 6 gaya rambut) dan **diperlukan saat runtime** agar AI Assistant dapat menampilkan foto referensi gaya rambut. Struktur folder yang diharapkan:
  ```text
  hairstyle_dataset/
  ├── heart/   (male/, female/)
  ├── oblong/  (male/, female/)
  ├── oval/    (male/, female/)
  ├── round/   (male/, female/)
  └── square/  (male/, female/)
  ```
  - Jika folder `dataset/` tidak disertakan di repository dan diperlukan untuk training ulang: [Download Dataset Training (`Face_ShapeV1`)](ISI_LINK_GOOGLE_DRIVE_DATASET).

---

## I. Running the Application

Jalankan aplikasi menggunakan **3 terminal terpisah** sesuai urutan berikut (biarkan seluruh terminal tetap aktif selama aplikasi digunakan):

### Terminal 1 — Ollama
```powershell
ollama serve
```
*(Lewati jika aplikasi desktop Ollama sudah aktif di background pada port `11434`).*

### Terminal 2 — Backend (Django)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver 0.0.0.0:8000
```
Backend berjalan di **`http://localhost:8000`**.

### Terminal 3 — Frontend (Vite + React)
```powershell
cd frontend
npm run dev
```
Frontend berjalan di **`http://localhost:5173`**.

### Mengakses HairAI

## J. Testing the Application

1. **Buka aplikasi** di browser: `http://localhost:5173`.
2. **Registrasi & Login:**
   - Klik **Masuk / Daftar** di sidebar kiri bawah atau langsung akses `/register`.
   - Daftar menggunakan **Nama Pengguna**, **Email**, dan **Kata Sandi** (minimal 8 karakter + minimal 1 angka), lalu masuk melalui `/login`.
3. **Pengujian Obrolan AI (`/`):**
   - Pilih kategori gender (**Pria** atau **Wanita**).
   - Kirim pertanyaan atau unggah foto wajah melalui ikon lampiran di kolom chat.
   - Pastikan Ollama membalas dengan rekomendasi gaya rambut yang relevan beserta gambar referensi dari `hairstyle_dataset/`.
   - Uji sidebar riwayat obrolan (buat **Obrolan baru**, cari obrolan, buka kembali sesi lama).
4. **Pengujian Deteksi Wajah (`/deteksi`):**
   - Buka menu **Deteksi Wajah** pada navbar atas.
   - Unggah foto wajah yang jelas dan menghadap depan.
   - Periksa hasil klasifikasi bentuk wajah (*Oval / Round / Square / Heart / Oblong*), skor keyakinan, dan ringkasan konsultasi.
5. **Pengujian Otomatis (Unit Test Backend & Build Frontend):**
   ```powershell
   # Di Terminal Backend
   python manage.py test

   # Di Terminal Frontend
   npm run build
   ```

---

## K. Troubleshooting

| Masalah | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| **`python` tidak dikenali** | Python belum terinstal atau belum masuk `PATH` Windows. | Instal ulang Python 3.12 dan centang **"Add python.exe to PATH"**, lalu buka ulang PowerShell. |
| **`node` / `npm` tidak dikenali** | Node.js belum terinstal atau terminal belum di-restart. | Instal Node.js LTS dari `nodejs.org`, lalu buka ulang PowerShell. |
| **`pip install -r requirements.txt` gagal** | `pip` versi lama atau masalah koneksi/build wheel. | Jalankan `python -m pip install --upgrade pip`, pastikan memakai Python 3.12, lalu ulangi `pip install -r requirements.txt`. |
| **PostgreSQL gagal terkoneksi** | Service PostgreSQL mati atau credential di `backend/.env` salah. | Pastikan service PostgreSQL berjalan di Windows Services, cek `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, dan set `USE_SQLITE_FALLBACK=False`. |
| **Error tabel tidak ditemukan (`relation ... does not exist`)** | Migrasi Django belum dijalankan atau katalog belum di-seed. | Jalankan `python manage.py migrate` lalu `python manage.py sync_hairstyle_catalog` di folder `backend`. |
| **Ollama tidak merespons / error koneksi** | `ollama serve` belum berjalan atau model belum diunduh. | Jalankan `ollama serve` dan pastikan `ollama list` menampilkan `qwen3.5:4b`. |
| **Model AI classifier tidak ditemukan (`available: false`)** | File `best.pt` belum diletakkan di folder yang dicari backend. | Letakkan `best.pt` ke `backend/ai/weights/best.pt` atau `runs/classify/hairai_faceshape_v1/weights/best.pt`, lalu restart server Django. |
| **Frontend gagal mengakses backend / `Failed to fetch`** | Backend Django belum dijalankan atau `VITE_API_BASE_URL` salah. | Pastikan `python manage.py runserver` berjalan di port `8000` dan `frontend/.env` berisi `VITE_API_BASE_URL=http://localhost:8000`. |
| **CORS Error di browser** | `FRONTEND_ORIGIN` di `backend/.env` tidak sesuai URL frontend. | Pastikan `DJANGO_DEBUG=True` atau `FRONTEND_ORIGIN=http://localhost:5173` di `backend/.env`. |
| **Port `8000` atau `5173` sudah digunakan** | Ada proses server lama yang masih berjalan. | Hentikan proses lama di terminal, atau jalankan backend/frontend di port lain (mis. `runserver 8001` dan sesuaikan `VITE_API_BASE_URL`). |
