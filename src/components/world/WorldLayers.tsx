"use client";

import type { ReactNode, RefObject } from "react";
import {
  GROUND_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  landmarks,
  worldObjects,
  type WorldObjectId,
} from "@/config/world-layout";
import { hasPhoto, hasQuiz, isMemoryGardenComplete } from "@/lib/progression/progress-machine";
import { getInteraction } from "@/lib/progression/world-logic";
import type { ProgressState } from "@/types/progress";
import { CrabCharacter } from "@/components/illustrations/CrabCharacter";
import { Bush, Cloud, Flower, GrassTuft, Tree, type FlowerColor } from "@/components/illustrations/Flora";
import { SecretGate } from "@/components/illustrations/GateProps";
import { Bench, GardenLamp, Mailbox, MemoryBottle } from "@/components/illustrations/MemoryProps";
import { Bridge, ProjectSign, WalkingPath } from "@/components/illustrations/PathProps";
import { ClosedStageMini } from "@/components/illustrations/StageProps";
import { OceanWaves } from "@/components/illustrations/OceanWaves";
import { C, line } from "@/components/illustrations/palette";
import { seededList } from "@/lib/random";
import { WorldObject } from "./WorldObject";

export const LAYER_FACTORS = [0.12, 0.45, 1, 1.2] as const;
const LAYER_WIDTHS = [2600, 4000, WORLD_WIDTH, 5600] as const;
const BACK = GROUND_Y - 18; // garis belakang jalan setapak

const FLOWER_COLORS: FlowerColor[] = ["rose", "gold", "lilac", "peach", "white"];

const gardenFlowers = seededList(91, 26, (r, i) => ({
  x: landmarks.flowerGardenStart + r() * (landmarks.flowerGardenEnd - landmarks.flowerGardenStart),
  h: 40 + r() * 34,
  color: FLOWER_COLORS[i % FLOWER_COLORS.length],
  front: i % 3 === 0,
}));

const memoryFlowers = seededList(17, 14, (r, i) => ({
  x: landmarks.memoryGardenStart + r() * (landmarks.memoryGardenEnd - landmarks.memoryGardenStart),
  h: 36 + r() * 26,
  color: FLOWER_COLORS[(i + 2) % FLOWER_COLORS.length],
}));

const backTrees: { x: number; w: number; v: 0 | 1 | 2 }[] = [
  { x: 520, w: 150, v: 2 },
  { x: 1560, w: 170, v: 0 },
  { x: 2140, w: 150, v: 1 },
  { x: 2560, w: 180, v: 0 },
  { x: 2890, w: 140, v: 1 },
  { x: 3200, w: 160, v: 2 },
  { x: 3720, w: 150, v: 1 },
  { x: 4100, w: 170, v: 0 },
];

const foreTufts = seededList(5, 40, (r) => ({ x: r() * 5500, w: 40 + r() * 30 }));
const foreFlowers = seededList(6, 18, (r, i) => ({
  x: 200 + r() * 5200,
  h: 40 + r() * 30,
  color: FLOWER_COLORS[i % FLOWER_COLORS.length],
}));

const hills = seededList(8, 14, (r, i) => ({ x: i * 300 - 100 + r() * 80, w: 420 + r() * 200, h: 110 + r() * 80 }));

function HedgeArch({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 220 240" className="h-full w-full overflow-visible" aria-hidden="true">
      <path d="M20 240 V100 Q110 -10 200 100 V240 H168 V110 Q110 30 52 110 V240Z" fill={C.leaf} {...line} />
      {[[40, 120], [70, 64], [110, 44], [150, 64], [180, 120], [36, 190], [184, 190]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" fill={i % 2 ? C.rose : C.gold} {...line} strokeWidth="1.8" />
      ))}
      {!open && (
        <g>
          <path d="M52 170 H168" stroke={C.coral} strokeWidth="9" strokeLinecap="round" />
          <path d="M52 170 H168" stroke="#ffffff" strokeWidth="2" strokeDasharray="6 8" />
          <path d="M110 170 q-16 -14 -22 2 q6 14 22 -2 q16 -14 22 2 q-6 14 -22 -2" fill={C.rose} {...line} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

function ArcheryTarget({ completed }: { completed: boolean }) {
  return (
    <svg viewBox="0 0 120 180" className="h-full w-full overflow-visible" aria-hidden="true">
      <ellipse cx="60" cy="174" rx="35" ry="5" fill={C.ink} opacity="0.13" />
      <path d="M60 106 V170" stroke={C.woodDeep} strokeWidth="8" strokeLinecap="round" />
      <circle cx="60" cy="67" r="52" fill={C.wood} {...line} />
      <circle cx="60" cy="67" r="43" fill={C.white} stroke={C.ink} strokeWidth="2" />
      <circle cx="60" cy="67" r="33" fill={C.coral} stroke={C.ink} strokeWidth="2" />
      <circle cx="60" cy="67" r="22" fill={C.white} stroke={C.ink} strokeWidth="2" />
      <circle cx="60" cy="67" r="12" fill={completed ? C.teal : C.gold} stroke={C.ink} strokeWidth="2" />
      <circle cx="60" cy="67" r="4" fill={C.ink} />
      <path d="M45 112 l15 -13 l15 13" fill="none" stroke={C.woodDeep} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface Props {
  progress: ProgressState;
  nearby: WorldObjectId | null;
  layerRefs: RefObject<(HTMLDivElement | null)[]>;
  player: ReactNode;
}

/** Semua lapisan dunia (langit, bukit, tanah & objek, foreground). Statis per progres. */
export function WorldLayers({ progress, nearby, layerRefs, player }: Props) {
  const active = (id: WorldObjectId) => getInteraction(id, progress) !== null;
  const prompt = (id: WorldObjectId) => (nearby === id ? worldObjects[id].action : null);
  const setRef = (i: number) => (node: HTMLDivElement | null) => {
    layerRefs.current[i] = node;
  };
  const layerStyle = (i: number) => ({ width: LAYER_WIDTHS[i], height: WORLD_HEIGHT });
  const crabMoved = hasQuiz(progress, "multiplication");
  const gardenOpen = progress.archeryComplete && isMemoryGardenComplete(progress);

  return (
    <>
      {/* Lapisan 0: awan jauh */}
      <div ref={setRef(0)} className="absolute left-0 top-0 origin-top-left will-change-transform" style={layerStyle(0)}>
        {[80, 620, 1200, 1780, 2300].map((x, i) => (
          <Cloud key={x} className="absolute" style={{ left: x, top: 40 + (i % 2) * 60, width: 180 - (i % 3) * 30 }} />
        ))}
      </div>

      {/* Lapisan 1: laut & bukit di kejauhan */}
      <div ref={setRef(1)} className="absolute left-0 top-0 origin-top-left will-change-transform" style={layerStyle(1)}>
        <div className="absolute left-0 top-[330px] h-[130px] w-[900px] bg-[linear-gradient(180deg,#9fdccb,#3ea198)]" />
        <OceanWaves time="day" className="absolute left-0 top-[330px] h-[60px] w-[900px]" />
        <svg viewBox="0 0 4000 260" preserveAspectRatio="none" className="absolute left-0 top-[260px] h-[200px] w-[4000px]" aria-hidden="true">
          {hills.map((h, i) =>
            h.x > 700 ? (
              <ellipse key={i} cx={h.x} cy={260} rx={h.w / 2} ry={h.h} fill={i % 2 ? "#bfe3c6" : "#cfe9d0"} />
            ) : null,
          )}
          <rect x="760" y="230" width="3240" height="30" fill="#bfe3c6" />
        </svg>
      </div>

      {/* Lapisan 2: tanah, objek, karakter */}
      <div ref={setRef(2)} className="absolute left-0 top-0 origin-top-left will-change-transform" style={layerStyle(2)}>
        <div className="absolute left-0 top-[440px]" style={{ width: landmarks.bridgeStart }}>
          <WalkingPath width={landmarks.bridgeStart} className="h-[120px] w-full" />
        </div>
        <div
          className="absolute top-[440px] h-[120px] bg-[linear-gradient(180deg,#bfe3c6_0%,#5dbdb0_40%,#3ea198_100%)]"
          style={{ left: landmarks.bridgeStart, width: landmarks.bridgeEnd - landmarks.bridgeStart }}
        />
        <div className="absolute top-[440px]" style={{ left: landmarks.bridgeEnd, width: WORLD_WIDTH - landmarks.bridgeEnd }}>
          <WalkingPath width={WORLD_WIDTH - landmarks.bridgeEnd} className="h-[120px] w-full" />
        </div>

        {/* Pohon latar */}
        {backTrees.map((t) => (
          <WorldObject key={t.x} x={t.x} baseline={BACK} width={t.w} height={t.w * 1.375} z={1}>
            <Tree variant={t.v} className="h-full w-full" />
          </WorldObject>
        ))}

        {/* Taman bunga & taman kenangan (baris belakang) */}
        {gardenFlowers
          .filter((f) => !f.front)
          .map((f, i) => (
            <WorldObject key={`gf${i}`} x={f.x} baseline={BACK + 4} width={f.h / 2} height={f.h} z={2}>
              <Flower color={f.color} className="anim-sway h-full w-full" style={{ animationDelay: `${-i * 0.7}s` }} />
            </WorldObject>
          ))}
        {memoryFlowers.map((f, i) => (
          <WorldObject key={`mf${i}`} x={f.x} baseline={BACK + 4} width={f.h / 2} height={f.h} z={2}>
            <Flower color={f.color} className="h-full w-full" />
          </WorldObject>
        ))}
        <WorldObject x={2000} baseline={BACK + 6} width={110} height={58} z={2}>
          <Bush className="h-full w-full" />
        </WorldObject>
        <WorldObject x={3460} baseline={BACK + 6} width={100} height={52} z={2}>
          <Bush tone={1} className="h-full w-full" />
        </WorldObject>

        {/* Gerbang awal (sudah terbuka) */}
        <WorldObject x={landmarks.gateX} baseline={GROUND_Y + 4} width={210} height={226} z={3}>
          <SecretGate open showLock={false} className="h-full w-full" />
        </WorldObject>

        {/* Papan proyek */}
        <WorldObject
          x={worldObjects.sign.x}
          baseline={BACK + 2}
          width={150}
          height={169}
          z={4}
          glow={active("sign")}
          prompt={prompt("sign")}
        >
          <ProjectSign className="h-full w-full" />
        </WorldObject>

        {/* Jembatan */}
        <div
          className="absolute"
          style={{ left: landmarks.bridgeStart, top: GROUND_Y - 121, width: 420, height: 210, zIndex: 5 }}
          aria-hidden="true"
        >
          <Bridge open={hasQuiz(progress, "distance")} className="h-full w-full" />
        </div>

        {/* Botol foto pertama */}
        {!hasPhoto(progress, "photo-1") && (
          <WorldObject
            x={worldObjects.bottle.x}
            baseline={GROUND_Y + 8}
            width={96}
            height={72}
            z={6}
            glow={active("bottle")}
            prompt={prompt("bottle")}
          >
            <MemoryBottle glowing={false} className="h-full w-full" />
          </WorldObject>
        )}

        {/* Kepiting penjaga: minggir setelah kuis selesai */}
        <WorldObject
          x={worldObjects.crab.x}
          baseline={GROUND_Y + 10}
          width={124}
          height={96}
          z={crabMoved ? 3 : 7}
          glow={active("crab")}
          prompt={prompt("crab")}
          style={{
            transform: crabMoved ? "translate(70px, -26px) scale(0.82)" : "none",
            transition: "transform 1.2s cubic-bezier(0.4, 1.3, 0.5, 1)",
          }}
        >
          <CrabCharacter mood={crabMoved ? "happy" : nearby === "crab" ? "talk" : "idle"} className="h-full w-full" />
        </WorldObject>

        {/* Archery reward range */}
        <WorldObject
          x={worldObjects.archery.x}
          baseline={GROUND_Y + 6}
          width={108}
          height={162}
          z={4}
          glow={active("archery")}
          prompt={prompt("archery")}
        >
          <ArcheryTarget completed={progress.archeryComplete} />
        </WorldObject>

        {/* Taman kenangan */}
        <WorldObject x={worldObjects.bench.x} baseline={BACK + 4} width={190} height={114} z={4} glow={active("bench")} prompt={prompt("bench")}>
          <Bench hasPhoto={!hasPhoto(progress, "photo-2") && hasQuiz(progress, "multiplication")} className="h-full w-full" />
        </WorldObject>
        <WorldObject x={worldObjects.lamp.x} baseline={BACK + 4} width={80} height={192} z={4} glow={active("lamp")} prompt={prompt("lamp")}>
          <GardenLamp hasPhoto={!hasPhoto(progress, "photo-3") && hasQuiz(progress, "multiplication")} className="h-full w-full" />
        </WorldObject>
        <WorldObject x={worldObjects.mailbox.x} baseline={BACK + 4} width={90} height={139} z={4} glow={active("mailbox")} prompt={prompt("mailbox")}>
          <Mailbox hasLetter={!progress.letterRead} className="h-full w-full" />
        </WorldObject>

        {/* Lengkung pagar tanaman menuju panggung */}
        <WorldObject x={landmarks.stageArchX} baseline={GROUND_Y + 14} width={200} height={218} z={8}>
          <HedgeArch open={gardenOpen} />
        </WorldObject>

        {/* Panggung (tirai tertutup — tidak membocorkan isinya) */}
        <WorldObject x={worldObjects.stage.x} baseline={BACK + 4} width={240} height={277} z={4} glow={active("stage")} prompt={prompt("stage")}>
          <ClosedStageMini className="h-full w-full" />
        </WorldObject>

        {/* Bunga di depan jalan (tidak menutupi jalur) */}
        {gardenFlowers
          .filter((f) => f.front)
          .map((f, i) => (
            <WorldObject key={`ff${i}`} x={f.x} baseline={WORLD_HEIGHT - 4} width={f.h / 2} height={f.h} z={9}>
              <Flower color={f.color} className="h-full w-full" />
            </WorldObject>
          ))}

        {player}
      </div>

      {/* Lapisan 3: foreground */}
      <div ref={setRef(3)} className="pointer-events-none absolute left-0 top-0 origin-top-left will-change-transform" style={layerStyle(3)}>
        {foreTufts.map((t, i) => (
          <GrassTuft key={i} className="absolute" style={{ left: t.x, top: WORLD_HEIGHT - 26, width: t.w }} />
        ))}
        {foreFlowers.map((f, i) => (
          <Flower key={i} color={f.color} className="absolute" style={{ left: f.x, top: WORLD_HEIGHT - f.h + 14, height: f.h }} />
        ))}
      </div>
    </>
  );
}
