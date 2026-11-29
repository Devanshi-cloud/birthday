"use client";

import { photos } from "@/config/birthday-content";
import { photoAssets } from "@/config/asset-manifest";
import type { PhotoId } from "@/types/progress";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Sparkles } from "@/components/illustrations/Effects";
import { PhotoImage, PolaroidFrame } from "@/components/illustrations/PolaroidFrame";

const VARIANT: Record<PhotoId, number> = {
  "photo-1": 0,
  "photo-2": 1,
  "photo-3": 2,
  "photo-4": 3,
  "photo-5": 4,
  "photo-6": 5,
};

/** Foto muncul dalam bingkai polaroid beserta caption. */
export function PhotoReveal({ photoId, onClose }: { photoId: PhotoId; onClose: () => void }) {
  const photo = photos[photoId];
  return (
    <Dialog
      open
      onClose={onClose}
      title={photo.title}
      size="sm"
      footer={
        <Button onClick={onClose} data-autofocus data-testid="photo-close">
          Save to album
        </Button>
      }
    >
      <div className="relative flex flex-col items-center gap-3 py-3">
        <Sparkles count={6} seed={VARIANT[photoId] + 30} className="-inset-2" />
        <PolaroidFrame
          rotate={VARIANT[photoId] === 1 ? 2 : -2}
          className="anim-pop-in w-[min(72vw,260px)]"
          caption={photo.caption.map((c) => (
            <span key={c} className="block">
              {c}
            </span>
          ))}
        >
          <PhotoImage asset={photoAssets[photoId]} alt={photo.alt} variant={VARIANT[photoId]} priority />
        </PolaroidFrame>
        <p role="status" className="text-sm font-semibold text-ink-soft">
          Photo added to your memory album. ❤️
        </p>
      </div>
    </Dialog>
  );
}
