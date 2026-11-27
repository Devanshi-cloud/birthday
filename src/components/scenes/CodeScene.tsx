"use client";

import { useState } from "react";
import { codeScreen } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";
import { BeachBackground } from "@/components/illustrations/BeachBackground";
import { AnimatedPadlock } from "@/components/illustrations/GateProps";
import { HintPanel } from "./HintPanel";
import { SecretCodeForm } from "./SecretCodeForm";
import { UnlockSequence } from "./UnlockSequence";

/** Layar kode rahasia + petunjuk. Saat `unlocking`, animasi buka gembok tampil di atasnya. */
export function CodeScene({
  unlocking,
  onSubmitCode,
  onUnlockDone,
  reducedMotion,
}: {
  unlocking: boolean;
  onSubmitCode: (code: string) => void;
  onUnlockDone: () => void;
  reducedMotion: boolean;
}) {
  const [shakeKey, setShakeKey] = useState(0);
  const audio = useAudio();

  return (
    <section className="relative isolate flex min-h-dvh flex-col items-center overflow-x-hidden px-4 pb-[max(2rem,var(--safe-bottom))] pt-[max(4.25rem,var(--safe-top))] lg:pt-6">
      <BeachBackground time="day" className="-z-10 fixed" />
      <div className="grid w-full max-w-md items-start gap-5 lg:max-w-5xl lg:grid-cols-2 lg:gap-10">
        <div className="flex flex-col items-center gap-4">
        <h1 className="font-hand text-center text-[2.3rem] leading-tight font-bold text-ink drop-shadow-[0_1px_0_#fff] sm:text-5xl">
          {codeScreen.title}
        </h1>
        <div key={shakeKey} className={shakeKey ? "anim-shake" : ""}>
          <AnimatedPadlock glow={unlocking} className="h-24 w-auto sm:h-32 [@media(max-height:720px)]:h-20" />
        </div>
        <p className="text-center font-semibold text-ink-soft">{codeScreen.format}</p>

        <div className="story-panel w-full rounded-[28px] px-4 py-6 sm:px-6">
          <SecretCodeForm
            locked={unlocking}
            onWrong={() => {
              audio.play("wrong");
              setShakeKey((k) => k + 1);
            }}
            onCorrect={(code) => {
              audio.play("correct");
              onSubmitCode(code);
            }}
          />
        </div>
        </div>

        <div className="lg:pt-16">
          <HintPanel />
        </div>
      </div>

      {unlocking && <UnlockSequence onDone={onUnlockDone} reducedMotion={reducedMotion} />}
    </section>
  );
}
