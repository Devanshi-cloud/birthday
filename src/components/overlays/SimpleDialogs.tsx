"use client";

import type { ReactNode } from "react";
import { resume } from "@/config/birthday-content";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

/** Dialog percakapan singkat dengan karakter (mis. kepiting belum siap). */
export function SpeechDialog({
  title,
  speaker,
  lines,
  button = "Okay",
  onClose,
}: {
  title: string;
  speaker: ReactNode;
  lines: readonly string[];
  button?: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <Button onClick={onClose} data-autofocus>
          {button}
        </Button>
      }
    >
      <div className="flex items-end gap-3 py-2">
        <div className="shrink-0">{speaker}</div>
        <div className="flex flex-col gap-1.5">
          {lines.map((l) => (
            <p key={l} className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-ink shadow-sm">
              {l}
            </p>
          ))}
        </div>
      </div>
    </Dialog>
  );
}

/** Konfirmasi singkat sebelum aksi yang menghapus progres. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      open
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} data-autofocus>
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} data-testid="confirm-restart">
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="py-2 text-lg text-ink">{body}</p>
    </Dialog>
  );
}

/** Tawaran melanjutkan progres tersimpan. Harus memilih salah satu. */
export function ResumeDialog({ onContinue, onRestart }: { onContinue: () => void; onRestart: () => void }) {
  return (
    <Dialog
      open
      title={resume.title}
      size="sm"
      backdrop="dim"
      footer={
        <>
          <Button variant="secondary" onClick={onRestart} data-testid="resume-restart">
            {resume.restartButton}
          </Button>
          <Button onClick={onContinue} data-autofocus data-testid="resume-continue">
            {resume.continueButton}
          </Button>
        </>
      }
    >
      <p className="py-2 text-lg text-ink">{resume.body}</p>
    </Dialog>
  );
}
