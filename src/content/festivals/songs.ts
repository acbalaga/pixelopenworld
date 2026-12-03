import type { Instrument, SongDef } from './types';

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
