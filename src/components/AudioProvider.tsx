"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { AmbienceName, MusicName, SfxName } from "@/config/asset-manifest";
import { AudioEngine } from "@/lib/audio/audio-engine";

interface AudioApi {
  play: (name: SfxName) => void;
  setMusic: (name: MusicName | null) => void;
  setAmbience: (name: AmbienceName | null) => void;
  setExternalMusic: (on: boolean) => void;
}

const noop: AudioApi = {
  play: () => undefined,
  setMusic: () => undefined,
  setAmbience: () => undefined,
  setExternalMusic: () => undefined,
};

// Browser HP hanya mengizinkan audio di event yang dihitung sebagai "aktivasi pengguna":
// pointerup/touchend/click/keydown (pointerdown dari sentuhan TIDAK dihitung).
const UNLOCK_EVENTS = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
const AudioContextReact = createContext<AudioApi>(noop);

export function useAudio(): AudioApi {
  return useContext(AudioContextReact);
}

/**
 * Menyediakan satu AudioEngine untuk seluruh pengalaman.
 * AudioContext baru dibuat pada interaksi pertama pengguna (pointer/keyboard).
 */
export function AudioProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    const engine = new AudioEngine();
    engineRef.current = engine;
    const unlock = () => engine.unlock();
    const onVisibility = () => engine.setHidden(document.visibilityState === "hidden");
    for (const ev of UNLOCK_EVENTS) window.addEventListener(ev, unlock, { capture: true, passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      for (const ev of UNLOCK_EVENTS) window.removeEventListener(ev, unlock, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setEnabled(enabled);
  }, [enabled]);

  const api = useMemo<AudioApi>(
    () => ({
      play: (name) => engineRef.current?.play(name),
      setMusic: (name) => engineRef.current?.setMusic(name),
      setAmbience: (name) => engineRef.current?.setAmbience(name),
      setExternalMusic: (on) => engineRef.current?.setExternalMusic(on),
    }),
    [],
  );

  return <AudioContextReact.Provider value={api}>{children}</AudioContextReact.Provider>;
}
