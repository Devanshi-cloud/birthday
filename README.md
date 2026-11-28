# Lemorin — hadiah ulang tahun untuk Nindy

Petualangan interaktif 2D (Next.js 16 + React 19 + TypeScript + Tailwind CSS 4).
Alurnya: pantai gelap → cerita → kode rahasia → gembok terbuka → dunia Lemorin
→ kuis jarak → foto pertama → kuis perkalian → taman kenangan (2 foto + surat)
→ tirai panggung → make a wish → tiup lilin → ucapan penutup.

Semua ilustrasi (pantai, karakter, kepiting, gerbang, jembatan, panggung, kue, dll.)
dibuat dengan **inline SVG + CSS**, jadi bisa dimainkan tanpa file gambar tambahan.
File eksternal hanya untuk **foto asli Nindy** (opsional) dan **audio** (opsional).

## Menjalankan

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` / `npm start` | Build & jalankan versi produksi |
| `npm run typecheck` | Pemeriksaan TypeScript (strict) |
| `npm run lint` | ESLint |
| `npm test` | Tes unit (Vitest): state machine progres, logika dunia, penyimpanan |
| `npm run test:e2e` | Tes Playwright: alur lengkap, gerak, layout di 6 ukuran layar, audio, foto, Spotify; project `iphone` memakai WebKit (`npx playwright install webkit`). Jalankan `npm run build` dulu. Secara default memakai Google Chrome yang terpasang; set `PW_CHANNEL=chromium` untuk memakai browser bawaan Playwright (`npx playwright install chromium`). |

Untuk mengulang dari awal saat menguji, gunakan tombol "Main dari awal" di akhir,
pilih "Mulai lagi" di dialog resume, atau hapus key `lemorin-progress` di localStorage.

## Mengganti konten

### Tulisan
Semua teks ada di **`src/config/birthday-content.ts`**: nama, tanggal, kode puzzle
(`secretCode`, selalu string), cerita, petunjuk, soal & jawaban kuis, caption foto,
surat, dan ucapan penutup. Komponen tidak perlu disentuh.

Kalau mengganti jawaban kuis, pastikan `answer` ada di dalam `options`.

### Foto
Taruh foto di `public/images/photos/` dengan nama:

| File | Dipakai di |
| --- | --- |
| `nindy-01.jpg` | Foto pertama (botol di taman bunga) |
| `nindy-02.jpg` | Foto kedua (bangku taman) |
| `nindy-03.jpg` | Foto ketiga (lampu taman) |
| `nindy-birthday.jpg` | Foto utama di bingkai panggung |

- Rasio yang disarankan **4:5 (portrait)**, misalnya 1200×1500. Foto otomatis di-crop `object-cover`.
- Usahakan di bawah ±500 KB per file. `next/image` akan mengoptimalkan ukurannya.
- Ingin nama/format lain (mis. `.webp`)? Ubah path di `src/config/asset-manifest.ts`.
- Kalau file belum ada atau gagal dimuat, yang muncul adalah **ilustrasi pengganti**
  (Nindy versi gambar), bukan gambar rusak.

### Audio
Secara default semua suara **disintesis dengan Web Audio**: ombak, musik eksplorasi,
musik finale, dan seluruh efek suara. Jadi tidak butuh file apa pun.
Untuk memakai file sendiri, taruh di `public/audio/` lalu isi path-nya di
`audioAssets` pada `src/config/asset-manifest.ts`, misalnya `music.explore: "/audio/explore.mp3"`.
Kalau file gagal dimuat, otomatis kembali ke suara sintetis.

### Lagu Spotify
Tombol di pojok kanan atas membuka kartu **Suara & musik**: saklar suara game dan
pemutar Spotify untuk lagu pilihan Arin. Ganti lagunya di `spotifyTrack.id` pada
`src/config/asset-manifest.ts` (bagian setelah `/track/` di link Spotify).
- Pemutar baru dimuat dari Spotify setelah tombol "Buka pemutar Spotify" ditekan.
- Tanpa login Spotify di browser, biasanya hanya cuplikan 30 detik yang bisa diputar.
- Selama pemutar aktif, musik & ombak game dijeda (efek suara tetap jalan).

### iPhone / Safari
- Audio dibuka pada gesture yang diakui iOS (`touchend`/`click`), diulang sampai berhasil.
- Saklar senyap iPhone: sesi audio diset ke mode "playback" (`navigator.audioSession`,
  atau trik `<audio>` hening untuk iOS lama/in-app browser), jadi efek suara tetap bunyi.
- Kalau tetap tidak bunyi: pastikan volume media iPhone naik dan suara game nyala di kartu.

Audio baru dimulai setelah interaksi pertama (tidak ada autoplay), bisa dimatikan
lewat tombol di pojok kanan atas, dan berhenti saat tab tidak aktif.
Semua feedback suara punya padanan visual, jadi pengalaman tetap lengkap tanpa suara.

### Ilustrasi
Ilustrasi ada di `src/components/illustrations/` (satu palet di `palette.ts`).
Untuk mengganti salah satunya dengan gambar buatanmu sendiri, ganti isi komponen
yang bersangkutan (mis. `NindyCharacter`) dengan `<Image>`, dengan ukuran tetap sama.
Posisi objek di dunia diatur di `src/config/world-layout.ts`.

## Struktur

```
src/
  app/                      layout (metadata, font, noindex) & page
  config/
    birthday-content.ts     semua teks yang bisa diedit
    asset-manifest.ts       path foto & audio
    world-layout.ts         posisi objek, batas, kecepatan
  types/progress.ts         tipe state & aksi
  lib/
    progression/            state machine (reducer) + logika dunia (batas, tujuan, interaksi)
    storage/                localStorage + validasi skema + checkpoint
    audio/                  AudioEngine (musik/ambience/SFX) + suara sintetis
    random.ts               PRNG deterministik (tanpa hydration mismatch)
  hooks/                    reduced motion, pointer kasar, loop gerak dunia (rAF)
  components/
    ExperienceShell.tsx     pemilihan scene, simpan progres, resume, audio per tahap
    AudioProvider.tsx
    ui/                     Button, Dialog (focus trap), TypewriterText, SoundCard (saklar suara + Spotify)
    scenes/                 Intro, WaveTransition, Story, Code (SecretCodeForm, HintPanel, UnlockSequence), Welcome
    world/                  WorldScene, WorldLayers (parallax), WorldObject, MobileControls
    overlays/               QuizDialog, PhotoReveal, LetterDialog, MemoryAlbum, Resume/Confirm/Speech dialog
    finale/                 BirthdayStageScene, CandleInteraction, FinalMessage
    illustrations/          seluruh ilustrasi SVG/CSS
e2e/                        tes Playwright
```

Hal penting dalam desain kodenya:
- Progres disimpan sebagai **checkpoint**. Tahap transisi (`unlocking`, tirai terbuka,
  perayaan) dipulihkan ke titik stabil saat refresh.
- Posisi karakter **tidak** disimpan. Setelah refresh, karakter muncul dekat tujuan saat ini.
- Gerak memakai `requestAnimationFrame` dan menulis langsung ke DOM. React hanya
  di-update saat objek terdekat berubah atau karakter menabrak batas.
- Syarat membuka lokasi diperiksa di reducer (`progress-machine.ts`), bukan hanya di UI.

## Kontrol

- **Desktop:** ← → atau A/D untuk jalan, E/Enter untuk aksi saat dekat objek bercahaya.
- **Sentuh:** tombol kiri/kanan (tekan-tahan) dan tombol aksi di bilah bawah.
- **Navigasi mudah** (tombol di atas): "Ke lokasi berikutnya" plus tombol aksi biasa,
  tanpa perlu kontrol gerak.
- **Lilin:** tekan-tahan "Tiup lilin" ±2 detik, atau "Padamkan lilin (sekali klik)".
- `prefers-reduced-motion` dihormati: animasi besar diganti fade, dekorasi berhenti bergerak.

## Deploy

Belum pernah di-deploy dari repo ini. Langkah berikut sesuai konfigurasi yang ada.

### Vercel
1. Push repo ke GitHub/GitLab.
2. Di Vercel: **Add New → Project**, pilih repo. Framework terdeteksi sebagai Next.js.
   Build command `npm run build` dan output default tidak perlu diubah.
3. Deploy. Tidak ada environment variable yang dibutuhkan.

### Netlify
1. Push repo, lalu di Netlify: **Add new site → Import an existing project**.
2. `netlify.toml` sudah berisi `command = "npm run build"`, `publish = ".next"`, dan Node 22.
   Netlify mendeteksi Next.js dan memasang runtime Next.js-nya sendiri.
3. Deploy.

## Privasi: penting dibaca

- **Kode 281100 hanyalah puzzle permainan, bukan password.** Foto di `public/` bisa
  diakses siapa pun yang tahu URL-nya, dan kode puzzle ikut terkirim di JavaScript.
  Jangan taruh foto yang tidak boleh dilihat orang lain.
- Situs memakai `noindex` (meta robots, header `X-Robots-Tag`, dan `robots.txt`) untuk
  **mengurangi** pengindeksan mesin pencari. Ini tidak mencegah akses.
- Tidak ada analytics, tracking, form, atau API key. Progres hanya disimpan di
  localStorage perangkat pemain. Tidak ada foto atau interaksi yang dikirim ke pihak ketiga.
  Satu-satunya layanan luar adalah pemutar Spotify, dan itu hanya dimuat kalau pemain menekannya.
- Tidak ada fitur mikrofon dan tidak ada permintaan izin apa pun.
- Situs bisa dimainkan kapan saja, termasuk sebelum tanggal ulang tahun.

## Aset yang masih memakai pengganti

| Aset | Status sekarang |
| --- | --- |
| `nindy-01.jpg`, `nindy-02.jpg`, `nindy-03.jpg`, `nindy-birthday.jpg` | Sudah ada (disajikan langsung + di-preload sejak layar sambutan) |
| Musik eksplorasi & finale | Musik kotak sintetis (Web Audio) |
| Ambience ombak | Noise terfilter sintetis |
| Semua SFX (klik, petunjuk, kunci, benar/salah, foto, surat, tirai, tiup, perayaan) | Sintetis |
| Ilustrasi | Final (SVG/CSS), tidak butuh file |
