"use client";

import { useId, useState, type FormEvent } from "react";
import { codeScreen } from "@/config/birthday-content";
import { isCodeCorrect, sanitizeCode } from "@/lib/progression/progress-machine";
import { Button } from "@/components/ui/Button";

type Feedback = "wrong" | "incomplete" | null;

/**
 * Satu input semantik (mendukung paste, keyboard numerik, backspace normal)
 * yang ditampilkan sebagai enam slot. Kode diperlakukan sebagai string.
 */
export function SecretCodeForm({
  onCorrect,
  onWrong,
  locked,
}: {
  onCorrect: (code: string) => void;
  onWrong: () => void;
  /** true selama transisi: submit dinonaktifkan. */
  locked: boolean;
}) {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [focused, setFocused] = useState(false);
  const inputId = useId();
  const feedbackId = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (locked) return;
    const code = sanitizeCode(value);
    if (code.length < 6) {
      setFeedback("incomplete");
      return;
    }
    if (!isCodeCorrect(code)) {
      setFeedback("wrong");
      onWrong();
      return;
    }
    setFeedback(null);
    onCorrect(code);
  };

  return (
    <form onSubmit={submit} className="flex w-full flex-col items-center gap-4" noValidate>
      <label htmlFor={inputId} className="text-base font-bold text-ink">
        {codeScreen.label}
      </label>
      <div className="relative">
        <div className="flex gap-1.5 sm:gap-2.5" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => {
            const digit = value[i];
            const active = focused && !locked && (i === value.length || (i === 5 && value.length === 6));
            return (
              <span
                key={i}
                className={`relative grid h-14 w-11 place-items-center rounded-2xl bg-white text-2xl font-extrabold text-ink ring-2 transition-[box-shadow,background-color] duration-500 sm:h-16 sm:w-12 sm:text-3xl ${
                  locked
                    ? "bg-gold-200 ring-gold-400 shadow-[0_0_18px_4px_rgb(255_216_115/0.75)]"
                    : active
                      ? "ring-teal-500 ring-[3px]"
                      : digit
                        ? "ring-lilac-400"
                        : "ring-lilac-200"
                } ${i === 1 || i === 3 ? "mr-1.5 sm:mr-2.5" : ""}`}
              >
                {digit ?? ""}
                {active && !digit && <span className="absolute bottom-3 h-0.5 w-5 animate-pulse rounded bg-teal-500" />}
              </span>
            );
          })}
        </div>
        <input
          id={inputId}
          name="secret-code"
          data-testid="code-input"
          value={value}
          onChange={(e) => {
            setValue(sanitizeCode(e.target.value));
            if (feedback) setFeedback(null);
          }}
          onFocus={(e) => {
            setFocused(true);
            // Pastikan input tidak tertutup keyboard mobile.
            const el = e.currentTarget;
            window.setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 250);
          }}
          onBlur={() => setFocused(false)}
          onSelect={(e) => {
            // Slot visual selalu diisi dari kiri: kursor dikembalikan ke akhir
            // (kecuali saat pengguna memilih teks, mis. untuk paste ulang).
            const el = e.currentTarget;
            const end = el.value.length;
            if (el.selectionStart === el.selectionEnd && el.selectionStart !== end) el.setSelectionRange(end, end);
          }}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={6}
          readOnly={locked}
          aria-describedby={feedbackId}
          aria-invalid={feedback === "wrong" ? true : undefined}
          className="absolute inset-0 h-full w-full cursor-text rounded-2xl bg-transparent text-transparent caret-transparent opacity-[0.01] outline-none selection:bg-transparent"
        />
      </div>

      <div id={feedbackId} role="status" aria-live="polite" className="min-h-[3.25rem] text-center">
        {feedback === "wrong" && (
          <p className="anim-fade-up flex flex-col items-center gap-0.5 font-semibold text-peach-500">
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
                <circle cx="10" cy="10" r="9" fill="currentColor" />
                <path d="M10 5v6M10 14v.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              {codeScreen.wrong[0]}
            </span>
            <span className="text-ink-soft">{codeScreen.wrong[1]}</span>
          </p>
        )}
        {feedback === "incomplete" && <p className="font-semibold text-ink-soft">{codeScreen.incomplete}</p>}
      </div>

      <Button type="submit" variant="gold" disabled={locked} className="px-8 text-lg" data-testid="code-submit">
        {codeScreen.submit}
      </Button>
    </form>
  );
}
