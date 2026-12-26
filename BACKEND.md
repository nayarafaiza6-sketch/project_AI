# HairAI --- Backend Development Specification

**Stack:** Python, Django, Django REST Framework, PostgreSQL\
**AI:** Ultralytics YOLO26n face detector, YOLO26n-cls face-shape
classifier, recommendation service, Ollama + Qwen3.5 4B

## 1. Arsitektur

Django menjadi REST API utama dan pemilik data bisnis. PostgreSQL
menjadi database utama. Model computer vision dipanggil melalui service
Python internal. LLM digunakan untuk menyusun percakapan dari data hasil
analisis dan rekomendasi yang sudah terstruktur.

``` mermaid
flowchart TD
    A[React Frontend] -->|HTTPS JSON / multipart| B[Django REST API]
    B --> C[Authentication & Permissions]
    B --> D[Chat Service]
    B --> E[Image Validation & Storage]
    E --> F[Face Detection / Landmark]
    F --> G[Face Shape Classifier]
    G --> H[Recommendation Engine]
    D --> I[Ollama Adapter / Qwen3.5 4B]
    H --> I
    I --> B
    B --> J[(PostgreSQL)]
    E --> K[Private Media Storage]
```

## 2. Prisma dan Django: Keputusan Integrasi

Prisma ORM utama ditujukan untuk Node.js/TypeScript. Ada Prisma Client
Python yang dapat digunakan pada aplikasi Python, tetapi itu bukan
integrasi native Django ORM.

**Rekomendasi MVP:** - Django ORM menjadi satu-satunya ORM yang
mengelola tabel dan migration. - PostgreSQL diakses Django melalui
driver `psycopg`. - Jangan menjalankan Django migrations dan Prisma
migrations terhadap tabel yang sama. - Jika Prisma wajib menjadi bagian
project, opsi yang lebih bersih adalah service Node.js/TypeScript
terpisah yang memiliki tabel/service ownership sendiri, atau uji Prisma
Client Python sebagai akses read-only terisolasi setelah prototipe.
Jangan menambahkan dua ORM hanya demi mencantumkan teknologi.

Referensi: Prisma menjelaskan Prisma ORM sebagai data layer
TypeScript/Node.js, sementara Django secara resmi mendukung PostgreSQL.
Prisma Client Python mendokumentasikan client Python terpisah.

## 3. Django Apps

``` text
backend/
├── config/
│   ├── settings/
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── apps/
│   ├── accounts/
│   ├── chat/
│   ├── uploads/
│   ├── face_analysis/
│   ├── hairstyles/
│   └── recommendations/
├── ai/
│   ├── face_detector.py
│   ├── landmark_extractor.py
│   ├── classifier.py
│   ├── recommender.py
│   └── llm_client.py
├── media_private/
├── manage.py
└── requirements.txt
```

## 4. API Design

Semua endpoint memakai prefix `/api/v1/`.

### Authentication

-   `POST /auth/register/`
-   `POST /auth/login/`
-   `POST /auth/logout/`
-   `GET /auth/me/`

### Hairstyles

-   `GET /styles/` --- filter `category` (`male`/`female`), `length`, `maintenance`, `search`, `page`.
-   `GET /styles/{slug}/`

### Analysis

-   `POST /analyses/` --- multipart image upload.
-   `GET /analyses/{id}/` --- status dan hasil.
-   `DELETE /images/{id}/` --- hapus file milik pengguna.

Contoh respons sukses:

``` json
{
  "id": "analysis-uuid",
  "status": "success",
  "predicted_shape": "oval",
  "confidence": 0.87,
  "model_version": "hairai-face-v1",
  "recommendations": [
    {
      "slug": "textured-crop",
      "name": "Textured Crop",
      "rank": 1,
      "reason": "Pilihan gaya yang dapat dieksplorasi berdasarkan preferensi Anda."
    }
  ]
}
```

### Chat

-   `POST /chat/sessions/` — wajib menerima `style_category` dengan nilai
    `male` atau `female`; tolak nilai kosong/tidak dikenal.
-   Kategori disimpan pada `ChatSession` dan tidak boleh berubah di tengah
    sesi. Untuk berganti kategori, buat sesi baru.
-   `POST /chat/sessions/`
-   `GET /chat/sessions/`
-   `GET /chat/sessions/{id}/messages/`
-   `POST /chat/sessions/{id}/messages/`
-   `DELETE /chat/sessions/{id}/`

Contoh request pesan:

``` json
{
  "content": "Saya ingin rambut pendek dan mudah dirawat.",
  "analysis_id": "analysis-uuid",
  "style_category": "male"
}
```

Contoh respons:

``` json
{
  "message": {
    "id": "message-uuid",
    "role": "assistant",
    "content": "Kita bisa membandingkan beberapa pilihan rambut pendek..."
  },
  "recommendations": []
}
```

## 5. AI Pipeline

### A. Image validation

-   Terima hanya format raster yang diizinkan, misalnya JPEG dan PNG.
-   Periksa MIME type dan signature file; jangan hanya percaya ekstensi.
-   Batasi ukuran dan dimensi gambar.
-   Decode gambar dengan library yang aman.
-   Tolak file rusak, gambar tanpa wajah, atau foto yang tidak memenuhi
    kualitas minimum.
-   Hindari menyimpan file dengan nama asli sebagai storage path.

### B. Face detection dengan YOLO26n

-   Gunakan Ultralytics YOLO26n sebagai baseline face detector.
-   Fine-tune `yolo26n.pt` menggunakan dataset deteksi wajah yang memiliki
    anotasi bounding box. Checkpoint COCO umum tidak boleh diasumsikan
    sudah mengenali kelas `face`.
-   Pilih satu wajah utama berdasarkan kualitas dan ukuran bounding box;
    jika ada beberapa wajah yang sama-sama dominan, minta pengguna
    mengunggah foto yang lebih sesuai.
-   Ukur mAP50-95, precision, recall, dan latency.
-   Bandingkan dengan YOLO26s jika perangkat inference memadai.

### C. Face-shape classification dengan YOLO26n-cls

-   Crop wajah dari bounding box hasil YOLO26n.
-   Fine-tune `yolo26n-cls.pt` pada dataset crop wajah yang memiliki label
    bentuk wajah konsisten.
-   Kelas awal: oval, round, square, oblong, heart, dan diamond hanya
    jika jumlah serta kualitas label mencukupi.
-   Simpan `model_version`, predicted class, confidence, dan status.
-   Tetapkan confidence threshold melalui validation set.
-   Jika confidence rendah, minta foto ulang atau tampilkan hasil "belum
    dapat ditentukan".
-   Evaluasi dengan macro F1, precision/recall per kelas, confusion
    matrix, dan split berdasarkan subjek.

YOLO26 menyediakan task detection dan classification dalam satu keluarga
model, tetapi keduanya tetap merupakan model/task berbeda: YOLO26n
menemukan wajah, sedangkan YOLO26n-cls mengklasifikasikan crop wajah.
-   Kelas hanya yang memiliki label dataset konsisten.
-   Simpan `model_version`, predicted class, confidence, dan status.
-   Tetapkan confidence threshold melalui validation set.
-   Jika confidence rendah, minta foto ulang atau tampilkan hasil "belum
    dapat ditentukan".
-   Evaluasi dengan macro F1, precision/recall per kelas, confusion
    matrix, dan split berdasarkan subjek.

### D. Recommendation engine

Masukan: - `style_category` dari sesi (`male` atau `female`), - predicted face shape dan confidence, - preferensi panjang
rambut, - preferensi perawatan, - kategori gaya yang disukai, - katalog
hairstyle aktif.

Filter katalog berdasarkan `style_category` terlebih dahulu sehingga
rekomendasi pria hanya berasal dari katalog pria dan rekomendasi wanita
hanya berasal dari katalog wanita. Terapkan filter yang sama pada hasil
analisis, pencarian katalog, dan jawaban chat. Jangan mengandalkan prompt
LLM sebagai satu-satunya pembatas kategori; backend wajib menegakkan filter.

Gunakan aturan transparan dan preferensi pengguna. Bentuk wajah jangan
menjadi satu-satunya faktor. Keluarkan Top-N rekomendasi beserta alasan
yang netral. Hindari klaim bahwa suatu model pasti cocok.

### E. Chatbot lokal dengan Ollama

-   Jalankan Ollama sebagai local LLM runtime pada mesin/server backend.
-   Model awal: **Qwen3.5 4B** melalui Ollama. Pastikan tag model yang
    digunakan tersedia di Ollama Library saat deployment.
-   Django memanggil Ollama melalui adapter `llm_client.py`; alamat host
    dan nama model disimpan di environment variables.
-   Backend menyusun konteks terstruktur dari kategori sesi, hasil analisis,
    katalog yang sudah difilter, dan preferensi.
-   LLM hanya menjelaskan atau mengubah hasil menjadi bahasa alami.
-   System prompt memuat kategori `male`/`female` yang dipilih. LLM harus
    tetap pada kategori tersebut dan tidak mengarang item di luar katalog.
-   Kategori merupakan konteks rekomendasi gaya rambut, bukan inferensi
    identitas gender dari foto atau teks pengguna.
-   Jangan izinkan LLM mengarang prediksi computer vision.
-   Jika analisis tidak tersedia, chatbot harus mengatakan bahwa foto
    perlu dianalisis terlebih dahulu.
-   Jangan kirim foto ke LLM pihak ketiga kecuali provider mendukung
    image processing dan pengguna diberi informasi serta menyetujui
    pemrosesan tersebut.
-   Karena Ollama dijalankan lokal, jangan mengekspos endpoint Ollama
    langsung ke browser publik. Batasi akses jaringan ke backend.
-   Atur timeout, batas panjang input/output, dan fallback jika Ollama
    tidak tersedia.
-   Simpan nama model dan konfigurasi runtime di environment backend.

## 6. PostgreSQL dan Django Settings

Gunakan `psycopg` dan environment variables.

``` python
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": env("POSTGRES_DB"),
        "USER": env("POSTGRES_USER"),
        "PASSWORD": env("POSTGRES_PASSWORD"),
        "HOST": env("POSTGRES_HOST", default="localhost"),
        "PORT": env("POSTGRES_PORT", default="5432"),
        "CONN_MAX_AGE": 60,
    }
}
```

Django custom user model dibuat sebelum migration pertama. Model
database mengikuti ERD.md. Gunakan Django migrations sebagai
satu-satunya sumber perubahan schema.

## 7. Security dan Privacy

-   Gunakan HTTPS pada production.
-   CORS hanya mengizinkan origin frontend yang diketahui.
-   Aktifkan CSRF protection jika memakai cookie authentication.
-   Cookie session: `HttpOnly`, `Secure`, dan `SameSite` yang sesuai.
-   Terapkan permission agar pengguna hanya mengakses data miliknya.
-   Rate limit login, upload, dan endpoint chat.
-   Simpan foto di private storage; gunakan signed URL berumur pendek
    jika perlu.
-   Hapus file sementara dan sediakan penghapusan data pengguna.
-   Jangan log isi foto, password, token, atau API key.
-   Pisahkan persetujuan penggunaan foto untuk inferensi dari
    persetujuan penggunaan foto untuk training.

## 8. Environment Variables

``` env
DJANGO_SECRET_KEY=replace-me
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

POSTGRES_DB=hairai
POSTGRES_USER=hairai_user
POSTGRES_PASSWORD=replace-me
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

FRONTEND_ORIGIN=http://localhost:5173
LLM_API_KEY=replace-me
LLM_MODEL=your-configured-model
PRIVATE_MEDIA_ROOT=./media_private
```

Jangan commit file `.env`.

### Environment Variables
- `USE_SQLITE_FALLBACK`: Set `True` untuk mengizinkan database lokal berbasis SQLite (`db.sqlite3`) bila PostgreSQL tidak berjalan atau tidak dapat diakses (misal saat menjalankan unit tests atau testing development cepat).
- `FACE_SHAPE_MODEL_PATH`: Jalur spesifik custom ke file bobot classifier YOLO (`best.pt`).
- `FACE_DETECTOR_MODEL_PATH`: Jalur spesifik custom ke bobot YOLO face detector (`yolov8n-face.pt`). Jika tidak ditemukan, FaceDetector akan otomatis fallback ke OpenCV Haar Cascade bawaan (`haarcascade_frontalface_default.xml`).

## 9. Testing

-   Unit test validator upload.
-   Unit test preprocessing dan classifier wrapper.
-   Unit test recommendation ranking dan filter kategori pria/wanita.
-   API test bahwa pembuatan sesi menolak kategori kosong/tidak valid dan
    rekomendasi tidak melintasi kategori.
-   API test autentikasi dan object-level permissions.
-   API test upload valid/invalid, no-face, dan low-confidence.
-   Integration test PostgreSQL.
-   Test LLM adapter dengan mock response.
-   Test penghapusan file dan riwayat.
-   Test rate limit dan CORS/CSRF configuration.

## 10. Deployment

Komponen deployment: - React static build di web server/CDN. - Django
API di application server. - PostgreSQL managed atau server terkelola. -
Private object storage untuk gambar. - Model weights disimpan pada
storage/server yang tidak publik. - Environment secrets dikelola oleh
platform deployment. - Monitoring untuk error API, latency, dan
kegagalan pipeline.

## 11. Definition of Done

-   Django API dapat terhubung ke PostgreSQL.
-   Migration dijalankan hanya oleh Django.
-   Upload aman dan tersimpan secara private.
-   Pipeline mengembalikan hasil terstruktur.
-   Rekomendasi berasal dari katalog aktif dan sesuai kategori sesi.
-   Chatbot menjawab berdasarkan konteks backend.
-   Permission, rate limit, dan penghapusan data diuji.
-   Tidak ada credential atau foto pribadi di repository/log publik.

## 12. Referensi Teknis

-   Django database documentation:
    https://docs.djangoproject.com/en/6.1/ref/databases/
-   Prisma ORM overview: https://www.prisma.io/docs/orm
-   Prisma Client Python:
    https://prisma-client-py.readthedocs.io/en/stable/
-   Django REST Framework: https://www.django-rest-framework.org/
