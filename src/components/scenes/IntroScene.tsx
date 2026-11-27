"use client";

import { useEffect, useRef, useState } from "react";
import { intro } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";
import { Button } from "@/components/ui/Button";
import { BeachBackground } from "@/components/illustrations/BeachBackground";
import { SecretGate } from "@/components/illustrations/GateProps";
import { WaveTransition } from "./WaveTransition";

type Phase = "dark" | "wave" | "gate";

/** Pembukaan: pantai gelap → ombak menyapu → gerbang rahasia muncul. */
export function IntroScene({ onStart, reducedMotion }: { onStart: () => void; reducedMotion: boolean }) {
  const [phase, setPhase] = useState<Phase>("dark");
  const [waving, setWaving] = useState(false);
  const timers = useRef<number[]>([]);
  const audio = useAudio();

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const follow = () => {
    if (phase !== "dark") return;
    audio.play("click");
    audio.setAmbience("waves");
    setPhase("wave");
    setWaving(true);
    const reveal = reducedMotion ? 50 : 800;
    timers.current.push(window.setTimeout(() => setPhase("gate"), reveal));
    timers.current.push(window.setTimeout(() => setWaving(false), reducedMotion ? 60 : 1800));
  };

  const day = phase !== "dark";

  return (
    <section className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 pb-[max(2rem,var(--safe-bottom))] pt-[max(4.5rem,var(--safe-top))] text-center">
      <BeachBackground time={day ? "day" : "night"} className="-z-10" />
      <WaveTransition active={waving} reducedMotion={reducedMotion} />

      {phase === "dark" && (
        <div className="anim-fade-up flex max-w-md flex-col items-center gap-8">
          <p className="font-hand text-[2rem] leading-snug text-cream-100 drop-shadow sm:text-[2.6rem]">{intro.darkLine}</p>
          <Button variant="gold" onClick={follow} className="px-7 text-lg">
            {intro.followButton}
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path d="M3 14 q4.5 -5 9 0 t9 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </Button>
        </div>
      )}

      {phase === "gate" && (
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          <SecretGate className="anim-pop-in w-[min(62vw,300px)] max-h-[44dvh]" />
          <div className="story-panel flex flex-col items-center gap-3 rounded-[28px] px-6 py-5">
            {intro.gateLines.map((l, i) => (
              <p key={l} className="anim-fade-up text-lg font-semibold text-ink" style={{ animationDelay: `${0.3 + i * 0.5}s` }}>
                {l}
              </p>
            ))}
            <Button onClick={onStart} className="anim-fade-up mt-1" style={{ animationDelay: "1.2s" }} data-testid="start-story">
              {intro.gateButton}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
