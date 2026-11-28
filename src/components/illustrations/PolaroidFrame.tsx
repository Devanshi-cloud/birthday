"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { PhotoAsset } from "@/config/asset-manifest";
import { NindyCharacter } from "./NindyCharacter";
import { Flower } from "./Flora";

const PLACEHOLDER_BG = [
  "linear-gradient(160deg,#e1d4f6,#ffdcc8)",
  "linear-gradient(160deg,#bfeadb,#fff4de)",
  "linear-gradient(160deg,#ffdcc8,#ffecb0)",
  "linear-gradient(160deg,#c8b5ee,#bfeadb)",
] as const;

/** Ilustrasi pengganti saat foto belum tersedia atau gagal dimuat. */
function PhotoPlaceholder({ variant }: { variant: number }) {
  return (
    <div
      className="absolute inset-0 flex items-end justify-center overflow-hidden"
      style={{ background: PLACEHOLDER_BG[variant % PLACEHOLDER_BG.length] }}
      aria-hidden="true"
    >
      <div className="absolute left-1/2 top-[14%] size-[38%] -translate-x-1/2 rounded-full bg-white/55" />
      <Flower color="rose" className="absolute bottom-0 left-[8%] h-[30%]" />
      <Flower color="gold" className="absolute bottom-0 right-[10%] h-[24%]" />
      <NindyCharacter pose="idle" className="relative h-[88%] w-auto translate-y-[6%]" />
    </div>
  );
}

/** Foto asli dengan fallback ilustratif — tidak pernah menampilkan broken image. */
export function PhotoImage({
  asset,
  alt,
  variant = 0,
  sizes = "(max-width: 640px) 80vw, 420px",
  priority = false,
}: {
  asset: PhotoAsset;
  alt: string;
  variant?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <div className="relative h-full w-full overflow-hidden bg-lilac-100">
      {status !== "loaded" && <PhotoPlaceholder variant={variant} />}
      {status === "error" && <span className="sr-only-text">{alt} (ilustrasi pengganti)</span>}
      {status !== "error" && (
        <Image
          src={asset.src}
          alt={alt}
          fill
          sizes={sizes}
          // Foto sudah kecil (< 300 KB) & di-preload: disajikan langsung dari CDN tanpa
          // proses optimizer server, jadi tidak ada jeda transformasi di permintaan pertama.
          unoptimized
          priority={priority}
          loading={priority ? undefined : "eager"}
          className={`object-cover transition-opacity duration-200 ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </div>
  );
}

/** Bingkai polaroid. Foto diisi lewat children, caption tulisan tangan di bawah. */
export function PolaroidFrame({
  children,
  caption,
  rotate = -2,
  className = "",
}: {
  children: ReactNode;
  caption?: ReactNode;
  rotate?: number;
  className?: string;
}) {
  return (
    <figure
      className={`relative bg-white p-3 pb-4 shadow-[0_14px_30px_-12px_rgb(40_30_70/0.45)] ring-1 ring-ink/10 ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] bg-gold-200/80 shadow-sm"
      />
      <div className="aspect-[4/5] w-full overflow-hidden">{children}</div>
      {caption && (
        <figcaption className="font-hand px-1 pt-3 text-center text-xl leading-snug text-ink sm:text-2xl">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
