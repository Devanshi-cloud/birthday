import { C, line } from "./palette";

const PLANKS = 14;
const BRIDGE_W = 420;

function archY(t: number): number {
  return 128 - 22 * Math.sin(Math.PI * t);
}

/**
 * Jembatan kayu melengkung di atas sungai. viewBox 0 0 420 210.
 * Saat `open`, papan-papan turun satu per satu; saat tertutup ada palang proyek.
 */
export function Bridge({ open, className = "" }: { open: boolean; className?: string }) {
  const planks = Array.from({ length: PLANKS }, (_, i) => {
    const t = (i + 0.5) / PLANKS;
    const x = t * BRIDGE_W;
    const slope = (archY(t + 0.01) - archY(t - 0.01)) / (0.02 * BRIDGE_W);
    return { x, y: archY(t), angle: (Math.atan(slope) * 180) / Math.PI, i };
  });
  const rope = (offset: number) =>
    Array.from({ length: 21 }, (_, i) => {
      const t = i / 20;
      return `${i === 0 ? "M" : "L"}${(t * BRIDGE_W).toFixed(1)} ${(archY(t) - offset).toFixed(1)}`;
    }).join(" ");
  const posts = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${BRIDGE_W} 210`} className={`overflow-visible ${className} ${open ? "bridge-open" : ""}`} aria-hidden="true">
      {/* Sungai */}
      <path d={`M0 150 Q${BRIDGE_W / 2} 166 ${BRIDGE_W} 150 V210 H0Z`} fill={C.teal} />
      <path d={`M30 170 q20 -6 40 0 t40 0 M200 182 q20 -6 40 0 t40 0 M300 166 q16 -5 32 0`} fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
      {/* Tali penahan */}
      <path d={rope(46)} fill="none" stroke={C.woodDeep} strokeWidth="4" strokeLinecap="round" />
      {/* Tiang */}
      {posts.map((t) => (
        <rect key={t} x={t * BRIDGE_W - 6} y={archY(t) - 54} width="12" height="62" rx="4" fill={C.wood} {...line} />
      ))}
      {/* Papan */}
      {planks.map((p) => {
        const visible = open || p.i < 2 || p.i >= PLANKS - 2;
        return (
          <g key={p.i} transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}>
            <rect
              className="plank"
              x={-BRIDGE_W / PLANKS / 2 + 1}
              y={-7}
              width={BRIDGE_W / PLANKS - 2}
              height={14}
              rx={3}
              fill={p.i % 2 ? C.wood : "#e2b58b"}
              {...line}
              strokeWidth={2}
              style={{
                opacity: visible ? 1 : 0,
                animationDelay: open ? `${p.i * 0.06}s` : undefined,
              }}
            />
          </g>
        );
      })}
      <path d={rope(30)} fill="none" stroke={C.woodDeep} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {/* Palang proyek saat tertutup */}
      <g style={{ opacity: open ? 0 : 1, transition: "opacity 0.6s" }}>
        <rect x="10" y="70" width="92" height="14" rx="5" fill="#ffffff" {...line} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${20 + i * 22} 70 l10 14`} stroke={C.coral} strokeWidth="7" />
        ))}
        <rect x="10" y="70" width="92" height="14" rx="5" fill="none" {...line} />
        <rect x="16" y="84" width="6" height="40" fill={C.stoneDeep} {...line} strokeWidth="2" />
        <rect x="88" y="84" width="6" height="40" fill={C.stoneDeep} {...line} strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Papan proyek dengan cetak biru jalan & jembatan. viewBox 0 0 160 180. */
export function ProjectSign({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 180" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="80" cy="176" rx="64" ry="5" fill={C.ink} opacity="0.13" />
      <rect x="26" y="70" width="12" height="106" rx="4" fill={C.woodDeep} {...line} />
      <rect x="104" y="70" width="12" height="106" rx="4" fill={C.woodDeep} {...line} />
      <rect x="8" y="14" width="126" height="92" rx="12" fill={C.wood} {...line} />
      {/* Kertas cetak biru */}
      <rect x="20" y="24" width="102" height="72" rx="6" fill="#dcecff" {...line} strokeWidth="2" />
      <g stroke="#a9c6ee" strokeWidth="1">
        {[36, 48, 60, 72, 84].map((y) => (
          <path key={y} d={`M22 ${y} H120`} />
        ))}
        {[34, 50, 66, 82, 98, 114].map((x) => (
          <path key={x} d={`M${x} 26 V94`} />
        ))}
      </g>
      <path d="M28 76 H58 Q72 58 86 76 H114" fill="none" stroke="#4b6fb8" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 76 V84 M86 76 V84" stroke="#4b6fb8" strokeWidth="2.5" strokeLinecap="round" />
      <text x="71" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4b6fb8" fontFamily="inherit">
        120 m + 180 m
      </text>
      <circle cx="22" cy="24" r="4" fill={C.coral} {...line} strokeWidth="1.5" />
      <circle cx="120" cy="24" r="4" fill={C.coral} {...line} strokeWidth="1.5" />
      {/* Kerucut */}
      <g transform="translate(126 128)">
        <path d="M6 48 L18 4 L30 48Z" fill={C.peachDeep} {...line} />
        <path d="M11 30 H25" stroke="#ffffff" strokeWidth="5" />
        <rect x="0" y="44" width="36" height="7" rx="3" fill={C.peachDeep} {...line} />
      </g>
    </svg>
  );
}

/** Jalan setapak panjang (dunia eksplorasi). viewBox 0 0 W 120. */
export function WalkingPath({ width, className = "" }: { width: number; className?: string }) {
  const stones = Array.from({ length: Math.floor(width / 90) }, (_, i) => i * 90 + 30);
  return (
    <svg viewBox={`0 0 ${width} 120`} preserveAspectRatio="none" className={className} aria-hidden="true">
      <rect x="0" y="0" width={width} height="120" fill={C.leaf} />
      <path d={`M0 10 H${width} V54 H0Z`} fill={C.sand} />
      <path d={`M0 10 H${width}`} stroke={C.sandDeep} strokeWidth="3" />
      <path d={`M0 54 H${width}`} stroke={C.sandDeep} strokeWidth="3" />
      {stones.map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 ? 26 : 38} rx="14" ry="5" fill={C.creamDeep} />
      ))}
      <rect x="0" y="54" width={width} height="66" fill={C.leafDeep} opacity="0.35" />
    </svg>
  );
}
