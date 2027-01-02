import { SFX } from '../../content/audio/sfx';
import { TRACKS } from '../../content/audio/tracks';
import { AUDIO_TUNABLES } from '../../content/balance/audio';
import { arrange } from './score/arrange';
import { renderEffect } from './score/effects';
import { mix } from './score/mix';

const RATE = AUDIO_TUNABLES.rate;

export type SoundRequest = { type: 'tune'; id: string } | { type: 'effect'; id: string };
/** One side for an effect, two for a tune, none if it could not be made. */
export interface SoundReply {
  id: string;
  sides: Float32Array[];
  /** For an effect: the bus it plays on, and how far its pitch may stray. */
  bus?: 'effects' | 'ui';
  vary?: number;
  /** For a tune that comes in pieces: where this one goes, and how long the whole is, in samples. */
  at?: number;
  of?: number;
}

/** Every effect, the ones a player hears first at the front. */
export const SOUND_ORDER: readonly string[] = SFX.map((s) => s.id);

/** Makes one sound. Slow on purpose: only the audio worker calls it. */
export function makeSound(r: SoundRequest): SoundReply {
  if (r.type === 'effect') {
    const def = SFX.find((s) => s.id === r.id);
    if (!def) return { id: r.id, sides: [] };
    return { id: r.id, sides: [renderEffect(def, RATE)], bus: def.bus, vary: def.vary ?? 0 };
  }
  const t = TRACKS.find((x) => x.id === r.id);
  if (!t) return { id: r.id, sides: [] };
  const s = arrange(t);
  return {
    id: r.id,
    sides: mix(s.parts, { rate: RATE, sec: s.sec, hall: s.hall, level: s.level, seed: 7 }),
  };
}
