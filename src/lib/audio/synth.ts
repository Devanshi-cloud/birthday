/**
 * Resep suara sintetis (Web Audio). Dipakai sebagai cadangan ketika
 * file audio di asset manifest belum disediakan atau gagal dimuat.
 * Semua suara pendek, lembut, dan tidak mengejutkan.
 */
import type { AmbienceName, MusicName, SfxName } from "@/config/asset-manifest";

type Wave = OscillatorType;

export function tone(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  start: number,
  dur: number,
  opts: { type?: Wave; gain?: number; endFreq?: number; attack?: number } = {},
): void {
  const { type = "sine", gain = 0.15, endFreq, attack = 0.01 } = opts;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(dest);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

const noiseCache = new WeakMap<AudioContext, AudioBuffer>();

export function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const cached = noiseCache.get(ctx);
  if (cached) return cached;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Noise "pink-ish" sederhana agar tidak terlalu tajam.
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 3.2;
  }
  noiseCache.set(ctx, buffer);
  return buffer;
}

function noiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  start: number,
  dur: number,
  opts: { filter?: BiquadFilterType; freq?: number; endFreq?: number; gain?: number },
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.filter ?? "lowpass";
  filter.frequency.setValueAtTime(opts.freq ?? 1200, start);
  if (opts.endFreq) filter.frequency.exponentialRampToValueAtTime(opts.endFreq, start + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.2, start + Math.min(0.15, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter).connect(g).connect(dest);
  src.start(start);
  src.stop(start + dur + 0.05);
}

const arp = (ctx: AudioContext, dest: AudioNode, notes: number[], step: number, type: Wave, gain: number) => {
  const t = ctx.currentTime;
  notes.forEach((f, i) => tone(ctx, dest, f, t + i * step, step * 3, { type, gain }));
};

export function playSynthSfx(ctx: AudioContext, dest: AudioNode, name: SfxName): void {
  const t = ctx.currentTime;
  switch (name) {
    case "click":
      tone(ctx, dest, 880, t, 0.08, { gain: 0.08, endFreq: 660 });
      break;
    case "hint":
      arp(ctx, dest, [659, 988], 0.09, "triangle", 0.09);
      break;
    case "key":
      tone(ctx, dest, 1500, t, 0.12, { type: "square", gain: 0.03 });
      tone(ctx, dest, 2250, t + 0.06, 0.14, { type: "triangle", gain: 0.05 });
      break;
    case "unlock":
      tone(ctx, dest, 300, t, 0.12, { type: "square", gain: 0.04, endFreq: 180 });
      arp(ctx, dest, [523, 659, 784, 1047], 0.1, "triangle", 0.1);
      break;
    case "correct":
      arp(ctx, dest, [659, 880], 0.1, "sine", 0.12);
      break;
    case "wrong":
      tone(ctx, dest, 320, t, 0.22, { type: "triangle", gain: 0.1, endFreq: 240 });
      break;
    case "photo":
      arp(ctx, dest, [1047, 1319, 1568, 2093], 0.06, "sine", 0.07);
      break;
    case "letter":
      noiseBurst(ctx, dest, t, 0.35, { filter: "bandpass", freq: 2500, endFreq: 900, gain: 0.08 });
      tone(ctx, dest, 784, t + 0.2, 0.4, { type: "sine", gain: 0.06 });
      break;
    case "curtain":
      noiseBurst(ctx, dest, t, 1.1, { filter: "bandpass", freq: 400, endFreq: 1600, gain: 0.12 });
      break;
    case "blow":
      noiseBurst(ctx, dest, t, 0.7, { filter: "highpass", freq: 900, endFreq: 3000, gain: 0.14 });
      break;
    case "celebrate":
      arp(ctx, dest, [523, 659, 784, 1047, 784, 1047, 1319], 0.09, "triangle", 0.1);
      break;
  }
}

/** Musik sintetis: kotak musik sederhana yang diulang. */
const MUSIC: Record<MusicName, { bpm: number; melody: (number | 0)[]; bass: number[] }> = {
  explore: {
    bpm: 84,
    // Pentatonik C — tenang, cocok untuk jalan-jalan.
    melody: [659, 784, 880, 784, 659, 587, 523, 0, 587, 659, 784, 659, 587, 523, 440, 0],
    bass: [131, 131, 110, 110, 98, 98, 131, 131],
  },
  finale: {
    bpm: 112,
    melody: [784, 784, 880, 784, 1047, 988, 0, 0, 784, 784, 880, 784, 1175, 1047, 0, 0],
    bass: [131, 131, 98, 98, 175, 175, 131, 131],
  },
};

export interface StoppableSound {
  stop(fadeSec: number): void;
}

export function startSynthMusic(ctx: AudioContext, dest: AudioNode, name: MusicName): StoppableSound {
  const { bpm, melody, bass } = MUSIC[name];
  const stepDur = 60 / bpm / 2; // seperdelapan
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, ctx.currentTime);
  bus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.2);
  bus.connect(dest);
  let step = 0;
  let nextTime = ctx.currentTime + 0.1;
  const schedule = () => {
    while (nextTime < ctx.currentTime + 0.4) {
      const m = melody[step % melody.length];
      if (m) tone(ctx, bus, m, nextTime, stepDur * 2.2, { type: "triangle", gain: 0.05, attack: 0.005 });
      if (step % 2 === 0) {
        const b = bass[(step / 2) % bass.length];
        tone(ctx, bus, b, nextTime, stepDur * 2, { type: "sine", gain: 0.05 });
      }
      step++;
      nextTime += stepDur;
    }
  };
  schedule();
  const timer = setInterval(schedule, 120);
  return {
    stop(fadeSec) {
      clearInterval(timer);
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t);
      bus.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
      setTimeout(() => bus.disconnect(), fadeSec * 1000 + 100);
    },
  };
}

/** Ambience ombak: noise yang difilter, volumenya naik-turun pelan. */
export function startSynthAmbience(ctx: AudioContext, dest: AudioNode, name: AmbienceName): StoppableSound {
  void name;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  const swell = ctx.createGain();
  swell.gain.value = 0.35;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.25;
  lfo.connect(lfoDepth).connect(swell.gain);
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, ctx.currentTime);
  bus.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 2);
  src.connect(filter).connect(swell).connect(bus).connect(dest);
  src.start();
  lfo.start();
  return {
    stop(fadeSec) {
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t);
      bus.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
      src.stop(t + fadeSec + 0.05);
      lfo.stop(t + fadeSec + 0.05);
    },
  };
}
