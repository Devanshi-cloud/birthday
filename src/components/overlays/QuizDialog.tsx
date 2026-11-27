"use client";

import { useState } from "react";
import type { QuizContent } from "@/config/birthday-content";
import { useAudio } from "@/components/AudioProvider";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CrabCharacter } from "@/components/illustrations/CrabCharacter";
import { C } from "@/components/illustrations/palette";

/** Ilustrasi dua ruas jalur dengan label jarak. */
function DistanceDiagram() {
  return (
    <svg viewBox="0 0 320 110" className="mx-auto w-full max-w-sm" aria-hidden="true">
      <path d="M20 70 Q90 40 150 66" fill="none" stroke={C.sandDeep} strokeWidth="14" strokeLinecap="round" />
      <path d="M150 66 Q230 92 300 60" fill="none" stroke={C.sandDeep} strokeWidth="14" strokeLinecap="round" />
      <path d="M20 70 Q90 40 150 66" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="8 8" />
      <path d="M150 66 Q230 92 300 60" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="8 8" />
      {[
        [20, 70, "Gerbang", C.lilac],
        [150, 66, "Jembatan", C.wood],
        [300, 60, "Taman hadiah", C.rose],
      ].map(([x, y, label, color]) => (
        <g key={label as string}>
          <circle cx={x as number} cy={y as number} r="9" fill={color as string} stroke={C.ink} strokeWidth="2.5" />
          <text x={x as number} y={(y as number) + 30} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>
            {label as string}
          </text>
        </g>
      ))}
      <g>
        <rect x="56" y="18" width="62" height="26" rx="13" fill={C.gold} stroke={C.ink} strokeWidth="2" />
        <text x="87" y="36" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink}>120 m</text>
        <rect x="196" y="20" width="62" height="26" rx="13" fill={C.gold} stroke={C.ink} strokeWidth="2" />
        <text x="227" y="38" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink}>180 m</text>
      </g>
    </svg>
  );
}

/** Satu komponen kuis untuk semua soal (jarak & perkalian). Tanpa timer, tanpa hukuman. */
export function QuizDialog({
  quiz,
  onCorrect,
  onClose,
}: {
  quiz: QuizContent;
  onCorrect: (answer: number) => void;
  onClose: () => void;
}) {
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const audio = useAudio();

  const answer = (option: number) => {
    if (solved) return;
    if (option === quiz.answer) {
      audio.play("correct");
      setSolved(true);
      onCorrect(option);
    } else {
      audio.play("wrong");
      setWrongAnswers((w) => (w.includes(option) ? w : [...w, option]));
    }
  };

  const label = (n: number) => (quiz.unit ? `${n} ${quiz.unit}` : String(n));

  return (
    <Dialog
      open
      onClose={onClose}
      title={quiz.title}
      footer={
        solved ? (
          <Button onClick={onClose} data-autofocus data-testid="quiz-continue">
            {quiz.successButton}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        {quiz.speaker === "crab" ? (
          <div className="flex items-end gap-3">
            <CrabCharacter mood={solved ? "happy" : "talk"} className="h-24 w-32 shrink-0" />
            <div className="flex flex-col gap-1.5">
              {quiz.intro.map((l) => (
                <p key={l} className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-ink shadow-sm">
                  {l}
                </p>
              ))}
            </div>
          </div>
        ) : (
          <DistanceDiagram />
        )}

        <p className="text-lg font-semibold leading-relaxed text-ink" id={`q-${quiz.id}`}>
          {quiz.question}
        </p>

        <div role="group" aria-labelledby={`q-${quiz.id}`} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {quiz.options.map((o, i) => {
            const isWrong = wrongAnswers.includes(o);
            const isRight = solved && o === quiz.answer;
            return (
              <button
                key={o}
                type="button"
                onClick={() => answer(o)}
                disabled={solved && !isRight}
                data-autofocus={i === 0 && !solved ? true : undefined}
                data-testid={`quiz-option-${o}`}
                aria-label={`${label(o)}${isWrong ? " — belum tepat" : ""}${isRight ? " — benar" : ""}`}
                className={`flex min-h-13 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-lg font-extrabold ring-2 transition ${
                  isRight
                    ? "bg-seafoam-100 text-teal-700 ring-teal-500"
                    : isWrong
                      ? "bg-peach-100 text-ink-soft line-through decoration-2 ring-peach-300"
                      : "bg-white text-ink ring-lilac-300 hover:bg-lilac-100"
                } disabled:opacity-60`}
              >
                {isRight && <span aria-hidden="true">✓</span>}
                {isWrong && <span aria-hidden="true">✗</span>}
                {label(o)}
              </button>
            );
          })}
        </div>

        <div role="status" aria-live="polite" className="flex flex-col gap-2">
          {!solved && wrongAnswers.length > 0 && (
            <p key={wrongAnswers.length} className="anim-fade-up rounded-2xl bg-peach-100 px-4 py-3 text-ink">
              <strong className="mr-1">Belum tepat.</strong>
              {quiz.wrong}
            </p>
          )}
          {!solved && wrongAnswers.length >= 2 && (
            <p className="anim-fade-up rounded-2xl bg-gold-200/70 px-4 py-3 font-semibold text-ink">{quiz.extraHelp}</p>
          )}
          {solved && (
            <div className="anim-pop-in rounded-2xl bg-seafoam-100 px-4 py-3 text-teal-700">
              {quiz.success.map((l, i) => (
                <p key={l} className={i === 0 ? "text-xl font-extrabold" : "font-semibold"}>
                  {i === 0 && <span aria-hidden="true">✓ </span>}
                  {l}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
