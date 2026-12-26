# HairAI --- Product Requirements Document (PRD)

**Versi:** 1.2\
**Status:** Draft untuk MVP\
**Produk:** HairAI --- Smart Hairstyle Assistant

## 1. Ringkasan Produk

HairAI adalah aplikasi web konsultasi gaya rambut pria dan wanita. Pengguna dapat
mengunggah foto wajah, menerima estimasi bentuk wajah dari model
computer vision, lalu memperoleh rekomendasi gaya rambut melalui
chatbot. Pengguna dapat melanjutkan percakapan untuk memperjelas
preferensi seperti panjang rambut, tingkat perawatan, dan gaya yang disukai.

HairAI memberi rekomendasi estetika sebagai referensi, bukan penilaian
medis atau aturan mutlak tentang penampilan.

## 2. Masalah yang Diselesaikan

- Pengguna sering kesulitan memilih nama atau jenis potongan rambut.
- Referensi gaya rambut tersebar dan tidak selalu disertai penjelasan.
- Pengguna ingin konsultasi awal yang mudah sebelum berbicara dengan
  barber.
- Pengguna membutuhkan rekomendasi yang mempertimbangkan bentuk wajah
  dan preferensi pribadi.

## 3. Tujuan dan Indikator Keberhasilan

### Tujuan MVP

1.  Mengunggah foto wajah melalui antarmuka chat.
2.  Mendeteksi wajah dan memperkirakan satu dari kelas bentuk wajah yang
    didukung.
3.  Menampilkan hasil dan tingkat keyakinan model.
4.  Memberikan rekomendasi gaya rambut dari katalog terkurasi.
5.  Memungkinkan percakapan lanjutan berbasis konteks hasil analisis.
6.  Menyimpan riwayat percakapan dan analisis dengan persetujuan
    pengguna.

### Metrik evaluasi

- Macro F1-score dan confusion matrix untuk klasifikasi bentuk wajah.
- Top-3 relevance dari evaluasi rekomendasi oleh penilai manusia.
- Persentase upload yang berhasil diproses.
- Waktu respons API dan waktu pemrosesan gambar.
- Kegunaan jawaban chatbot berdasarkan evaluasi pengguna.

Target angka ditetapkan setelah baseline dan uji coba dataset; jangan
mengklaim akurasi sebelum evaluasi dilakukan.

## 4. Target Pengguna

- Pengguna yang ingin mengeksplorasi model gaya rambut pria atau wanita.
- Pengguna yang belum mengetahui nama gaya rambut yang diinginkan.
- Pengguna yang ingin menyiapkan referensi sebelum konsultasi dengan
  barber.

## 5. Ruang Lingkup MVP

### Termasuk

- Landing page publik sebagai halaman pengenalan dan pemasaran produk.
- Beranda aplikasi sebagai titik awal pengguna untuk memulai konsultasi,
  melihat ringkasan aktivitas, dan menjelajahi katalog.
- Halaman FAQ untuk menjawab pertanyaan umum tentang cara kerja,
  analisis wajah, rekomendasi, privasi, dan batasan AI.
- Header dan footer global yang konsisten pada halaman publik.
- Halaman konsultasi AI khusus dengan chat interface, input teks, dan
  upload gambar.
- Validasi format dan ukuran file.
- Face detection dan face-shape classification.
- Katalog gaya rambut dipisahkan menjadi kategori pria dan wanita.
  Kategori pria dapat memuat Two Block, Comma Hair, Textured Crop,
  Middle Part, French Crop, Low Taper Fade, Side Part, Messy Fringe,
  Textured Fringe, Modern Mullet, Crew Cut, dan Buzz Cut. Kategori
  wanita memiliki katalog gaya tersendiri yang dikelola admin.
- Mesin rekomendasi berbasis aturan yang menggabungkan prediksi model
  dan preferensi pengguna.
- Jawaban chatbot yang menjelaskan hasil secara sopan dan tidak
  absolut.
- Riwayat analisis dan percakapan jika pengguna memilih menyimpannya.
- Panel admin sederhana untuk mengelola katalog dan metadata.

### Tidak termasuk pada MVP

- Virtual try-on atau penggantian rambut pada foto.
- Diagnosis kesehatan kulit kepala atau rambut.
- Klaim bahwa satu bentuk wajah hanya cocok dengan gaya tertentu.
- Pembelian/booking barber.
- Pelatihan LLM dari nol.

## 6. Struktur Halaman dan Alur Pengguna

HairAI memiliki pengalaman multi-halaman. Landing page, beranda aplikasi,
FAQ, katalog, dan area konsultasi AI harus terasa sebagai satu produk
dengan navigasi serta design system yang konsisten.

### Struktur halaman utama

1. **Landing page (`/`)** — halaman publik untuk memperkenalkan HairAI,
   menjelaskan manfaat, menampilkan cara kerja singkat, memberi preview
   rekomendasi, dan mengarahkan pengunjung untuk mencoba AI.
2. **Beranda (`/beranda`)** — halaman utama aplikasi setelah pengguna
   masuk ke pengalaman HairAI. Berisi sapaan, CTA konsultasi AI, langkah
   penggunaan singkat, katalog/eksplorasi gaya rambut, dan ringkasan
   aktivitas terbaru jika tersedia.
3. **Konsultasi AI (`/chat`)** — area kerja AI untuk upload foto, analisis
   bentuk wajah, rekomendasi, dan percakapan lanjutan. Ini merupakan
   fitur inti, tetapi bukan satu-satunya tampilan produk.
4. **FAQ (`/faq`)** — halaman pertanyaan umum mengenai cara kerja,
   kebutuhan foto, bentuk wajah, rekomendasi, privasi, dan batasan AI.
5. **Katalog (`/styles`) dan detail gaya (`/styles/:slug`)** — eksplorasi
   gaya rambut yang tersedia.
6. **Halaman akun** — login, register, riwayat, dan profil sesuai fitur
   yang diaktifkan.

### Alur pengunjung dan pengguna

1. Pengunjung membuka landing page dan memahami fungsi HairAI.
2. Pengunjung dapat membaca bagian cara kerja, keunggulan, preview
   rekomendasi, FAQ singkat, dan disclaimer.
3. Pengunjung memilih CTA seperti "Coba HairAI" atau "Mulai Konsultasi".
4. Pengguna masuk ke beranda aplikasi (`/beranda`) sebagai titik awal
   penggunaan.
5. Dari beranda, pengguna dapat membuka konsultasi AI, menjelajahi
   katalog, melihat FAQ, atau membuka riwayat jika tersedia.
6. Di halaman konsultasi AI, pengguna mengunggah foto wajah yang jelas,
   menghadap depan, dengan pencahayaan cukup.
7. Frontend mengirim gambar ke endpoint analisis.
8. Backend memvalidasi file, menyimpan sementara, lalu menjalankan
   deteksi wajah dan klasifikasi.
9. Backend mengembalikan kelas prediksi, confidence, dan rekomendasi
   awal.
10. Chatbot menyampaikan hasil dengan bahasa alami.
11. Pengguna dapat bertanya, misalnya: "Saya ingin rambut pendek dan
    mudah dirawat."
12. Recommendation service menyaring katalog berdasarkan preferensi.
13. Pengguna dapat membuka detail gaya rambut atau menghapus riwayatnya.

### Struktur landing page

Landing page minimal memiliki:

- Hero section dengan headline, penjelasan singkat, dan CTA menuju AI.
- Bagian pengenalan manfaat HairAI.
- Bagian "Cara Kerja" dengan langkah yang mudah dipahami.
- Preview atau contoh kartu rekomendasi gaya rambut.
- Bagian alasan menggunakan HairAI / fitur utama.
- FAQ ringkas yang menautkan ke halaman FAQ lengkap.
- Disclaimer bahwa analisis bentuk wajah adalah estimasi dan rekomendasi
  merupakan referensi, bukan aturan mutlak.
- Footer global.

### Struktur beranda aplikasi

Beranda aplikasi minimal memiliki:

- Sapaan dan pengenalan singkat.
- CTA utama untuk memulai konsultasi AI.
- Penjelasan singkat bagaimana memulai analisis.
- Akses cepat ke katalog gaya rambut.
- Ringkasan aktivitas atau analisis terakhir hanya jika data tersedia
  dan pengguna mengaktifkan penyimpanan riwayat.
- Link menuju FAQ dan informasi privasi.
- Footer global.

## 7. Kebutuhan Fungsional

---

ID Kebutuhan Prioritas

---

FR-01 Pengguna dapat mengirim Must
pesan teks

FR-02 Pengguna dapat Must
mengunggah JPG, JPEG,  
 atau PNG

FR-03 Sistem memvalidasi Must
ukuran, tipe, dan isi  
 file

FR-04 Sistem mendeteksi wajah Must
dan menolak gambar  
 tanpa wajah yang layak  
 dianalisis

FR-05 Sistem memprediksi Must
kelas bentuk wajah yang
didukung

FR-06 Sistem menampilkan Must
confidence dan  
 disclaimer jika  
 confidence rendah

FR-07 Sistem memberi Must
rekomendasi dari  
 katalog gaya rambut

FR-08 Chatbot menjawab Must
pertanyaan lanjutan  
 dengan konteks sesi

FR-09 Pengguna dapat melihat Should
dan menghapus riwayat  
 tersimpan

FR-10 Admin dapat membuat, Should
mengubah, dan  
 menonaktifkan gaya  
 rambut

FR-11 Admin dapat melihat Could
ringkasan penggunaan  
 tanpa membuka foto  
 pribadi

---

- FR-12 Pengguna wajib memilih kategori gaya rambut Pria atau Wanita
  sebelum sesi chatbot dibuat. Kategori disimpan pada sesi, menjadi
  filter wajib katalog/rekomendasi, dan menjadi konteks instruksi LLM.
  Must

## 8. Kebutuhan Non-Fungsional

- UI responsif untuk mobile dan desktop.
- HTTPS untuk deployment.
- File upload dibatasi, misalnya maksimal 5 MB (dapat dikonfigurasi).
- Foto tidak boleh menjadi konten publik atau dipakai ulang untuk
  training tanpa persetujuan terpisah.
- Hapus file sementara setelah proses sesuai kebijakan retensi.
- Password disimpan menggunakan mekanisme hashing Django.
- API menggunakan validasi input, rate limiting, dan kontrol akses.
- Error tidak membocorkan path file, secret, atau detail internal.
- Akses admin dibatasi untuk pengguna berwenang.

## 9. Arsitektur AI, Model, dan Dataset



### 9.1 Teknologi yang Ditetapkan untuk MVP

### 9.1 Teknologi yang Ditetapkan untuk MVP
===============================================================================================================================================
| Komponen                  | Teknologi/Model           | Tanggung Jawab
===============================================================================================================================================
| Face Detection            | Ultralytics YOLO26n       | Mendeteksi dan menentukan lokasi wajah pada foto pengguna.
| Face-Shape Classification | Ultralytics YOLO26n-cls   | Menentukan bentuk wajah pengguna, seperti oval, round, heart, oblong, atau square.
| Framework Computer Vision | Ultralytics + PyTorch     | Digunakan untuk melatih, menguji, dan menjalankan model AI yang menganalisis wajah.
| Image Preprocessing       | OpenCV                    | Membantu mempersiapkan gambar sebelum dianalisis, seperti membaca gambar, mengubah dan memotong bagian wajah.

| Chatbot Runtime           | Ollama                    | Menjalankan model AI chatbot secara lokal pada komputer.
| Model LLM Awal            | Qwen3.5 4B melalui Ollama | Menghasilkan jawaban chatbot dalam bahasa yang mudah dipahami pengguna.
| Recommendation Engine     | Python Rule-Based Service | Menentukan rekomendasi gaya rambut berdasarkan hasil analisis bentuk wajah pengguna.

YOLO26 merupakan salah satu keluarga model YOLO dari Ultralytics. Varian `n` dipilih sebagai model awal karena ukurannya relatif ringan. Jika perangkat inference memiliki GPU dan dibutuhkan akurasi yang lebih tinggi, varian `YOLO26s` dapat dievaluasi sebagai pembanding.

## Ringkasan sedikit
- Ultralytics adalah framework yang mempermudah penggunaan dan training model YOLO.
- YOLO26n-cls adalah model AI yang lo gunakan untuk klasifikasi bentuk wajah.
- PyTorch adalah framework deep learning yang menjalankan perhitungan dan proses training model.
- Python adalah bahasa pemrogramannya.

**Catatan penting:** checkpoint umum `yolo26n.pt` tidak otomatis merupakan face detector. Model harus dilatih atau di-fine-tune pada dataset deteksi wajah dengan anotasi bounding box. Demikian juga `yolo26n-cls.pt` adalah checkpoint awal untuk tugas klasifikasi; model harus dilatih pada crop wajah dengan label bentuk wajah HairAI.

### 9.2 Alur pemrosesan AI
1. Pengguna mengunggah foto ke backend Django.
2. Backend memvalidasi tipe, ukuran, dan kualitas file.
3. YOLO26n mendeteksi wajah. Foto tanpa wajah yang valid ditolak.
4. Backend melakukan crop wajah berdasarkan bounding box.
5. YOLO26n-cls memprediksi kelas bentuk wajah dari crop tersebut.
6. Recommendation engine menggabungkan prediksi, confidence, dan preferensi pengguna.
7. Backend mengirim konteks terstruktur (bukan prediksi bebas) ke LLM melalui Ollama.
8. LLM menyusun penjelasan dan jawaban chat. Nilai prediksi tetap berasal dari service computer vision.

### 9.3 Chatbot lokal dengan Ollama
Ollama menjadi runtime untuk menjalankan LLM secara lokal, bukan nama model bahasa itu sendiri. Model awal yang dipilih adalah **Qwen3.5 4B** dengan tag Ollama yang tersedia saat deployment. Model dapat diganti setelah evaluasi kualitas bahasa Indonesia, kecepatan, penggunaan RAM/VRAM, dan konsistensi jawaban.

LLM menerima data terstruktur seperti `style_category` (`male` atau
`female`), `predicted_shape`, `confidence`, daftar rekomendasi yang sudah
difilter, dan preferensi. Instruksi sistem LLM harus menyebut kategori
yang dipilih dan melarang rekomendasi lintas kategori kecuali pengguna
secara eksplisit mengganti kategori melalui alur pemilihan. LLM tidak boleh menebak bentuk wajah dari teks, mengubah hasil klasifikasi, atau mengarang item katalog. Jika Ollama tidak aktif, backend mengembalikan fallback template yang aman.

### 9.4 Prinsip dataset dan evaluasi
- Kelas awal dapat mencakup oval, round, square, oblong, heart, dan
  diamond hanya jika label dataset cukup konsisten.
- Dataset face detection harus memiliki bounding box wajah; dataset
  klasifikasi harus memiliki crop wajah dan label bentuk wajah.
- Pisahkan train/validation/test berdasarkan identitas subjek.
- Bandingkan YOLO26n dengan YOLO26s sebelum menetapkan model production.
- Evaluasi deteksi dengan mAP50-95, precision, dan recall; evaluasi
  klasifikasi dengan macro F1, precision/recall per kelas, dan confusion matrix.
- Uji Qwen3.5 4B melalui Ollama pada percakapan bahasa Indonesia serta
  ukur latency dan penggunaan memori.
- Dataset harus memiliki izin penggunaan yang jelas dan dokumentasi
  sumber.
- Pisahkan train/validation/test berdasarkan identitas subjek, bukan
  hanya pengacakan gambar, untuk mengurangi data leakage.
- Audit distribusi data dan performa antar kelompok yang relevan.
- Prediksi bentuk wajah adalah estimasi visual; tampilkan pilihan
  "hasil kurang meyakinkan".
- Rekomendasi adalah saran gaya, bukan penilaian daya tarik atau
  kualitas fisik seseorang.

## 10. Kriteria Penerimaan MVP
- Upload file valid menghasilkan hasil analisis atau pesan error yang
  jelas.
- Upload file rusak, terlalu besar, atau tanpa wajah ditolak dengan
  aman.
- Hasil analisis menyertakan kelas, confidence, dan waktu proses.
- Rekomendasi hanya mengambil item aktif dari katalog sesuai kategori sesi.
- Chatbot dapat menjawab pertanyaan lanjutan dengan konteks analisis
  yang benar dan kategori gaya rambut yang dipilih.
- Pengguna harus memilih kategori Pria/Wanita sebelum sesi chat dimulai.
- Katalog dan jawaban chatbot tidak mencampur kategori yang tidak dipilih.
- Landing page menampilkan pengenalan produk, cara kerja, CTA, FAQ
  ringkas, disclaimer, dan footer.
- Beranda aplikasi menyediakan akses yang jelas ke konsultasi AI,
  katalog, FAQ, dan riwayat jika tersedia.
- Halaman FAQ dapat dibuka dari navigasi atau footer.
- Pengguna dapat memulai sesi baru dan menghapus riwayat tersimpan.
- Tampilan berjalan pada ukuran layar mobile dan desktop.
- Test backend untuk autentikasi, upload, analisis, dan rekomendasi
  lulus.

## 11. Risiko dan Mitigasi
---

Risiko Mitigasi

---

Label bentuk wajah subjektif Pedoman anotasi, multi-annotator,
label uncertain

Dataset tidak mewakili pengguna Audit data, tambah data berlisensi,
evaluasi terpisah

Model salah memprediksi Confidence threshold dan opsi tidak
menyimpulkan

Rekomendasi terasa menghakimi Bahasa netral, preferensi pengguna
sebagai faktor utama

Foto pribadi bocor Private storage, signed access,
retensi minimum, penghapusan

LLM mengarang hasil deteksi LLM hanya menerima hasil
terstruktur dari backend; tidak
menentukan label sendiri

---

## 12. Rencana Rilis

### Fase 1 --- Fondasi
Setup repository, desain UI, PostgreSQL, Django REST API, dan katalog
awal.

### Fase 2 --- Computer Vision
Dataset deteksi wajah dan klasifikasi bentuk wajah, anotasi, fine-tuning
YOLO26n dan YOLO26n-cls, evaluasi, serta endpoint analisis.

### Fase 3 --- Chatbot dan Rekomendasi
Implementasikan pemilihan kategori Pria/Wanita, filter katalog per kategori,
dan konteks kategori pada setiap sesi LLM.

Session chat, recommendation service, integrasi Ollama dengan Qwen3.5 4B,
dan guardrail.

### Fase 4 --- Pengujian dan Deployment
Uji keamanan upload, evaluasi model, usability testing, logging, dan
deployment.

## 13. Navigasi dan Pengalaman Multi-Halaman
- Landing page (`/`) dan beranda aplikasi (`/beranda`) adalah dua
  halaman berbeda dengan tujuan berbeda.
- Landing page berfokus pada pengenalan produk dan konversi pengunjung
  menjadi pengguna.
- Beranda aplikasi berfokus pada orientasi pengguna dan akses ke fitur
  HairAI setelah pengguna masuk ke aplikasi.
- Area AI (`/chat`) merupakan fitur utama yang memiliki halaman khusus;
  jangan menjadikan seluruh website hanya berupa dashboard chatbot.
- FAQ (`/faq`) tersedia sebagai halaman penuh dan dapat ditampilkan
  sebagai ringkasan pada landing page.
- Header dan footer konsisten, tetapi navigasi dapat menyesuaikan status
  autentikasi pengguna.
- Footer minimal memuat navigasi ke Beranda, Konsultasi AI, Katalog,
  FAQ, Privasi, dan disclaimer AI. Jangan menambahkan tautan kebijakan
  yang belum memiliki halaman atau konten final.

## 14. Keputusan Teknis
- Frontend: HTML5, React, Tailwind CSS.
- Backend: Python, Django, Django REST Framework.
- Database: PostgreSQL.
- Computer vision: model klasifikasi berbasis PyTorch atau TensorFlow;
  MediaPipe dapat digunakan untuk face landmarks.
- Chatbot: LLM API atau model lokal melalui service terpisah.
- ORM utama yang disarankan: Django ORM.

Prisma secara resmi berfokus pada Node.js/TypeScript. Prisma Client
Python tersedia sebagai proyek Python terpisah, tetapi menggabungkannya
dengan Django ORM untuk menulis tabel yang sama menambah kompleksitas.
Untuk MVP, Django ORM menjadi pemilik schema dan migration. Jika Prisma
wajib dipakai, batasi ke service Node/TypeScript terpisah atau
penggunaan read-only yang terisolasi; jangan menjalankan dua sistem
migration untuk tabel yang sama.
