import { AUDIO_TUNABLES as T } from '../../content/balance/audio';
import type { BusId } from '../../content/audio/types';
import { VoicePool } from './voices';

const BUSES: readonly BusId[] = ['music', 'effects', 'ambience', 'ui'];

/** An effect as the engine plays it. */
export interface EffectInfo {
  bus: 'effects' | 'ui';
  vary: number;
}

/** Things the engine needs from outside. All injectable for tests. */
export interface EngineDeps {
  createContext: () => AudioContext;
  rand: () => number;
  /** Asks for the samples of every effect. They arrive one by one, by id. */
  makeEffects: (got: (id: string, samples: Float32Array, info: EffectInfo) => void) => void;
  /**
   * Makes a tune and hands it over in pieces: the two sides of each, where it goes, and how long the whole
   * tune is, in samples. Settles once all of it has come, or at once if there is no such tune.
   */
  makeTune: (id: string, put: PutPiece) => Promise<void>;
}

export type PutPiece = (sides: readonly Float32Array[], at: number, of: number) => void;

interface Playing {
  id: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
  /** When its first bar was, or would have been, on the audio clock. */
  from: number;
  length: number;
}

/**
 * Web Audio engine. The context is created only by {@link unlock}, which must be called from a
 * user gesture. Before that, every play call is a silent no-op.
 *
 * It only plays samples (POW-M12-34). The audio worker makes them, so a tune is one looping buffer: it
 * costs the game's thread nothing, its loop has no seam, and no effect can push a note of it out.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private buses = new Map<BusId, GainNode>();
  private volumes: Record<BusId, number> = { ...T.defaultVolumes };
  private ducked = false;
  private muted = new Set<BusId>();
  private pool = new VoicePool(T.voiceCap);
  private samples = new Map<string, { buffer: AudioBuffer; info: EffectInfo }>();
  private lastAt = new Map<string, number>();
  /** Tunes ready to play, the one used longest ago first. */
  private tunes = new Map<string, AudioBuffer>();
  private coming = new Map<string, Promise<void>>();
  private music: Playing | null = null;
  private wanted: { id: string; fade: number } | null = null;
  /** Where a tune was when it stopped, so a walk picks up after a fight where it left off. */
  private places = new Map<string, number>();

  constructor(private readonly deps: EngineDeps) {}

  /** True once the context exists. */
  get ready(): boolean {
    return this.ctx !== null;
  }

  /** Seconds on the audio clock, which stands still while the page is hidden. */
  get now(): number {
    return this.ctx?.currentTime ?? 0;
  }

  /** The tune being heard, and how many times round it has been. */
  get playing(): { id: string; rounds: number } | null {
    const m = this.music;
    return m && { id: m.id, rounds: (this.now - m.from) / m.length };
  }

  /** Creates the context and graph (buses, limiter) and resumes it. Call from a user gesture. */
  unlock(): void {
    if (!this.ctx) {
      const ctx = this.deps.createContext();
      this.ctx = ctx;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = T.limiter.threshold;
      limiter.knee.value = T.limiter.knee;
      limiter.ratio.value = T.limiter.ratio;
      limiter.attack.value = T.limiter.attack;
      limiter.release.value = T.limiter.release;
      limiter.connect(ctx.destination);
      const master = ctx.createGain();
      master.connect(limiter);
      this.buses.set('master', master);
      for (const id of BUSES) {
        const g = ctx.createGain();
        g.connect(master);
        this.buses.set(id, g);
      }
      for (const id of ['master', ...BUSES] as BusId[]) this.applyBus(id, 0);
      this.deps.makeEffects((id, x, info) => {
        const buffer = ctx.createBuffer(1, x.length, T.rate);
        buffer.copyToChannel(x as Float32Array<ArrayBuffer>, 0);
        this.samples.set(id, { buffer, info });
      });
      this.start();
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
  }

  /** Call on `visibilitychange`. Hidden pages are silenced by suspending the context. */
  setHidden(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  /** Sets a bus volume, 0 to 1. */
  setVolume(bus: BusId, v: number): void {
    this.volumes[bus] = Math.min(1, Math.max(0, v));
    this.applyBus(bus, T.turnSec);
    this.start();
  }

  /** Mutes or unmutes a bus without losing its volume. */
  setMuted(bus: BusId, muted: boolean): void {
    if (muted) this.muted.add(bus);
    else this.muted.delete(bus);
    this.applyBus(bus, T.turnSec);
    this.start();
  }

  /** Lowers the music while someone is talking, without touching the music volume setting. */
  setDucked(ducked: boolean): void {
    this.ducked = ducked;
    this.applyBus('music', T.duckSec);
  }

  /** Effective gain of a bus (0 when muted). For tests and UI. */
  busGain(bus: BusId): number {
    if (this.muted.has(bus)) return 0;
    return bus === 'music' && this.ducked ? this.volumes[bus] * T.duckGain : this.volumes[bus];
  }

  private applyBus(bus: BusId, sec: number): void {
    const g = this.buses.get(bus)?.gain;
    if (g && this.ctx) ramp(g, this.busGain(bus), this.ctx.currentTime, sec);
  }

  /** Plays an effect by id. Returns false if skipped (locked, unknown, not made yet, or no voice free). */
  playSfx(id: string): boolean {
    const ctx = this.ctx;
    const made = this.samples.get(id);
    const bus = made && this.buses.get(made.info.bus);
    if (!ctx || !made || !bus) return false;
    const { buffer, info } = made;
    const now = ctx.currentTime;
    if (now - (this.lastAt.get(id) ?? -1) < T.againSec) return false;
    const rate = 1 + (this.deps.rand() * 2 - 1) * info.vary;
    const gain = ctx.createGain();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(gain);
    gain.connect(bus);
    const stop = (): void => {
      ramp(gain.gain, 0, ctx.currentTime, 0.015);
      source.stop(ctx.currentTime + 0.02);
    };
    const end = now + buffer.duration / rate;
    if (!this.pool.acquire(now, T.priority[info.bus], end, stop)) return false;
    this.lastAt.set(id, now);
    source.start(now);
    return true;
  }

  /**
   * What should be heard from now on: a tune by id, faded in over the last one, or null for quiet. A
   * tune goes on from where it was left. With `fresh` it starts at its first bar, and quiet forgets
   * where the last one was.
   */
  setMusic(id: string | null, fadeSec: number, fresh = false): void {
    if ((this.wanted?.id ?? null) === id) return;
    this.wanted = id === null ? null : { id, fade: fadeSec };
    if (id === null) {
      const was = this.music?.id;
      this.stopMusic(fadeSec);
      if (fresh && was) this.places.delete(was);
      return;
    }
    if (fresh) this.places.delete(id);
    this.start();
  }

  /** Makes a tune ready without playing it, such as the fight a land might bring. */
  prepare(id: string): void {
    if (this.ctx && this.audible()) void this.load(id);
  }

  /** With the music off, nothing is made and nothing plays: a phone should not pay for silence. */
  private audible(): boolean {
    return this.busGain('master') > 0 && this.volumes.music > 0 && !this.muted.has('music');
  }

  private load(id: string): Promise<void> {
    if (this.tunes.has(id)) return Promise.resolve();
    let p = this.coming.get(id);
    if (!p) {
      let tune: AudioBuffer | undefined;
      const put: PutPiece = (sides, at, of) => {
        tune ??= this.ctx!.createBuffer(sides.length, of, T.rate);
        sides.forEach((s, i) => tune!.copyToChannel(s as Float32Array<ArrayBuffer>, i, at));
      };
      p = this.deps.makeTune(id, put).then(() => {
        this.coming.delete(id);
        if (tune) this.tunes.set(id, tune);
        this.forget();
      });
      this.coming.set(id, p);
    }
    return p;
  }

  /** Lets go of the tunes unused for longest, past what there is room for. */
  private forget(): void {
    let sec = 0;
    for (const b of this.tunes.values()) sec += b.duration;
    for (const [id, b] of this.tunes) {
      if (sec <= T.keepSec) return;
      if (id === this.music?.id || id === this.wanted?.id) continue;
      this.tunes.delete(id);
      sec -= b.duration;
    }
  }

  /** Brings in the tune that is wanted, now or when it is made. */
  private start(): void {
    const ctx = this.ctx;
    const want = this.wanted;
    const bus = this.buses.get('music');
    if (!ctx || !want || !bus) return;
    if (!this.audible()) return this.stopMusic(0.1);
    if (this.music?.id === want.id) return;
    const tune = this.tunes.get(want.id);
    if (!tune) {
      void this.load(want.id).then(() => {
        if (this.wanted === want && this.tunes.has(want.id)) this.start();
      });
      return;
    }
    this.stopMusic(want.fade);
    this.tunes.delete(want.id);
    this.tunes.set(want.id, tune);
    const at = this.places.get(want.id) ?? 0;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    // From its first bar a tune needs no fade: it has a beginning.
    ramp(gain.gain, 1, ctx.currentTime, at > 0 ? want.fade : Math.min(0.4, want.fade));
    gain.connect(bus);
    const source = ctx.createBufferSource();
    source.buffer = tune;
    source.loop = true;
    source.connect(gain);
    source.start(ctx.currentTime, at);
    this.music = {
      id: want.id,
      source,
      gain,
      from: ctx.currentTime - at,
      length: tune.duration,
    };
  }

  private stopMusic(fadeSec: number): void {
    const ctx = this.ctx;
    const m = this.music;
    if (!ctx || !m) return;
    this.places.set(m.id, (ctx.currentTime - m.from) % m.length);
    ramp(m.gain.gain, 0, ctx.currentTime, fadeSec);
    m.source.stop(ctx.currentTime + fadeSec + 0.05);
    this.music = null;
  }

  /** Live effect count, for tests and the dev overlay. */
  voiceCount(): number {
    return this.ctx ? this.pool.size(this.ctx.currentTime) : 0;
  }
}

/** Moves a gain from wherever it is to `to` in a straight line. */
function ramp(g: AudioParam, to: number, now: number, sec: number): void {
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(to, now + sec);
}
