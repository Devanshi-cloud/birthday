/**
 * Tirai panggung dua sisi. Lipatan dibuat dengan CSS gradient (lihat .curtain-panel).
 * Saat `open`, panel bergeser ke kiri & kanan; reduced motion → memudar.
 */
export function Curtain({ open, reducedMotion }: { open: boolean; reducedMotion: boolean }) {
  const hidden = open && reducedMotion;
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-t-[40%_18%]" aria-hidden="true">
      <div
        className="curtain-panel absolute inset-y-0 left-0 w-[51%] rounded-br-[30%_8%]"
        style={{
          transform: open && !reducedMotion ? "translateX(-92%) scaleX(0.6)" : "none",
          transformOrigin: "left center",
          opacity: hidden ? 0 : 1,
        }}
      />
      <div
        className="curtain-panel absolute inset-y-0 right-0 w-[51%] rounded-bl-[30%_8%]"
        style={{
          transform: open && !reducedMotion ? "translateX(92%) scaleX(0.6)" : "none",
          transformOrigin: "right center",
          opacity: hidden ? 0 : 1,
        }}
      />
      <div className="curtain-valance absolute inset-x-0 top-0 h-[12%] min-h-8 shadow-[0_6px_14px_rgb(60_10_40/0.3)]" />
    </div>
  );
}
