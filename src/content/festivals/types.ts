import type { Contest } from '../balance/festivals';

/**
 * A festival is a data record (POW-M6-10, design/13 section 8): when it falls, where, how the hub
 * is dressed, which contests it holds and what its stall sells. A festival whose hub is not baked
 * yet (`baked: false`) shows on the calendar and does nothing until its region arrives.
 */
export interface FestivalDef {
  id: string;
  /** Season and day of the season (1 to 7). One in-game day long. */
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  day: number;
  /** The hub it is held in, as a place id. */
  hub: string;
  /** The region the hub is in: regions share tile coordinates, so a place alone is not enough. */
  region: string | null;
  baked: boolean;
  /** Text key prefix in `strings/festivals.ts`. */
  name: string;
  contests: readonly Contest[];
  /** Stall goods by id (`STALL_GOODS`). */
  stall: readonly string[];
}

export type StallKind = 'seed' | 'furniture' | 'hat';

/** One thing the fair stall sells for tokens. */
export interface StallGood {
  id: string;
  item: string;
  kind: StallKind;
  /** Tokens, and how many a purchase gives. */
  tokens: number;
  qty: number;
}

export type Instrument = 'flute' | 'lute' | 'drum';
export type SongEffect = 'tip' | 'party' | 'calm' | 'secret' | 'sleep';

/** A song: its instrument, tier, what it does and the beats the rhythm input follows. */
export interface SongDef {
  id: string;
  tier: 1 | 2 | 3 | 4;
  instrument: Instrument;
  effect: SongEffect;
  /** Performance points needed to play it. */
  points: number;
  /** Known only once this journal flag is set (the Sleeper's Tune, POW-M9-09). */
  needsFlag?: string;
  /** Gaps between beats, in beats of `PERFORM.beatTicks` (1 or 2), one per beat after the first. */
  gaps: readonly number[];
  /** A secret song: the flag it sets when played within `radius` tiles of the spot. */
  opens?: { flag: string; x: number; y: number; radius: number };
}
