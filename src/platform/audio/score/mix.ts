import type { InstrumentDef } from '../../../content/audio/types';
import { hzOf } from './notation';
import { filter, playNote, type Room } from './voices';

/** One player: an instrument, where it sits, and its notes in seconds. */
export interface Part {
  name: string;
  play: InstrumentDef;
  gain: number;
  /** -1 left to 1 right. */
  pan: number;
  /** How much of it goes to the hall. */
  send: number;
  /** How far from the beat it may fall, seconds. Hands are not machines. */
  loose: number;
  notes: { at: number; dur: number; midi: number; vel: number }[];
}
export interface Hall {
  t60: number;
  dark: number;
  wet: number;
}
export type Stereo = [Float32Array, Float32Array];

/** A fixed stream of numbers, so a tune is the same tune every time. */
export function stream(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const LINES = [0.0297, 0.0371, 0.0411, 0.0437, 0.0531, 0.0613, 0.0677, 0.0743];

/**
 * A small hall: eight delays that feed each other. What is sent comes back on both sides. A loop runs its
 * last seconds first, unheard, so the tail of its end is already there at its start.
 */
export function hall(send: Float32Array, out: Stereo, rate: number, h: Hall, loop: boolean): void {
  const lines = LINES.map((s) => new Float32Array(Math.round(s * rate) | 1));
  const g = lines.map((l) => Math.pow(10, (-3 * l.length) / (h.t60 * rate)));
  const at = new Int32Array(8);
  const low = new Float64Array(8);
  const o = new Float64Array(8);
  const k = 1 - Math.exp((-2 * Math.PI * h.dark) / rate);
  const late = Math.round(0.018 * rate);
  const n = send.length;
  const [left, right] = out;
  for (let pass = loop ? 0 : 1; pass < 2; pass++)
    for (let i = pass ? 0 : Math.max(0, n - Math.round(h.t60 * 1.2 * rate)); i < n; i++) {
      let sum = 0;
      for (let j = 0; j < 8; j++) {
        low[j]! += k * ((lines[j] as Float32Array)[at[j] as number]! - low[j]!);
        o[j] = low[j]! * (g[j] as number);
        sum += o[j]!;
      }
      const inp = (i >= late ? send[i - late] : loop ? send[n + i - late] : 0) ?? 0;
      for (let j = 0; j < 8; j++) {
        const l = lines[j] as Float32Array;
        l[at[j] as number] = o[j]! - sum * 0.25 + inp * (j & 1 ? -0.5 : 0.5);
        if (++at[j]! === l.length) at[j] = 0;
      }
      if (pass) {
        left[i]! += (o[0]! - o[2]! + o[4]! - o[6]! + o[1]! * 0.5) * 0.5;
        right[i]! += (o[1]! - o[3]! + o[5]! - o[7]! + o[0]! * 0.5) * 0.5;
      }
    }
}

/** Plays every part into one stereo loop of exactly `sec` seconds, at one loudness, never clipped. */
export function mix(
  parts: readonly Part[],
  o: { rate: number; sec: number; hall: Hall; level: number; seed: number },
): Stereo {
  const n = Math.round(o.sec * o.rate);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const send = new Float32Array(n);
  const own = new Float32Array(n);
  const rand = stream(o.seed);
  const room: Room = { rate: o.rate, rand };
  for (const p of parts) {
    const a = ((p.pan + 1) * Math.PI) / 4;
    const gl = Math.cos(a) * Math.SQRT2 * p.gain;
    const gr = Math.sin(a) * Math.SQRT2 * p.gain;
    const gs = p.gain * p.send * o.hall.wet;
    own.fill(0);
    // The same note comes round many times in a tune: it is played once and laid in again.
    const known = new Map<string, Float32Array>();
    for (const note of p.notes) {
      const vel = Math.round(note.vel * 20) / 20;
      const key = `${note.midi}|${note.dur.toFixed(2)}|${vel}`;
      let b = known.get(key);
      if (!b) known.set(key, (b = playNote(room, p.play, hzOf(note.midi), note.dur, vel)));
      const live = 1 + (rand() - 0.5) * 0.14;
      let at = Math.round((note.at + (rand() - 0.5) * p.loose) * o.rate) % n;
      if (at < 0) at += n;
      for (let from = 0; from < b.length; at = 0) {
        const run = Math.min(b.length - from, n - at);
        for (let i = 0; i < run; i++) own[at + i]! += (b[from + i] as number) * live;
        from += run;
      }
    }
    for (let i = 0; i < n; i++) {
      const x = own[i] as number;
      left[i]! += x * gl;
      right[i]! += x * gr;
      send[i]! += x * gs;
    }
  }
  filter(send, o.rate, 'high', 180, 0.7);
  hall(send, [left, right], o.rate, o.hall, true);
  let power = 0;
  for (let i = 0; i < n; i++) power += left[i]! ** 2 + right[i]! ** 2;
  const g = o.level / (Math.sqrt(power / (2 * n)) || 1);
  for (const ch of [left, right])
    for (let i = 0; i < n; i++) {
      const x = ch[i]! * g;
      const loud = Math.abs(x);
      ch[i] = loud < 0.5 ? x : Math.sign(x) * (0.5 + 0.45 * Math.tanh((loud - 0.5) / 0.45));
    }
  return [left, right];
}
