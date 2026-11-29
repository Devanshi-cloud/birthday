import { afterEach, describe, expect, it, vi } from "vitest";
import { initialProgress } from "@/lib/progression/progress-machine";
import {
  clearProgress,
  loadProgress,
  parseSavedProgress,
  saveProgress,
  SCHEMA_VERSION,
  STORAGE_KEY,
} from "./progress-storage";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("validasi data tersimpan", () => {
  it("menerima data valid", () => {
    const data = { version: SCHEMA_VERSION, ...initialProgress, stage: "world", foundPhotos: ["photo-1"] };
    expect(parseSavedProgress(data)?.foundPhotos).toEqual(["photo-1"]);
  });

  it("migrates version 1 saves without losing story progress", () => {
    const legacy = {
      version: 1,
      stage: "world",
      finaleStep: "curtain",
      completedQuizzes: ["distance", "multiplication"],
      foundPhotos: ["photo-1", "photo-2"],
      letterRead: false,
      tutorialDone: true,
      soundOn: false,
      easyMode: true,
    };
    expect(parseSavedProgress(legacy)).toMatchObject({
      stage: "world",
      foundPhotos: ["photo-1", "photo-2"],
      archeryComplete: false,
    });
  });

  it("menolak versi lain atau data rusak", () => {
    expect(parseSavedProgress({ ...initialProgress, version: 999 })).toBeNull();
    expect(parseSavedProgress({ version: SCHEMA_VERSION, stage: "moon" })).toBeNull();
    expect(parseSavedProgress({ version: SCHEMA_VERSION, ...initialProgress, foundPhotos: ["x"] })).toBeNull();
    expect(parseSavedProgress("oops")).toBeNull();
    expect(parseSavedProgress(null)).toBeNull();
  });

  it("menghapus duplikat & memulihkan transisi", () => {
    const parsed = parseSavedProgress({
      version: SCHEMA_VERSION,
      ...initialProgress,
      stage: "unlocking",
      foundPhotos: ["photo-1", "photo-1"],
    });
    expect(parsed?.foundPhotos).toEqual(["photo-1"]);
    expect(parsed?.stage).toBe("welcome");
  });
});

describe("localStorage", () => {
  it("simpan & muat ulang", () => {
    vi.stubGlobal("window", { localStorage: memoryStorage() });
    saveProgress({ ...initialProgress, stage: "finale", finaleStep: "celebrating" });
    const loaded = loadProgress();
    expect(loaded?.stage).toBe("finale");
    expect(loaded?.finaleStep).toBe("done");
    clearProgress();
    expect(loadProgress()).toBeNull();
  });

  it("JSON rusak direset tanpa crash", () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, "{not json");
    vi.stubGlobal("window", { localStorage: storage });
    expect(loadProgress()).toBeNull();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("tetap jalan saat localStorage tidak tersedia", () => {
    vi.stubGlobal("window", {
      get localStorage(): Storage {
        throw new Error("SecurityError");
      },
    });
    expect(() => saveProgress(initialProgress)).not.toThrow();
    expect(loadProgress()).toBeNull();
  });
});
