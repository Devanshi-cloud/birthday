"use client";

import { useEffect, useState } from "react";
import { preloadPhotos } from "@/lib/preload-photos";
import { welcome } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { GardenBackground } from "@/components/illustrations/GardenBackground";
import { GirlCharacter, NindyCharacter } from "@/components/illustrations/NindyCharacter";
import { PoemDialog } from "@/components/overlays/PoemDialog";
import { Sparkles } from "@/components/illustrations/Effects";

/** Sambutan Lemorin setelah gerbang terbuka. */
export function WelcomeScene({ onEnter }: { onEnter: () => void }) {
  const [poemOpen, setPoemOpen] = useState(false);
  useEffect(() => preloadPhotos(), []);
  return (
    <section className="anim-fade-in relative isolate flex min-h-dvh flex-col items-center justify-end overflow-x-hidden overflow-y-auto px-4 pb-[max(1.25rem,var(--safe-bottom))] pt-[max(4.25rem,var(--safe-top))]">
      <GardenBackground className="-z-10" />
      <Sparkles count={7} seed={42} className="-z-10" />
      <div className="flex min-h-[18dvh] flex-1 items-end justify-center gap-3">
        <NindyCharacter pose="celebrate" className="h-[min(26dvh,220px)] w-auto" />
        <GirlCharacter pose="celebrate" className="h-[min(26dvh,220px)] w-auto" />
      </div>
      <div className="story-panel anim-fade-up mt-3 flex w-full max-w-xl flex-col gap-2 rounded-[28px] px-5 py-4 text-center sm:px-8 sm:py-5">
        <h1 className="font-hand text-[1.9rem] leading-tight font-bold text-ink sm:text-4xl">{welcome.title}</h1>
        {welcome.lines.map((l) => (
          <p key={l} className="text-lg leading-relaxed text-ink">
            {l}
          </p>
        ))}
        <Button variant="secondary" onClick={() => setPoemOpen(true)} className="mx-auto mt-2 px-7 text-lg" data-testid="open-poem">
          {welcome.poemButton}
        </Button>
        <Button onClick={onEnter} className="mx-auto px-7 text-lg" data-testid="enter-world">
          {welcome.button}
        </Button>
      </div>
      {poemOpen && <PoemDialog onClose={() => setPoemOpen(false)} />}
    </section>
  );
}
