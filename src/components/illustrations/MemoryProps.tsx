import { useId } from "react";
import { svgId } from "@/lib/random";
import { C, line } from "./palette";

/** Polaroid kecil yang terselip di objek dunia. */
function TinyPolaroid({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-13" y="-15" width="26" height="30" rx="2" fill="#ffffff" {...line} strokeWidth="2" />
      <rect x="-9" y="-11" width="18" height="16" fill={C.lilac} />
      <circle cx="-3" cy="-5" r="3" fill={C.gold} />
      <path d="M-9 5 L-2 -2 L3 3 L9 -3 V5Z" fill={C.teal} />
    </g>
  );
}

/** Botol kaca bercahaya berisi gulungan foto. viewBox 0 0 120 90. */
export function MemoryBottle({ glowing = true, className = "" }: { glowing?: boolean; className?: string }) {
  const gid = svgId(useId(), "glass");
  return (
    <svg viewBox="0 0 120 90" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6fbf5" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#9fdccb" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {glowing && <ellipse cx="60" cy="60" rx="58" ry="36" fill={C.gold} opacity="0.4" className="anim-glow" />}
      <ellipse cx="60" cy="84" rx="40" ry="5" fill={C.ink} opacity="0.13" />
      <g transform="rotate(-14 60 60)">
        <rect x="18" y="44" width="70" height="36" rx="16" fill={`url(#${gid})`} {...line} />
        <rect x="86" y="54" width="16" height="16" rx="4" fill={`url(#${gid})`} {...line} />
        <rect x="100" y="52" width="10" height="20" rx="3" fill={C.woodDeep} {...line} />
        {/* Gulungan foto */}
        <rect x="30" y="52" width="44" height="20" rx="8" fill={C.cream} stroke={C.peachDeep} strokeWidth="2" />
        <path d="M44 52 V72" stroke={C.coral} strokeWidth="3" />
        <path d="M26 52 Q34 48 46 49" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Amplop. Tutupnya berputar terbuka saat `open`. viewBox 0 0 200 140. */
export function Envelope({ open = false, className = "" }: { open?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={`overflow-visible ${className}`} aria-hidden="true">
      <rect x="10" y="30" width="180" height="104" rx="12" fill={C.peach} {...line} />
      {/* Kertas surat yang mengintip */}
      <rect
        x="26"
        y="20"
        width="148"
        height="90"
        rx="6"
        fill={C.cream}
        {...line}
        strokeWidth="2"
        style={{
          transformBox: "fill-box",
          transform: open ? "translateY(-26px)" : "translateY(16px)",
          transition: "transform 0.6s 0.25s ease-out",
        }}
      />
      <path d="M10 134 L100 70 L190 134" fill={C.peachDeep} {...line} />
      <path d="M10 40 L100 98 L190 40 V134 H10Z" fill={C.peach} {...line} opacity="0.96" />
      {/* Tutup amplop */}
      <path
        d="M10 36 Q10 30 18 30 H182 Q190 30 190 36 L100 96Z"
        fill={C.peachDeep}
        {...line}
        style={{
          transformBox: "view-box",
          transformOrigin: "100px 31px",
          transform: open ? "scaleY(-1)" : "none",
          transition: "transform 0.45s ease-in-out",
        }}
      />
      <g style={{ opacity: open ? 0 : 1, transition: "opacity 0.2s" }}>
        <circle cx="100" cy="88" r="13" fill={C.coral} {...line} />
        <path d="M100 94 q-7 -5 -4 -9 q2 -3 4 0 q2 -3 4 0 q3 4 -4 9z" fill="#ffffff" />
      </g>
    </svg>
  );
}

/** Kotak surat taman. Bendera naik jika ada surat. viewBox 0 0 110 170. */
export function Mailbox({ hasLetter = true, className = "" }: { hasLetter?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 110 170" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="50" cy="166" rx="34" ry="5" fill={C.ink} opacity="0.13" />
      <rect x="42" y="74" width="14" height="92" rx="4" fill={C.woodDeep} {...line} />
      <path d="M10 80 V42 Q10 16 40 16 H60 Q90 16 90 42 V80Z" fill={C.lilac} {...line} />
      <path d="M10 42 Q10 16 40 16 Q60 16 60 42 V80 H10Z" fill={C.lilacDeep} opacity="0.35" />
      <path d="M20 54 h28" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      {hasLetter && (
        <g transform="translate(26 30) rotate(-8)">
          <rect x="0" y="0" width="34" height="22" rx="3" fill={C.cream} {...line} strokeWidth="2" />
          <path d="M0 2 L17 13 L34 2" fill="none" {...line} strokeWidth="2" />
        </g>
      )}
      {/* Bendera */}
      <g
        style={{
          transformBox: "view-box",
          transformOrigin: "92px 64px",
          transform: hasLetter ? "rotate(0deg)" : "rotate(90deg)",
          transition: "transform 0.6s ease",
        }}
      >
        <path d="M92 64 V24" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M92 24 H108 V38 H92Z" fill={C.coral} {...line} strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Bangku taman, dengan polaroid terselip jika `hasPhoto`. viewBox 0 0 200 120. */
export function Bench({ hasPhoto = false, className = "" }: { hasPhoto?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 120" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="100" cy="116" rx="86" ry="5" fill={C.ink} opacity="0.13" />
      <rect x="26" y="70" width="10" height="46" rx="3" fill={C.ink} />
      <rect x="164" y="70" width="10" height="46" rx="3" fill={C.ink} />
      {[16, 34, 52].map((y) => (
        <rect key={y} x="18" y={y} width="164" height="12" rx="5" fill={C.wood} {...line} strokeWidth="2" />
      ))}
      <rect x="10" y="66" width="180" height="14" rx="5" fill={C.woodDeep} {...line} />
      {hasPhoto && <TinyPolaroid x={120} y={56} rotate={-12} />}
    </svg>
  );
}

/** Lampu taman bergaya lentera, dengan polaroid tergantung jika `hasPhoto`. viewBox 0 0 100 240. */
export function GardenLamp({ hasPhoto = false, className = "" }: { hasPhoto?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 240" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="50" cy="236" rx="26" ry="5" fill={C.ink} opacity="0.13" />
      <circle cx="50" cy="44" r="40" fill={C.gold} opacity="0.3" className="anim-glow" />
      <rect x="45" y="70" width="10" height="166" rx="4" fill={C.ink} />
      <path d="M30 236 Q50 220 70 236Z" fill={C.ink} />
      <path d="M30 30 L50 14 L70 30Z" fill={C.ink} />
      <rect x="32" y="30" width="36" height="40" rx="8" fill={C.goldPale} stroke={C.ink} strokeWidth="3" />
      <circle cx="50" cy="50" r="9" fill={C.gold} />
      <path d="M50 30 V70" stroke={C.ink} strokeWidth="2" />
      {hasPhoto && (
        <g>
          <path d="M55 92 L68 108" stroke={C.coral} strokeWidth="2" />
          <TinyPolaroid x={70} y={124} rotate={10} />
        </g>
      )}
    </svg>
  );
}
