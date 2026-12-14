# 📸 ElBooth Studio

Photobooth online (PWA) dengan TypeScript + Vite + Tailwind.

## Fitur
- Kamera live: timer, mirror, sesi otomatis, jepret satuan, retake & upload per slot
- 6 layout strip, 8 filter + brightness/contrast/saturation
- 17 tema frame: Klasik, Sosmed, Barcode, Pop Y2K, **Lucu**, **Modern**, **Nikahan**
- Stiker: bawaan, **Emot Lucu**, **Nikahan**, racik emot sendiri, upload gambar sendiri, teks/emoji
- Unduh PNG HD (desktop langsung tersimpan; HP lewat panel Simpan/Bagikan)
- Bisa dipasang di HP/desktop (PWA) dan dibuka offline

## Menjalankan
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # cek tipe + hasil ke folder dist/
npm run preview
```
Kamera dan PWA hanya aktif di `localhost` atau HTTPS.

## Deploy ke Netlify
Pengaturan sudah ada di `netlify.toml` (build `npm run build`, publish `dist`).

- **Lewat GitHub:** push repo, lalu di Netlify pilih *Add new project → Import an existing project*.
- **Tanpa GitHub:** jalankan `npm run build`, lalu seret folder `dist` ke https://app.netlify.com/drop.

## Struktur
```text
src/main.ts           UI, kamera, stiker, event
src/canvas-engine.ts  komposisi strip
src/frames.ts         frame Lucu / Modern / Nikahan
src/emoji-maker.ts    perakit emot
src/filters.ts        filter foto (termasuk Safari/iOS)
src/export.ts         unduh & bagikan
src/pwa.ts            service worker & tombol pasang
src/config.ts         layout, filter, warna, stiker
```
