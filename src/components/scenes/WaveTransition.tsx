"use client";

/**
 * Ombak besar yang menyapu layar dari bawah ke atas sebagai transisi reveal.
 * Reduced motion → tidak dirender (pemanggil cukup crossfade).
 */
export function WaveTransition({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  if (!active || reducedMotion) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30"
      style={{ animation: "wave-sweep 1.7s cubic-bezier(0.55, 0, 0.35, 1) both" }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute -top-[59px] left-0 h-[60px] w-full">
        <path d="M0 60 V30 Q50 0 100 28 T200 26 T300 24 T400 28 V60Z" fill="#9fdccb" />
        <path d="M0 60 V42 Q60 18 120 40 T240 38 T400 40 V60Z" fill="#5dbdb0" />
        <path d="M0 42 Q60 18 120 40 T240 38 T400 40" fill="none" stroke="#ffffff" strokeWidth="3" strokeOpacity="0.8" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#5dbdb0_0%,#3ea198_60%,#2e817c_100%)]" />
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute -bottom-[59px] left-0 h-[60px] w-full rotate-180">
        <path d="M0 60 V30 Q50 0 100 28 T200 26 T300 24 T400 28 V60Z" fill="#2e817c" />
      </svg>
    </div>
  );
}
