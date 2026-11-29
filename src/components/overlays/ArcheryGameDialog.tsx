"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { C } from "@/components/illustrations/palette";

const TARGET_AIMS = [48, 67, 35, 58, 27] as const;
const MAX_SHOTS = 5;
const REQUIRED_HITS = 3;
const HIT_TOLERANCE = 5;

function rangeY(value: number) {
  return 48 + value * 0.92;
}

export function ArcheryGameDialog({ onComplete, onClose }: { onComplete: () => void; onClose: () => void }) {
  const [aim, setAim] = useState(50);
  const [shots, setShots] = useState(0);
  const [hits, setHits] = useState(0);
  const [phase, setPhase] = useState<"aiming" | "won" | "lost">("aiming");
  const [feedback, setFeedback] = useState("Line up your arrow with the gold center, then shoot.");
  const targetAim = TARGET_AIMS[Math.min(shots, TARGET_AIMS.length - 1)];
  const arrowY = rangeY(aim);
  const targetY = rangeY(targetAim);

  const shoot = () => {
    if (phase !== "aiming") return;
    const hit = Math.abs(aim - targetAim) <= HIT_TOLERANCE;
    const nextHits = hits + Number(hit);
    const nextShots = shots + 1;
    setShots(nextShots);
    setHits(nextHits);

    if (nextHits >= REQUIRED_HITS) {
      setPhase("won");
      setFeedback("Bullseye! You won three photo memories.");
    } else if (nextShots >= MAX_SHOTS) {
      setPhase("lost");
      setFeedback(`You landed ${nextHits} of ${REQUIRED_HITS} bullseyes. Give it another try.`);
    } else {
      setFeedback(hit ? "Bullseye! The next target is moving." : "Just off target. Adjust your aim for the next shot.");
    }
  };

  const tryAgain = () => {
    setAim(50);
    setShots(0);
    setHits(0);
    setPhase("aiming");
    setFeedback("Line up your arrow with the gold center, then shoot.");
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="The bow-and-arrow challenge"
      size="md"
      footer={
        phase === "won" ? (
          <Button onClick={onComplete} data-autofocus data-testid="archery-collect">
            Collect your photo memories
          </Button>
        ) : phase === "lost" ? (
          <Button onClick={tryAgain} data-autofocus data-testid="archery-retry">
            Try again
          </Button>
        ) : (
          <Button onClick={shoot} data-autofocus data-testid="archery-shoot">
            Shoot arrow
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-center leading-relaxed text-ink">
          Adjust your aim with the slider or arrow keys. Land three bullseyes in five arrows to win three special photos.
        </p>

        <div className="overflow-hidden rounded-2xl ring-2 ring-lilac-200">
          <svg viewBox="0 0 480 210" className="block w-full" aria-hidden="true">
            <rect width="480" height="210" fill={C.cream} />
            <path d="M0 168 Q110 144 210 165 T480 154 V210 H0Z" fill={C.seafoam} />
            <path d="M0 170 Q110 146 210 167 T480 156" fill="none" stroke={C.teal} strokeWidth="4" />
            <path d="M108 48 Q40 105 108 162" fill="none" stroke={C.woodDeep} strokeWidth="9" strokeLinecap="round" />
            <path d="M108 48 L108 162" fill="none" stroke={C.inkSoft} strokeWidth="2" />
            <line x1="117" y1="105" x2="344" y2={arrowY} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
            <path d={`M344 ${arrowY} l-13 -6 l3 7 l-3 7Z`} fill={C.woodDeep} />
            <path d="M129 105 l-12 -8 M129 105 l-12 8" stroke={C.coral} strokeWidth="3" strokeLinecap="round" />
            <line x1="370" y1={targetY + 42} x2="370" y2="188" stroke={C.woodDeep} strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="370" cy="190" rx="40" ry="5" fill={C.ink} opacity="0.14" />
            <circle cx="370" cy={targetY} r="42" fill={C.white} stroke={C.ink} strokeWidth="2.5" />
            <circle cx="370" cy={targetY} r="32" fill={C.coral} stroke={C.ink} strokeWidth="2" />
            <circle cx="370" cy={targetY} r="22" fill={C.white} stroke={C.ink} strokeWidth="2" />
            <circle cx="370" cy={targetY} r="12" fill={C.gold} stroke={C.ink} strokeWidth="2" />
            <circle cx="370" cy={targetY} r="4" fill={C.ink} />
          </svg>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold text-ink">
          <span>Arrows: {shots}/{MAX_SHOTS}</span>
          <span>Bullseyes: {hits}/{REQUIRED_HITS}</span>
        </div>

        {phase === "aiming" && (
          <div className="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-lilac-200">
            <label htmlFor="archery-aim" className="mb-2 block font-bold text-ink">
              Aim your arrow
            </label>
            <input
              id="archery-aim"
              type="range"
              min="0"
              max="100"
              step="1"
              value={aim}
              onChange={(event) => setAim(Number(event.currentTarget.value))}
              aria-valuetext={`Aim position ${aim} percent`}
              className="h-11 w-full cursor-pointer accent-teal-600"
              data-testid="archery-aim"
            />
            <div className="flex justify-between text-xs font-semibold text-ink-soft" aria-hidden="true">
              <span>Lower</span>
              <span>Higher</span>
            </div>
          </div>
        )}

        <p role="status" aria-live="polite" className="min-h-7 text-center font-semibold text-ink-soft" data-testid="archery-feedback">
          {feedback}
        </p>
      </div>
    </Dialog>
  );
}
