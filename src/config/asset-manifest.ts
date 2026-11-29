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
  "photo-1": { src: "/images/photos/prashant-childhood.jpeg", width: 900, height: 1600 },
  "photo-2": { src: "/images/photos/prashant-portrait.jpeg", width: 1102, height: 620 },
  "photo-3": { src: "/images/photos/shared-coffee.jpeg", width: 680, height: 1208 },
  birthday: { src: "/images/photos/prashant-selfie.png", width: 1486, height: 840 },
  "photo-4": { src: "/images/photos/devanshi-mirror.png", width: 678, height: 1212 },
  "photo-5": { src: "/images/photos/devanshi-car-selfie.jpeg", width: 1600, height: 1600 },
  "photo-6": { src: "/images/photos/devanshi-baby-collage.jpeg", width: 1538, height: 1078 },
};

/**
 * Personal song played from the sound and music card.
 */
export const birthdaySong = {
  src: "/audio/devanshi-song.mp3",
  label: "Song from Devanshi",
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
