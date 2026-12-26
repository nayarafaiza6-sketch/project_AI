# HairAI — Design System

Dokumen ini adalah *visual design source of truth* untuk membuat UI HairAI di Google Stitch. Gunakan gambar referensi yang diunggah sebagai inspirasi visual, bukan untuk menyalin produk, teks, atau konten belanja di dalamnya.

## 1. Product context

**HairAI** membantu pengguna menemukan gaya rambut pria yang sesuai dengan bentuk wajah. Pengguna mengunggah foto wajah, mendapatkan analisis bentuk wajah, melihat rekomendasi gaya rambut, lalu dapat bertanya lebih lanjut kepada AI Assistant.

### Core user flow
1. Pengguna membuka landing page dan memahami manfaat HairAI.
2. Pengguna masuk ke Beranda.
3. Pengguna memulai analisis dan mengunggah foto wajah.
4. Sistem menampilkan status proses dan hasil bentuk wajah.
5. Pengguna melihat rekomendasi hairstyle beserta alasannya.
6. Pengguna dapat bertanya lanjutan kepada AI Assistant atau menjelajahi katalog.

### Routes
- `/` — Landing Page
- `/beranda` — Beranda aplikasi
- `/chat` — AI Hair Assistant
- `/analysis` — Upload foto dan proses analisis
- `/result` — Hasil analisis dan rekomendasi
- `/styles` — Katalog hairstyle
- `/styles/:slug` — Detail hairstyle
- `/faq` — FAQ
- `/history`, `/profile` — Opsional, hanya jika didukung backend

Jangan menambahkan fitur yang tidak tercantum dalam konteks produk atau API. Fitur opsional yang belum tersedia harus dihilangkan, bukan dibuat seolah-olah sudah berfungsi.

## 2. Visual direction

### Design concept
**Soft Mint Neumorphism — Friendly AI Grooming Assistant**

Ambil karakter visual dari gambar referensi:
- Palet mint lembut dan off-white.
- Permukaan UI halus dengan efek *raised* yang sangat subtle.
- Card dengan sudut membulat besar.
- Tombol aksi utama berbentuk pill, gelap, dan kontras.
- Komposisi lapang dengan whitespace cukup.
- Ikon sederhana, tipografi modern, dan micro-interaction lembut.
- Nuansa premium, approachable, modern, dan tidak agresif.

Terapkan neumorphism secara selektif. Jangan membuat semua elemen memiliki bayangan tebal. Input, card, dan tombol tetap harus memiliki affordance dan batas yang jelas. Prioritaskan keterbacaan serta aksesibilitas.

### Brand personality
Modern, helpful, confident, friendly, clean, premium, inclusive.

### Color tokens

| Token | Hex | Usage |
|---|---|---|
| `background` | `#EAF1EE` | Main page background |
| `surface` | `#F4F8F6` | Main cards and panels |
| `surface-mint` | `#DDEDE6` | Highlight panels and selected areas |
| `surface-raised` | `#F7FAF8` | Raised cards and input surfaces |
| `text-primary` | `#17211D` | Main headings and body text |
| `text-secondary` | `#64736C` | Supporting text and captions |
| `text-muted` | `#87958E` | Placeholder and disabled text |
| `accent` | `#315F50` | Primary brand actions and active states |
| `accent-soft` | `#CFE3D9` | Soft highlights and chips |
| `ink` | `#101714` | Dark CTA and high-emphasis elements |
| `border` | `#D6E2DC` | Subtle outlines and dividers |
| `success` | `#247A56` | Success feedback |
| `warning` | `#A86C1F` | Warning feedback |
| `danger` | `#B74343` | Error feedback |

Jaga kontras teks. Jangan menggunakan teks mint pucat di atas latar mint pucat.

### Typography
Gunakan **Inter**, **Manrope**, atau sans-serif modern sejenis.
- Display: 48–60 px desktop / 34–40 px mobile
- H1: 36–44 px desktop / 30–34 px mobile
- H2: 26–32 px
- H3: 20–24 px
- Body: 15–17 px
- Caption: 12–14 px

Gunakan heading medium/semibold, body regular dengan line-height nyaman, dan hierarki yang konsisten. Hindari teks terlalu kecil.

### Shape, spacing, elevation
- Card radius: 22–28 px
- Input radius: 18–24 px
- Pill CTA radius: 999 px
- Compact button radius: 14–18 px
- Gunakan ritme spacing 8-pt.
- Shadow contoh: `0 10px 28px rgba(34, 58, 48, 0.08)`.
- Inset shadow contoh: `inset 2px 2px 6px rgba(40, 65, 54, 0.06), inset -2px -2px 6px rgba(255,255,255,0.85)`.
- Gunakan border tipis jika shadow saja tidak cukup menjelaskan batas komponen.

### Component language
- Header dengan HairAI wordmark.
- Primary dark pill CTA dan secondary soft/outlined button.
- Rounded search field dan filter chips.
- Hairstyle cards dengan foto, nama, deskripsi singkat, dan metadata yang tersedia.
- AI assistant message bubbles dengan perbedaan jelas antara pesan user dan assistant.
- Upload dropzone dengan affordance kamera/galeri.
- Result summary card untuk bentuk wajah.
- Recommendation cards dengan gambar dan alasan rekomendasi.
- FAQ accordion.
- Toast, alert, skeleton, empty, loading, success, dan error states.

### Iconography and imagery
Gunakan satu keluarga outline icon yang konsisten (gaya Lucide). Gunakan foto hairstyle/editorial portrait yang relevan, background netral, dan crop konsisten. Jangan gunakan imagery belanja, jam tangan, pakaian, atau ecommerce dari gambar referensi. Jangan menyajikan mock data seolah-olah merupakan hasil AI sungguhan.

## 3. Responsive behavior

### Desktop
- Centered content container, max-width sekitar 1200 px.
- Header dan footer yang jelas untuk halaman marketing/content.
- App navigation ringkas untuk halaman aplikasi.
- Gunakan grid 12 kolom bila sesuai.
- Hindari paragraf yang melebar memenuhi viewport.

### Tablet
- Kurangi jumlah kolom dan kepadatan card.
- Pertahankan visibilitas CTA utama.
- Hindari horizontal overflow.

### Mobile
- Mobile-first, alur satu kolom.
- Card full-width atau hampir full-width.
- CTA utama mudah dijangkau.
- Header ringkas; bottom navigation hanya jika membantu alur.
- Hormati safe area.
- Touch target sekitar 44 × 44 px atau lebih besar.
- Recompose layout untuk mobile; jangan hanya mengecilkan desktop.

## 4. Screen specifications

### A. Landing Page — `/`
**Goal:** Menjelaskan manfaat HairAI dan mengarahkan pengunjung untuk mencoba analisis.

Struktur:
1. Header: logo HairAI, link “Cara Kerja”, “Fitur”, “Katalog”, “FAQ”, CTA “Coba HairAI”.
2. Hero: headline “Temukan Gaya Rambut yang Cocok untuk Wajahmu”, supporting copy, CTA “Mulai Analisis” dan “Lihat Gaya Rambut”.
3. Product preview: mockup hasil bentuk wajah dan beberapa hairstyle recommendation cards. Tandai sebagai ilustrasi.
4. “Cara Kerja HairAI”: Upload Foto, Analisis Bentuk Wajah, Temukan Rekomendasi.
5. Fitur: AI-assisted face-shape analysis, rekomendasi gaya rambut, AI Hair Assistant.
6. Preview katalog hairstyle.
7. FAQ preview 3–4 pertanyaan.
8. Final CTA dan footer.

Jangan menambahkan pricing, subscription, fake testimonials, fake user counts, atau partner logos tanpa data dari pemilik produk.

### B. Beranda — `/beranda`
**Goal:** Menjadi titik awal yang jelas untuk pengguna aplikasi.

Struktur:
1. App header dengan logo dan profile/menu affordance.
2. Welcome heading dan panduan singkat.
3. Featured analysis card dengan CTA “Analisis Bentuk Wajah”.
4. AI Assistant card dengan CTA “Tanya AI”.
5. “Inspirasi Gaya Rambut” dalam grid atau horizontal cards.
6. Link/card “Jelajahi Katalog”.
7. Recent analysis hanya jika fitur history didukung backend.

Prioritaskan CTA analisis. Jaga tampilan tenang dan tidak padat.

### C. AI Hair Assistant — `/chat`
**Goal:** Memungkinkan pengguna bertanya tentang gaya rambut.

Struktur:
1. Header dengan back navigation, judul “AI Hair Assistant”, dan optional conversation action.
2. Welcome message: “Hai! Aku bisa bantu kamu menemukan gaya rambut yang cocok.”
3. Suggested chips: “Gaya untuk wajah oval”, “Potongan yang mudah dirawat”, “Rekomendasi rambut bergelombang”.
4. Chat history dengan bubble assistant dan user yang berbeda jelas.
5. Jawaban rekomendasi dapat menampilkan compact hairstyle cards.
6. Bottom composer dengan text field dan send button.
7. Attachment hanya jika didukung alur produk.

Sertakan empty/welcome, populated conversation, typing/loading, disabled send, dan error/retry states. Jangan menyalin percakapan belanja atau kartu jam tangan dari gambar referensi.

### D. Upload & Analysis — `/analysis`
**Goal:** Membuat proses upload foto sederhana dan jelas.

Struktur:
1. Title “Analisis Bentuk Wajah”.
2. Instruksi foto tampak depan dan pencahayaan cukup.
3. Rounded upload dropzone dengan icon kamera/galeri dan tombol “Pilih Foto” / “Ambil Foto” jika didukung perangkat.
4. Panduan foto: wajah terlihat jelas, pencahayaan cukup, hindari objek yang menutupi wajah.
5. Privacy note berdasarkan kebijakan produk yang benar-benar sudah diverifikasi. Jangan menjanjikan penghapusan, enkripsi, atau perilaku penyimpanan tanpa konfirmasi backend.
6. Preview foto dengan replace/remove controls.
7. CTA “Mulai Analisis”, disabled sampai foto valid dipilih.
8. Loading state dengan progress/status.
9. Error state dengan recovery action yang jelas.

### E. Analysis Result — `/result`
**Goal:** Menyampaikan hasil analisis dan rekomendasi tanpa melebih-lebihkan kepastian.

Struktur:
1. Header dan title “Hasil Analisis”.
2. Result card berisi kategori bentuk wajah (misalnya “Oval”) hanya jika diberikan API.
3. Confidence hanya jika backend mengembalikan nilai yang bermakna; jangan mengarang persentase.
4. Penjelasan singkat dan netral.
5. Section “Rekomendasi Gaya Rambut”.
6. Recommendation cards dengan foto, nama hairstyle, alasan singkat, CTA “Lihat Detail”.
7. Secondary CTA “Tanya AI tentang hasil ini”.
8. Action “Analisis Foto Lain”.

Jangan gunakan bahasa diagnosis medis atau klaim bahwa hasil pasti benar. Jika API gagal atau tidak yakin, tampilkan state yang jujur.

### F. Hairstyle Catalog — `/styles`
**Goal:** Menjelajahi inspirasi potongan rambut.

Struktur:
1. Title “Katalog Gaya Rambut” dan intro singkat.
2. Search field “Cari gaya rambut...”.
3. Filter chips hanya untuk atribut yang didukung data katalog.
4. Responsive hairstyle card grid.
5. Setiap card: foto, nama, deskripsi satu baris, optional tags.
6. Empty state, loading skeleton, dan error/retry state.

Jangan menambahkan harga, shopping cart, atau tombol pembelian.

### G. Hairstyle Detail — `/styles/:slug`
**Goal:** Menjelaskan satu gaya rambut.

Struktur:
1. Back navigation atau breadcrumb.
2. Large hairstyle image / gallery.
3. Nama dan deskripsi singkat.
4. Informasi karakteristik, styling/maintenance, dan bentuk wajah yang cocok hanya jika didukung data katalog.
5. Related hairstyles.
6. CTA “Tanya AI tentang gaya ini”.

### H. FAQ — `/faq`
**Goal:** Menjawab pertanyaan umum tentang produk.

Struktur:
1. Title “Pertanyaan yang Sering Diajukan” dan intro.
2. FAQ accordion dikelompokkan berdasarkan topik.
3. Search field hanya jika jumlah FAQ cukup banyak.
4. Empty/no-result state jika ada pencarian.
5. CTA untuk mencoba HairAI atau bertanya kepada AI Assistant.

## 5. Interaction and UI states

Untuk setiap komponen interaktif, desain:
- Default
- Hover (desktop)
- Focus (keyboard)
- Active/pressed
- Disabled

Untuk layar berbasis data, desain juga:
- Loading / skeleton
- Empty
- Error
- Success
- Partial result bila relevan

Interaction guidance:
- Tombol memiliki pressed feedback yang subtle.
- Card boleh sedikit terangkat saat hover, tetapi jangan sembunyikan informasi penting saat hover.
- Chip menunjukkan selected state dengan jelas.
- Accordion memiliki animasi lembut dan keyboard accessible.
- Input memiliki focus dan validation state yang terlihat.
- Hormati reduced-motion preferences.
- Jangan gunakan animasi sebagai satu-satunya penanda status.

## 6. Accessibility and content rules

- Gunakan hierarki semantik dan kontras yang terbaca.
- Jangan menyampaikan status hanya melalui warna.
- Sediakan keyboard focus indicator.
- Label field harus persisten; placeholder bukan pengganti label.
- Pastikan kontrol memiliki accessible name.
- Gunakan alt text bermakna untuk gambar informatif.
- Gunakan touch target yang cukup besar.
- Gunakan copy UI Bahasa Indonesia yang ringkas.
- Hindari lorem ipsum.
- Konsisten memakai istilah “Bentuk Wajah”, “Gaya Rambut”, “Analisis”, “Rekomendasi”, dan “AI Hair Assistant”.

---

## 7. Final quality checklist


- [ ] Screen memiliki user goal yang jelas.
- [ ] Visual language konsisten dengan screen HairAI lainnya.
- [ ] Mint palette dan neumorphism digunakan secara subtle.
- [ ] Primary action terlihat jelas.
- [ ] Hierarki teks dan kontras terbaca.
- [ ] Card, input, chip, dan button konsisten.
- [ ] Mobile layout dirancang khusus dan tidak horizontal overflow.
- [ ] Loading, empty, error, dan success state dipertimbangkan.
- [ ] Hairstyle imagery relevan dan crop konsisten.
- [ ] Tidak ada klaim produk, metrik, testimoni, atau fitur yang dibuat-buat.
- [ ] Desain dapat diimplementasikan dengan reusable React + Tailwind components.

## 9. Handoff note

Perlakukan file ini sebagai visual design source of truth HairAI. Jika screen berikutnya bertentangan dengan token atau pattern di dokumen ini, ikuti dokumen ini kecuali product requirement memang diperbarui. Saat handoff, dokumentasikan reusable components, variants, spacing, typography, colors, dan responsive behavior.
