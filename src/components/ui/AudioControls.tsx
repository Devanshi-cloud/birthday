"use client";

/** Tombol suara yang selalu terlihat di pojok kanan atas (di luar area kontrol gerak). */
export function AudioControls({ on, onToggle, dark }: { on: boolean; onToggle: () => void; dark: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? "Suara menyala. Tekan untuk mematikan" : "Suara mati. Tekan untuk menyalakan"}
      data-testid="sound-toggle"
      className={`fixed right-[max(0.75rem,var(--safe-right))] top-[max(0.5rem,var(--safe-top))] z-[45] grid size-11 place-items-center rounded-full shadow-md ring-2 transition ${
        dark ? "bg-navy-800/80 text-cream-100 ring-white/20" : "bg-white/95 text-ink ring-lilac-200"
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4Z" fill="currentColor" />
        {on ? (
          <path d="M16 9 Q18 12 16 15 M18.5 6.5 Q22.5 12 18.5 17.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
