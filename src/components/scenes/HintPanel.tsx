"use client";

import { useState } from "react";
import { codeScreen, hints } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";

type HintState = "closed" | "open" | "revealed";

/** Tiga petunjuk: buka petunjuk → (opsional) tunjukkan angkanya. */
export function HintPanel() {
  const [states, setStates] = useState<Record<string, HintState>>({});
  const audio = useAudio();

  const set = (id: string, s: HintState) => {
    audio.play("hint");
    setStates((prev) => ({ ...prev, [id]: s }));
  };

  return (
    <section aria-labelledby="hints-title" className="w-full">
      <h2 id="hints-title" className="font-hand mb-2 text-center text-3xl font-bold text-ink">
        {codeScreen.hintsTitle}
      </h2>
      <ol className="flex flex-col gap-2.5">
        {hints.map((h, i) => {
          const s = states[h.id] ?? "closed";
          return (
            <li key={h.id} className="rounded-3xl bg-white/80 px-4 py-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-ink">
                  Petunjuk {i + 1}
                  <span className="ml-2 rounded-full bg-lilac-100 px-2.5 py-0.5 text-sm font-semibold text-lilac-500">
                    {h.position}
                  </span>
                </p>
                {s === "closed" && (
                  <button
                    type="button"
                    onClick={() => set(h.id, "open")}
                    aria-expanded={false}
                    className="min-h-11 rounded-full bg-seafoam-100 px-4 font-semibold text-teal-700 transition hover:bg-seafoam-200"
                    data-testid={`hint-open-${i}`}
                  >
                    Buka petunjuk
                  </button>
                )}
              </div>
              {s !== "closed" && (
                <div className="anim-fade-up mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex-1 text-ink">{h.text}</p>
                  {s === "open" ? (
                    <button
                      type="button"
                      onClick={() => set(h.id, "revealed")}
                      className="min-h-11 rounded-full px-4 font-semibold text-ink-soft underline underline-offset-4"
                      data-testid={`hint-reveal-${i}`}
                    >
                      Tunjukkan angkanya
                    </button>
                  ) : (
                    <span
                      className="anim-pop-in rounded-2xl bg-gold-200 px-4 py-1.5 text-2xl font-extrabold tracking-[0.2em] text-ink"
                      aria-label={`Angka ${h.position.toLowerCase()}: ${h.reveal.split("").join(" ")}`}
                      data-testid={`hint-value-${i}`}
                    >
                      {h.reveal}
                    </span>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
