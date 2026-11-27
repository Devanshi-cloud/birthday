/**
 * Tata letak dunia eksplorasi (satuan "world unit", bukan piksel layar).
 * Dunia digambar setinggi WORLD_HEIGHT lalu diskalakan agar pas dengan tinggi viewport game.
 * Angka jarak di kuis (120 m, 180 m) adalah bagian cerita, bukan jarak di sini.
 */

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 560;
/** Garis tanah tempat kaki karakter berpijak. */
export const GROUND_Y = 470;
export const MIN_PLAYER_X = 90;
/** Jarak maksimum karakter ke objek agar prompt interaksi muncul. */
export const INTERACT_RADIUS = 95;
/** Kecepatan jalan dalam world unit per detik. */
export const WALK_SPEED = 260;

export type WorldObjectId = "sign" | "bottle" | "crab" | "bench" | "lamp" | "mailbox" | "stage";

export interface WorldObjectDef {
  id: WorldObjectId;
  x: number;
  /** Nama aksi yang ditampilkan di prompt, mis. "Buka surat". */
  action: string;
  /** Nama tempat untuk navigasi & pembaca layar. */
  place: string;
}

export const worldObjects: Record<WorldObjectId, WorldObjectDef> = {
  sign: { id: "sign", x: 820, action: "Baca papan proyek", place: "Papan proyek" },
  bottle: { id: "bottle", x: 1830, action: "Lihat isinya", place: "Taman bunga" },
  crab: { id: "crab", x: 2330, action: "Ngobrol sama kepiting", place: "Penjaga jalan" },
  bench: { id: "bench", x: 2720, action: "Lihat foto di bangku", place: "Bangku taman" },
  lamp: { id: "lamp", x: 3040, action: "Lihat foto di lampu", place: "Lampu taman" },
  mailbox: { id: "mailbox", x: 3340, action: "Buka surat", place: "Kotak surat" },
  stage: { id: "stage", x: 3900, action: "Masuk ke panggung", place: "Panggung" },
};

/** Lokasi landmark (untuk dekorasi & batas). */
export const landmarks = {
  gateX: 170,
  bridgeStart: 980,
  bridgeEnd: 1400,
  flowerGardenStart: 1520,
  flowerGardenEnd: 2080,
  memoryGardenStart: 2520,
  memoryGardenEnd: 3480,
  stageArchX: 3560,
} as const;

/** Batas kanan pemain sebelum syarat terpenuhi. */
export const barriers = {
  beforeBridge: landmarks.bridgeStart - 50,
  beforeCrabPassed: worldObjects.crab.x - 70,
  beforeStage: landmarks.stageArchX - 60,
} as const;

export const WORLD_MAX_X = WORLD_WIDTH - 160;
