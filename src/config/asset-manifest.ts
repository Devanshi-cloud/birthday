/**
 * Manifest aset eksternal.
 *
 * - Ilustrasi (pantai, karakter, kepiting, panggung, dst.) dibuat sebagai
 *   komponen SVG di `src/components/illustrations`, jadi tidak butuh file.
 * - Foto: taruh file di `public/images/photos/`. Kalau file belum ada atau gagal
 *   dimuat, komponen otomatis menampilkan ilustrasi pengganti (tidak ada broken image).
 * - Audio: isi path ke file di `public/audio/` (mp3/ogg/m4a). Kalau `null` atau
 *   gagal dimuat, dipakai suara sintetis bawaan (Web Audio) sebagai cadangan.
 */
import type { PhotoId } from "@/types/progress";

export interface PhotoAsset {
  src: string;
  width: number;
  height: number;
}

export const photoAssets: Record<PhotoId | "birthday", PhotoAsset> = {
  "photo-1": { src: "/images/photos/nindy-01.jpg", width: 800, height: 1000 },
  "photo-2": { src: "/images/photos/nindy-02.jpg", width: 800, height: 1000 },
  "photo-3": { src: "/images/photos/nindy-03.jpg", width: 800, height: 1000 },
  birthday: { src: "/images/photos/nindy-birthday.jpg", width: 800, height: 1000 },
};

/**
 * Lagu pilihan di kartu "Suara & musik". Ganti ID-nya dengan lagu lain dari Spotify:
 * ambil bagian setelah /track/ pada link, mis. open.spotify.com/track/<ID>?si=...
 * Pemutar Spotify baru dimuat setelah tombol putar ditekan.
 */
export const spotifyTrack = {
  id: "6cnhP7JmTV1CHJJEonNC4b",
  label: "Lagu dari Arin",
} as const;

export type SfxName =
  | "click"
  | "hint"
  | "key"
  | "unlock"
  | "correct"
  | "wrong"
  | "photo"
  | "letter"
  | "curtain"
  | "blow"
  | "celebrate";

export type MusicName = "explore" | "finale";
export type AmbienceName = "waves";

export const audioAssets: {
  sfx: Record<SfxName, string | null>;
  music: Record<MusicName, string | null>;
  ambience: Record<AmbienceName, string | null>;
} = {
  sfx: {
    click: null,
    hint: null,
    key: null,
    unlock: null,
    correct: null,
    wrong: null,
    photo: null,
    letter: null,
    curtain: null,
    blow: null,
    celebrate: null,
  },
  music: {
    explore: null, // contoh: "/audio/explore.mp3"
    finale: null, // contoh: "/audio/finale.mp3"
  },
  ambience: {
    waves: null, // contoh: "/audio/waves.mp3"
  },
};
