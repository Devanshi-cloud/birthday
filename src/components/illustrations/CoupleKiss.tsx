import { GirlCharacter, NindyCharacter } from "./NindyCharacter";
import { C } from "./palette";

export function CoupleKiss({ className = "", reducedMotion = false }: { className?: string; reducedMotion?: boolean }) {
  return (
    <div
      className={`couple-kiss ${reducedMotion ? "couple-kiss--reduced" : ""} ${className}`}
      role="img"
      aria-label="Prashant and Devanshi share a gentle kiss"
    >
      <div className="couple-kiss__person couple-kiss__person--boy absolute bottom-0 left-[16%] h-full w-auto">
        <NindyCharacter pose="idle" facing="right" className="h-full w-auto" />
      </div>
      <div className="couple-kiss__person couple-kiss__person--girl absolute bottom-0 left-[36%] h-full w-auto">
        <GirlCharacter pose="idle" facing="left" className="h-full w-auto" />
      </div>
      <svg viewBox="0 0 24 24" className="couple-kiss__heart absolute left-1/2 top-[8%] size-7 -translate-x-1/2" aria-hidden="true">
        <path d="M12 21s-9-5.8-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.2-9 12-9 12Z" fill={C.rose} stroke={C.roseDeep} strokeWidth="1.5" />
      </svg>
    </div>
  );
}
