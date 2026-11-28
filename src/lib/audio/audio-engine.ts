/**
 * Pengelola audio terpusat.
 * - Tiga jalur terpisah: musik, ambience, SFX.
 * - Hanya satu musik utama sekaligus, berganti dengan crossfade.
 * - SFX dibatasi (throttle) supaya klik beruntun tidak menumpuk.
 * - AudioContext baru dibuat setelah interaksi pengguna (tidak ada autoplay).
 * - Semua kegagalan ditelan dengan tenang: pengalaman tetap jalan tanpa suara.
 */
import {
  audioAssets,
  type AmbienceName,
  type MusicName,
  type SfxName,
} from "@/config/asset-manifest";
import {
  playSynthSfx,
  startSynthAmbience,
  startSynthMusic,
  type StoppableSound,
} from "./synth";

const MASTER_VOLUME = 0.9;
// Speaker HP kecil: SFX & musik sengaja dibuat cukup terdengar, tetap tanpa clipping.
const VOLUMES = { music: 1.3, ambience: 0.6, sfx: 1.8 } as const;
const SFX_MIN_GAP_MS = 110;
const FADE_SEC = 1.2;

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

/**
 * iPhone: secara default Web Audio ikut bisu saat saklar senyap aktif.
 * - Safari 16.4+: `navigator.audioSession.type = "playback"` (seperti aplikasi musik).
 * - iOS lama / in-app browser tanpa API itu: memutar <audio> hening di dalam gesture
 *   memindahkan sesi audio ke mode playback.
 * Mengembalikan true jika API audioSession tersedia.
 */
function preferPlaybackSession(): boolean {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = "playback";
      return true;
    }
  } catch {
    /* tidak didukung — abaikan */
  }
  return false;
}

/** WAV hening 0,05 detik (8 kHz, 8-bit) sebagai data URI. */
function silentWavDataUri(): string {
  const samples = 400;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (o: number, str: string) => [...str].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  bytes.fill(128, 44);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buses: Record<keyof typeof VOLUMES, GainNode> | null = null;
  private enabled = false;
  private hidden = false;
  private lastSfx = new Map<SfxName, number>();
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private music: { name: MusicName; sound: StoppableSound } | null = null;
  private ambience: { name: AmbienceName; sound: StoppableSound } | null = null;
  private wantedMusic: MusicName | null = null;
  private wantedAmbience: AmbienceName | null = null;
  /** true saat musik dari luar (Spotify) diputar: musik & ambience game dibisukan. */
  private externalMusic = false;
  private disposed = false;
  private sessionReady = false;
  private silentEl: HTMLAudioElement | null = null;

  /** Harus dipanggil dari dalam handler interaksi pengguna. */
  unlock(): void {
    if (this.disposed) return;
    try {
      if (!this.sessionReady) {
        // Atur sesi audio SEBELUM AudioContext dibuat.
        this.sessionReady = true;
        if (!preferPlaybackSession()) {
          const el = new Audio(silentWavDataUri());
          el.setAttribute("playsinline", "");
          el.preload = "auto";
          this.silentEl = el;
        }
      }
      if (this.silentEl?.paused) void this.silentEl.play().catch(() => undefined);
      if (!this.ctx) {
        const Ctor = getAudioContextCtor();
        if (!Ctor) return;
        const ctx = new Ctor();
        const master = ctx.createGain();
        master.gain.value = this.enabled ? MASTER_VOLUME : 0;
        master.connect(ctx.destination);
        const bus = (v: number) => {
          const g = ctx.createGain();
          g.gain.value = v;
          g.connect(master);
          return g;
        };
        this.ctx = ctx;
        this.master = master;
        this.buses = { music: bus(VOLUMES.music), ambience: bus(VOLUMES.ambience), sfx: bus(VOLUMES.sfx) };
      }
      const ctx = this.ctx;
      // Ulangi di setiap gesture sampai benar-benar "running": di layar sentuh, iOS tidak
      // menganggap pointerdown sebagai gesture, jadi percobaan pertama bisa gagal.
      // iOS juga memakai state "interrupted" (mis. setelah telepon masuk).
      if (!this.hidden && ctx.state !== "running") {
        void ctx.resume().catch(() => undefined);
        // Buffer hening di dalam gesture "membuka" Web Audio di Safari lama.
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 1, 22050);
        src.connect(ctx.destination);
        src.start(0);
      }
      this.sync();
    } catch {
      this.ctx = null;
    }
  }

  get isReady(): boolean {
    return this.ctx !== null;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    const { ctx, master } = this;
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(on ? MASTER_VOLUME : 0, t + 0.4);
    if (on) {
      if (!this.hidden) void ctx.resume().catch(() => undefined);
      this.sync();
    } else {
      // Hentikan sumber yang berjalan; scene tetap mengingat musik yang diinginkan.
      this.stopMusic(0.4);
      this.stopAmbience(0.4);
    }
  }

  setMusic(name: MusicName | null): void {
    this.wantedMusic = name;
    this.sync();
  }

  setAmbience(name: AmbienceName | null): void {
    this.wantedAmbience = name;
    this.sync();
  }

  /** Musik eksternal (Spotify) aktif → jangan menumpuk dengan musik game. */
  setExternalMusic(on: boolean): void {
    this.externalMusic = on;
    this.sync();
  }

  play(name: SfxName): void {
    const { ctx, buses } = this;
    if (!ctx || !buses || !this.enabled || this.hidden) return;
    const now = performance.now();
    const last = this.lastSfx.get(name) ?? -Infinity;
    if (now - last < SFX_MIN_GAP_MS) return;
    this.lastSfx.set(name, now);
    const file = audioAssets.sfx[name];
    try {
      if (!file) {
        playSynthSfx(ctx, buses.sfx, name);
        return;
      }
      void this.loadBuffer(file).then((buffer) => {
        if (!this.ctx || !this.buses) return;
        if (!buffer) return playSynthSfx(this.ctx, this.buses.sfx, name);
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.buses.sfx);
        src.start();
      });
    } catch {
      /* suara gagal — tidak apa-apa, feedback visual tetap ada */
    }
  }

  /** Tab disembunyikan: jeda semua. Tidak menyalakan audio jika pengguna sudah mute. */
  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    const ctx = this.ctx;
    if (!ctx) return;
    if (hidden) void ctx.suspend().catch(() => undefined);
    else if (this.enabled) void ctx.resume().catch(() => undefined);
  }

  dispose(): void {
    this.disposed = true;
    this.stopMusic(0);
    this.stopAmbience(0);
    const ctx = this.ctx;
    this.silentEl?.pause();
    this.silentEl = null;
    this.ctx = null;
    this.master = null;
    this.buses = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }

  // ---------- internal ----------

  private sync(): void {
    if (!this.ctx || !this.buses || !this.enabled) return;
    const music = this.externalMusic ? null : this.wantedMusic;
    const ambience = this.externalMusic ? null : this.wantedAmbience;
    if ((this.music?.name ?? null) !== music) {
      this.stopMusic(FADE_SEC);
      if (music) this.startMusic(music);
    }
    if ((this.ambience?.name ?? null) !== ambience) {
      this.stopAmbience(FADE_SEC);
      if (ambience) this.startAmbience(ambience);
    }
  }

  private startMusic(name: MusicName): void {
    const { ctx, buses } = this;
    if (!ctx || !buses) return;
    try {
      const sound = this.startLooped(audioAssets.music[name], buses.music, () =>
        startSynthMusic(ctx, buses.music, name),
      );
      this.music = { name, sound };
    } catch {
      this.music = null;
    }
  }

  private startAmbience(name: AmbienceName): void {
    const { ctx, buses } = this;
    if (!ctx || !buses) return;
    try {
      const sound = this.startLooped(audioAssets.ambience[name], buses.ambience, () =>
        startSynthAmbience(ctx, buses.ambience, name),
      );
      this.ambience = { name, sound };
    } catch {
      this.ambience = null;
    }
  }

  private stopMusic(fade: number): void {
    try {
      this.music?.sound.stop(fade);
    } catch {
      /* abaikan */
    }
    this.music = null;
  }

  private stopAmbience(fade: number): void {
    try {
      this.ambience?.sound.stop(fade);
    } catch {
      /* abaikan */
    }
    this.ambience = null;
  }

  /** Putar file berulang jika ada, atau sintetis sebagai cadangan. */
  private startLooped(file: string | null, dest: GainNode, fallback: () => StoppableSound): StoppableSound {
    const ctx = this.ctx;
    if (!file || !ctx) return fallback();
    let inner: StoppableSound | null = null;
    let stopped = false;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + FADE_SEC);
    gain.connect(dest);
    void this.loadBuffer(file).then((buffer) => {
      if (stopped || !this.ctx) return;
      if (!buffer) {
        inner = fallback();
        return;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(gain);
      src.start();
      inner = {
        stop: (fade) => {
          const t = src.context.currentTime;
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(fade, 0.01));
          src.stop(t + fade + 0.05);
        },
      };
    });
    return {
      stop: (fade) => {
        stopped = true;
        inner?.stop(fade);
      },
    };
  }

  private loadBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(url);
    if (cached) return cached;
    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
      .then((data) => (this.ctx ? this.ctx.decodeAudioData(data) : null))
      .catch(() => null);
    this.buffers.set(url, promise);
    return promise;
  }
}
