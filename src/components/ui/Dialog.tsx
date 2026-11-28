"use client";

import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  open: boolean;
  /** Jika diisi, Escape & tombol tutup memanggil ini. */
  onClose?: () => void;
  title: ReactNode;
  /** Sembunyikan judul secara visual (tetap dibaca screen reader). */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** Tampilan latar: dunia tetap terlihat samar di belakang. */
  backdrop?: "soft" | "dim";
  panelClassName?: string;
  closeLabel?: string;
}

const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" } as const;

/**
 * Modal yang dapat diakses: fokus dipindah ke dalam, Tab terkunci di dalam,
 * Escape menutup, dan fokus dikembalikan ke elemen sebelumnya saat ditutup.
 * Konten panjang di-scroll di dalam panel; footer tombol selalu terlihat.
 */
export function Dialog({
  open,
  onClose,
  title,
  hideTitle,
  children,
  footer,
  size = "md",
  backdrop = "soft",
  panelClassName = "",
  closeLabel = "Close",
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const requestClose = useEffectEvent(() => onClose?.());
  const closable = Boolean(onClose);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    if (panel) {
      const target = panel.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
      target.focus({ preventScroll: true });
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        requestClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      html.style.overflow = prevOverflow;
      if (previous && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-3 pb-[max(0.75rem,var(--safe-bottom))] pt-[max(0.75rem,var(--safe-top))] sm:items-center sm:p-6"
      data-dialog-root
    >
      <div
        aria-hidden="true"
        className={`anim-fade-in absolute inset-0 ${
          backdrop === "dim" ? "bg-navy-950/70" : "bg-navy-900/35 backdrop-blur-[2px]"
        }`}
        onClick={closable ? () => onClose?.() : undefined}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`story-panel anim-pop-in relative flex max-h-[calc(100dvh-1.5rem)] w-full ${sizes[size]} flex-col overflow-hidden rounded-[28px] outline-none ${panelClassName}`}
      >
        <div className="flex items-start gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
          <h2
            id={titleId}
            className={
              hideTitle
                ? "sr-only-text"
                : "font-hand flex-1 text-[1.9rem] leading-tight font-bold text-ink sm:text-[2.2rem]"
            }
          >
            {title}
          </h2>
          {closable && (
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="ml-auto grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-lilac-100"
            >
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
        <div className="scroll-panel min-h-0 flex-1 px-5 pb-4 pt-2 sm:px-7">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-lilac-200/70 bg-cream-50/80 px-5 py-4 sm:px-7">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
