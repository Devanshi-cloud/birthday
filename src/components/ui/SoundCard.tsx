"use client";

import { useEffect, useId, useRef, useState } from "react";
import { birthdaySong } from "@/config/asset-manifest";
import { useAudio } from "@/components/AudioProvider";

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4Z" fill="currentColor" />
      {on ? (
        <path d="M16 9 Q18 12 16 15 M18.5 6.5 Q22.5 12 18.5 17.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path d="M9 17 V6 L19 4 V15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="6.5" cy="17.5" rx="2.8" ry="2.3" fill="currentColor" />
      <ellipse cx="16.5" cy="15.5" rx="2.8" ry="2.3" fill="currentColor" />
    </svg>
  );
}

/**
 * Kartu "Suara & musik" di pojok kanan atas:
 * - saklar suara game (efek + musik + ombak),
 * - pemutar lagu Spotify pilihan Arin (baru dimuat setelah ditekan).
 * Kartu bisa ditutup tanpa menghentikan lagu; iframe tetap terpasang.
 */
export function SoundCard({ on, onToggle, dark }: { on: boolean; onToggle: () => void; dark: boolean }) {
  const [open, setOpen] = useState(false);
  const [songPlaying, setSongPlaying] = useState(false);
  const cardId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const audio = useAudio();

  useEffect(() => {
    audio.setExternalMusic(songPlaying);
  }, [songPlaying, audio]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      const card = cardRef.current;
      if (card && e.target instanceof Node && !card.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={cardRef}
      className="fixed right-[max(0.75rem,var(--safe-right))] top-[max(0.5rem,var(--safe-top))] z-[45] flex pointer-events-none flex-col items-end"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={cardId}
        aria-label={`Sound & music (${on ? "audio on" : "audio off"}${songPlaying ? ", Devanshi's song playing" : ""})`}
        data-testid="sound-card-toggle"
        className={`pointer-events-auto relative grid size-11 place-items-center rounded-full shadow-md ring-2 transition ${
          dark ? "bg-navy-800/80 text-cream-100 ring-white/20" : "bg-white/95 text-ink ring-lilac-200"
        }`}
      >
        {songPlaying ? <NoteIcon /> : <SpeakerIcon on={on} />}
        {songPlaying && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-[#1db954] ring-2 ring-white" />}
      </button>

      <div
        id={cardId}
        role="region"
        aria-label="Sound & music"
        aria-hidden={!open}
        className={`story-panel mt-2 w-[min(calc(100vw-1.5rem),340px)] origin-top-right rounded-3xl p-4 transition-[opacity,transform] duration-200 ${
          open ? "pointer-events-auto opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        <p className="font-hand text-2xl leading-none font-bold text-ink">Sound &amp; music</p>

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={on}
          data-testid="sound-toggle"
          className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-white px-3 text-left ring-2 ring-lilac-200"
        >
          <SpeakerIcon on={on} />
          <span className="flex-1">
            <span className="block font-bold text-ink">Game audio</span>
            <span className="block text-xs text-ink-soft">Effects, waves, and background music</span>
          </span>
          <span
            aria-hidden="true"
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-teal-500" : "bg-lilac-200"}`}
          >
            <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
          </span>
          <span className="sr-only-text">{on ? "on" : "off"}</span>
        </button>

        <div className="mt-3 rounded-2xl bg-white p-3 ring-2 ring-lilac-200">
          <p className="flex items-center gap-2 font-bold text-ink">
            <NoteIcon /> {birthdaySong.label}
          </p>
          <audio
            controls
            preload="none"
            src={birthdaySong.src}
            aria-label={birthdaySong.label}
            className="mt-2 w-full"
            onPlay={() => setSongPlaying(true)}
            onPause={() => setSongPlaying(false)}
            onEnded={() => setSongPlaying(false)}
          />
          <p className="mt-2 text-xs leading-snug text-ink-soft">
            A song from Devanshi, picked just for you. Game music pauses while it plays.
          </p>
        </div>
      </div>
    </div>
  );
}
