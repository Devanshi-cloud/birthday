"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * Teks muncul bertahap. Tidak memaksa menunggu: `complete` langsung menampilkan semuanya.
 * Screen reader hanya membaca teks utuh (sekali), bukan per karakter.
 * Pasang `key={text}` dari pemanggil agar reset saat teks berganti.
 */
export function TypewriterText({
  text,
  complete,
  onDone,
  className = "",
  speedMs = 26,
}: {
  text: string;
  complete: boolean;
  onDone?: () => void;
  className?: string;
  speedMs?: number;
}) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const finish = useEffectEvent(() => onDone?.());

  useEffect(() => {
    if (complete) return;
    const id = window.setInterval(() => {
      countRef.current = Math.min(text.length, countRef.current + 2);
      setCount(countRef.current);
      if (countRef.current >= text.length) {
        window.clearInterval(id);
        finish();
      }
    }, speedMs);
    return () => window.clearInterval(id);
  }, [complete, text, speedMs]);

  const shown = complete ? text : text.slice(0, count);
  return (
    <p className={className}>
      <span className="sr-only-text">{text}</span>
      <span aria-hidden="true">
        {shown}
        {!complete && count < text.length && (
          <span className="invisible">{text.slice(count)}</span>
        )}
      </span>
    </p>
  );
}
