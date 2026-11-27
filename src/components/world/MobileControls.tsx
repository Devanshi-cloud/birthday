"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { worldText } from "@/config/birthday-content";
import type { Direction } from "@/hooks/useWorldMovement";

function HoldButton({
  dir,
  onPress,
  onRelease,
  disabled,
}: {
  dir: Direction;
  onPress: (d: Direction) => void;
  onRelease: (d: Direction) => void;
  disabled: boolean;
}) {
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    onPress(dir);
  };
  const up = () => onRelease(dir);
  const key = (e: KeyboardEvent<HTMLButtonElement>, pressed: boolean) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    e.stopPropagation();
    if (pressed && !e.repeat) onPress(dir);
    if (!pressed) onRelease(dir);
  };
  return (
    <button
      type="button"
      aria-label={dir === "left" ? "Jalan ke kiri (tekan dan tahan)" : "Jalan ke kanan (tekan dan tahan)"}
      disabled={disabled}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => key(e, true)}
      onKeyUp={(e) => key(e, false)}
      onBlur={up}
      data-testid={`move-${dir}`}
      className="grid size-16 shrink-0 touch-none select-none place-items-center rounded-full bg-white text-ink shadow-[0_5px_0_0_var(--color-lilac-300)] ring-2 ring-lilac-200 transition active:translate-y-[3px] active:bg-lilac-100 active:shadow-[0_2px_0_0_var(--color-lilac-300)] disabled:opacity-50"
    >
      <svg viewBox="0 0 24 24" className="size-8" aria-hidden="true">
        <path
          d={dir === "left" ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

/**
 * Bilah kontrol di bawah viewport game (tidak menutupi karakter).
 * Mode normal: kiri/kanan tekan-tahan + tombol aksi kontekstual.
 * Navigasi mudah: "Ke lokasi berikutnya" + tombol aksi.
 */
export function MobileControls({
  easyMode,
  actionLabel,
  onAction,
  onPress,
  onRelease,
  onNext,
  disabled,
  showKeyboardHint,
}: {
  easyMode: boolean;
  actionLabel: string | null;
  onAction: () => void;
  onPress: (d: Direction) => void;
  onRelease: (d: Direction) => void;
  onNext: () => void;
  disabled: boolean;
  showKeyboardHint: boolean;
}) {
  const action = (
    <button
      type="button"
      onClick={onAction}
      disabled={!actionLabel || disabled}
      data-testid="world-action"
      className={`min-h-14 flex-1 rounded-full px-4 text-lg font-extrabold transition ${
        actionLabel
          ? "anim-pop-in bg-gold-300 text-ink shadow-[0_5px_0_0_var(--color-gold-500)] active:translate-y-[3px] active:shadow-[0_2px_0_0_var(--color-gold-500)]"
          : "bg-white/60 text-sm font-semibold text-ink-soft"
      }`}
    >
      {actionLabel ?? "Dekati sesuatu yang bercahaya ✨"}
    </button>
  );

  return (
    <div className="relative z-10 border-t-2 border-white/60 bg-cream-100/95 px-3 pb-[max(0.75rem,var(--safe-bottom))] pt-3">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        {easyMode ? (
          <>
            <button
              type="button"
              onClick={onNext}
              disabled={disabled}
              data-testid="world-next"
              className="min-h-14 flex-1 rounded-full bg-teal-600 px-4 text-base font-extrabold text-white shadow-[0_5px_0_0_var(--color-teal-700)] transition active:translate-y-[3px] active:shadow-[0_2px_0_0_var(--color-teal-700)] disabled:opacity-50"
            >
              {worldText.nextLocation} →
            </button>
            {action}
          </>
        ) : (
          <>
            <HoldButton dir="left" onPress={onPress} onRelease={onRelease} disabled={disabled} />
            {action}
            <HoldButton dir="right" onPress={onPress} onRelease={onRelease} disabled={disabled} />
          </>
        )}
      </div>
      {showKeyboardHint && !easyMode && (
        <p className="mt-2 text-center text-xs font-semibold text-ink-soft">
          Keyboard: ← → atau A / D untuk jalan · E atau Enter untuk aksi
        </p>
      )}
    </div>
  );
}
