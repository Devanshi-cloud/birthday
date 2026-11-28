"use client";

import { useState, type MouseEvent } from "react";
import { story, type StoryBeat } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";
import { Button } from "@/components/ui/Button";
import { TypewriterText } from "@/components/ui/TypewriterText";
import { BeachBackground } from "@/components/illustrations/BeachBackground";
import { Sparkles } from "@/components/illustrations/Effects";
import { Flower } from "@/components/illustrations/Flora";
import { AnimatedPadlock } from "@/components/illustrations/GateProps";
import { FriendCharacter, NindyCharacter } from "@/components/illustrations/NindyCharacter";
import { Bridge, ProjectSign } from "@/components/illustrations/PathProps";
import { C } from "@/components/illustrations/palette";

function StoryIllustration({ beat, index }: { beat: StoryBeat; index: number }) {
  switch (beat.kind) {
    case "grow":
      return (
        <div className="flex h-full items-end justify-center gap-1">
          <FriendCharacter color={C.peach} className="h-[38%] w-auto" />
          <NindyCharacter pose="idle" className="anim-grow-tall h-full w-auto" />
          <FriendCharacter color={C.seafoam} className="h-[36%] w-auto" />
        </div>
      );
    case "choice":
      return (
        <div className="relative flex h-full items-end justify-center">
          <NindyCharacter pose="idle" className="h-full w-auto" />
          <div className="anim-pop-in absolute right-[calc(50%-7.5rem)] top-[4%] rounded-2xl bg-white px-3 py-1.5 text-lg font-bold text-ink shadow-md sm:right-[calc(50%-9rem)]">
            Hm?
            <span className="absolute -bottom-2 left-4 size-4 rotate-45 bg-white" />
          </div>
        </div>
      );
    case "text":
      return index === 2 ? (
        <div className="flex h-full items-end justify-center gap-2">
          <NindyCharacter pose="idle" className="h-full w-auto" />
          <div className="flex h-[70%] flex-col justify-end">
            <ProjectSign className="h-[48%] w-auto" />
            <Bridge open className="h-[42%] w-auto" />
          </div>
        </div>
      ) : (
        <div className="relative flex h-full items-center justify-center">
          <div className="anim-glow absolute size-[min(60vw,260px)] rounded-full bg-[radial-gradient(circle,#fff6d8,#ffd87300_70%)]" />
          <Sparkles count={10} seed={3} />
          <div className="relative flex items-end gap-2">
            <Flower color="rose" className="h-20" />
            <Flower color="gold" className="h-28" />
            <Flower color="lilac" className="h-20" />
          </div>
        </div>
      );
    case "question":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3">
          <AnimatedPadlock glow className="anim-float h-[70%] w-auto" />
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="grid h-9 w-7 place-items-center rounded-lg bg-white/80 font-bold text-ink-soft ring-2 ring-lilac-300">
                ?
              </span>
            ))}
          </div>
        </div>
      );
  }
}

/** Cerita pembuka "Siapa pemilik kunci ini?" dalam potongan pendek. */
export function StoryScene({ onDone, reducedMotion }: { onDone: () => void; reducedMotion: boolean }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [restartStory, setRestartStory] = useState(false);
  const audio = useAudio();
  const beat = story.beats[index];
  const complete = revealed || reducedMotion;

  const next = () => {
    audio.play("click");
    if (beat.kind === "choice" && restartStory) {
      setIndex(0);
      setRevealed(false);
      setResponse(null);
      setRestartStory(false);
      return;
    }
    if (index >= story.beats.length - 1) {
      onDone();
      return;
    }
    setIndex(index + 1);
    setRevealed(false);
    setResponse(null);
    setRestartStory(false);
  };

  /** Tap pertama menyelesaikan teks; tap berikutnya melanjutkan (untuk beat tanpa pilihan). */
  const onPanelClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (!complete) {
      setRevealed(true);
      return;
    }
    if (beat.kind === "grow" || beat.kind === "text") next();
    if (beat.kind === "choice" && response) next();
  };

  const mainText = beat.kind === "question" ? beat.question : beat.text;

  return (
    <section className="relative isolate flex h-dvh min-h-[480px] flex-col items-center overflow-hidden px-4 pb-[max(0.75rem,var(--safe-bottom))] pt-[max(4rem,var(--safe-top))] sm:pt-[max(1rem,var(--safe-top))]">
      <BeachBackground time="day" className="-z-10" />
      <h1 className="font-hand shrink-0 text-center text-[2.1rem] leading-tight font-bold text-ink drop-shadow-[0_1px_0_#fff] sm:text-5xl [@media(max-height:720px)]:text-4xl">
        {story.title}
      </h1>

      <div className="flex min-h-0 w-full max-w-xl flex-1 items-end justify-center py-3" key={index}>
        <div className="h-full max-h-[320px] w-full">
          <StoryIllustration beat={beat} index={index} />
        </div>
      </div>

      <div
        className="story-panel scroll-panel max-h-[60dvh] w-full max-w-xl shrink-0 cursor-pointer rounded-[28px] px-5 py-4 sm:px-7"
        onClick={onPanelClick}
        data-testid="story-panel"
      >
        <p className="mb-1 text-xs font-bold tracking-widest text-ink-soft uppercase" aria-hidden="true">
          {index + 1} / {story.beats.length}
        </p>
        <TypewriterText
          key={index}
          text={mainText}
          complete={complete}
          onDone={() => setRevealed(true)}
          className="text-lg leading-relaxed text-ink"
        />

        {complete && beat.kind === "question" && (
          <p className="anim-fade-up mt-3 rounded-2xl bg-gold-200/60 px-4 py-3 font-semibold text-ink">{beat.instruction}</p>
        )}

        {complete && beat.kind === "choice" && (
          <div className="mt-3 flex flex-col gap-2" role="group" aria-label="Choose your answer">
            {!response &&
              beat.choices.map((c) => (
                <Button
                  key={c.label}
                  variant="secondary"
                  className="anim-fade-up justify-start text-left"
                  onClick={() => {
                    audio.play("click");
                    setResponse(c.response);
                    setRestartStory(Boolean(c.restart));
                  }}
                >
                  {c.label}
                </Button>
              ))}
            {response && (
              <p className="anim-pop-in rounded-2xl bg-seafoam-100 px-4 py-3 text-lg font-bold text-teal-700" role="status">
                {response}
              </p>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-3">
          {!complete ? (
            <button
              type="button"
              className="min-h-11 rounded-full px-3 text-sm font-semibold text-ink-soft underline underline-offset-4"
              onClick={() => setRevealed(true)}
            >
              Show all
            </button>
          ) : (
            <span />
          )}
          {complete && (beat.kind !== "choice" || response) && (
            <Button onClick={next} className="anim-fade-up" data-testid="story-next">
              {beat.kind === "choice" ? (restartStory ? "Start again" : beat.continueButton) : beat.button}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
