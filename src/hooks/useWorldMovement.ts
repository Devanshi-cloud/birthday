"use client";

import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import {
  GROUND_Y,
  INTERACT_RADIUS,
  WALK_SPEED,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  landmarks,
  worldObjects,
  type WorldObjectId,
} from "@/config/world-layout";
import {
  clampPlayerX,
  findNearbyObject,
  getMaxPlayerX,
  getSpawnX,
} from "@/lib/progression/world-logic";
import type { ProgressState } from "@/types/progress";

export type Direction = "left" | "right";

export interface WorldElements {
  viewport: RefObject<HTMLDivElement | null>;
  /** Lapisan parallax: [faktor, elemen]. */
  layers: RefObject<(HTMLDivElement | null)[]>;
  layerFactors: readonly number[];
  player: RefObject<HTMLDivElement | null>;
  playerPose: RefObject<HTMLDivElement | null>;
  indicator: RefObject<HTMLDivElement | null>;
}

interface Options {
  progress: ProgressState;
  paused: boolean;
  targetId: WorldObjectId;
  onNearbyChange: (id: WorldObjectId | null) => void;
  onBarrierBump: () => void;
}

const PLAYER_WIDTH = 88;

/** Tinggi lengkung jembatan pada posisi x (supaya kaki mengikuti papan). */
function bridgeLift(x: number): number {
  const { bridgeStart, bridgeEnd } = landmarks;
  if (x <= bridgeStart || x >= bridgeEnd) return 0;
  const t = (x - bridgeStart) / (bridgeEnd - bridgeStart);
  return 22 * Math.sin(Math.PI * t);
}

/**
 * Loop gerak dunia dengan requestAnimationFrame.
 * Posisi karakter & kamera disimpan di ref dan ditulis langsung ke DOM —
 * React hanya diberi tahu saat objek terdekat berubah atau menabrak batas.
 */
export function useWorldMovement(el: WorldElements, opts: Options) {
  const progressRef = useRef(opts.progress);
  const pausedRef = useRef(opts.paused);
  const targetRef = useRef(opts.targetId);
  const input = useRef({ left: false, right: false });
  const autoTarget = useRef<number | null>(null);
  const xRef = useRef<number | null>(null);
  const snapCamera = useRef(true);

  const nearbyChanged = useEffectEvent((id: WorldObjectId | null) => opts.onNearbyChange(id));
  const bumped = useEffectEvent(() => opts.onBarrierBump());

  useEffect(() => {
    progressRef.current = opts.progress;
  }, [opts.progress]);
  useEffect(() => {
    pausedRef.current = opts.paused;
    if (opts.paused) {
      input.current.left = false;
      input.current.right = false;
      autoTarget.current = null;
    }
  }, [opts.paused]);
  useEffect(() => {
    targetRef.current = opts.targetId;
  }, [opts.targetId]);

  useEffect(() => {
    const viewport = el.viewport.current;
    if (!viewport) return;
    if (xRef.current === null) xRef.current = getSpawnX(progressRef.current);

    let size = { w: viewport.clientWidth, h: viewport.clientHeight };
    const ro = new ResizeObserver(() => {
      size = { w: viewport.clientWidth, h: viewport.clientHeight };
    });
    ro.observe(viewport);

    let cam = 0;
    let last = performance.now();
    let pose = "";
    let facing = "";
    let nearby: WorldObjectId | null | undefined = undefined;
    let wasBlocked = false;
    let indicatorDir = "";
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const state = progressRef.current;
      const maxX = getMaxPlayerX(state);
      let x = clampPlayerX(xRef.current ?? 0, state);

      // --- Input → arah ---
      let dir = 0;
      if (!pausedRef.current) {
        if (autoTarget.current !== null) {
          const goal = Math.min(autoTarget.current, maxX);
          const diff = goal - x;
          if (Math.abs(diff) < 2) autoTarget.current = null;
          else dir = Math.sign(diff);
        } else {
          dir = (input.current.right ? 1 : 0) - (input.current.left ? 1 : 0);
        }
      }

      // --- Gerak ---
      const speed = autoTarget.current !== null ? WALK_SPEED * 1.6 : WALK_SPEED;
      let nx = x + dir * speed * dt;
      if (autoTarget.current !== null) {
        const goal = Math.min(autoTarget.current, maxX);
        if ((dir > 0 && nx > goal) || (dir < 0 && nx < goal)) nx = goal;
      }
      nx = clampPlayerX(nx, state);
      const blocked = dir > 0 && nx >= maxX - 0.01 && autoTarget.current === null;
      if (blocked && !wasBlocked) bumped();
      wasBlocked = blocked;
      const moving = Math.abs(nx - x) > 0.01;
      x = nx;
      xRef.current = x;

      // --- Skala & kamera ---
      const scale = size.h / WORLD_HEIGHT || 1;
      const visibleW = size.w / scale;
      const camTarget = Math.max(0, Math.min(WORLD_WIDTH - visibleW, x - visibleW * 0.42));
      cam = snapCamera.current ? camTarget : cam + (camTarget - cam) * Math.min(1, dt * 6);
      snapCamera.current = false;

      const layers = el.layers.current;
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        if (!layer) continue;
        const f = el.layerFactors[i];
        layer.style.transform = `translate3d(${(-cam * f * scale).toFixed(2)}px,0,0) scale(${scale.toFixed(4)})`;
      }

      // --- Karakter ---
      const player = el.player.current;
      if (player) {
        player.style.transform = `translate3d(${(x - PLAYER_WIDTH / 2).toFixed(2)}px, ${(-bridgeLift(x)).toFixed(2)}px, 0)`;
      }
      const poseEl = el.playerPose.current;
      const nextPose = moving ? "walk" : "idle";
      if (poseEl && nextPose !== pose) {
        poseEl.dataset.pose = nextPose;
        pose = nextPose;
      }
      if (poseEl && dir !== 0) {
        const nextFacing = dir < 0 ? "left" : "right";
        if (nextFacing !== facing) {
          poseEl.style.transform = nextFacing === "left" ? "scaleX(-1)" : "none";
          facing = nextFacing;
        }
      }

      // --- Objek terdekat ---
      const near = findNearbyObject(x, state, INTERACT_RADIUS);
      if (near !== nearby) {
        nearby = near;
        nearbyChanged(near);
      }

      // --- Penanda arah tujuan ---
      const indicator = el.indicator.current;
      if (indicator) {
        const tx = (worldObjects[targetRef.current].x - cam) * scale;
        const d = tx < 16 ? "left" : tx > size.w - 16 ? "right" : "none";
        if (d !== indicatorDir) {
          indicator.dataset.dir = d;
          indicatorDir = d;
        }
      }
    };
    raf = requestAnimationFrame(frame);

    const releaseAll = () => {
      input.current.left = false;
      input.current.right = false;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") releaseAll();
      last = performance.now();
    };
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [el]);

  return {
    press(dir: Direction) {
      autoTarget.current = null;
      input.current[dir] = true;
    },
    release(dir: Direction) {
      input.current[dir] = false;
    },
    releaseAll() {
      input.current.left = false;
      input.current.right = false;
    },
    /** Navigasi mudah: berjalan otomatis ke x (atau langsung pindah bila reduced motion). */
    goTo(x: number, instant: boolean) {
      input.current.left = false;
      input.current.right = false;
      if (instant) {
        xRef.current = clampPlayerX(x, progressRef.current);
        autoTarget.current = null;
        snapCamera.current = true;
      } else {
        autoTarget.current = x;
      }
    },
  };
}

export const PLAYER_BOX = { width: PLAYER_WIDTH, height: 196, groundY: GROUND_Y };
