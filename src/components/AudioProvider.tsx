"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import type { AmbienceName, MusicName, SfxName } from "@/config/asset-manifest";
import { AudioEngine } from "@/lib/audio/audio-engine";

interface AudioApi {
  play: (name: SfxName) => void;
  setMusic: (name: MusicName | null) => void;
  setAmbience: (name: AmbienceName | null) => void;
}

const noop: AudioApi = { play: () => undefined, setMusic: () => undefined, setAmbience: () => undefined };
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
    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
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
    }),
    [],
  );

  return <AudioContextReact.Provider value={api}>{children}</AudioContextReact.Provider>;
}
