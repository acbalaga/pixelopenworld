import type { Instrument, SongDef } from './types';
import { POOL_TILE } from '../world/dungeons/wyrmstairPool';

/**
 * The eight songs (POW-M6-10). Tips in towns, party Stamina, calm for creatures, and two that open
 * small secrets Dawnmeadow already has: the bell stone's chest and the sundial door. Each song's
 * rhythm is its list of gaps, in beats of `PERFORM.beatTicks`.
 */
export const SONGS: readonly SongDef[] = [
  {
    id: 'song.road',
    tier: 1,
    instrument: 'flute',
    effect: 'tip',
    points: 0,
    gaps: [1, 1, 1, 1, 2, 1, 1],
  },
  {
    id: 'song.hearth',
    tier: 1,
    instrument: 'lute',
    effect: 'tip',
    points: 3,
    gaps: [1, 1, 2, 1, 1, 2, 1],
  },
  {
    id: 'song.march',
    tier: 1,
    instrument: 'drum',
    effect: 'party',
    points: 5,
    gaps: [1, 1, 1, 1, 1, 1, 1],
  },
  {
    id: 'song.cradle',
    tier: 2,
    instrument: 'flute',
    effect: 'calm',
    points: 15,
    gaps: [2, 1, 1, 2, 1, 1, 2, 1, 1],
  },
  {
    id: 'song.reel',
    tier: 2,
    instrument: 'lute',
    effect: 'tip',
    points: 18,
    gaps: [1, 1, 1, 2, 1, 1, 1, 2, 1],
  },
  {
    id: 'song.drumline',
    tier: 2,
    instrument: 'drum',
    effect: 'party',
    points: 20,
    gaps: [1, 2, 1, 1, 2, 1, 1, 1, 1],
  },
  {
    id: 'song.bell_toll',
    tier: 3,
    instrument: 'flute',
    effect: 'secret',
    points: 10,
    gaps: [2, 2, 1, 1, 2, 2, 1, 1, 2, 1],
    opens: { flag: 'secret.bell_stone', x: 107, y: 201, radius: 4 },
  },
  {
    id: 'song.noon_round',
    tier: 3,
    instrument: 'lute',
    effect: 'secret',
    points: 12,
    gaps: [1, 2, 1, 2, 1, 1, 1, 2, 1, 1],
    opens: { flag: 'secret.sundial', x: 201, y: 239, radius: 4 },
  },
  // The keepers' shanty (POW-M8-06 part B2): the words are on a plaque in the Quiet Hooks hall.
  // Sung at the Feeding Pool once it is fed, it quiets Old Coil.
  {
    id: 'song.keepers_shanty',
    tier: 3,
    instrument: 'flute',
    effect: 'secret',
    points: 30,
    gaps: [2, 1, 1, 2, 2, 1, 1, 2, 1, 2],
    opens: { flag: 'flag.feeding_shanty', x: POOL_TILE.x, y: POOL_TILE.y, radius: 5 },
  },
  // The Sleeper's Tune (POW-M9-09): the tenth of the Undercroft's pieces, and the only one that is not a thing.
  // Ordinary creatures that hear it lie down for a while, whatever their tier.
  {
    id: 'song.sleeper',
    tier: 4,
    instrument: 'flute',
    effect: 'sleep',
    points: 0,
    needsFlag: 'uc.tune',
    gaps: [2, 2, 1, 1, 2, 2, 2, 1, 1, 2, 2, 1, 2],
  },
];

export const SONG_BY_ID: Readonly<Record<string, SongDef>> = Object.fromEntries(
  SONGS.map((s) => [s.id, s]),
);

/** The instrument items, by kind. */
export const INSTRUMENT_ITEMS: Readonly<Record<Instrument, string>> = {
  flute: 'item.flute_reed',
  lute: 'item.lute_oak',
  drum: 'item.drum_hide',
};
