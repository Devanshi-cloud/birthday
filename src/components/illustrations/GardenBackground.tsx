import { Bush, Cloud, Flower, Tree, type FlowerColor } from "./Flora";
import { C } from "./palette";

const FG_FLOWERS: { left: number; color: FlowerColor; h: number }[] = [
  { left: 3, color: "rose", h: 54 },
  { left: 11, color: "gold", h: 44 },
  { left: 84, color: "lilac", h: 50 },
  { left: 92, color: "peach", h: 58 },
];

/**
 * Latar taman untuk adegan sambutan: langit, bukit berlapis (parallax statis),
 * pohon, dan bunga di foreground yang tidak menutupi area tengah.
 */
export function GardenBackground({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#d6ccf2_0%,#fbdccb_45%,#fff3df_75%)]" />
      <Cloud className="anim-cloud absolute left-[6%] top-[8%] w-36 sm:w-52" />
      <Cloud className="anim-cloud absolute right-[8%] top-[16%] w-28 opacity-80 sm:w-40" style={{ animationDelay: "-18s" }} />

      {/* Laut di kejauhan */}
      <div className="absolute inset-x-0 top-[52%] h-[8%] bg-[linear-gradient(180deg,#9fdccb,#5dbdb0)]" />

      {/* Bukit belakang & depan */}
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[50%] w-full">
        <path d="M0 60 Q60 20 130 50 T260 40 T400 50 V200 H0Z" fill="#bfe3c6" />
        <path d="M0 100 Q80 60 170 92 T400 80 V200 H0Z" fill="#a3d8b0" />
        <path d="M0 140 Q120 112 220 130 T400 124 V200 H0Z" fill={C.leaf} />
        <path d="M150 200 Q190 150 200 132 Q210 150 250 200Z" fill={C.sand} opacity="0.9" />
      </svg>

      <Tree variant={1} className="absolute bottom-[26%] left-[2%] w-24 sm:w-36" />
      <Tree variant={0} className="absolute bottom-[22%] right-[3%] w-28 sm:w-44" />
      <Bush className="absolute bottom-[8%] left-[18%] w-20 sm:w-28" />
      <Bush tone={1} className="absolute bottom-[10%] right-[20%] w-16 sm:w-24" />

      {FG_FLOWERS.map((f, i) => (
        <Flower
          key={i}
          color={f.color}
          className="anim-sway absolute bottom-0"
          style={{ left: `${f.left}%`, height: f.h, animationDelay: `${-i * 1.3}s` }}
        />
      ))}
    </div>
  );
}
