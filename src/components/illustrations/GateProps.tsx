import { useId, type CSSProperties } from "react";
import { svgId } from "@/lib/random";
import { C, line } from "./palette";

function GoldGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fff1b8" />
      <stop offset="45%" stopColor="#ffd873" />
      <stop offset="100%" stopColor="#e0a72b" />
    </linearGradient>
  );
}

/** Gembok emas. `open` mengangkat & memutar gagangnya. viewBox 0 0 120 160. */
export function AnimatedPadlock({
  open = false,
  glow = false,
  className = "",
}: {
  open?: boolean;
  glow?: boolean;
  className?: string;
}) {
  const gid = svgId(useId(), "lock");
  return (
    <svg viewBox="0 0 120 160" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <GoldGradient id={gid} />
      </defs>
      {glow && <circle cx="60" cy="100" r="62" fill={C.gold} opacity="0.35" className="anim-glow" />}
      <g
        style={{
          transformBox: "view-box",
          transformOrigin: "30px 74px",
          transform: open ? "translateY(-18px) rotate(-28deg)" : "none",
          transition: "transform 0.7s cubic-bezier(0.3, 1.4, 0.5, 1)",
        }}
      >
        <path d="M30 78 V50 Q30 18 60 18 Q90 18 90 50 V78" fill="none" stroke={C.ink} strokeWidth="17" strokeLinecap="round" />
        <path d="M30 78 V50 Q30 18 60 18 Q90 18 90 50 V78" fill="none" stroke={C.goldDeep} strokeWidth="11" strokeLinecap="round" />
        <path d="M36 60 V50 Q36 26 58 24" fill="none" stroke="#fff1b8" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>
      <rect x="12" y="68" width="96" height="84" rx="20" fill={`url(#${gid})`} {...line} strokeWidth="3" />
      <path d="M24 82 Q40 74 60 76" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
      <circle cx="60" cy="104" r="10" fill={C.ink} />
      <path d="M55 108 L52 128 H68 L65 108Z" fill={C.ink} />
      {/* Hiasan hati kecil */}
      <path d="M90 134 q-4 -5 -8 -1 q-3 3 8 10 q11 -7 8 -10 q-4 -4 -8 1z" fill={C.rose} opacity="0.85" />
    </svg>
  );
}

/** Kunci emas. viewBox 0 0 140 56. */
export function GoldenKey({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const gid = svgId(useId(), "key");
  return (
    <svg viewBox="0 0 140 56" className={`overflow-visible ${className}`} style={style} aria-hidden="true">
      <defs>
        <GoldGradient id={gid} />
      </defs>
      <circle cx="28" cy="28" r="22" fill={`url(#${gid})`} {...line} />
      <path d="M28 38 q-12 -8 -8 -15 q4 -6 8 0 q4 -6 8 0 q4 7 -8 15z" fill={C.ink} />
      <rect x="48" y="23" width="80" height="11" rx="5" fill={`url(#${gid})`} {...line} />
      <path d="M100 33 v12 h8 v-6 h6 v6 h8 v-12" fill={`url(#${gid})`} {...line} />
      <path d="M54 26 H120" stroke="#fff1b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/**
 * Gerbang rahasia: dua pilar batu, lengkungan berbunga, dua lentera, dan dua daun pintu.
 * viewBox 0 0 260 280. Daun pintu berputar di engselnya saat `open`.
 */
export function SecretGate({
  open = false,
  showLock = true,
  className = "",
}: {
  open?: boolean;
  showLock?: boolean;
  className?: string;
}) {
  const uid = useId();
  const lightId = svgId(uid, "gate-light");
  const doorTransition = "transform 1.3s cubic-bezier(0.5, 0, 0.2, 1)";
  const bars = [66, 82, 98, 114];
  return (
    <svg viewBox="0 0 260 280" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={lightId} cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#fffbe8" />
          <stop offset="60%" stopColor="#ffe6a8" />
          <stop offset="100%" stopColor="#fbd0b4" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="272" rx="128" ry="8" fill={C.ink} opacity="0.12" />
      {/* Cahaya di balik gerbang */}
      <path d="M54 270 V108 Q130 50 206 108 V270Z" fill={`url(#${lightId})`} />
      {/* Lengkungan */}
      <path d="M34 86 Q130 -6 226 86" fill="none" stroke={C.ink} strokeWidth="20" strokeLinecap="round" />
      <path d="M34 86 Q130 -6 226 86" fill="none" stroke={C.stone} strokeWidth="14" strokeLinecap="round" />
      <path d="M46 70 Q90 32 130 36 Q172 32 214 70" fill="none" stroke={C.leafDeep} strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
      {[[70, 50, C.rose], [104, 37, C.gold], [130, 34, C.lilac], [160, 38, C.peach], [192, 52, C.rose]].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x as number} cy={y as number} r="6" fill={c as string} {...line} strokeWidth="1.8" />
          <circle cx={x as number} cy={y as number} r="2" fill={C.gold} />
        </g>
      ))}

      {/* Daun pintu kiri */}
      <g style={{ transformBox: "view-box", transformOrigin: "56px 200px", transform: open ? "scaleX(0.18)" : "none", transition: doorTransition }}>
        <path d="M56 270 V118 Q92 92 130 96 V270Z" fill={C.lilacPale} fillOpacity="0.35" {...line} />
        {bars.map((x) => (
          <path key={x} d={`M${x} 270 V${118 - (x - 56) * 0.45}`} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        ))}
        <path d="M56 190 H130" stroke={C.goldDeep} strokeWidth="4" />
        <circle cx="93" cy="190" r="7" fill={C.gold} {...line} strokeWidth="2" />
      </g>
      {/* Daun pintu kanan */}
      <g style={{ transformBox: "view-box", transformOrigin: "204px 200px", transform: open ? "scaleX(0.18)" : "none", transition: doorTransition }}>
        <path d="M204 270 V118 Q168 92 130 96 V270Z" fill={C.lilacPale} fillOpacity="0.35" {...line} />
        {bars.map((x) => (
          <path key={x} d={`M${260 - x} 270 V${118 - (x - 56) * 0.45}`} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        ))}
        <path d="M130 190 H204" stroke={C.goldDeep} strokeWidth="4" />
        <circle cx="167" cy="190" r="7" fill={C.gold} {...line} strokeWidth="2" />
      </g>

      {/* Pilar */}
      {[14, 206].map((x) => (
        <g key={x}>
          <rect x={x} y="78" width="40" height="194" rx="8" fill={C.stone} {...line} />
          <rect x={x - 6} y="66" width="52" height="18" rx="6" fill={C.stoneDeep} {...line} />
          <path d={`M${x + 10} 120 h20 M${x + 10} 180 h20 M${x + 10} 236 h20`} stroke={C.stoneDeep} strokeWidth="2.5" strokeLinecap="round" />
          {/* Lentera */}
          <path d={`M${x + 20} 66 V54`} stroke={C.ink} strokeWidth="2.5" />
          <rect x={x + 10} y="34" width="20" height="22" rx="6" fill={C.goldPale} {...line} strokeWidth="2" />
          <circle cx={x + 20} cy="45" r="14" fill={C.gold} opacity="0.35" className="anim-glow" />
          <circle cx={x + 20} cy="45" r="4" fill={C.gold} />
        </g>
      ))}

      {showLock && (
        <g
          style={{ transition: "opacity 0.6s", opacity: open ? 0 : 1 }}
          transform="translate(112 168) scale(0.3)"
        >
          <AnimatedPadlockInline />
        </g>
      )}
    </svg>
  );
}

/** Versi gembok tanpa elemen <svg> luar, untuk ditanam di dalam gerbang. */
function AnimatedPadlockInline() {
  return (
    <g>
      <path d="M30 78 V50 Q30 18 60 18 Q90 18 90 50 V78" fill="none" stroke={C.ink} strokeWidth="17" strokeLinecap="round" />
      <path d="M30 78 V50 Q30 18 60 18 Q90 18 90 50 V78" fill="none" stroke={C.goldDeep} strokeWidth="11" strokeLinecap="round" />
      <rect x="12" y="68" width="96" height="84" rx="20" fill={C.gold} stroke={C.ink} strokeWidth="6" />
      <circle cx="60" cy="104" r="10" fill={C.ink} />
      <path d="M55 108 L52 128 H68 L65 108Z" fill={C.ink} />
    </g>
  );
}
