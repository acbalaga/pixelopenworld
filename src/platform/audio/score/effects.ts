import type { EffectDef } from '../../../content/audio/types';
import { hall, stream, type Stereo } from './mix';
import { hzOf, midiOf } from './notation';
import { filter, playNote, type Room } from './voices';

/** The room an effect rings in, where it rings at all. */
const SMALL = { t60: 1.1, dark: 4200, wet: 0.5 };

/** What to multiply by, so the loudest 60 ms sits at `level` the way a phone and an ear hear it. */
function leveller(x: Float32Array, rate: number, level: number): number {
  const heard = filter(filter(x.slice(), rate, 'high', 350, 0.5), rate, 'peak', 3000, 0.8, 4);
  const w = Math.round(0.06 * rate);
  let power = 0;
  let most = 1e-9;
  let peak = 1e-6;
  for (let i = 0; i < x.length; i++) {
    power += heard[i]! ** 2 - (i >= w ? heard[i - w]! ** 2 : 0);
    most = Math.max(most, power);
    peak = Math.max(peak, Math.abs(x[i]!));
  }
  return Math.min(1.1 / peak, Math.pow(10, level / 20) / Math.sqrt(most / w));
}

/** Plays an effect into samples, trimmed of the silence at its end. */
export function renderEffect(def: EffectDef, rate: number): Float32Array {
  const rand = stream(def.id.length * 7919 + def.id.charCodeAt(def.id.length - 1));
  const room: Room = { rate, rand };
  const laid: { at: number; x: Float32Array; gain: number }[] = [];
  for (const l of def.layers) {
    const beats = l.notes ? l.notes.split(' ') : ['A4'];
    beats.forEach((b, i) => {
      for (const n of b.split('+'))
        laid.push({
          at: Math.round(((l.at ?? 0) + i * (l.gap ?? 0)) * rate),
          x: playNote(room, l.play, hzOf(midiOf(n)), l.dur ?? 0.1, l.vel ?? 0.8),
          gain: l.gain ?? 1,
        });
    });
  }
  const tail = def.hall ? Math.round(SMALL.t60 * rate) : 0;
  const out = new Float32Array(Math.max(...laid.map((p) => p.at + p.x.length)) + tail);
  for (const p of laid) for (let i = 0; i < p.x.length; i++) out[p.at + i]! += p.x[i]! * p.gain;
  if (def.hall) {
    const send = out.map((x) => x * (def.hall ?? 0) * SMALL.wet);
    const wet: Stereo = [new Float32Array(out.length), new Float32Array(out.length)];
    hall(send, wet, rate, SMALL, false);
    for (let i = 0; i < out.length; i++) out[i]! += (wet[0][i]! + wet[1][i]!) * 0.7;
  }
  const g = leveller(out, rate, def.level);
  let end = out.length;
  for (let i = 0; i < out.length; i++) {
    const x = out[i]! * g;
    const loud = Math.abs(x);
    out[i] = loud < 0.6 ? x : Math.sign(x) * (0.6 + 0.35 * Math.tanh((loud - 0.6) / 0.35));
  }
  while (end > 1 && Math.abs(out[end - 1]!) < 0.0008) end--;
  return out.slice(0, end);
}
