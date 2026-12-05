/**
 * Tipe-tipe inti untuk progres cerita.
 * Posisi karakter & frame animasi TIDAK masuk ke sini — hanya checkpoint cerita.
 */

export type Stage =
  | "intro" // pantai gelap → ombak → gerbang
  | "story" // cerita "Siapa pemilik kunci ini?"
  | "code" // kode enam digit
  | "unlocking" // transien: animasi buka gembok
  | "welcome" // sambutan Lemorin
  | "world" // eksplorasi
  | "finale"; // panggung ulang tahun

export type FinaleStep =
  | "curtain" // tirai tertutup
  | "opening" // transien: tirai sedang terbuka
  | "wish" // make a wish
  | "blow" // tiup lilin
  | "celebrating" // transien: lilin padam, confetti
  | "done"; // ucapan penutup

export type QuizId = "distance" | "multiplication";
export type PhotoId = "photo-1" | "photo-2" | "photo-3" | "photo-4" | "photo-5" | "photo-6";

export interface ProgressState {
  stage: Stage;
  finaleStep: FinaleStep;
  completedQuizzes: QuizId[];
  foundPhotos: PhotoId[];
  archeryComplete: boolean;
  letterRead: boolean;
  tutorialDone: boolean;
  soundOn: boolean;
  easyMode: boolean;
}

export interface SavedProgress extends ProgressState {
  version: number;
}

export type ProgressAction =
  | { type: "HYDRATE"; state: ProgressState }
  | { type: "START_STORY" }
  | { type: "STORY_DONE" }
  | { type: "SUBMIT_CODE"; code: string }
  | { type: "UNLOCK_DONE" }
  | { type: "ENTER_WORLD" }
  | { type: "TUTORIAL_DONE" }
  | { type: "COMPLETE_QUIZ"; quiz: QuizId; answer: number }
  | { type: "COMPLETE_ARCHERY" }
  | { type: "FIND_PHOTO"; photo: PhotoId }
  | { type: "READ_LETTER" }
  | { type: "ENTER_FINALE" }
  | { type: "OPEN_CURTAIN" }
  | { type: "CURTAIN_OPENED" }
  | { type: "WISH_MADE" }
  | { type: "BLOW_CANDLE" }
  | { type: "CELEBRATION_DONE" }
  | { type: "RESTART" }
  | { type: "SET_SOUND"; on: boolean }
  | { type: "SET_EASY_MODE"; on: boolean };
