/**
 * PRNG deterministik (mulberry32). Dipakai untuk posisi dekorasi/confetti
 * agar hasil render server dan client selalu sama (tanpa hydration mismatch).
 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededList<T>(seed: number, count: number, make: (rand: () => number, i: number) => T): T[] {
  const rand = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => make(rand, i));
}

/** ID aman untuk atribut SVG (url(#id)) dari React useId. */
export function svgId(reactId: string, name: string): string {
  return `${name}-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
