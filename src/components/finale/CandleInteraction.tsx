"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { stageContent } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";

const HOLD_SECONDS = 2;
const DECAY_SECONDS = 0.8;

/**
 * Tekan-tahan "Tiup lilin" ±2 detik. Progres ditulis ke CSS var --blow pada
 * `flameTarget` (api mengecil) tanpa state React per frame.
 * Dilepas lebih awal → progres turun halus. Selesai hanya sekali.
 * Alternatif sekali klik selalu tersedia.
 */
export function CandleInteraction({
  flameTarget,
  onBlown,
}: {
  flameTarget: RefObject<HTMLElement | null>;
  onBlown: () => void;
}) {
  const holding = useRef(false);
  const progress = useRef(0);
  const done = useRef(false);
  const barRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const audio = useAudio();

  const blowOut = () => {
    if (done.current) return;
    done.current = true;
    holding.current = false;
    audio.play("blow");
    onBlown();
  };
  const complete = useEffectEvent(blowOut);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let lastAria = -1;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (done.current) return;
      const p = progress.current;
      const next = holding.current
        ? Math.min(1, p + dt / HOLD_SECONDS)
        : Math.max(0, p - dt / DECAY_SECONDS);
      if (next === p) return;
      progress.current = next;
      flameTarget.current?.style.setProperty("--blow", next.toFixed(3));
      if (barRef.current) barRef.current.style.transform = `scaleX(${next.toFixed(3)})`;
      const pct = Math.round(next * 10) * 10;
      if (meterRef.current && pct !== lastAria) {
        meterRef.current.setAttribute("aria-valuenow", String(pct));
        lastAria = pct;
      }
      if (next >= 1) complete();
    };
    raf = requestAnimationFrame(tick);
    const stop = () => {
      holding.current = false;
    };
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [flameTarget]);

  const start = () => {
    if (!done.current) holding.current = true;
  };
  const stop = () => {
    holding.current = false;
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={meterRef}
        role="progressbar"
        aria-label="Candle-blowing progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="h-4 w-full max-w-xs overflow-hidden rounded-full bg-white ring-2 ring-lilac-200"
      >
        <div ref={barRef} className="h-full w-full origin-left bg-[linear-gradient(90deg,#ffd873,#f6a07f)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") stop();
        }}
        onBlur={stop}
        data-autofocus
        data-testid="blow-hold"
        className="min-h-16 w-full max-w-xs touch-none select-none rounded-full bg-gold-300 px-6 text-xl font-extrabold text-ink shadow-[0_5px_0_0_var(--color-gold-500)] transition active:translate-y-[3px] active:shadow-[0_2px_0_0_var(--color-gold-500)]"
      >
        {stageContent.holdButton} 🌬️
      </button>
      <p className="text-sm font-semibold text-ink-soft">{stageContent.holdHint}</p>
      <button
        type="button"
        onClick={blowOut}
        className="min-h-11 rounded-full px-4 text-sm font-bold text-ink-soft underline underline-offset-4"
        data-testid="blow-click"
      >
        {stageContent.clickAlternative}
      </button>
    </div>
  );
}
