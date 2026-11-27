const PALETTES = {
  night: ["#1a2858", "#22356c", "#2c4682"],
  day: ["#8fd3c6", "#5dbdb0", "#3ea198"],
} as const;

/** Satu periode gelombang 1200 unit, digandakan agar bisa digeser tanpa sambungan. */
function wavePath(amp: number, base: number, period: number): string {
  let d = `M0 ${base}`;
  for (let x = 0; x < 2400; x += period) {
    d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`;
  }
  return `${d} V160 H0 Z`;
}

const LAYERS = [
  { amp: 7, base: 30, period: 200, dur: 26, opacity: 0.85 },
  { amp: 9, base: 62, period: 300, dur: 19, opacity: 0.9 },
  { amp: 11, base: 96, period: 400, dur: 14, opacity: 1 },
] as const;

/** Ombak lembut berlapis. Bergeser pelan; berhenti saat reduced motion. */
export function OceanWaves({ time = "day", className = "" }: { time?: "night" | "day"; className?: string }) {
  const colors = PALETTES[time];
  return (
    <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className={className} aria-hidden="true">
      {LAYERS.map((l, i) => (
        <g
          key={i}
          className="anim-drift"
          style={{ animationDuration: `${l.dur}s`, transformBox: "fill-box" }}
        >
          <path d={wavePath(l.amp, l.base, l.period)} fill={colors[i]} opacity={l.opacity} />
          <path
            d={wavePath(l.amp, l.base, l.period).split(" V")[0]}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={time === "night" ? 0.12 : 0.55}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
