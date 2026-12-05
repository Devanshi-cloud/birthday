"use client";

import { poem } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export function PoemDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      open
      onClose={onClose}
      title={poem.title}
      size="md"
      footer={
        <Button onClick={onClose} data-autofocus data-testid="poem-close">
          Close poem
        </Button>
      }
    >
      <article className="rounded-2xl bg-white px-5 py-5 shadow-inner ring-1 ring-lilac-200 sm:px-7">
        <p className="whitespace-pre-line text-base leading-relaxed text-ink" data-testid="poem-body">
          {poem.text}
        </p>
      </article>
    </Dialog>
  );
}
