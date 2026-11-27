import type { CSSProperties } from "react";
import { C, line } from "./palette";

const FLOWER_COLORS = {
  rose: [C.rose, C.roseDeep],
  peach: [C.peach, C.peachDeep],
  lilac: [C.lilac, C.lilacDeep],
  gold: [C.gold, C.goldDeep],
  white: ["#ffffff", C.stoneDeep],
} as const;

export type FlowerColor = keyof typeof FLOWER_COLORS;

/** Bunga storybook lima kelopak. viewBox 0 0 40 80. */
export function Flower({
  color = "rose",
  className = "",
  style,
}: {
  color?: FlowerColor;
  className?: string;
  style?: CSSProperties;
}) {
  const [petal, deep] = FLOWER_COLORS[color];
  return (
    <svg viewBox="0 0 40 80" className={className} style={style} aria-hidden="true">
      <path d="M20 78 Q18 56 20 32" fill="none" stroke={C.leafDeep} strokeWidth="3" strokeLinecap="round" />
      <path d="M19 60 Q8 54 6 44 Q16 46 19 56" fill={C.leaf} stroke={C.leafDeep} strokeWidth="1.8" />
      <path d="M21 52 Q32 46 34 38 Q24 40 21 48" fill={C.leaf} stroke={C.leafDeep} strokeWidth="1.8" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="20"
          cy="14"
          rx="6.5"
          ry="9"
          fill={petal}
          stroke={deep}
          strokeWidth="1.8"
          transform={`rotate(${a} 20 22)`}
        />
      ))}
      <circle cx="20" cy="22" r="5.5" fill={C.gold} stroke={C.goldDeep} strokeWidth="1.8" />
    </svg>
  );
}

/** Pohon bulat. viewBox 0 0 160 220. */
export function Tree({ variant = 0, className = "" }: { variant?: 0 | 1 | 2; className?: string }) {
  const tones = [
    [C.leaf, C.leafDeep],
    ["#a9dcb6", "#78bd8e"],
    [C.seafoam, C.teal],
  ][variant];
  return (
    <svg viewBox="0 0 160 220" className={className} aria-hidden="true">
      <ellipse cx="80" cy="214" rx="44" ry="6" fill={C.ink} opacity="0.12" />
      <path d="M70 214 Q74 170 72 130 L88 130 Q86 170 92 214 Z" fill={C.woodDeep} {...line} />
      <path d="M80 160 Q96 150 104 136" fill="none" {...line} stroke={C.woodDeep} strokeWidth="5" />
      <circle cx="56" cy="104" r="40" fill={tones[1]} {...line} />
      <circle cx="108" cy="100" r="40" fill={tones[1]} {...line} />
      <circle cx="80" cy="66" r="50" fill={tones[0]} {...line} />
      <circle cx="68" cy="56" r="10" fill="#ffffff" opacity="0.35" />
      <circle cx="104" cy="92" r="4" fill={C.rose} />
      <circle cx="58" cy="100" r="4" fill={C.rose} />
      <circle cx="90" cy="40" r="4" fill={C.rose} />
    </svg>
  );
}

/** Semak kecil. viewBox 0 0 120 60. */
export function Bush({ className = "", tone = 0 }: { className?: string; tone?: 0 | 1 }) {
  const fill = tone === 0 ? C.leaf : "#a9dcb6";
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden="true">
      <path
        d="M8 60 Q2 40 22 36 Q24 14 48 20 Q60 4 78 20 Q100 14 100 36 Q120 40 112 60 Z"
        fill={fill}
        {...line}
      />
      <path d="M30 40 Q40 34 50 40" fill="none" stroke={C.leafDeep} strokeWidth="2" strokeLinecap="round" />
      <path d="M70 34 Q80 28 90 34" fill="none" stroke={C.leafDeep} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Awan lembut. viewBox 0 0 200 80. */
export function Cloud({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 80" className={className} style={style} aria-hidden="true">
      <path
        d="M20 70 Q4 70 8 54 Q12 40 30 44 Q34 20 62 24 Q78 2 106 14 Q130 4 140 30 Q170 24 176 46 Q196 48 190 64 Q188 70 176 70 Z"
        fill="#ffffff"
        opacity="0.92"
      />
    </svg>
  );
}

/** Rumput kecil untuk foreground. viewBox 0 0 60 30. */
export function GrassTuft({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 30" className={className} style={style} aria-hidden="true">
      <path
        d="M4 30 Q10 10 14 30 Q18 4 24 30 Q30 8 34 30 Q40 2 46 30 Q50 14 56 30Z"
        fill={C.leafDeep}
        opacity="0.9"
      />
    </svg>
  );
}
