import { describe, expect, it } from "vitest";
import type { ProgressAction, ProgressState } from "@/types/progress";
import {
  canEnterFinale,
  initialProgress,
  isCodeCorrect,
  progressReducer,
  sanitizeCode,
  toCheckpoint,
} from "./progress-machine";
import { findNearbyObject, getMaxPlayerX, getObjective, getSpawnX } from "./world-logic";
import { barriers, worldObjects, WORLD_MAX_X } from "@/config/world-layout";

const run = (actions: ProgressAction[], from: ProgressState = initialProgress) =>
  actions.reduce(progressReducer, from);

const toWorld: ProgressAction[] = [
  { type: "START_STORY" },
  { type: "STORY_DONE" },
  { type: "SUBMIT_CODE", code: "111202" },
  { type: "UNLOCK_DONE" },
  { type: "ENTER_WORLD" },
];

const fullWorld: ProgressAction[] = [
  ...toWorld,
  { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 },
  { type: "FIND_PHOTO", photo: "photo-1" },
  { type: "COMPLETE_QUIZ", quiz: "multiplication", answer: 56 },
  { type: "COMPLETE_ARCHERY" },
  { type: "FIND_PHOTO", photo: "photo-4" },
  { type: "FIND_PHOTO", photo: "photo-5" },
  { type: "FIND_PHOTO", photo: "photo-6" },
  { type: "FIND_PHOTO", photo: "photo-2" },
  { type: "FIND_PHOTO", photo: "photo-3" },
  { type: "READ_LETTER" },
];

describe("kode rahasia", () => {
  it("menerima 111202 termasuk angka nol", () => {
    expect(isCodeCorrect("111202")).toBe(true);
    expect(sanitizeCode("11-12-02")).toBe("111202");
    expect(sanitizeCode("1112020999")).toBe("111202");
  });

  it("menolak kode yang kehilangan nol atau salah", () => {
    expect(isCodeCorrect("1112")).toBe(false);
    expect(isCodeCorrect("111201")).toBe(false);
    expect(isCodeCorrect("")).toBe(false);
  });

  it("kode salah tidak memajukan tahap", () => {
    const s = run([{ type: "START_STORY" }, { type: "STORY_DONE" }, { type: "SUBMIT_CODE", code: "123456" }]);
    expect(s.stage).toBe("code");
  });
});

describe("alur progres", () => {
  it("berjalan dari intro sampai dunia", () => {
    expect(run(toWorld).stage).toBe("world");
  });

  it("mengabaikan aksi yang melompati tahap", () => {
    const s = run([{ type: "ENTER_WORLD" }, { type: "SUBMIT_CODE", code: "111202" }]);
    expect(s.stage).toBe("intro");
  });

  it("tidak bisa melewati progres yang belum selesai", () => {
    const s = run([
      ...toWorld,
      { type: "FIND_PHOTO", photo: "photo-1" }, // sebelum kuis jarak
      { type: "COMPLETE_QUIZ", quiz: "multiplication", answer: 56 }, // sebelum foto 1
      { type: "READ_LETTER" },
      { type: "ENTER_FINALE" },
    ]);
    expect(s.foundPhotos).toEqual([]);
    expect(s.completedQuizzes).toEqual([]);
    expect(s.letterRead).toBe(false);
    expect(s.stage).toBe("world");
  });

  it("jawaban kuis salah tidak dihitung", () => {
    const s = run([...toWorld, { type: "COMPLETE_QUIZ", quiz: "distance", answer: 260 }]);
    expect(s.completedQuizzes).toEqual([]);
  });

  it("archery must be completed before its three reward photos can be found", () => {
    const beforeArchery = run([
      ...toWorld,
      { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 },
      { type: "FIND_PHOTO", photo: "photo-1" },
      { type: "COMPLETE_QUIZ", quiz: "multiplication", answer: 56 },
    ]);
    expect(progressReducer(beforeArchery, { type: "FIND_PHOTO", photo: "photo-4" })).toBe(beforeArchery);
    expect(progressReducer(beforeArchery, { type: "COMPLETE_ARCHERY" }).archeryComplete).toBe(true);
    const rewards = run([
      { type: "HYDRATE", state: beforeArchery },
      { type: "COMPLETE_ARCHERY" },
      { type: "FIND_PHOTO", photo: "photo-4" },
      { type: "FIND_PHOTO", photo: "photo-5" },
      { type: "FIND_PHOTO", photo: "photo-6" },
    ]);
    expect(rewards.foundPhotos).toEqual(["photo-1", "photo-4", "photo-5", "photo-6"]);
  });

  it("foto tidak dihitung dua kali", () => {
    const s = run([
      ...toWorld,
      { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 },
      { type: "FIND_PHOTO", photo: "photo-1" },
      { type: "FIND_PHOTO", photo: "photo-1" },
    ]);
    expect(s.foundPhotos).toEqual(["photo-1"]);
  });

  it("finale hanya terbuka setelah dua foto + surat", () => {
    const noLetter = run(fullWorld.slice(0, -1));
    expect(canEnterFinale(noLetter)).toBe(false);
    expect(progressReducer(noLetter, { type: "ENTER_FINALE" }).stage).toBe("world");
    const all = run(fullWorld);
    expect(canEnterFinale(all)).toBe(true);
    expect(progressReducer(all, { type: "ENTER_FINALE" }).stage).toBe("finale");
  });

  it("lilin hanya memicu perayaan sekali", () => {
    const atBlow = run([
      ...fullWorld,
      { type: "ENTER_FINALE" },
      { type: "OPEN_CURTAIN" },
      { type: "CURTAIN_OPENED" },
      { type: "WISH_MADE" },
    ]);
    expect(atBlow.finaleStep).toBe("blow");
    const once = progressReducer(atBlow, { type: "BLOW_CANDLE" });
    expect(once.finaleStep).toBe("celebrating");
    const twice = progressReducer(once, { type: "BLOW_CANDLE" });
    expect(twice).toBe(once);
    expect(progressReducer(twice, { type: "CELEBRATION_DONE" }).finaleStep).toBe("done");
  });

  it("restart mengembalikan progres awal tapi menjaga preferensi", () => {
    const s = run([...fullWorld, { type: "SET_SOUND", on: false }, { type: "SET_EASY_MODE", on: true }, { type: "RESTART" }]);
    expect(s).toEqual({ ...initialProgress, soundOn: false, easyMode: true });
  });
});

describe("checkpoint", () => {
  it("transisi dipulihkan ke checkpoint stabil", () => {
    expect(toCheckpoint({ ...initialProgress, stage: "unlocking" }).stage).toBe("welcome");
    expect(toCheckpoint({ ...initialProgress, stage: "finale", finaleStep: "opening" }).finaleStep).toBe("wish");
    expect(toCheckpoint({ ...initialProgress, stage: "finale", finaleStep: "celebrating" }).finaleStep).toBe("done");
  });
});

describe("logika dunia", () => {
  it("batas jalan mengikuti progres", () => {
    const world = run(toWorld);
    expect(getMaxPlayerX(world)).toBe(barriers.beforeBridge);
    const afterDistance = progressReducer(world, { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 });
    expect(getMaxPlayerX(afterDistance)).toBe(barriers.beforeCrabPassed);
    const afterArchery = run([
      ...toWorld,
      { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 },
      { type: "FIND_PHOTO", photo: "photo-1" },
      { type: "COMPLETE_QUIZ", quiz: "multiplication", answer: 56 },
    ]);
    expect(getMaxPlayerX(afterArchery)).toBe(barriers.beforeArchery);
    expect(getMaxPlayerX(run(fullWorld))).toBe(WORLD_MAX_X);
  });

  it("tujuan & titik muncul bisa dicapai", () => {
    let s = run(toWorld);
    const steps: ProgressAction[] = fullWorld.slice(toWorld.length);
    for (const action of [...steps, null]) {
      const obj = getObjective(s);
      const target = worldObjects[obj.targetId].x;
      const reachable = Math.min(target, getMaxPlayerX(s));
      expect(findNearbyObject(reachable, s, 95)).toBe(obj.targetId);
      expect(getSpawnX(s)).toBeLessThanOrEqual(getMaxPlayerX(s));
      if (action) s = progressReducer(s, action);
    }
  });

  it("kepiting memberi petunjuk sebelum foto pertama ditemukan", () => {
    const s = run([...toWorld, { type: "COMPLETE_QUIZ", quiz: "distance", answer: 300 }]);
    expect(findNearbyObject(barriers.beforeCrabPassed, s, 95)).toBe("crab");
  });
});
