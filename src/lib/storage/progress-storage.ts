/**
 * Penyimpanan progres di localStorage dengan validasi.
 * Data rusak / versi lain → diabaikan dengan aman.
 * localStorage tidak tersedia → semua fungsi jadi no-op (state tetap di memori).
 */
import type {
  FinaleStep,
  PhotoId,
  ProgressState,
  QuizId,
  SavedProgress,
  Stage,
} from "@/types/progress";
import { toCheckpoint } from "@/lib/progression/progress-machine";

export const STORAGE_KEY = "lemorin-progress";
export const SCHEMA_VERSION = 2;

const STAGES: readonly Stage[] = ["intro", "story", "code", "unlocking", "welcome", "world", "finale"];
const FINALE_STEPS: readonly FinaleStep[] = ["curtain", "opening", "wish", "blow", "celebrating", "done"];
const QUIZ_IDS: readonly QuizId[] = ["distance", "multiplication"];
const LEGACY_PHOTO_IDS: readonly PhotoId[] = ["photo-1", "photo-2", "photo-3"];
const PHOTO_IDS: readonly PhotoId[] = [...LEGACY_PHOTO_IDS, "photo-4", "photo-5", "photo-6"];

function isOneOf<T extends string>(list: readonly T[], v: unknown): v is T {
  return typeof v === "string" && (list as readonly string[]).includes(v);
}

function uniqueList<T extends string>(list: readonly T[], v: unknown): T[] | null {
  if (!Array.isArray(v)) return null;
  const out: T[] = [];
  for (const item of v) {
    if (!isOneOf(list, item)) return null;
    if (!out.includes(item)) out.push(item);
  }
  return out;
}

/** Validasi data mentah. Mengembalikan state yang aman, atau null jika tidak valid. */
export function parseSavedProgress(raw: unknown): ProgressState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 && r.version !== SCHEMA_VERSION) return null;
  if (!isOneOf(STAGES, r.stage) || !isOneOf(FINALE_STEPS, r.finaleStep)) return null;
  const completedQuizzes = uniqueList(QUIZ_IDS, r.completedQuizzes);
  const foundPhotos = uniqueList(r.version === 1 ? LEGACY_PHOTO_IDS : PHOTO_IDS, r.foundPhotos);
  if (!completedQuizzes || !foundPhotos) return null;
  for (const key of ["letterRead", "tutorialDone", "soundOn", "easyMode"] as const) {
    if (typeof r[key] !== "boolean") return null;
  }
  if (r.version === SCHEMA_VERSION && typeof r.archeryComplete !== "boolean") return null;
  return toCheckpoint({
    stage: r.stage,
    finaleStep: r.finaleStep,
    completedQuizzes,
    foundPhotos,
    archeryComplete: r.version === 1 ? false : (r.archeryComplete as boolean),
    letterRead: r.letterRead as boolean,
    tutorialDone: r.tutorialDone as boolean,
    soundOn: r.soundOn as boolean,
    easyMode: r.easyMode as boolean,
  });
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const s = window.localStorage;
    const probe = "__lemorin_probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function loadProgress(): ProgressState | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (!text) return null;
    const parsed = parseSavedProgress(JSON.parse(text));
    if (!parsed) storage.removeItem(STORAGE_KEY);
    return parsed;
  } catch {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      /* abaikan */
    }
    return null;
  }
}

export function saveProgress(state: ProgressState): void {
  const storage = getStorage();
  if (!storage) return;
  const data: SavedProgress = { version: SCHEMA_VERSION, ...toCheckpoint(state) };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* kuota penuh / mode privat: tetap jalan di memori */
  }
}

export function clearProgress(): void {
  const storage = getStorage();
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* abaikan */
  }
}
