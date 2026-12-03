/**
 * Songs (POW-M6-10, design/05 Performance). A song is played on an instrument in the off hand as a
 * short rhythm input: `beats` notes to land. What it does follows its kind. Eight songs: two for the
 * party's Stamina, two that calm creatures, two that earn tips in a town square, and two that open
 * small secrets the region already has.
 */
export type SongKind = 'party' | 'calm' | 'tips' | 'secret';

export interface SongDef {
  id: string;
  kind: SongKind;
  /** 1 to 3. Scores the music stage and sets how much a song gives. */
  tier: number;
  /** Performance points needed to play it. */
  points: number;
  /** Notes to land. */
  beats: number;
  /** Party: ticks of courage. Calm: the highest creature tier and the radius in px. */
  ticks?: number;
  maxTier?: number;
  radius?: number;
  /** Secret: the fixture kind of the vigil it wakes, and the flag its vigil sets. */
  opens?: { vigil: string; flag: string };
  /** Where it is learned: the song's own teacher, or the start. */
  learn: 'start' | 'rank';
}

export const SONGS: readonly SongDef[] = [
  {
    id: 'song.road_march',
    kind: 'party',
    tier: 1,
    points: 0,
    beats: 8,
    ticks: 600,
    learn: 'start',
  },
  {
    id: 'song.camp_waltz',
    kind: 'party',
    tier: 2,
    points: 10,
    beats: 10,
    ticks: 900,
    learn: 'rank',
  },
  {
    id: 'song.low_lullaby',
    kind: 'calm',
    tier: 1,
    points: 5,
    beats: 8,
    ticks: 150,
    maxTier: 1,
    radius: 90,
    learn: 'start',
  },
  {
    id: 'song.deep_lullaby',
    kind: 'calm',
    tier: 2,
    points: 15,
    beats: 10,
    ticks: 150,
    maxTier: 2,
    radius: 110,
    learn: 'rank',
  },
  { id: 'song.market_jig', kind: 'tips', tier: 1, points: 0, beats: 8, learn: 'start' },
  { id: 'song.hearth_ballad', kind: 'tips', tier: 3, points: 12, beats: 12, learn: 'rank' },
  {
    id: 'song.bell_toll',
    kind: 'secret',
    tier: 2,
    points: 15,
    beats: 8,
    opens: { vigil: 'fixture.sec_bell_vigil', flag: 'secret.bell_stone' },
    learn: 'rank',
  },
  {
    id: 'song.sundial_hymn',
    kind: 'secret',
    tier: 2,
    points: 8,
    beats: 8,
    opens: { vigil: 'fixture.sec_sundial_vigil', flag: 'secret.sundial' },
    learn: 'rank',
  },
];

export const SONG_BY_ID: Readonly<Record<string, SongDef>> = Object.fromEntries(
  SONGS.map((s) => [s.id, s]),
);

/** Instruments (off-hand tools): what plays and who makes them. */
export const INSTRUMENT_ITEMS: readonly string[] = [
  'item.flute_reed',
  'item.lute_oak',
  'item.drum_hide',
];
