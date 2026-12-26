/**
 * HairAI Mock Data
 * Sesuai kurasi katalog gaya rambut Stitch dan dokumentasi PRD/FRONTEND.
 * Catatan: Data ini dilabeli sebagai DEMO/MOCK hingga terhubung ke backend API.
 */

export const MOCK_HAIRSTYLES = [
  // --- MALE CATEGORY ---
  {
    id: "two-block-cut",
    slug: "two-block-cut",
    name: "Two Block Cut",
    genderCategory: "male",
    category: "Sedang",
    lengthRange: "8-10 cm",
    maintenanceLevel: "Sedang",
    faceShapeCompatibility: ["Oval", "Segitiga", "Hati"],
    rating: 4.9,
    description: "Potongan samping dan belakang rapi dengan bagian atas bervolume natural. Sempurna untuk wajah oval dan segitiga.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAjBckHXY_QhqoYbNlQFBS9cHBbB6bT1f5wIceHosj_o7h6_v6iPJ-yHIn6cGeUhS8PzNKelRo7mTW2B6wfHA3Cx0vSSLBm7XxN-XXe0gHWb5Fm4PkCJ7LYc0RAN7E3sWYSOKKa8YH-07fSlk_0Ya05sHPxncXCQzYgUGpdI13g5IXarBY9F9Y2vbUyjauA8bLPJpQMgqffMp0_kYM-5QVu0NeMe4IbDBTEaYQaaX8",
    clipperSpecs: "Samping Clipper No. 3 (Undercut), Transisi Halus",
    stylingProducts: "Light Hair Clay / Matte Pomade",
    suitabilityReason: "Memberikan volume di atas kepala tanpa melebarkan rahang, menjaga proporsi seimbang."
  },
  {
    id: "textured-crop",
    slug: "textured-crop",
    name: "Textured Crop",
    genderCategory: "male",
    subtitle: "French Crop Modern",
    category: "Pendek",
    lengthRange: "3-5 cm",
    maintenanceLevel: "Rendah",
    faceShapeCompatibility: ["Oval", "Persegi", "Lonjong"],
    rating: 4.8,
    description: "Poni bertekstur tumpul dengan fade bersih di sisi samping, cocok untuk pria beraktivitas tinggi yang menginginkan tampilan maskulin modern.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCw0zZB6mOAu24ocGC5GMsejDlKGxHFPGOWKWoRMujMgY7oCBjsihi1HkCgEWimlaF4lF7TOUSDHd5aLjyduq476M2r1Lb3AOXFuin6kHocynpDbIXeOor8UhkwNQQeEFpGv_gGGg68gKJRY68qQXnE8cxGQu0f5oAhRcZGKNPEJHwwQLl4MOxZXfP5oly4J4jZwgELqHkZYYWe8XZbfNkG_qbJKiZ3cy43V2k4x68",
    clipperSpecs: "Samping Mid Fade 1.5 - 2, Bagian Atas Gunting Tekstur Point Cut (4-5 cm), Tengkuk Natural Taper",
    stylingProducts: "Matte Clay / Sea Salt Spray",
    suitabilityReason: "Melembutkan sudut dahi tanpa menutupi rahang, memberikan kesan proporsional dan tegas.",
    galleryAngles: [
      {
        angle: "Tampak Depan",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCw0zZB6mOAu24ocGC5GMsejDlKGxHFPGOWKWoRMujMgY7oCBjsihi1HkCgEWimlaF4lF7TOUSDHd5aLjyduq476M2r1Lb3AOXFuin6kHocynpDbIXeOor8UhkwNQQeEFpGv_gGGg68gKJRY68qQXnE8cxGQu0f5oAhRcZGKNPEJHwwQLl4MOxZXfP5oly4J4jZwgELqHkZYYWe8XZbfNkG_qbJKiZ3cy43V2k4x68"
      },
      {
        angle: "Samping 45°",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAjBckHXY_QhqoYbNlQFBS9cHBbB6bT1f5wIceHosj_o7h6_v6iPJ-yHIn6cGeUhS8PzNKelRo7mTW2B6wfHA3Cx0vSSLBm7XxN-XXe0gHWb5Fm4PkCJ7LYc0RAN7E3sWYSOKKa8YH-07fSlk_0Ya05sHPxncXCQzYgUGpdI13g5IXarBY9F9Y2vbUyjauA8bLPJpQMgqffMp0_kYM-5QVu0NeMe4IbDBTEaYQaaX8"
      },
      {
        angle: "Tampak Belakang",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-qXd6VvvGvOGILgTlKhai9sfQwffNoipQVNwNMw8VKux7hNjwXwTXm6HwJIyb4vg5QST5Lhe756BtHRtoPP_w7IumlCNO8uQCQROiGhLYpfvEttcE0OWnfqrmek3JbJwAspdS-tW2E0WRbxScnQTT_-4cumtxKlzb-BD2q3qtRuzg1tMS4iutnK-ATQ-Z5QXkSYhUjsKZspFN2MWYOSwn6iidHuj_a9n4iaCEV60"
      }
    ]
  },
  {
    id: "comma-hair",
    slug: "comma-hair",
    name: "Comma Hair",
    genderCategory: "male",
    subtitle: "Curved Fringe Modern",
    category: "Sedang",
    lengthRange: "9-12 cm",
    maintenanceLevel: "Sedang",
    faceShapeCompatibility: ["Oval", "Hati", "Bulat"],
    rating: 4.9,
    description: "Aksen poni melengkung menyerupai tanda koma untuk tampilan modern dan proporsional di area kening.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC_0Vcse7yElk76YaqOrEBBNriPi8kEtbxUIKAlLvNZScj3Gr6b0RPUy5-XkGI0UiNsSU4hpq7YpRWOXkakZEmfGPhydKtp6RG-hCL1T1HOTtiJoIVqKZCoiJ9d0TU1_-I-kWb4yFJsyL3CmG-Sz3J78Bu2jMN0AU1iO_ux5gfd_JumPaGDW3UOJGe-qg1aJjEB2mXPc3CImDkOq4xCT1iCLtJ_0ldtBrUPVB0HJY4",
    clipperSpecs: "Samping Scissor Cut Rapi / Taper Rendah, Poni Belah 60/40 Melengkung",
    stylingProducts: "Water-based Hair Pomade / Serum Styling",
    suitabilityReason: "Membagi kening secara asimetris, mengurangi kesan bulat atau dahi yang terlalu lebar."
  },
  {
    id: "low-taper-fade",
    slug: "low-taper-fade",
    name: "Low Taper Fade",
    genderCategory: "male",
    category: "Klasik",
    lengthRange: "5-7 cm",
    maintenanceLevel: "Rendah",
    faceShapeCompatibility: ["Oval", "Persegi", "Semua Bentuk"],
    rating: 4.7,
    description: "Gradasi halus di pelipis dan tengkuk yang mempertahankan ketebalan alami rambut tanpa terlalu tipis.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-qXd6VvvGvOGILgTlKhai9sfQwffNoipQVNwNMw8VKux7hNjwXwTXm6HwJIyb4vg5QST5Lhe756BtHRtoPP_w7IumlCNO8uQCQROiGhLYpfvEttcE0OWnfqrmek3JbJwAspdS-tW2E0WRbxScnQTT_-4cumtxKlzb-BD2q3qtRuzg1tMS4iutnK-ATQ-Z5QXkSYhUjsKZspFN2MWYOSwn6iidHuj_a9n4iaCEV60",
    clipperSpecs: "Taper fade pelipis No. 1 turun ke skin, belakang leher taper natural",
    stylingProducts: "Matte Paste / Grooming Cream",
    suitabilityReason: "Potongan serbaguna yang cocok untuk hampir semua proporsi wajah dengan profil bersih."
  },
  {
    id: "french-crop-fade",
    slug: "french-crop-fade",
    name: "French Crop Fade",
    genderCategory: "male",
    category: "Pendek",
    lengthRange: "3-4 cm",
    maintenanceLevel: "Rendah",
    faceShapeCompatibility: ["Oval", "Persegi"],
    rating: 4.8,
    description: "Gaya crop pendek dengan pinggiran lurus tegas dan fade samping tinggi.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCw0zZB6mOAu24ocGC5GMsejDlKGxHFPGOWKWoRMujMgY7oCBjsihi1HkCgEWimlaF4lF7TOUSDHd5aLjyduq476M2r1Lb3AOXFuin6kHocynpDbIXeOor8UhkwNQQeEFpGv_gGGg68gKJRY68qQXnE8cxGQu0f5oAhRcZGKNPEJHwwQLl4MOxZXfP5oly4J4jZwgELqHkZYYWe8XZbfNkG_qbJKiZ3cy43V2k4x68",
    clipperSpecs: "High Fade No. 1, Poni Blunt Horizontal",
    stylingProducts: "Styling Powder / Matte Clay",
    suitabilityReason: "Sangat praktis untuk gaya hidup aktif tanpa membutuhkan waktu styling lama."
  },
  {
    id: "side-part-pompadour",
    slug: "side-part-pompadour",
    name: "Side Part Pompadour",
    genderCategory: "male",
    category: "Klasik",
    lengthRange: "8-12 cm",
    maintenanceLevel: "Tinggi",
    faceShapeCompatibility: ["Bulat", "Persegi", "Oval"],
    rating: 4.7,
    description: "Belahan samping klasik dengan volume atas mengembang ke belakang, cocok untuk acara formal.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-qXd6VvvGvOGILgTlKhai9sfQwffNoipQVNwNMw8VKux7hNjwXwTXm6HwJIyb4vg5QST5Lhe756BtHRtoPP_w7IumlCNO8uQCQROiGhLYpfvEttcE0OWnfqrmek3JbJwAspdS-tW2E0WRbxScnQTT_-4cumtxKlzb-BD2q3qtRuzg1tMS4iutnK-ATQ-Z5QXkSYhUjsKZspFN2MWYOSwn6iidHuj_a9n4iaCEV60",
    clipperSpecs: "Samping Taper 2-3, Garis Belahan Parting Bersih",
    stylingProducts: "High-shine Pomade / Hair Tonic",
    suitabilityReason: "Menambah tinggi visual wajah dan memberi siluet rapi berwibawa."
  },

  // --- FEMALE CATEGORY ---
  {
    id: "curtain-bangs-bob",
    slug: "curtain-bangs-bob",
    name: "Curtain Bangs Bob",
    genderCategory: "female",
    subtitle: "French Bob dengan Poni Tirai",
    category: "Pendek",
    lengthRange: "15-20 cm",
    maintenanceLevel: "Sedang",
    faceShapeCompatibility: ["Oval", "Bulat", "Persegi"],
    rating: 4.9,
    description: "Bob sebahu ringan dengan sentuhan curtain bangs membingkai tulang pipi dengan anggun dan alami.",
    image: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80",
    clipperSpecs: "Potongan gunting presisi sudut tumpul (blunt bob), poni tirai sudut 45 derajat",
    stylingProducts: "Heat Protection Spray, Round Brush Blow-dry Serum",
    suitabilityReason: "Poni tirai melembutkan garis rahang tajam dan memberikan dimensi elegan pada wajah bulat atau oval."
  },
  {
    id: "layered-butterfly-cut",
    slug: "layered-butterfly-cut",
    name: "Layered Butterfly Cut",
    genderCategory: "female",
    subtitle: "Tekstur Bervolume Multi-Layer",
    category: "Panjang",
    lengthRange: "25-35 cm",
    maintenanceLevel: "Sedang",
    faceShapeCompatibility: ["Oval", "Hati", "Lonjong"],
    rating: 4.8,
    description: "Layer bertingkat dinamis menyerupai sayap kupu-kupu yang memberikan ilusi rambut lebat dan bervolume.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    clipperSpecs: "Teknik slide cutting berlayer, layer terpendek sejajar dagu",
    stylingProducts: "Texturizing Mousse / Hair Volumizer Mist",
    suitabilityReason: "Layer di sekitar dagu dan tulang pipi memberi kelembutan dan dinamika gerak yang anggun."
  },
  {
    id: "textured-pixie",
    slug: "textured-pixie",
    name: "Textured Pixie Cut",
    genderCategory: "female",
    subtitle: "Pixie Modern Ringkas",
    category: "Pendek",
    lengthRange: "5-8 cm",
    maintenanceLevel: "Rendah",
    faceShapeCompatibility: ["Oval", "Hati"],
    rating: 4.7,
    description: "Potongan rambut pendek yang berani dan percaya diri dengan tekstur lembut di bagian ubun-ubun.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    clipperSpecs: "Tengkuk rapi soft taper, bagian atas point cut acak teratur",
    stylingProducts: "Lightweight Styling Wax / Matte Balm",
    suitabilityReason: "Menonjolkan keindahan tulang pipi dan mata dengan profil bersih tanpa repot perawatan."
  }
];

export const MOCK_DIAGNOSTIC_RESULT = {
  faceShape: "Oval",
  faceShapeConfidenceLabel: "Tingkat Keyakinan Tinggi (Demo)",
  ratioLengthWidth: "1.45 : 1",
  jawType: "Tirus Seimbang",
  hairType: "Lurus Bervolume",
  description: "Bentuk wajah oval memiliki proporsi panjang yang sedikit lebih besar daripada lebar tulang pipi, dengan garis rahang melengkung lembut tanpa sudut yang terlalu tajam.",
  sampleImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBioZokHK3wdudDEHXF3Xe8XLKTJhQ-d8bMubptfAdK6w6H7cxmjN8MRGD-z4W1K_sIh7yjiJs2CnGdgJuKIY-9AoxSjv37lyz0-RnGvVSG-sUyVJ3ORbJ97AvWeXoMON9IH0LAI_PRVjICNpfC87tzq8HfQ1WFW1c_fJYOopGwW8Ft_3p2lP8Lh5Wzbu212i3EP8-9kEB4kLnLk_SA_i4vCmHdtTMZmGPkJEZshfA",
  recommendedSlugs: ["textured-crop", "two-block-cut", "comma-hair"]
};

export const MOCK_FAQS = [
  {
    category: "Umum & Cara Kerja",
    question: "Bagaimana cara kerja analisis bentuk wajah HairAI?",
    answer: "HairAI menggunakan model computer vision untuk mendeteksi 68 titik kontur wajah (dahi, tulang pipi, garis rahang, dan dagu) dari foto tampak depan yang Anda unggah. Hasil rasio proporsi tersebut dicocokkan dengan kelas bentuk wajah (Oval, Persegi, Bulat, Hati, dll.) untuk menyajikan kurasi gaya rambut yang sesuai."
  },
  {
    category: "Umum & Cara Kerja",
    question: "Apakah rekomendasi HairAI merupakan aturan mutlak?",
    answer: "Tidak. Estimasi bentuk wajah dan rekomendasi gaya rambut HairAI merupakan referensi estetika dan panduan gaya, bukan penilaian medis atau keharusan penampilan. Kenyamanan pribadi dan preferensi Anda tetap menjadi faktor terpenting."
  },
  {
    category: "Analisis Wajah & Kamera",
    question: "Bagaimana kriteria foto yang baik agar analisis akurat?",
    answer: "Gunakan foto selfie tampak depan dengan pencahayaan seimbang, tanpa mengenakan kacamata tebal, topi, atau masker. Pastikan area dahi dan rahang tidak tertutup rambut."
  },
  {
    category: "Privasi & Keamanan Data",
    question: "Apakah foto selfie saya aman dan dirahasiakan?",
    answer: "Ya. Foto hanya diproses untuk keperluan inferensi deteksi wajah. Anda memiliki kendali penuh untuk menghapus foto dan riwayat percakapan Anda kapan saja melalui antarmuka aplikasi."
  },
  {
    category: "Rekomendasi & Barber",
    question: "Bagaimana cara menunjukkan hasil rekomendasi ini ke barber?",
    answer: "Anda dapat membuka menu 'Ringkasan Cetak' atau halaman detail gaya rambut, lalu menunjukkan kartu panduan teknis yang berisi instruksi clipper, panjang rambut dalam centimeter, dan foto referensi multi-sudut kepada barber langganan Anda."
  }
];

export const MOCK_CHAT_THREAD = [
  {
    id: "msg-1",
    sender: "assistant",
    timestamp: "10:14",
    text: "Halo! Saya AI Hair Assistant Anda. Berdasarkan analisis wajah Oval Anda, ada beberapa gaya ideal seperti Textured Crop atau Two Block. Ada preferensi khusus mengenai panjang rambut atau tingkat perawatan harian yang Anda inginkan?"
  },
  {
    id: "msg-2",
    sender: "user",
    timestamp: "10:15",
    text: "Saya ingin potongan rambut yang pendek, low maintenance, dan cocok dipakai saat beraktivitas tanpa perlu sering disisir."
  },
  {
    id: "msg-3",
    sender: "assistant",
    timestamp: "10:15",
    text: "Pilihan terbaik untuk kebutuhan tersebut adalah **Textured Crop (French Crop Modern)**. Sisi samping dipangkas mid-fade (nomor 1.5 - 2), sedangkan bagian atas disisakan 3-5 cm dengan teknik point cut bertekstur. Anda cukup menggunakan sedikit Sea Salt Spray atau Matte Clay dalam waktu 2 menit di pagi hari.",
    attachedHairstyleId: "textured-crop"
  }
];
