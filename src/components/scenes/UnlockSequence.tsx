"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { codeScreen } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";
import { Sparkles } from "@/components/illustrations/Effects";
import { AnimatedPadlock, GoldenKey, SecretGate } from "@/components/illustrations/GateProps";

type Phase = "glow" | "key" | "turn" | "open" | "gate";

const TIMELINE: [Phase, number][] = [
  ["key", 700],
  ["turn", 1700],
  ["open", 2300],
  ["gate", 3100],
];
const TOTAL = 4500;
const REDUCED_TIMELINE: [Phase, number][] = [["open", 300], ["gate", 900]];
const REDUCED_TOTAL = 1800;

/**
 * Kunci emas melayang ke gembok → berputar → gembok terbuka → gerbang terbuka → kamera masuk.
 * Bisa dilewati kapan saja; `onDone` dijamin hanya terpanggil sekali.
 */
export function UnlockSequence({ onDone, reducedMotion }: { onDone: () => void; reducedMotion: boolean }) {
  const [phase, setPhase] = useState<Phase>("glow");
  const doneRef = useRef(false);
  const audio = useAudio();

  const end = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };
  const finish = useEffectEvent(end);
  const playSfx = useEffectEvent((p: Phase) => {
    if (p === "key") audio.play("key");
    if (p === "open") audio.play("unlock");
  });

  useEffect(() => {
    const timeline = reducedMotion ? REDUCED_TIMELINE : TIMELINE;
    const ids = timeline.map(([p, t]) =>
      window.setTimeout(() => {
        setPhase(p);
        playSfx(p);
      }, t),
    );
    ids.push(window.setTimeout(() => finish(), reducedMotion ? REDUCED_TOTAL : TOTAL));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [reducedMotion]);

  const order: Phase[] = ["glow", "key", "turn", "open", "gate"];
  const reached = (p: Phase) => order.indexOf(phase) >= order.indexOf(p);

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-navy-950/60 backdrop-blur-[2px] anim-fade-in" role="status" aria-live="polite">
      <p className="sr-only-text">{reached("open") ? "The lock is open. The gate is open." : "The golden key is unlocking the gate…"}</p>

      <div
        className="relative flex h-[min(70dvh,520px)] w-[min(92vw,460px)] items-center justify-center"
        style={
          reached("gate")
            ? reducedMotion
              ? { opacity: 0, transition: "opacity 0.8s ease 0.3s" }
              : { animation: "zoom-in 1.3s cubic-bezier(0.6,0,0.4,1) 0.4s both" }
            : undefined
        }
      >
        {/* Gerbang muncul di belakang setelah gembok terbuka */}
        <SecretGate
          open={reached("gate")}
          showLock={false}
          className={`absolute inset-x-0 bottom-0 mx-auto w-full transition-opacity duration-700 ${reached("open") ? "opacity-100" : "opacity-0"}`}
        />
        <div
          className="relative w-[46%] transition-[opacity,transform] duration-500"
          style={{
            opacity: reached("gate") ? 0 : 1,
            transform: reached("gate") ? "scale(0.8)" : undefined,
          }}
        >
          <AnimatedPadlock open={reached("open")} glow className="w-full" />
          {reached("key") && !reducedMotion && (
            <div className="absolute left-1/2 top-[64%] w-[58%] -translate-x-[6%] -translate-y-1/2">
              <div style={{ animation: "key-fly 1s cubic-bezier(0.3, 0.9, 0.4, 1) both" }}>
                <GoldenKey
                  className="w-full -rotate-90"
                  style={
                    reached("turn")
                      ? { animation: "key-turn 0.6s ease-in-out both", transformOrigin: "50% 50%" }
                      : undefined
                  }
                />
              </div>
            </div>
          )}
          {reached("open") && <Sparkles count={reducedMotion ? 0 : 9} seed={21} className="-inset-8" />}
        </div>
      </div>

      <button
        type="button"
        onClick={end}
        className="absolute bottom-[max(1.5rem,var(--safe-bottom))] right-[max(1.25rem,var(--safe-right))] min-h-11 rounded-full bg-white/90 px-5 font-bold text-ink shadow-md"
        data-testid="skip-unlock"
      >
        {codeScreen.skip}
      </button>
    </div>
  );
}
