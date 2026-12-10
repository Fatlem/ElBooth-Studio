📸 ElBooth Studio — Creative Photobooth & 3D Sticker Editor

ElBooth Studio adalah aplikasi web photobooth interaktif modern berbasis browser dengan arsitektur modular yang rapi, bersih, dan tanpa memerlukan proses build (langsung kompatibel dengan GitHub Pages). Dilengkapi kamera live, 6 layout strip lucu, 8 filter warna real-time, frame bertema media sosial (Instagram, X/Twitter, YouTube, TikTok), tiket barcode, serta editor stiker vektor 3D interaktif yang dapat diekspor ke PNG HD.

📁 Struktur Folder & File Repository

Proyek ini dipisahkan secara modular agar mudah dikelola dan dikembangkan:

elbooth-studio/
├── index.html              # Struktur utama halaman & antarmuka 3-panel studio
├── README.md               # Dokumentasi proyek dan panduan deployment GitHub
├── css/
│   └── style.css           # Tema warna dinamis (CSS Variables), latar grid, & animasi
└── js/
    ├── config.js           # Data layout, filter warna, tema frame, & aset vektor stiker 3D
    ├── canvas-engine.js    # Engine rendering Canvas 2D, ikon UI sosmed, & export PNG HD
    └── app.js              # Kontrol kamera WebRTC, sesi foto beruntun, & editor stiker


✨ Fitur Utama

Kamera Live & Sesi Beruntun:

Pratinjau webcam langsung (getUserMedia) dengan mode Mirror/Flip, pengaturan Timer (Instant, 3s, 5s), mode sesi otomatis, jepret satuan, Retake per slot, serta tombol Upload Foto dari galeri perangkat.

6 Pilihan Layout Strip:

Classic Strip (3x1), Life4Cuts Quad (4x1), Cute 2x2 Grid, Polaroid Card (1 Foto), Duo Split (2x1), dan Bento Collage (1 Besar + 2 Kecil).

8 Filter Real-Time & Tone Adjustment:

Normal, Warm Film, Vintage Kodak, Soft Pastel, B&W Noir, Cool Cyber, Retro 90s, dan Golden Hour, ditambah slider Brightness, Contrast, dan Saturation.

Tema Frame Media Sosial & Pola Motif:

Frame autentik Instagram, X / Twitter, YouTube, dan TikTok (dilengkapi toggle Light / Dark Mode serta ikon vektor presisi), Ticket Barcode, dan Pop Y2K, lengkap dengan 7 warna dasar dan 8 pola motif bingkai.

Editor Stiker Vektor 3D Modern:

Koleksi stiker vektor 3D glossy siap pakai (Y2K & Aesthetic, 3D Mood & Ekspresi, Glow & Sparkles), kolom input teks/emoji custom, kontrol ukuran & rotasi, efek White Sticker Cut-out (Outline: ON/OFF), serta ekspor Unduh PNG HD.

5 Tema Warna Antarmuka (UI Themes):

Editorial Cream, Matcha Studio, Midnight Darkroom, Sakura Milk, dan Cobalt Blueprint.

🚀 Cara Upload & Hosting ke GitHub Pages

Buat Repositori Baru di GitHub:

Buka github.com/new dan beri nama repositori elbooth-studio.

Unggah Folder & File:

Pastikan struktur folder css/ dan js/ ikut terunggah bersama index.html dan README.md.

Atau jalankan perintah Git berikut melalui terminal di dalam folder elbooth-studio:

git init
git add .
git commit -m "Initial modular release: ElBooth Studio"
git branch -M main
git remote add origin https://github.com/USERNAME_KAMU/elbooth-studio.git
git push -u origin main


Aktifkan GitHub Pages:

Buka tab Settings > Pages di repositori GitHub kamu.

Pada bagian Build and deployment, pilih Source: Deploy from a branch, pilih branch main dan folder / (root), lalu klik Save.

Tunggu 1–2 menit hingga tautan publik HTTPS aktif (HTTPS wajib digunakan agar browser mengizinkan akses kamera).