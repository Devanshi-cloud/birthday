"use client";

import { useEffect, useRef, useState, type Dispatch } from "react";
import { finalMessage, stageContent } from "@/config/birthday-content";
import { photoAssets } from "@/config/asset-manifest";
import type { ProgressAction, ProgressState } from "@/types/progress";
import { useAudio } from "@/components/AudioProvider";
import { Button } from "@/components/ui/Button";
import { Curtain } from "@/components/illustrations/Curtain";
import { Confetti, Sparkles } from "@/components/illustrations/Effects";
import { CoupleKiss } from "@/components/illustrations/CoupleKiss";
import { PhotoImage } from "@/components/illustrations/PolaroidFrame";
import { Balloon, BirthdayCake, BirthdayStage, Bunting, StringLights } from "@/components/illustrations/StageProps";
import { C } from "@/components/illustrations/palette";
import { LetterDialog } from "@/components/overlays/LetterDialog";
import { preloadPhotos } from "@/lib/preload-photos";
import { MemoryAlbum } from "@/components/overlays/MemoryAlbum";
import { ConfirmDialog } from "@/components/overlays/SimpleDialogs";
import { CandleInteraction } from "./CandleInteraction";
import { FinalMessage } from "./FinalMessage";

type FinaleDialog = "album" | "letter" | "restart" | null;

/** Panggung kejutan: tirai → make a wish → tiup lilin → ucapan penutup. */
export function BirthdayStageScene({
  progress,
  dispatch,
  reducedMotion,
}: {
  progress: ProgressState;
  dispatch: Dispatch<ProgressAction>;
  reducedMotion: boolean;
}) {
  const step = progress.finaleStep;
  const stageRef = useRef<HTMLDivElement>(null);
  const [dialog, setDialog] = useState<FinaleDialog>(null);
  const audio = useAudio();

  useEffect(() => preloadPhotos(), []);

  const opened = step !== "curtain";
  const revealed = step !== "curtain" && step !== "opening";
  const candlesLit = step !== "celebrating" && step !== "done";

  // Tirai terbuka → lanjut ke make a wish.
  useEffect(() => {
    if (step !== "opening") return;
    const id = window.setTimeout(() => dispatch({ type: "CURTAIN_OPENED" }), reducedMotion ? 900 : 2600);
    return () => window.clearTimeout(id);
  }, [step, reducedMotion, dispatch]);

  // Lilin padam → perayaan singkat → ucapan.
  useEffect(() => {
    if (step !== "celebrating") return;
    audio.play("celebrate");
    const id = window.setTimeout(() => dispatch({ type: "CELEBRATION_DONE" }), reducedMotion ? 900 : 2200);
    return () => window.clearTimeout(id);
  }, [step, reducedMotion, dispatch, audio]);

  return (
    <section className="relative isolate flex min-h-dvh flex-col items-center gap-3 overflow-x-hidden px-4 pb-40 pt-[max(4.25rem,var(--safe-top))] sm:pt-[max(1rem,var(--safe-top))]">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_20%,#3a2f6b_0%,#1b2654_55%,#0a1029_100%)]" aria-hidden="true" />
      <Sparkles count={10} seed={77} className="fixed -z-10 opacity-70" color={C.goldPale} />

      {/* Judul tetap HTML, bukan bagian gambar */}
      <header className="min-h-[4.5rem] text-center" aria-live="polite">
        {revealed && (
          <>
            <h1 className="anim-pop-in font-hand text-[2.3rem] leading-tight font-bold text-gold-200 drop-shadow-[0_2px_0_rgb(0_0_0/0.3)] sm:text-6xl [@media(max-height:720px)]:text-5xl">
              {stageContent.headline}
            </h1>
            <p className="anim-fade-up mt-1 text-lg font-extrabold tracking-[0.25em] text-peach-200 uppercase" style={{ animationDelay: "0.4s" }}>
              {stageContent.date}
            </p>
          </>
        )}
      </header>

      {/* Panggung */}
      <div className="anim-camera-arrive w-[min(100%,calc(48dvh*1.333),44rem)]">
        <div ref={stageRef} className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[42%_20%]" data-testid="stage">
          <BirthdayStage lit={opened} className="absolute inset-0 h-full w-full" />
          <StringLights on={opened} className="absolute inset-x-[10%] top-[16%] h-[8%] w-[80%]" />
          {revealed && (
            <>
              <Bunting className="anim-fade-in absolute inset-x-[12%] top-[24%] h-[10%] w-[76%]" />
              <Balloon color={C.rose} className="anim-pop-in absolute left-[10%] top-[30%] h-[34%] w-auto" />
              <Balloon color={C.gold} delay={-1.5} className="anim-pop-in absolute left-[18%] top-[36%] h-[30%] w-auto" />
              <Balloon color={C.lilac} delay={-0.8} className="anim-pop-in absolute right-[10%] top-[30%] h-[34%] w-auto" />
              <Balloon color={C.teal} delay={-2.2} className="anim-pop-in absolute right-[18%] top-[38%] h-[28%] w-auto" />
              {/* Foto utama dalam bingkai */}
              <div className="anim-pop-in absolute left-1/2 top-[23%] w-[17%] -translate-x-1/2 rounded-md bg-gold-300 p-[1.2%] shadow-lg ring-2 ring-ink/60" style={{ animationDelay: "0.3s" }}>
                <div className="aspect-[4/5] overflow-hidden rounded-sm">
                  <PhotoImage asset={photoAssets.birthday} alt="Photo of Prashant" variant={3} sizes="200px" />
                </div>
              </div>
            </>
          )}
          {/* Kue & lilin */}
          <div className="absolute bottom-[6%] left-1/2 w-[34%] -translate-x-1/2">
            <BirthdayCake lit={candlesLit} className="w-full" />
          </div>
          {step === "done" && (
            <CoupleKiss
              reducedMotion={reducedMotion}
              className="anim-fade-in absolute bottom-[7%] left-[8%] h-[46%] w-[min(42%,250px)]"
            />
          )}
          <Curtain open={opened} reducedMotion={reducedMotion} />
        </div>
      </div>

      {/* Panel aksi per langkah */}
      <div className="flex w-full max-w-xl flex-col items-center" aria-live="polite">
        {step === "curtain" && (
          <div className="story-panel anim-fade-up flex w-full flex-col items-center gap-2 rounded-[28px] px-6 py-6 text-center">
            {stageContent.arriveLines.map((l) => (
              <p key={l} className="text-lg font-semibold text-ink">
                {l}
              </p>
            ))}
            <Button
              variant="gold"
              className="mt-2 px-7 text-lg"
              onClick={() => {
                audio.play("curtain");
                dispatch({ type: "OPEN_CURTAIN" });
              }}
              data-testid="open-curtain"
            >
              {stageContent.openButton}
            </Button>
          </div>
        )}

        {step === "opening" && (
          <button
            type="button"
            onClick={() => dispatch({ type: "CURTAIN_OPENED" })}
            className="min-h-11 rounded-full bg-white/90 px-5 font-bold text-ink"
            data-testid="skip-curtain"
          >
            Skip animation
          </button>
        )}

        {step === "wish" && (
          <div className="story-panel anim-fade-up flex w-full flex-col items-center gap-2 rounded-[28px] px-6 py-6 text-center">
            {stageContent.wishLines.map((l) => (
              <p key={l} className="text-lg font-semibold text-ink">
                {l}
              </p>
            ))}
            <Button className="mt-2" onClick={() => dispatch({ type: "WISH_MADE" })} data-testid="wish-ready">
              {stageContent.wishButton}
            </Button>
          </div>
        )}

        {step === "blow" && (
          <div className="story-panel anim-fade-up flex w-full flex-col items-center gap-3 rounded-[28px] px-6 py-6 text-center">
            <p className="font-hand text-3xl font-bold text-ink">{stageContent.blowLine}</p>
            <CandleInteraction flameTarget={stageRef} onBlown={() => dispatch({ type: "BLOW_CANDLE" })} />
          </div>
        )}

        {step === "celebrating" && (
          <p className="anim-pop-in font-hand text-4xl font-bold text-gold-200" role="status">
            Hooray! 🎉
          </p>
        )}

        {step === "done" && (
          <FinalMessage
            onAlbum={() => setDialog("album")}
            onLetter={() => setDialog("letter")}
            onRestart={() => setDialog("restart")}
          />
        )}
      </div>

      {step === "opening" && <Confetti key="open" count={24} seed={3} />}
      {(step === "celebrating" || step === "done") && <Confetti key="celebrate" count={40} seed={9} />}

      {dialog === "album" && (
        <MemoryAlbum
          foundPhotos={progress.foundPhotos}
          letterRead={progress.letterRead}
          includeBirthday
          onOpenLetter={() => setDialog("letter")}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "letter" && <LetterDialog mode="reread" onClose={() => setDialog(null)} />}
      {dialog === "restart" && (
        <ConfirmDialog
          title={finalMessage.restartConfirm.title}
          body={finalMessage.restartConfirm.body}
          confirmLabel={finalMessage.restartConfirm.confirm}
          cancelLabel={finalMessage.restartConfirm.cancel}
          onCancel={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            dispatch({ type: "RESTART" });
          }}
        />
      )}
    </section>
  );
}
