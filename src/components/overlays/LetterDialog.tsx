"use client";

import { useEffect, useState } from "react";
import { letter } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Envelope } from "@/components/illustrations/MemoryProps";

/**
 * Surat dari Arin. Amplop terbuka singkat; isi surat sudah ada di DOM sejak awal
 * (bisa langsung dibaca & di-scroll), tombol lanjut selalu terlihat di footer.
 */
export function LetterDialog({ mode, onClose }: { mode: "first" | "reread"; onClose: () => void }) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOpened(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <Dialog
      open
      onClose={onClose}
      title="A letter for Prashant"
      hideTitle
      size="md"
      footer={
        <Button onClick={onClose} data-autofocus data-testid="letter-close">
          {mode === "first" ? letter.saveButton : letter.closeButton}
        </Button>
      }
    >
      <div className="flex flex-col items-center">
        <Envelope open={opened} className="h-20 w-auto shrink-0" />
        <article
          className="anim-fade-up mt-3 w-full rounded-2xl bg-[repeating-linear-gradient(180deg,transparent_0,transparent_31px,rgb(169_143_221/0.22)_31px,rgb(169_143_221/0.22)_32px)] bg-white px-5 py-5 shadow-inner ring-1 ring-lilac-200 sm:px-7"
          style={{ animationDelay: "0.35s" }}
          data-testid="letter-body"
        >
          <p className="font-hand text-3xl font-bold text-ink">{letter.greeting}</p>
          {letter.paragraphs.map((p) => (
            <p key={p.slice(0, 24)} className="mt-4 text-[1.05rem] leading-8 text-ink">
              {p}
            </p>
          ))}
          <p className="font-hand mt-6 whitespace-pre-line text-2xl leading-snug text-lilac-500">{letter.signature}</p>
        </article>
      </div>
    </Dialog>
  );
}
