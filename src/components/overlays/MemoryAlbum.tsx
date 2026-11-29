"use client";

import { useState } from "react";
import { photos, worldText } from "@/config/birthday-content";
import { photoAssets } from "@/config/asset-manifest";
import type { PhotoId } from "@/types/progress";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Envelope } from "@/components/illustrations/MemoryProps";
import { PhotoImage, PolaroidFrame } from "@/components/illustrations/PolaroidFrame";

const ORDER: PhotoId[] = ["photo-1", "photo-2", "photo-3", "photo-4", "photo-5", "photo-6"];

/** Album kenangan: foto yang sudah ditemukan bisa dibuka kembali. */
export function MemoryAlbum({
  foundPhotos,
  letterRead,
  includeBirthday = false,
  onOpenLetter,
  onClose,
}: {
  foundPhotos: PhotoId[];
  letterRead: boolean;
  includeBirthday?: boolean;
  onOpenLetter: () => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<PhotoId | "birthday" | null>(null);
  const items = ORDER.filter((id) => foundPhotos.includes(id));
  const all: (PhotoId | "birthday")[] = includeBirthday ? [...items, "birthday"] : items;

  const captionFor = (id: PhotoId | "birthday") =>
    id === "birthday" ? ["Happy birthday, Prashant!"] : photos[id].caption;
  const altFor = (id: PhotoId | "birthday") => (id === "birthday" ? "Birthday photo of Prashant" : photos[id].alt);

  return (
    <Dialog
      open
      onClose={selected ? () => setSelected(null) : onClose}
      title={worldText.albumTitle}
      size="lg"
      closeLabel={selected ? "Back to album" : "Close album"}
      footer={
        selected ? (
          <Button variant="secondary" onClick={() => setSelected(null)} data-autofocus>
            Back to album
          </Button>
        ) : (
          <Button onClick={onClose} data-autofocus>
            Close album
          </Button>
        )
      }
    >
      {selected ? (
        <div className="flex justify-center py-4">
          <PolaroidFrame
            className="anim-pop-in w-[min(78vw,320px)]"
            caption={captionFor(selected).map((c) => (
              <span key={c} className="block">
                {c}
              </span>
            ))}
          >
            <PhotoImage asset={photoAssets[selected]} alt={altFor(selected)} variant={all.indexOf(selected)} />
          </PolaroidFrame>
        </div>
      ) : all.length === 0 && !letterRead ? (
        <p className="py-8 text-center text-lg text-ink-soft">{worldText.albumEmpty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-5 py-4 sm:grid-cols-3">
          {all.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setSelected(id)}
                className="block w-full rounded-lg text-left transition active:scale-[0.98]"
                aria-label={`Open photo: ${altFor(id)}`}
                data-testid={`album-photo-${id}`}
              >
                <PolaroidFrame rotate={i % 2 ? 2 : -2}>
                  <PhotoImage asset={photoAssets[id]} alt="" variant={i} sizes="(max-width: 640px) 45vw, 200px" />
                </PolaroidFrame>
              </button>
            </li>
          ))}
          {letterRead && (
            <li>
              <button
                type="button"
                onClick={onOpenLetter}
                className="flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl bg-peach-100 p-4 font-bold text-ink ring-2 ring-peach-300 transition active:scale-[0.98]"
                data-testid="album-letter"
              >
                <Envelope className="h-16 w-auto" />
                Read the letter again
              </button>
            </li>
          )}
        </ul>
      )}
    </Dialog>
  );
}
