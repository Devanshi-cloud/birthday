/**
 * Logika dunia eksplorasi yang diturunkan dari progres:
 * batas jalan, objek yang aktif, tujuan saat ini, dan titik muncul.
 */
import { photoOneHint, worldText } from "@/config/birthday-content";
import {
  barriers,
  MIN_PLAYER_X,
  WORLD_MAX_X,
  worldObjects,
  type WorldObjectId,
} from "@/config/world-layout";
import type { PhotoId, ProgressState, QuizId } from "@/types/progress";
import {
  canEnterFinale,
  canFindPhoto,
  canReadLetter,
  canTakeQuiz,
  hasPhoto,
  hasQuiz,
  isMemoryGardenComplete,
  memoryCount,
} from "./progress-machine";

export type Interaction =
  | { kind: "quiz"; quiz: QuizId }
  | { kind: "archery" }
  | { kind: "crab-not-ready" }
  | { kind: "photo"; photo: PhotoId }
  | { kind: "letter" }
  | { kind: "finale" };

/** Batas kanan yang boleh dicapai pemain saat ini. */
export function getMaxPlayerX(s: ProgressState): number {
  if (!hasQuiz(s, "distance")) return barriers.beforeBridge;
  if (!hasQuiz(s, "multiplication")) return barriers.beforeCrabPassed;
  if (!s.archeryComplete) return barriers.beforeArchery;
  if (!isMemoryGardenComplete(s)) return barriers.beforeStage;
  return WORLD_MAX_X;
}

export function getBarrierMessage(s: ProgressState): string {
  if (!hasQuiz(s, "distance")) return worldText.barrierBridge;
  if (!hasQuiz(s, "multiplication")) return worldText.barrierCrab;
  if (!s.archeryComplete) return worldText.barrierArchery;
  return worldText.barrierStage;
}

/** Interaksi yang tersedia untuk objek, atau null jika objek sedang tidak aktif. */
export function getInteraction(id: WorldObjectId, s: ProgressState): Interaction | null {
  switch (id) {
    case "sign":
      return canTakeQuiz(s, "distance") ? { kind: "quiz", quiz: "distance" } : null;
    case "bottle":
      return canFindPhoto(s, "photo-1") ? { kind: "photo", photo: "photo-1" } : null;
    case "crab":
      if (!hasQuiz(s, "distance") || hasQuiz(s, "multiplication")) return null;
      return hasPhoto(s, "photo-1")
        ? { kind: "quiz", quiz: "multiplication" }
        : { kind: "crab-not-ready" };
    case "archery":
      return hasQuiz(s, "multiplication") && !s.archeryComplete ? { kind: "archery" } : null;
    case "bench":
      return canFindPhoto(s, "photo-2") ? { kind: "photo", photo: "photo-2" } : null;
    case "lamp":
      return canFindPhoto(s, "photo-3") ? { kind: "photo", photo: "photo-3" } : null;
    case "mailbox":
      return canReadLetter(s) && !s.letterRead ? { kind: "letter" } : null;
    case "stage":
      return canEnterFinale(s) ? { kind: "finale" } : null;
  }
}

export interface Objective {
  text: string;
  targetId: WorldObjectId;
  detail?: string;
}

export function getObjective(s: ProgressState): Objective {
  if (!hasQuiz(s, "distance")) {
    return { text: "Read the project board before the bridge", targetId: "sign" };
  }
  if (!hasPhoto(s, "photo-1")) {
    return { text: "Find the sparkle near the flowers", targetId: "bottle", detail: photoOneHint };
  }
  if (!hasQuiz(s, "multiplication")) {
    return { text: "Talk to the path guardian", targetId: "crab" };
  }
  if (!s.archeryComplete) {
    return { text: "Hit three bullseyes to win your photo memories", targetId: "archery" };
  }
  if (!isMemoryGardenComplete(s)) {
    const targetId: WorldObjectId = !hasPhoto(s, "photo-2")
      ? "bench"
      : !hasPhoto(s, "photo-3")
        ? "lamp"
        : "mailbox";
    return {
      text: `Explore the memory garden · ${memoryCount(s)}/3`,
      targetId,
    };
  }
  return { text: "Follow the path to the final stop", targetId: "stage" };
}

/** Titik muncul setelah refresh: sedikit sebelum tujuan saat ini, tidak melewati batas. */
export function getSpawnX(s: ProgressState): number {
  const target = worldObjects[getObjective(s).targetId].x;
  const x = Math.max(MIN_PLAYER_X + 140, target - 220);
  return Math.min(x, getMaxPlayerX(s));
}

export function clampPlayerX(x: number, s: ProgressState): number {
  return Math.min(Math.max(x, MIN_PLAYER_X), getMaxPlayerX(s));
}

/** Objek aktif terdekat dalam radius tertentu. */
export function findNearbyObject(
  x: number,
  s: ProgressState,
  radius: number,
): WorldObjectId | null {
  let best: WorldObjectId | null = null;
  let bestDist = radius;
  for (const obj of Object.values(worldObjects)) {
    if (!getInteraction(obj.id, s)) continue;
    const d = Math.abs(obj.x - x);
    if (d <= bestDist) {
      best = obj.id;
      bestDist = d;
    }
  }
  return best;
}
