"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { seededList } from "@/lib/random";
import { Flower, type FlowerColor } from "./Flora";
import { C } from "./palette";

/** Bintang empat sudut berkilau. Posisi deterministik dari seed. */
export function Sparkles({
  count = 8,
  seed = 7,
  className = "",
  color = C.gold,
}: {
  count?: number;
  seed?: number;
  className?: string;
  color?: string;
}) {
  const items = seededList(seed, count, (r) => ({
    left: 5 + r() * 90,
    top: 5 + r() * 90,
    size: 10 + r() * 14,
    delay: r() * 2.4,
  }));
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {items.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className="anim-twinkle absolute"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        >
          <path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0Z" fill={color} />
        </svg>
      ))}
    </div>
  );
}

const CONFETTI_COLORS = [C.rose, C.gold, C.teal, C.lilacDeep, C.peachDeep, "#ffffff"];

/** Confetti sekali jatuh, lalu dilepas dari DOM. */
export function Confetti({ count = 36, seed = 11, lifetimeMs = 4500 }: { count?: number; seed?: number; lifetimeMs?: number }) {
  const [alive, setAlive] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setAlive(false), lifetimeMs);
    return () => window.clearTimeout(id);
  }, [lifetimeMs]);
  return alive ? <ConfettiPieces count={count} seed={seed} /> : null;
}

/** Potongan confetti. Jumlah dibatasi agar ringan di mobile. */
function ConfettiPieces({ count, seed }: { count: number; seed: number }) {
  const pieces = seededList(seed, count, (r, i) => ({
    left: r() * 100,
    w: 6 + r() * 6,
    h: 10 + r() * 8,
    dx: (r() - 0.5) * 160,
    rot: 360 + r() * 540,
    dur: 2.4 + r() * 1.4,
    delay: r() * 0.6,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    round: r() > 0.7,
  }));
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.round ? p.w : p.h,
              background: p.color,
              borderRadius: p.round ? "50%" : 2,
              "--dx": `${p.dx}px`,
              "--rot": `${p.rot}deg`,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

const BLOOM: FlowerColor[] = ["rose", "gold", "lilac", "peach", "white", "rose", "gold", "peach", "lilac", "rose", "gold", "white"];

/** Bunga-bunga tumbuh di bagian bawah layar (penutup "Lovee sekebonnn"). */
export function FlowerBloomRow({ delay = 0, className = "" }: { delay?: number; className?: string }) {
  const items = seededList(5, BLOOM.length, (r, i) => ({
    color: BLOOM[i],
    h: 56 + r() * 46,
    offset: r() * 0.6,
  }));
  return (
    <div className={`pointer-events-none flex items-end justify-between px-1 ${className}`} aria-hidden="true">
      {items.map((f, i) => (
        <Flower
          key={i}
          color={f.color}
          className="anim-grow w-auto shrink-0"
          style={{ height: f.h, animationDelay: `${delay + f.offset + i * 0.08}s` }}
        />
      ))}
    </div>
  );
}
