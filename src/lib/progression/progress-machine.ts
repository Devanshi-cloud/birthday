/**
 * State machine progres cerita.
 * Setiap transisi eksplisit dan dijaga oleh syarat — aksi yang tidak valid
 * untuk tahap saat ini diabaikan (state dikembalikan apa adanya).
 */
import { quizzes, secretCode } from "@/config/birthday-content";
import type {
  FinaleStep,
  PhotoId,
  ProgressAction,
  ProgressState,
  QuizId,
  Stage,
} from "@/types/progress";

export const initialProgress: ProgressState = {
  stage: "intro",
  finaleStep: "curtain",
  completedQuizzes: [],
  foundPhotos: [],
  archeryComplete: false,
  letterRead: false,
  tutorialDone: false,
  soundOn: true,
  easyMode: false,
};

/** Normalisasi input kode: hanya angka, maksimal 6, tetap string. */
export function sanitizeCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 6);
}

export function isCodeCorrect(code: string): boolean {
  return sanitizeCode(code) === secretCode;
}

export const hasQuiz = (s: ProgressState, q: QuizId) => s.completedQuizzes.includes(q);
export const hasPhoto = (s: ProgressState, p: PhotoId) => s.foundPhotos.includes(p);

/** Syarat taman kenangan selesai: dua foto + surat. */
export function isMemoryGardenComplete(s: ProgressState): boolean {
  return hasPhoto(s, "photo-2") && hasPhoto(s, "photo-3") && s.letterRead;
}

export function memoryCount(s: ProgressState): number {
  return (
    Number(hasPhoto(s, "photo-2")) + Number(hasPhoto(s, "photo-3")) + Number(s.letterRead)
  );
}

/** Prasyarat kuis. */
export function canTakeQuiz(s: ProgressState, quiz: QuizId): boolean {
  if (s.stage !== "world" || hasQuiz(s, quiz)) return false;
  if (quiz === "distance") return true;
  return hasQuiz(s, "distance") && hasPhoto(s, "photo-1");
}

/** Prasyarat menemukan foto. */
export function canFindPhoto(s: ProgressState, photo: PhotoId): boolean {
  if (s.stage !== "world" || hasPhoto(s, photo)) return false;
  if (photo === "photo-1") return hasQuiz(s, "distance");
  if (photo === "photo-2" || photo === "photo-3") return hasQuiz(s, "multiplication") && s.archeryComplete;
  return s.archeryComplete;
}

export function canReadLetter(s: ProgressState): boolean {
  return s.stage === "world" && hasQuiz(s, "multiplication") && s.archeryComplete;
}

export function canEnterFinale(s: ProgressState): boolean {
  return s.stage === "world" && hasQuiz(s, "multiplication") && s.archeryComplete && isMemoryGardenComplete(s);
}

function at(s: ProgressState, stage: Stage): boolean {
  return s.stage === stage;
}

function finaleAt(s: ProgressState, step: FinaleStep): boolean {
  return s.stage === "finale" && s.finaleStep === step;
}

export function progressReducer(state: ProgressState, action: ProgressAction): ProgressState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;

    case "START_STORY":
      return at(state, "intro") ? { ...state, stage: "story" } : state;

    case "STORY_DONE":
      return at(state, "story") ? { ...state, stage: "code" } : state;

    case "SUBMIT_CODE":
      return at(state, "code") && isCodeCorrect(action.code)
        ? { ...state, stage: "unlocking" }
        : state;

    case "UNLOCK_DONE":
      return at(state, "unlocking") ? { ...state, stage: "welcome" } : state;

    case "ENTER_WORLD":
      return at(state, "welcome") ? { ...state, stage: "world" } : state;

    case "TUTORIAL_DONE":
      return state.tutorialDone ? state : { ...state, tutorialDone: true };

    case "COMPLETE_QUIZ": {
      if (!canTakeQuiz(state, action.quiz)) return state;
      if (quizzes[action.quiz].answer !== action.answer) return state;
      return { ...state, completedQuizzes: [...state.completedQuizzes, action.quiz] };
    }

    case "COMPLETE_ARCHERY":
      return state.stage === "world" && hasQuiz(state, "multiplication") && !state.archeryComplete
        ? { ...state, archeryComplete: true }
        : state;

    case "FIND_PHOTO":
      return canFindPhoto(state, action.photo)
        ? { ...state, foundPhotos: [...state.foundPhotos, action.photo] }
        : state;

    case "READ_LETTER":
      return canReadLetter(state) && !state.letterRead ? { ...state, letterRead: true } : state;

    case "ENTER_FINALE":
      return canEnterFinale(state) ? { ...state, stage: "finale", finaleStep: "curtain" } : state;

    case "OPEN_CURTAIN":
      return finaleAt(state, "curtain") ? { ...state, finaleStep: "opening" } : state;

    case "CURTAIN_OPENED":
      return finaleAt(state, "opening") ? { ...state, finaleStep: "wish" } : state;

    case "WISH_MADE":
      return finaleAt(state, "wish") ? { ...state, finaleStep: "blow" } : state;

    case "BLOW_CANDLE":
      return finaleAt(state, "blow") ? { ...state, finaleStep: "celebrating" } : state;

    case "CELEBRATION_DONE":
      return finaleAt(state, "celebrating") ? { ...state, finaleStep: "done" } : state;

    case "RESTART":
      return { ...initialProgress, soundOn: state.soundOn, easyMode: state.easyMode };

    case "SET_SOUND":
      return state.soundOn === action.on ? state : { ...state, soundOn: action.on };

    case "SET_EASY_MODE":
      return state.easyMode === action.on ? state : { ...state, easyMode: action.on };

    default:
      return state;
  }
}

/**
 * Ubah state yang sedang berada di tengah transisi menjadi checkpoint stabil
 * sebelum disimpan. Refresh di tengah animasi akan mendarat di sini.
 */
export function toCheckpoint(state: ProgressState): ProgressState {
  let next = state;
  if (next.stage === "unlocking") next = { ...next, stage: "welcome" };
  if (next.stage === "finale") {
    if (next.finaleStep === "opening") next = { ...next, finaleStep: "wish" };
    if (next.finaleStep === "celebrating") next = { ...next, finaleStep: "done" };
  }
  return next;
}

/** Apakah ada progres yang layak ditawarkan untuk dilanjutkan. */
export function hasMeaningfulProgress(state: ProgressState): boolean {
  return state.stage !== "intro";
}
