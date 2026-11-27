import type { CSSProperties, ReactNode } from "react";

/**
 * Pembungkus objek di dunia (dalam world unit). Hanya dekoratif:
 * aksi interaksi yang semantik ada di tombol kontrol, bukan di sini.
 */
export function WorldObject({
  x,
  baseline,
  width,
  height,
  glow = false,
  prompt,
  z = 10,
  className = "",
  children,
  style,
}: {
  x: number;
  baseline: number;
  width: number;
  height: number;
  glow?: boolean;
  /** Label aksi yang tampil saat karakter dekat. */
  prompt?: string | null;
  z?: number;
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`absolute ${className}`}
      style={{ left: x - width / 2, top: baseline - height, width, height, zIndex: z, ...style }}
      aria-hidden="true"
    >
      {glow && (
        <div
          className="anim-glow pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: Math.max(width, height) * 1.25,
            height: Math.max(width, height) * 1.25,
            background: "radial-gradient(circle, rgb(255 230 150 / 0.75) 0%, rgb(255 216 115 / 0.25) 45%, transparent 70%)",
          }}
        />
      )}
      <div className="relative h-full w-full">{children}</div>
      {glow && !prompt && (
        <svg viewBox="0 0 20 20" className="anim-twinkle absolute -top-6 left-1/2 size-7 -translate-x-1/2">
          <path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0Z" fill="#ffd873" stroke="#e0a72b" strokeWidth="1" />
        </svg>
      )}
      {prompt && (
        <div className="anim-pop-in absolute -top-14 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-[17px] font-extrabold text-ink shadow-[0_6px_16px_-6px_rgb(40_30_70/0.5)]">
          <kbd className="hidden rounded-md bg-lilac-100 px-2 py-0.5 font-sans text-sm text-lilac-500 sm:inline">E</kbd>
          {prompt}
          <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-white" />
        </div>
      )}
    </div>
  );
}
