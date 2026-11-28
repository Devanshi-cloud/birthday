"use client";

import { useState } from "react";
import { finalMessage } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { FlowerBloomRow } from "@/components/illustrations/Effects";

const STEP = 0.9; // detik antar baris

/**
 * Ucapan penutup tampil bertahap (fade), bisa ditampilkan semua sekaligus.
 * Saat "Stay Blessed baby!" muncul, bunga-bunga tumbuh di bawah layar.
 */
export function FinalMessage({
  onAlbum,
  onLetter,
  onRestart,
}: {
  onAlbum: () => void;
  onLetter: () => void;
  onRestart: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const lines = [finalMessage.opening, ...finalMessage.paragraphs];
  const loveDelay = (lines.length + 0.3) * STEP;
  const delay = (i: number) => ({ animationDelay: `${i * STEP}s` });

  return (
    <div className={`relative w-full ${showAll ? "show-all" : ""}`}>
      <article className="story-panel relative z-10 mx-auto flex w-full max-w-xl flex-col gap-4 rounded-[28px] px-6 py-7 sm:px-9" aria-labelledby="final-title" data-testid="final-message">
        <h2 id="final-title" className="reveal-line font-hand text-[2.3rem] leading-tight font-bold text-ink sm:text-5xl" style={delay(0)}>
          {finalMessage.opening}
        </h2>
        {finalMessage.paragraphs.map((p, i) => (
          <p key={p.slice(0, 20)} className="reveal-line text-lg leading-relaxed text-ink" style={delay(i + 1)}>
            {p}
          </p>
        ))}
        <p className="reveal-line font-hand text-4xl font-bold text-lilac-500" style={{ animationDelay: `${loveDelay}s` }}>
          {finalMessage.love}
        </p>
        <p className="reveal-line font-hand text-3xl text-ink" style={{ animationDelay: `${loveDelay + 0.6}s` }}>
          {finalMessage.signature}
        </p>

        {!showAll && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="min-h-11 self-start rounded-full px-3 text-sm font-semibold text-ink-soft underline underline-offset-4"
          >
            {finalMessage.showAll}
          </button>
        )}

        <div className="reveal-line mt-2 flex flex-wrap gap-3" style={{ animationDelay: `${loveDelay + 1}s` }}>
          <Button onClick={onAlbum} data-testid="final-album">
            {finalMessage.buttons.album}
          </Button>
          <Button variant="secondary" onClick={onLetter} data-testid="final-letter">
            {finalMessage.buttons.letter}
          </Button>
          <Button variant="ghost" onClick={onRestart} data-testid="final-restart">
            {finalMessage.buttons.restart}
          </Button>
        </div>
      </article>
      <FlowerBloomRow delay={loveDelay} className="pointer-events-none fixed inset-x-0 bottom-0 z-0 pb-[var(--safe-bottom)]" />
    </div>
  );
}
