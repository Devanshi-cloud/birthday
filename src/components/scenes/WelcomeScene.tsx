"use client";

import { useEffect } from "react";
import { preloadPhotos } from "@/lib/preload-photos";
import { welcome } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { GardenBackground } from "@/components/illustrations/GardenBackground";
import { NindyCharacter } from "@/components/illustrations/NindyCharacter";
import { Sparkles } from "@/components/illustrations/Effects";

/** Sambutan Lemorin setelah gerbang terbuka. */
export function WelcomeScene({ onEnter }: { onEnter: () => void }) {
  useEffect(() => preloadPhotos(), []);
  return (
    <section className="anim-fade-in relative isolate flex min-h-dvh flex-col items-center justify-end overflow-hidden px-4 pb-[max(1.25rem,var(--safe-bottom))] pt-[max(4.25rem,var(--safe-top))]">
      <GardenBackground className="-z-10" />
      <Sparkles count={7} seed={42} className="-z-10" />
      <div className="flex min-h-[28dvh] flex-1 items-end justify-center">
        <NindyCharacter pose="celebrate" className="h-[min(40dvh,300px)] w-auto" />
      </div>
      <div className="story-panel anim-fade-up mt-4 flex max-h-[48dvh] w-full max-w-xl flex-col gap-3 overflow-y-auto overscroll-contain rounded-[28px] px-6 py-6 text-center sm:px-8">
        <h1 className="font-hand text-[2.1rem] leading-tight font-bold text-ink sm:text-5xl">{welcome.title}</h1>
        <p className="whitespace-pre-line text-base leading-relaxed text-ink">{welcome.poem}</p>
        <p className="text-lg leading-relaxed font-semibold text-ink">{welcome.inspired}</p>
        <Button onClick={onEnter} className="mx-auto mt-2 shrink-0 px-7 text-lg" data-testid="enter-world">
          {welcome.button}
        </Button>
      </div>
    </section>
  );
}
