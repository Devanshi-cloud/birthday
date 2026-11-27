import { seededList } from "@/lib/random";
import { Cloud } from "./Flora";
import { OceanWaves } from "./OceanWaves";
import { C } from "./palette";

const STARS = seededList(28, 26, (r) => ({
  left: r() * 100,
  top: r() * 48,
  size: 2 + r() * 3,
  delay: r() * 3,
}));

/**
 * Latar pantai berlapis: langit (CSS gradient), bulan/matahari, laut, pasir.
 * `time` beralih malam → siang dengan crossfade.
 */
export function BeachBackground({ time, className = "" }: { time: "night" | "day"; className?: string }) {
  const day = time === "day";
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {/* Langit malam */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#070c22_0%,#111a3d_45%,#1b2654_100%)]" />
      {/* Langit siang: lilac → peach → cream, transisi pelan */}
      <div
        className="absolute inset-0 bg-[linear-gradient(180deg,#d9cdf3_0%,#fbd9c8_42%,#fff1dc_70%)] transition-opacity duration-[1800ms] ease-out"
        style={{ opacity: day ? 1 : 0 }}
      />

      {/* Bintang */}
      <div className="absolute inset-0 transition-opacity duration-[1500ms]" style={{ opacity: day ? 0 : 1 }}>
        {STARS.map((s, i) => (
          <span
            key={i}
            className="anim-twinkle absolute rounded-full bg-gold-200"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
        <div className="absolute right-[12%] top-[10%] size-16 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff8e0,#f3dba0)] shadow-[0_0_60px_20px_rgb(255_230_170/0.18)] sm:size-20" />
      </div>

      {/* Matahari sore */}
      <div
        className="absolute left-1/2 top-[30%] size-28 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fff6d8_0%,#ffd873_60%,#ffc89a_100%)] shadow-[0_0_80px_30px_rgb(255_216_115/0.35)] transition-opacity duration-[1800ms] sm:size-36"
        style={{ opacity: day ? 1 : 0 }}
      />
      {day && (
        <>
          <Cloud className="anim-cloud absolute left-[4%] top-[10%] w-32 sm:w-48" />
          <Cloud className="anim-cloud absolute right-[6%] top-[18%] w-24 opacity-80 sm:w-40" style={{ animationDelay: "-12s" }} />
        </>
      )}

      {/* Laut */}
      <div
        className="absolute inset-x-0 bottom-0 h-[46%] transition-colors duration-[1800ms]"
        style={{ background: day ? "linear-gradient(180deg,#9fdccb,#3ea198)" : "linear-gradient(180deg,#1b2654,#111a3d)" }}
      />
      <OceanWaves time={time} className="absolute inset-x-0 bottom-[14%] h-[34%] w-full" />

      {/* Pasir */}
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[18%] w-full">
        <path d="M0 22 Q100 4 200 16 T400 12 V60 H0Z" fill={day ? C.sand : "#2a3360"} className="transition-[fill] duration-[1800ms]" />
        <path d="M0 22 Q100 4 200 16 T400 12" fill="none" stroke="#ffffff" strokeOpacity={day ? 0.7 : 0.1} strokeWidth="2" />
        {day && (
          <g fill={C.sandDeep}>
            <circle cx="60" cy="40" r="2" />
            <circle cx="150" cy="48" r="1.6" />
            <circle cx="290" cy="38" r="2.2" />
            <circle cx="350" cy="50" r="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}
