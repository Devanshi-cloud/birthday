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

export type WorldObjectId = "sign" | "bottle" | "crab" | "archery" | "bench" | "lamp" | "mailbox" | "stage";

export interface WorldObjectDef {
  id: WorldObjectId;
  x: number;
  /** Nama aksi yang ditampilkan di prompt, mis. "Buka surat". */
  action: string;
  /** Nama tempat untuk navigasi & pembaca layar. */
  place: string;
}

export const worldObjects: Record<WorldObjectId, WorldObjectDef> = {
  sign: { id: "sign", x: 820, action: "Read the project board", place: "Project board" },
  bottle: { id: "bottle", x: 1830, action: "Look inside", place: "Flower garden" },
  crab: { id: "crab", x: 2330, action: "Talk to the crab", place: "Path guardian" },
  archery: { id: "archery", x: 2520, action: "Play the bow-and-arrow game", place: "Archery range" },
  bench: { id: "bench", x: 2720, action: "Look at the photo by the bench", place: "Garden bench" },
  lamp: { id: "lamp", x: 3040, action: "Look at the photo by the lamp", place: "Garden lamp" },
  mailbox: { id: "mailbox", x: 3340, action: "Open the letter", place: "Mailbox" },
  stage: { id: "stage", x: 3900, action: "Enter the stage", place: "Stage" },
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
  beforeArchery: worldObjects.archery.x - 70,
  beforeStage: landmarks.stageArchX - 60,
} as const;

export const WORLD_MAX_X = WORLD_WIDTH - 160;
