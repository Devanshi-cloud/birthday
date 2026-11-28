import { photoAssets } from "@/config/asset-manifest";

let started = false;

/**
 * Unduh semua foto lebih awal (saat browser senggang) supaya ketika ditemukan
 * atau dibuka di album, foto langsung tampil dari cache — bukan menunggu di placeholder.
 * File yang tidak ada diabaikan diam-diam.
 */
export function preloadPhotos(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  const run = () => {
    for (const asset of Object.values(photoAssets)) {
      const img = new Image();
      img.decoding = "async";
      img.src = asset.src;
    }
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 300);
}
