# 📸 ElBooth Studio — Creative Photobooth & 3D Sticker Editor

**ElBooth Studio** adalah aplikasi web photobooth kreatif dan interaktif berbasis browser yang dirancang dengan arsitektur modular yang bersih, ringan, dan siap langsung di-hosting menggunakan **GitHub Pages** tanpa memerlukan proses *build*.

Dilengkapi dengan kamera *live* WebRTC, 6 pilihan layout strip foto estetik, 8 preset filter warna real-time, template bingkai media sosial (Instagram, X/Twitter, YouTube, TikTok), tiket barcode, serta editor stiker vektor 3D glossy yang dapat diekspor menjadi gambar **PNG Resolusi Tinggi (HD)**.

---

## ✨ Fitur Utama

### 1. 📷 Kamera Live & Sesi Beruntun Otomatis
- **Pratinjau Webcam Langsung (`getUserMedia`)** dengan tombol *Mirror/Flip* dan garis bantu *Rule of Thirds*.
- **Pengaturan Timer**: Mendukung mode *Instant* (`0s`), `3s`, dan `5s` dengan animasi hitung mundur dan efek *camera flash*.
- **Mode Jepret Fleksibel**: Sesi otomatis beruntun sesuai jumlah slot layout (`1x` hingga `4x`), jepret satuan, fitur **Retake per slot**, serta tombol **Upload Foto** dari galeri perangkat.

### 2. 🎞️ 6 Pilihan Layout Strip Lucu
- **Classic Strip (`3x1`)**: Strip vertikal klasik isi 3 foto.
- **Life4Cuts Quad (`4x1`)**: Strip vertikal panjang isi 4 foto ala photobooth Korea.
- **Cute 2x2 Grid**: Kolase 4 kotak simetris.
- **Polaroid Card (`1 Foto`)**: Kartu polaroid tunggal dengan area caption luas.
- **Duo Split (`2x1`)**: Layout horizontal berdampingan isi 2 foto.
- **Bento Collage**: Kombinasi 1 foto besar di atas dan 2 foto kecil di bawah.

### 3. 🎨 8 Filter Real-Time & Penyesuaian Tone
- **Preset Filter**: *Normal*, *Warm Film*, *Vintage Kodak*, *Soft Pastel*, *B&W Noir*, *Cool Cyber*, *Retro 90s*, dan *Golden Hour*.
- **Kontrol Manual**: Slider *Brightness*, *Contrast*, dan *Saturation* yang diterapkan langsung ke kamera maupun hasil akhir strip.

### 4. 🖼️ Frame Warna, Motif & Tema Media Sosial
- **7 Warna Dasar & 8 Pola Bingkai**: *Polos*, *Polkadot*, *Kotak*, *Bintang*, *Hati*, *Garis*, *Confetti*, dan *Y2K Chrome*.
- **Tema Frame Spesial**: **Instagram**, **X / Twitter**, **YouTube**, **TikTok** (lengkap dengan toggle *Light / Dark Mode* dan ikon vektor presisi), **Ticket Barcode**, serta **Pop Y2K**.
- **Kustomisasi Teks**: Input `@username`, teks caption, 3 pilihan gaya font (*Modern*, *Script*, *Retro*), dan timestamp otomatis.

### 5. ✨ Editor Stiker Vektor 3D Modern & 5 Tema UI
- **28 Stiker Vektor 3D Glossy**: Terbagi dalam kategori *Y2K & Aesthetic*, *3D Mood & Ekspresi*, serta *Glow & Sparkles*, ditambah kolom input teks/emoji custom.
- **Manipulasi Interaktif**: Geser posisi (*drag & drop*), ubah ukuran (*scale*), putar (*rotate*), duplikat, dan aktifkan efek **White Sticker Cut-out (`Outline: ON/OFF`)**.
- **5 Tema Warna Website**: *Editorial Cream*, *Matcha Studio*, *Midnight Darkroom*, *Sakura Milk*, dan *Cobalt Blueprint*.

---

## 📁 Struktur Folder & File

```text
elbooth-studio/
├── index.html              # Struktur utama halaman & tata letak 3-panel studio
├── README.md               # Dokumentasi proyek dan panduan deployment GitHub
├── css/
│   └── style.css           # CSS Variables untuk 5 tema warna, latar grid, & animasi
└── js/
    ├── config.js           # Data layout, filter warna, tema frame, & aset vektor stiker 3D
    ├── canvas-engine.js    # Engine komposisi HTML5 Canvas 2D, ikon UI sosmed, & export PNG HD
    └── app.js              # Logika kamera WebRTC, sesi foto beruntun, & editor stiker interaktif
```

---

## 🚀 Cara Menjalankan & Upload ke GitHub Pages

### Menjalankan Secara Lokal
Karena menggunakan fitur kamera browser (`navigator.mediaDevices.getUserMedia`), jalankan proyek melalui server lokal (*Localhost*):
1. Buka folder `elbooth-studio` menggunakan **VS Code**.
2. Gunakan ekstensi **Live Server** dan klik **Go Live** pada `index.html`.

### Mengunggah & Publikasi di GitHub Pages
1. Buat repositori baru di GitHub dengan nama **`elbooth-studio`**.
2. Unggah seluruh file dan folder (`index.html`, `README.md`, folder `css/`, dan folder `js/`) ke branch `main`.
3. Masuk ke menu **Settings** $\rightarrow$ **Pages** pada repositori GitHub kamu.
4. Pada bagian **Build and deployment**, pilih:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` dan folder `/ (root)`
5. Klik **Save** dan tunggu 1–2 menit hingga website aktif dengan alamat HTTPS (`https://username.github.io/elbooth-studio/`).

---

## 🛠️ Teknologi yang Digunakan
- **HTML5 & HTML5 Canvas 2D API** (komposisi gambar resolusi tinggi & rendering vektor)
- **CSS3 Variables & Tailwind CSS (CDN)**
- **Vanilla JavaScript (ES6+ Modular)**
- **WebRTC MediaDevices API** (akses kamera *live*)
- **Google Fonts & Lucide Icons**