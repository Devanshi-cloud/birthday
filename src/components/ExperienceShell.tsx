"use client";

import { useEffect, useReducer, useState, useSyncExternalStore } from "react";
import type { ProgressState } from "@/types/progress";
import {
  hasMeaningfulProgress,
  initialProgress,
  progressReducer,
} from "@/lib/progression/progress-machine";
import { clearProgress, loadProgress, saveProgress } from "@/lib/storage/progress-storage";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AudioProvider, useAudio } from "./AudioProvider";
import { AudioControls } from "./ui/AudioControls";
import { ResumeDialog } from "./overlays/SimpleDialogs";
import { IntroScene } from "./scenes/IntroScene";
import { StoryScene } from "./scenes/StoryScene";
import { CodeScene } from "./scenes/CodeScene";
import { WelcomeScene } from "./scenes/WelcomeScene";
import { WorldScene } from "./world/WorldScene";
import { BirthdayStageScene } from "./finale/BirthdayStageScene";

// Progres tersimpan dibaca sekali di client. Server (dan render hidrasi) melihat null.
let savedCache: { value: ProgressState | null } | null = null;
const readSaved = () => {
  if (!savedCache) savedCache = { value: loadProgress() };
  return savedCache.value;
};
const noopSubscribe = () => () => undefined;

/** Mengatur musik & ambience sesuai tahap (satu musik utama, crossfade di engine). */
function StageAudio({ state }: { state: ProgressState }) {
  const audio = useAudio();
  const { stage, finaleStep } = state;
  useEffect(() => {
    if (stage === "intro") {
      // Intro menyalakan ombaknya sendiri setelah tombol "Ikuti ombaknya" ditekan.
      audio.setMusic(null);
      audio.setAmbience(null);
      return;
    }
    const music =
      stage === "welcome" || stage === "world"
        ? "explore"
        : stage === "finale" && (finaleStep === "celebrating" || finaleStep === "done")
          ? "finale"
          : null;
    const ambience = stage === "finale" ? null : "waves";
    audio.setMusic(music);
    audio.setAmbience(ambience);
  }, [stage, finaleStep, audio]);
  return null;
}

/** Akar pengalaman: state machine progres, penyimpanan, resume, audio, dan pemilihan scene. */
export function ExperienceShell() {
  const [state, dispatch] = useReducer(progressReducer, initialProgress);
  const saved = useSyncExternalStore(noopSubscribe, readSaved, () => null);
  const [resumeDecided, setResumeDecided] = useState(false);
  const reducedMotion = useReducedMotion();
  const askResume = !resumeDecided && saved !== null && hasMeaningfulProgress(saved);

  // Simpan checkpoint setiap progres berubah (tidak menimpa data lama sebelum pengguna memilih).
  useEffect(() => {
    if (askResume) return;
    saveProgress(state);
  }, [state, askResume]);

  const restart = () => {
    clearProgress();
    dispatch({ type: "RESTART" });
    window.scrollTo({ top: 0 });
  };

  const scene = (() => {
    switch (state.stage) {
      case "intro":
        return <IntroScene onStart={() => dispatch({ type: "START_STORY" })} reducedMotion={reducedMotion} />;
      case "story":
        return <StoryScene onDone={() => dispatch({ type: "STORY_DONE" })} reducedMotion={reducedMotion} />;
      case "code":
      case "unlocking":
        return (
          <CodeScene
            unlocking={state.stage === "unlocking"}
            onSubmitCode={(code) => dispatch({ type: "SUBMIT_CODE", code })}
            onUnlockDone={() => dispatch({ type: "UNLOCK_DONE" })}
            reducedMotion={reducedMotion}
          />
        );
      case "welcome":
        return <WelcomeScene onEnter={() => dispatch({ type: "ENTER_WORLD" })} />;
      case "world":
        return <WorldScene progress={state} dispatch={dispatch} reducedMotion={reducedMotion} />;
      case "finale":
        return (
          <BirthdayStageScene
            progress={state}
            dispatch={(action) => (action.type === "RESTART" ? restart() : dispatch(action))}
            reducedMotion={reducedMotion}
          />
        );
    }
  })();

  return (
    <AudioProvider enabled={state.soundOn}>
      <StageAudio state={state} />
      <main className="min-h-dvh">
        {scene}
      </main>
      <AudioControls
        on={state.soundOn}
        dark={state.stage === "intro" || state.stage === "finale"}
        onToggle={() => dispatch({ type: "SET_SOUND", on: !state.soundOn })}
      />
      {askResume && saved && (
        <ResumeDialog
          onContinue={() => {
            dispatch({ type: "HYDRATE", state: saved });
            setResumeDecided(true);
          }}
          onRestart={() => {
            clearProgress();
            dispatch({ type: "RESTART" });
            setResumeDecided(true);
          }}
        />
      )}
    </AudioProvider>
  );
}
