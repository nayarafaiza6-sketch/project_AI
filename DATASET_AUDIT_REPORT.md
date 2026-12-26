# DATASET AUDIT & PREPARATION REPORT: HairAI (YOLO26n-cls)

**Project:** HairAI Face Topology Classification  
**Target Model:** YOLO26n-cls (Ultralytics Classification)  
**Tanggal Audit:** 19 November 2026  
**Auditor:** Antigravity AI Engine  
**Status Kelayakan Dataset:** **READY FOR TRAINING (dengan catatan arsitektur 5 kelas vs 6 kelas)**  

---

## 1. Ringkasan Eksekutif

Audit menyeluruh telah dilakukan terhadap dataset computer vision HairAI sebelum tahap training model klasifikasi bentuk wajah (**YOLO26n-cls**). Audit mengevaluasi aspek:
1. **Lokasi & Struktur Fisik Dataset**
2. **Kuantitas & Distribusi Split (Train, Valid, Test)**
3. **Integritas Binary & Format Gambar (Pillow Verification)**
4. **Analisis Duplikasi Data & Data Leakage (SHA-256 Hash Matching)**
5. **Keseimbangan Kelas (Class Imbalance Analysis)**
6. **Resolusi, Dimensi, & Aspek Rasio Gambar**
7. **Kesesuaian Label Kelas Terhadap Spesifikasi Project**

Hasil audit menunjukkan dataset memiliki **kualitas dan integritas teknis sangat tinggi**:
- **Total gambar:** **9.146 gambar** (melebihi estimasi awal > 1.000 gambar).
- **Integritas binary:** **100% valid** (0 gambar corrupt/rusak dari 9.146 file).
- **Data leakage antar split:** **0 file** (tidak ada overlap antara train, valid, dan test).
- **Duplikasi file:** **0 file** (seluruh 9.146 file memiliki hash SHA-256 unik).
- **Rasio split dataset:** Tepat **70% Train, 20% Valid, 10% Test**.
- **Keseimbangan kelas:** **Sangat seimbang (Near-Perfect Balance)** dengan variasi deviasi < 2.7% antar kelas.
- **Temuan Kritis (Critical Finding):** Dataset aktual memuat **5 kelas** (`Heart`, `Oblong`, `Oval`, `Round`, `Square`), sedangkan pada PRD & prompt dicantumkan 6 kelas (`Diamond` tidak ada dalam dataset). Rekomendasi teknis disertakan di Bab 7.

---

## 2. Lokasi & Struktur Fisik Dataset

Dataset tersimpan di dalam workspace pada path berikut:
```text
C:\Users\LENOVO LOQ\Desktop\PROJECT HAIR AI\dataset\Face_ShapeV1
```

### Hirarki Direktori:
```text
dataset/
└── Face_ShapeV1/
    ├── train/
    │   ├── Heart/
    │   ├── Oblong/
    │   ├── Oval/
    │   ├── Round/
    │   └── Square/
    ├── valid/
    │   ├── Heart/
    │   ├── Oblong/
    │   ├── Oval/
    │   ├── Round/
    │   └── Square/
    └── test/
        ├── Heart/
        ├── Oblong/
        ├── Oval/
        ├── Round/
        └── Square/
```

Struktur folder ini **sudah 100% kompatibel secara native** dengan standar dataset klasifikasi Ultralytics YOLO (`yolo classify train data=dataset/Face_ShapeV1`). Tidak diperlukan restrukturisasi folder.

---

## 3. Penghitungan Jumlah Gambar & Distribusi Split

Dari 9.146 gambar yang diaudit, distribusi jumlah per split dan per kelas adalah sebagai berikut:

| Bentuk Wajah (Class) | Train (70%) | Valid (20%) | Test (10%) | Total Gambar | Persentase Kelas |
|---|---|---|---|---|---|
| **Heart** | 1.266 | 351 | 184 | **1.801** | 19.69% |
| **Oblong** | 1.303 | 379 | 155 | **1.837** | 20.09% |
| **Oval** | 1.248 | 373 | 211 | **1.832** | 20.03% |
| **Round** | 1.317 | 348 | 184 | **1.849** | 20.22% |
| **Square** | 1.268 | 378 | 181 | **1.827** | 19.98% |
| **TOTAL** | **6.402** | **1.829** | **915** | **9.146** | **100.00%** |

### Distribusi Split:
- **Train Set:** 6.402 gambar (**70.00%**) — Volume sangat ideal untuk melatih feature representation YOLO26n-cls tanpa overfitting dini.
- **Validation Set:** 1.829 gambar (**20.00%**) — Volume memadai untuk evaluasi epoch dan early-stopping hyperparameter tuning.
- **Test Set:** 915 gambar (**10.00%**) — Gold standard benchmark final yang independen.

---

## 4. Visualisasi Distribusi Dataset

Visualisasi bar chart tersimpan di file:
`reports/dataset_audit/distribution_chart.svg`

```mermaid
xychart-beta
    title "Distribusi Dataset HairAI Face Shape (Train vs Valid vs Test)"
    x-axis ["Heart", "Oblong", "Oval", "Round", "Square"]
    y-axis "Jumlah Gambar" 0 --> 1500
    bar [1266, 1303, 1248, 1317, 1268]
```

```mermaid
pie title "Komposisi Kelas Keseluruhan (9.146 Gambar)"
    "Round" : 1849
    "Oblong" : 1837
    "Oval" : 1832
    "Square" : 1827
    "Heart" : 1801
```

---

## 5. Hasil Verifikasi Integritas Data & SHA-256

Audit otomatis dilakukan melalui script independen:
`reports/dataset_audit/audit_script.py`

### A. Uji Integritas Binary (Pillow `Image.verify()`)
- **Total file dipindai:** 9.146 file.
- **File rusak / truncated / corrupt:** **0 file (0.0%)**.
- **Format file:** 100% JPEG (`image/jpeg`).
- **Color mode:** 100% RGB 3-Channel. Tidak ditemukan grayscale (mode L) atau RGBA dengan alpha channel yang berpotensi memicu error tensor conversion saat augmentasi.

### B. Uji Dimensi & Aspek Rasio Gambar
- **Sampel sampling:** 300 gambar representatif acak.
- **Lebar (Width):** Min 168 px, Max 2.000 px, Rata-rata 372.4 px.
- **Tinggi (Height):** Min 218 px, Max 3.000 px, Rata-rata 431.7 px.
- **Rasio:** Mayoritas portrait aspect ratio (~3:4 dan ~4:5) dengan crop fokus area wajah dan rambut.
- **Kesesuaian Target YOLO:** Sangat cocok untuk standard input size YOLO-cls (`imgsz=224` atau `imgsz=384`).

### C. Uji Duplikasi & Kebocoran Data (Data Leakage)
Setiap file dihitung hash uniknya menggunakan algoritma **SHA-256**:
- **Total file unik:** 9.146 file.
- **Grup duplikat internal (dalam 1 split):** **0 grup**.
- **Data leakage (cross-split duplicate):** **0 grup**.  
  *Artinya:* Tidak ada satu pun gambar di set test atau validation yang pernah muncul di set training. Hasil metrik akurasi training nantinya dijamin valid dan objektif tanpa kontaminasi memori dataset.
- **Label conflict (gambar sama dengan kelas berbeda):** **0 grup**.

---

## 6. Analisis Class Imbalance

Ketidakseimbangan kelas (class imbalance) sering menjadi penyebab utama model deep learning memiliki bias terhadap kelas mayoritas.

### Metrik Evaluasi:
- **Kelas Terbanyak:** `Round` (1.849 gambar / 20.22%)
- **Kelas Tersedikit:** `Heart` (1.801 gambar / 19.69%)
- **Selisih Ekstrem:** Hanya 48 gambar (deviasi **0.53%**)
- **Imbalance Ratio:** 1849 / 1801 = 1.0267

Nilai Imbalance Ratio **1.026** berada jauh di bawah ambang batas kritis **1.50**. Dataset ini dikategorikan **Near-Perfect Balance**. Oleh karena itu:
- Tidak memerlukan teknik *oversampling* (SMOTE/Random Oversampling).
- Tidak memerlukan *class-weighted loss function*. Standard Cross-Entropy Loss dapat langsung digunakan dengan optimal.

---

## 7. Temuan Kritis: Analisis Kelas Diamond & Rekomendasi

### Temuan:
1. Pada dokumen awal project dan user prompt, tercantum 6 kelas target: `oval`, `round`, `square`, `heart`, `diamond`, `oblong`.
2. Pada struktur fisik dataset yang tersedia (`dataset/Face_ShapeV1`), hanya terdapat **5 kelas**: `Heart`, `Oblong`, `Oval`, `Round`, `Square`. Kelas `Diamond` tidak ada di train, valid, maupun test.
3. Seluruh 9.146 gambar terdistribusi sempurna ke dalam 5 kelas tersebut.

### Implikasi Terhadap Pipeline HairAI:
- Jika model YOLO dipaksa mengklasifikasi 6 kelas tanpa sampel gambar `Diamond`, kelas tersebut akan memiliki performa precision/recall 0.00%.
- Dalam estetika morfologi wajah barber, bentuk wajah **Diamond** (tulang pipi dominan dengan dahi dan rahang lancip) secara geometris merupakan subtipe transisi antara **Oval** dan **Heart**.
- Katalog backend (`apps/hairstyles`) dan algoritma rekomendasi (`ai/recommender.py`) telah memiliki relasi preferensi untuk 5 kelas ini.

### Rekomendasi Solusi:
1. **Latih YOLO26n-cls dengan 5 Kelas Native (`nc=5`):**
   - Classes: `['heart', 'oblong', 'oval', 'round', 'square']`.
   - Ini adalah pendekatan paling kokoh, akurat, dan terhindar dari bias data sintetis/halusinasi.
2. **Handling Diamond di Layer Estetika (Fallback / Geometrical Heuristic):**
   - Jika pengguna memiliki karakteristik diamond, pipeline landmark dapat mendeteksinya dan memetakannya ke kelas estetika terdekat (`heart` atau `oval`).
   - Pada `recommender.py`, gaya rambut yang cocok untuk diamond (seperti *Comma Hair*) tetap dapat diakomodasi melalui filter bentuk wajah ganda (`["oval", "heart", "diamond"]`).

---

## 8. Checklist Kesiapan Training YOLO26n-cls

| Kriteria | Target | Realisasi Audit | Status |
|---|---|---|---|
| Ukuran Dataset | > 1.000 gambar | 9.146 gambar | **PASS** |
| Pembagian Split | Train / Valid / Test | 6.402 / 1.829 / 915 (70:20:10) | **PASS** |
| Kualitas File | 0 corrupt | 0 corrupt (100% readable Pillow) | **PASS** |
| Integritas Hash | Bebas kebocoran split | 0 duplicate, 0 data leakage | **PASS** |
| Format Gambar | Standard RGB | 100% JPEG RGB | **PASS** |
| Class Imbalance | Ratio < 1.5 | Ratio 1.026 (Sangat Seimbang) | **PASS** |
| Kesesuaian Format YOLO | Folder-per-class | Sesuai Ultralytics Classification | **PASS** |

---

## 9. Direktori File Hasil Audit

Seluruh artefak audit disimpan secara rapi di luar dataset asli tanpa mengubah file dataset:
- **Laporan Markdown Project:** `DATASET_AUDIT_REPORT.md`
- **Ringkasan JSON Machine-Readable:** `reports/dataset_audit/audit_summary.json`
- **Visualisasi Grafik Distribusi:** `reports/dataset_audit/distribution_chart.svg`
- **Script Audit Otomatis:** `reports/dataset_audit/audit_script.py`
- **Script Sampling Dimensi:** `reports/dataset_audit/dimension_check.py`
