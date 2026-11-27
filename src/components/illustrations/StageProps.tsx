import { useId } from "react";
import { svgId } from "@/lib/random";
import { C, line } from "./palette";

/** Api lilin. Ukurannya mengikuti CSS var --blow (0..1) dari elemen induk. */
export function CandleFlame({ lit }: { lit: boolean }) {
  return (
    <g>
      <g className="candle-flame" style={{ opacity: lit ? 1 : 0 }}>
        <g className="flicker">
          <ellipse cx="0" cy="-12" rx="11" ry="15" fill={C.gold} opacity="0.35" />
          <path d="M0 -26 Q9 -12 6 -4 Q3 2 0 2 Q-3 2 -6 -4 Q-9 -12 0 -26Z" fill="#ffb347" stroke={C.ink} strokeWidth="1.6" />
          <path d="M0 -16 Q4 -8 2.5 -3 Q0 0 -2.5 -3 Q-4 -8 0 -16Z" fill="#fff3c2" />
        </g>
      </g>
      {!lit && (
        <g>
          <path className="candle-smoke" d="M0 -4 q-6 -10 0 -18 q6 -8 0 -18" fill="none" stroke="#b9b2c9" strokeWidth="3" strokeLinecap="round" />
          <path
            className="candle-smoke"
            style={{ animationDelay: "0.35s" }}
            d="M2 -6 q6 -8 0 -16 q-6 -8 0 -16"
            fill="none"
            stroke="#cfc9dc"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

/** Kue ulang tahun dua tingkat dengan tiga lilin. viewBox 0 0 220 200. */
export function BirthdayCake({ lit = true, className = "" }: { lit?: boolean; className?: string }) {
  const candles = [80, 110, 140];
  return (
    <svg viewBox="0 0 220 200" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="110" cy="190" rx="100" ry="9" fill={C.ink} opacity="0.15" />
      {/* Piring */}
      <ellipse cx="110" cy="184" rx="100" ry="12" fill="#ffffff" {...line} />
      {/* Tingkat bawah */}
      <rect x="28" y="118" width="164" height="64" rx="16" fill={C.lilac} {...line} />
      <path d="M28 132 Q40 146 52 132 Q64 148 78 132 Q92 148 106 132 Q120 148 134 132 Q148 148 162 132 Q176 148 192 132 V128 Q192 118 180 118 H40 Q28 118 28 128Z" fill={C.cream} {...line} strokeWidth="2" />
      {[50, 90, 130, 170].map((x) => (
        <circle key={x} cx={x} cy="160" r="5" fill={C.rose} {...line} strokeWidth="1.6" />
      ))}
      {/* Tingkat atas */}
      <rect x="56" y="70" width="108" height="52" rx="14" fill={C.peach} {...line} />
      <path d="M56 84 Q66 96 76 84 Q86 98 96 84 Q106 98 116 84 Q126 98 136 84 Q146 98 156 84 Q160 92 164 84 V80 Q164 70 152 70 H68 Q56 70 56 80Z" fill="#ffffff" {...line} strokeWidth="2" />
      {/* Stroberi */}
      {[72, 148].map((x) => (
        <g key={x} transform={`translate(${x} 70)`}>
          <path d="M-7 -2 Q0 12 7 -2 Q0 -6 -7 -2Z" fill={C.coral} {...line} strokeWidth="1.6" />
          <path d="M-4 -4 L0 -8 L4 -4" fill={C.leaf} stroke={C.leafDeep} strokeWidth="1.4" />
        </g>
      ))}
      {/* Lilin */}
      {candles.map((x, i) => (
        <g key={x} transform={`translate(${x} 70)`}>
          <rect x="-5" y="-34" width="10" height="34" rx="3" fill={i === 1 ? C.teal : C.gold} {...line} strokeWidth="2" />
          <path d="M-5 -26 L5 -30 M-5 -16 L5 -20 M-5 -6 L5 -10" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
          <path d="M0 -34 V-38" stroke={C.ink} strokeWidth="2" />
          <g transform="translate(0 -38)">
            <CandleFlame lit={lit} />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Balon dengan tali. viewBox 0 0 60 140. */
export function Balloon({ color = C.rose, className = "", delay = 0 }: { color?: string; className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 60 140" className={`anim-balloon overflow-visible ${className}`} style={{ animationDelay: `${delay}s` }} aria-hidden="true">
      <path d="M30 70 Q24 96 32 116 Q38 130 30 140" fill="none" stroke={C.inkSoft} strokeWidth="1.8" />
      <path d="M30 4 Q56 4 56 34 Q56 58 30 70 Q4 58 4 34 Q4 4 30 4Z" fill={color} {...line} />
      <path d="M26 70 L34 70 L30 76Z" fill={color} {...line} strokeWidth="2" />
      <path d="M16 22 Q20 12 30 12" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Untaian bendera segitiga. viewBox 0 0 400 60. */
export function Bunting({ className = "" }: { className?: string }) {
  const colors = [C.rose, C.gold, C.teal, C.lilac, C.peach];
  const flags = Array.from({ length: 11 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 6 Q200 34 400 6" fill="none" stroke={C.ink} strokeWidth="2" />
      {flags.map((i) => {
        const x = 18 + i * 34;
        const t = x / 400;
        const y = 6 + 56 * t * (1 - t);
        return <path key={i} d={`M${x - 12} ${y} L${x + 12} ${y} L${x} ${y + 24}Z`} fill={colors[i % colors.length]} {...line} strokeWidth="1.6" />;
      })}
    </svg>
  );
}

/** Lampu-lampu kecil berjajar. viewBox 0 0 400 40. */
export function StringLights({ on, className = "" }: { on: boolean; className?: string }) {
  const bulbs = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 6 Q100 26 200 10 T400 8" fill="none" stroke={C.ink} strokeWidth="1.8" />
      {bulbs.map((i) => {
        const x = 14 + i * 28;
        const y = 12 + Math.sin(i * 0.9) * 5;
        return (
          <g key={i}>
            {on && <circle cx={x} cy={y + 8} r="7" fill={C.gold} opacity="0.4" />}
            <circle cx={x} cy={y + 8} r="4" fill={on ? "#ffe9a0" : "#d7cfe4"} stroke={C.ink} strokeWidth="1.4" style={{ transition: `fill 0.4s ${i * 0.06}s` }} />
          </g>
        );
      })}
    </svg>
  );
}

/** Panggung kayu (latar, lantai, lengkungan). viewBox 0 0 400 300. */
export function BirthdayStage({ lit, className = "" }: { lit: boolean; className?: string }) {
  const gid = svgId(useId(), "stage-glow");
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff2cf" stopOpacity={lit ? 1 : 0.2} />
          <stop offset="100%" stopColor="#f6c9b4" stopOpacity={lit ? 0.6 : 0.1} />
        </radialGradient>
      </defs>
      {/* Dinding belakang */}
      <path d="M30 260 V70 Q200 -10 370 70 V260Z" fill="#3a2f5c" />
      <path d="M30 260 V70 Q200 -10 370 70 V260Z" fill={`url(#${gid})`} style={{ transition: "opacity 1s" }} />
      {/* Lengkungan */}
      <path d="M22 262 V68 Q200 -18 378 68 V262" fill="none" stroke={C.ink} strokeWidth="18" strokeLinecap="round" />
      <path d="M22 262 V68 Q200 -18 378 68 V262" fill="none" stroke={C.gold} strokeWidth="11" strokeLinecap="round" />
      {/* Lantai panggung */}
      <path d="M6 256 H394 L384 296 H16Z" fill={C.woodDeep} {...line} />
      <path d="M6 256 H394 V266 H6Z" fill={C.wood} {...line} />
      {[60, 120, 180, 240, 300, 360].map((x) => (
        <path key={x} d={`M${x} 268 L${x - 4} 294`} stroke={C.ink} strokeWidth="1.6" opacity="0.4" />
      ))}
    </svg>
  );
}

/** Panggung tertutup tirai untuk ditampilkan di dunia eksplorasi. viewBox 0 0 260 300. */
export function ClosedStageMini({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 300" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="130" cy="296" rx="124" ry="7" fill={C.ink} opacity="0.14" />
      <path d="M18 270 V70 Q130 0 242 70 V270Z" fill="#c9567a" {...line} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${34 + i * 24} ${i === 0 || i === 8 ? 80 : 50} V268`} stroke="#a43e5e" strokeWidth="6" opacity="0.6" />
      ))}
      <path d="M130 46 V270" stroke={C.ink} strokeWidth="2.5" />
      <path d="M12 272 V64 Q130 -14 248 64 V272" fill="none" stroke={C.gold} strokeWidth="10" strokeLinecap="round" />
      <path d="M12 272 V64 Q130 -14 248 64 V272" fill="none" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M2 268 H258 L250 296 H10Z" fill={C.woodDeep} {...line} />
      <path d="M118 22 l12 -14 l12 14 l-12 14z" fill={C.gold} {...line} strokeWidth="2" />
    </svg>
  );
}
