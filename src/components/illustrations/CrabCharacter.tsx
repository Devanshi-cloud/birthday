import { C, line } from "./palette";

export type CrabMood = "idle" | "talk" | "happy";

/** Kepiting penjaga jalan, lengkap dengan helm proyek kecil. */
export function CrabCharacter({ mood = "idle", className = "" }: { mood?: CrabMood; className?: string }) {
  return (
    <div data-crab={mood} className={className}>
      <svg viewBox="0 0 160 124" className="crab block h-full w-full overflow-visible" aria-hidden="true">
        <ellipse cx="80" cy="118" rx="46" ry="5" fill={C.ink} opacity="0.14" />
        <g className="body" style={{ transformBox: "view-box", transformOrigin: "80px 118px" }}>
          {/* Kaki */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M${54 - i * 6} ${92 + i * 4} q-14 ${6 + i * 2} -16 ${18 - i * 2}`} fill="none" {...line} stroke={C.coralDeep} strokeWidth="5" />
              <path d={`M${106 + i * 6} ${92 + i * 4} q14 ${6 + i * 2} 16 ${18 - i * 2}`} fill="none" {...line} stroke={C.coralDeep} strokeWidth="5" />
            </g>
          ))}
          {/* Mata bertangkai */}
          <g className="eye-stalk" style={{ transformOrigin: "66px 60px" }}>
            <path d="M66 60 L62 30" {...line} strokeWidth="4" stroke={C.coralDeep} />
            <circle cx="62" cy="26" r="10" fill={C.white} {...line} />
            <circle cx="64" cy="27" r="4.5" fill={C.ink} />
            <circle cx="65.5" cy="25.5" r="1.4" fill={C.white} />
          </g>
          <g className="eye-stalk" style={{ transformOrigin: "94px 60px", animationDelay: "-1.2s" }}>
            <path d="M94 60 L98 30" {...line} strokeWidth="4" stroke={C.coralDeep} />
            <circle cx="98" cy="26" r="10" fill={C.white} {...line} />
            <circle cx="100" cy="27" r="4.5" fill={C.ink} />
            <circle cx="101.5" cy="25.5" r="1.4" fill={C.white} />
          </g>
          {/* Badan */}
          <ellipse cx="80" cy="82" rx="46" ry="29" fill={C.coral} {...line} />
          <path d="M50 74 Q80 64 110 74" fill="none" stroke={C.peach} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          {/* Helm proyek */}
          <path d="M60 60 Q60 40 80 40 Q100 40 100 60 Z" fill={C.gold} {...line} />
          <path d="M54 61 H106" {...line} strokeWidth="5" stroke={C.goldDeep} />
          <path d="M80 41 V58" stroke={C.goldDeep} strokeWidth="2.5" />
          {/* Wajah */}
          <ellipse cx="62" cy="88" rx="6" ry="3.2" fill={C.blush} opacity="0.75" />
          <ellipse cx="98" cy="88" rx="6" ry="3.2" fill={C.blush} opacity="0.75" />
          <path d="M72 88 Q80 96 88 88" fill="none" {...line} />
          {/* Capit */}
          <g className="claw claw-left" style={{ transformOrigin: "38px 80px" }}>
            <path d="M38 80 Q26 74 22 62" fill="none" {...line} strokeWidth="6" stroke={C.coralDeep} />
            <path d="M24 64 Q4 60 8 40 Q12 30 24 34 L20 46 L30 44 Q34 58 24 64Z" fill={C.coral} {...line} />
          </g>
          <g transform="translate(160 0) scale(-1 1)">
            <g className="claw claw-right" style={{ transformOrigin: "38px 80px" }}>
              <path d="M38 80 Q26 74 22 62" fill="none" {...line} strokeWidth="6" stroke={C.coralDeep} />
              <path d="M24 64 Q4 60 8 40 Q12 30 24 34 L20 46 L30 44 Q34 58 24 64Z" fill={C.coral} {...line} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
