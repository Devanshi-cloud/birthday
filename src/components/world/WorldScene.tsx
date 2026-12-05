"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type Dispatch } from "react";
import { crabNotReady, quizzes, tutorial, worldText } from "@/config/birthday-content";
import { worldObjects, type WorldObjectId } from "@/config/world-layout";
import { useAudio } from "@/components/AudioProvider";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";
import { useWorldMovement, PLAYER_BOX } from "@/hooks/useWorldMovement";
import { memoryCount, hasQuiz } from "@/lib/progression/progress-machine";
import { preloadPhotos } from "@/lib/preload-photos";
import { getBarrierMessage, getInteraction, getObjective } from "@/lib/progression/world-logic";
import type { PhotoId, ProgressAction, ProgressState, QuizId } from "@/types/progress";
import { CrabCharacter } from "@/components/illustrations/CrabCharacter";
import { GirlCharacter, NindyCharacter } from "@/components/illustrations/NindyCharacter";
import { ArcheryGameDialog } from "@/components/overlays/ArcheryGameDialog";
import { LetterDialog } from "@/components/overlays/LetterDialog";
import { MemoryAlbum } from "@/components/overlays/MemoryAlbum";
import { PhotoReveal } from "@/components/overlays/PhotoReveal";
import { QuizDialog } from "@/components/overlays/QuizDialog";
import { SpeechDialog } from "@/components/overlays/SimpleDialogs";
import { Button } from "@/components/ui/Button";
import { MobileControls } from "./MobileControls";
import { LAYER_FACTORS, WorldLayers } from "./WorldLayers";

type ActiveDialog =
  | { kind: "quiz"; quiz: QuizId }
  | { kind: "archery" }
  | { kind: "photo"; photo: PhotoId }
  | { kind: "letter"; mode: "first" | "reread" }
  | { kind: "crab-not-ready" }
  | { kind: "album" }
  | null;

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
}

/** Dunia eksplorasi side-scrolling: gerak, interaksi, tujuan, dan dialog. */
export function WorldScene({
  progress,
  dispatch,
  reducedMotion,
}: {
  progress: ProgressState;
  dispatch: Dispatch<ProgressAction>;
  reducedMotion: boolean;
}) {
  const [dialog, setDialog] = useState<ActiveDialog>(null);
  const [archeryRewards, setArcheryRewards] = useState<PhotoId[]>([]);
  const [nearby, setNearby] = useState<WorldObjectId | null>(null);
  const [barrierHint, setBarrierHint] = useState<string | null>(null);
  const audio = useAudio();
  const coarse = useCoarsePointer();
  const objective = getObjective(progress);
  const paused = dialog !== null;

  const viewport = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const player = useRef<HTMLDivElement>(null);
  const playerPose = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLDivElement>(null);
  const hintTimer = useRef<number | null>(null);

  const elements = useMemo(
    () => ({ viewport, layers, layerFactors: LAYER_FACTORS, player, playerPose, indicator }),
    [],
  );

  const movement = useWorldMovement(elements, {
    progress,
    paused,
    targetId: objective.targetId,
    onNearbyChange: setNearby,
    onBarrierBump: () => {
      setBarrierHint(getBarrierMessage(progress));
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setBarrierHint(null), 2600);
    },
  });

  // Jika melanjutkan langsung ke dunia (resume), tetap preload foto.
  useEffect(() => preloadPhotos(), []);

  useEffect(
    () => () => {
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
    },
    [],
  );

  const interaction = nearby ? getInteraction(nearby, progress) : null;
  const actionLabel = nearby && interaction ? worldObjects[nearby].action : null;

  /** Buka interaksi objek terdekat. Dijaga agar tidak terpicu dua kali. */
  const interact = () => {
    if (dialog || !nearby) return;
    const it = getInteraction(nearby, progress);
    if (!it) return;
    movement.releaseAll();
    switch (it.kind) {
      case "quiz":
        audio.play("click");
        setDialog({ kind: "quiz", quiz: it.quiz });
        break;
      case "crab-not-ready":
        audio.play("click");
        setDialog({ kind: "crab-not-ready" });
        break;
      case "archery":
        audio.play("click");
        setDialog({ kind: "archery" });
        break;
      case "photo":
        audio.play("photo");
        dispatch({ type: "FIND_PHOTO", photo: it.photo });
        setDialog({ kind: "photo", photo: it.photo });
        break;
      case "letter":
        audio.play("letter");
        dispatch({ type: "READ_LETTER" });
        setDialog({ kind: "letter", mode: "first" });
        break;
      case "finale":
        audio.play("click");
        dispatch({ type: "ENTER_FINALE" });
        break;
    }
  };

  const onKey = useEffectEvent((e: KeyboardEvent, down: boolean) => {
    if (isTypingTarget(e.target)) return;
    if (document.querySelector("[data-dialog-root]")) return;
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") {
      e.preventDefault();
      if (down) movement.press("left");
      else movement.release("left");
    } else if (k === "arrowright" || k === "d") {
      e.preventDefault();
      if (down) movement.press("right");
      else movement.release("right");
    } else if (down && !e.repeat && (k === "e" || (k === "enter" && !(e.target instanceof HTMLButtonElement)))) {
      e.preventDefault();
      interact();
    }
  });

  useEffect(() => {
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, []);

  const goNext = () => {
    audio.play("click");
    movement.goTo(worldObjects[objective.targetId].x, reducedMotion);
  };

  const completeArchery = () => {
    const rewards: [PhotoId, PhotoId, PhotoId] = ["photo-4", "photo-5", "photo-6"];
    audio.play("correct");
    dispatch({ type: "COMPLETE_ARCHERY" });
    rewards.forEach((photo) => dispatch({ type: "FIND_PHOTO", photo }));
    setArcheryRewards(rewards.slice(1));
    setDialog({ kind: "photo", photo: rewards[0] });
  };

  const closePhoto = () => {
    const [nextReward, ...remaining] = archeryRewards;
    if (nextReward) {
      setArcheryRewards(remaining);
      setDialog({ kind: "photo", photo: nextReward });
      return;
    }
    setDialog(null);
  };

  const closeDialog = () => setDialog(null);
  const toggleEasy = () => dispatch({ type: "SET_EASY_MODE", on: !progress.easyMode });

  return (
    <section className="flex h-dvh flex-col overflow-hidden bg-cream-100" aria-label="Birthday adventure">
      {/* HUD atas — tidak menutupi area permainan */}
      <header className="relative z-10 flex items-center gap-2 bg-cream-100/95 py-2 pl-[max(0.75rem,var(--safe-left))] pr-[max(4rem,calc(var(--safe-right)+4rem))] pt-[max(0.5rem,var(--safe-top))]">
        <div className="min-w-0 flex-1" role="status" aria-live="polite">
          <p className="text-[11px] font-bold tracking-widest text-ink-soft uppercase">Your next stop</p>
          <p className="line-clamp-2 text-sm leading-tight font-extrabold text-ink sm:text-base" data-testid="objective">
            {objective.text}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDialog({ kind: "album" })}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 font-bold text-ink ring-2 ring-lilac-200"
          aria-label={`${worldText.album}, ${progress.foundPhotos.length} photos`}
          data-testid="open-album"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <rect x="3" y="5" width="18" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="9" cy="10" r="2" fill="currentColor" />
            <path d="M4 18 L10 13 L14 16 L17 13 L20 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">{worldText.album}</span>
          <span className="rounded-full bg-lilac-100 px-1.5 text-sm">{progress.foundPhotos.length}</span>
        </button>
        <button
          type="button"
          onClick={toggleEasy}
          aria-pressed={progress.easyMode}
          aria-label="Easy Navigation"
          className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold ring-2 ${
            progress.easyMode ? "bg-teal-600 text-white ring-teal-700" : "bg-white text-ink ring-lilac-200"
          }`}
          data-testid="toggle-easy"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d="M4 12 H18 M13 6 L19 12 L13 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sm:hidden">{progress.easyMode ? "Easy ✓" : "Easy"}</span>
          <span className="hidden sm:inline">{progress.easyMode ? "Easy Navigation: on" : "Easy Navigation"}</span>
        </button>
      </header>

      {/* Viewport game */}
      <div
        ref={viewport}
        className="relative flex-1 overflow-hidden bg-[linear-gradient(180deg,#d6ccf2_0%,#fbdccb_50%,#fff3df_80%)]"
        data-testid="world-viewport"
      >
        <WorldLayers
          progress={progress}
          nearby={paused ? null : nearby}
          layerRefs={layers}
          player={
            <div
              ref={player}
              className="absolute left-0 will-change-transform"
              style={{ top: PLAYER_BOX.groundY - PLAYER_BOX.height + 4, width: PLAYER_BOX.width, height: PLAYER_BOX.height, zIndex: 8 }}
              aria-hidden="true"
            >
              <div ref={playerPose} data-pose="idle" data-testid="player-pose" className="relative h-full w-full">
                <GirlCharacter className="absolute bottom-0 -left-20 h-[90%] w-auto" />
                <NindyCharacter className="absolute bottom-0 left-0 h-full w-full" />
              </div>
            </div>
          }
        />

        {/* Penanda arah tujuan saat di luar layar */}
        <div
          ref={indicator}
          data-dir="none"
          className="pointer-events-none absolute top-1/2 z-20 flex -translate-y-1/2 items-center gap-1 rounded-full bg-white/95 px-3 py-2 text-sm font-extrabold text-ink shadow-md data-[dir=left]:left-2 data-[dir=none]:hidden data-[dir=right]:right-2 data-[dir=left]:flex-row-reverse"
          aria-hidden="true"
        >
          <span>{worldObjects[objective.targetId].place}</span>
          <span className="text-lg text-teal-600">➜</span>
        </div>

        {/* Petunjuk teks */}
        <div className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center gap-2 px-3 ${progress.tutorialDone ? "top-2" : "top-48 sm:top-2"}`}>
          {objective.detail && !barrierHint && (
            <p className="max-w-md rounded-2xl bg-white/85 px-4 py-2 text-center text-sm font-semibold text-ink shadow-sm">
              {objective.detail}
            </p>
          )}
          {barrierHint && (
            <p role="status" className="anim-fade-up max-w-md rounded-2xl bg-peach-100 px-4 py-2 text-center text-sm font-bold text-ink shadow-sm">
              {barrierHint}
            </p>
          )}
        </div>

        {/* Tutorial gerak (tidak menghalangi gerak) */}
        {!progress.tutorialDone && !paused && (
          <div className="anim-fade-up absolute left-3 right-3 top-3 z-30 max-w-xs rounded-3xl bg-white/95 p-4 shadow-lg sm:right-auto" role="region" aria-label={tutorial.title}>
            <p className="font-hand text-2xl leading-none font-bold text-ink">{tutorial.title}</p>
            <p className="mt-1 text-sm text-ink">{coarse ? tutorial.touch : tutorial.keyboard}</p>
            <p className="mt-1 text-sm text-ink-soft">{tutorial.easy}</p>
            <Button className="mt-3 w-full" onClick={() => dispatch({ type: "TUTORIAL_DONE" })} data-testid="tutorial-done">
              {tutorial.button}
            </Button>
          </div>
        )}

        {/* Progres taman kenangan */}
        {hasQuiz(progress, "multiplication") && (
          <p className="absolute bottom-2 left-2 z-20 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink shadow-sm" data-testid="memory-progress">
            {worldText.memoryProgress(memoryCount(progress), 3)}
          </p>
        )}
      </div>

      <MobileControls
        easyMode={progress.easyMode}
        actionLabel={paused ? null : actionLabel}
        onAction={interact}
        onPress={movement.press}
        onRelease={movement.release}
        onNext={goNext}
        disabled={paused}
        showKeyboardHint={!coarse}
      />

      {dialog?.kind === "quiz" && (
        <QuizDialog
          quiz={quizzes[dialog.quiz]}
          onCorrect={(answer) => dispatch({ type: "COMPLETE_QUIZ", quiz: dialog.quiz, answer })}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "archery" && <ArcheryGameDialog onComplete={completeArchery} onClose={closeDialog} />}
      {dialog?.kind === "photo" && <PhotoReveal photoId={dialog.photo} onClose={closePhoto} />}
      {dialog?.kind === "letter" && <LetterDialog mode={dialog.mode} onClose={closeDialog} />}
      {dialog?.kind === "crab-not-ready" && (
        <SpeechDialog
          title="Path guardian"
          speaker={<CrabCharacter mood="talk" className="h-20 w-28" />}
          lines={crabNotReady}
          button="Okay, I’ll look around"
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "album" && (
        <MemoryAlbum
          foundPhotos={progress.foundPhotos}
          letterRead={progress.letterRead}
          onOpenLetter={() => setDialog({ kind: "letter", mode: "reread" })}
          onClose={closeDialog}
        />
      )}
    </section>
  );
}
