import type { Season } from '../balance/time';

/** The six contests of the autumn fair. */
export const CONTEST_IDS = ['cooking', 'crop', 'fishing', 'music', 'pit', 'race'] as const;
export type ContestId = (typeof CONTEST_IDS)[number];

/**
 * A festival is a data record (POW-M6-10): the season and day it falls on, the hub it gathers in,
 * what the hub is dressed with, its contests and its stall. A festival whose hub is not baked yet
 * does nothing: the calendar names it but the world does not change.
 */
export interface FestivalDef {
  id: string;
  season: Season;
  /** Day of the season, 1 to 7. */
  day: number;
  hub: string;
  /** False until the hub's world is baked. */
  baked: boolean;
  /** What the hub is dressed with while it runs: fixture kind and world tile. */
  dressing: readonly { kind: string; x: number; y: number }[];
  contests: readonly ContestId[];
  /** The stall's goods are the fair's `FAIR.stall`, or none. */
  stall: boolean;
}

export const FESTIVALS: readonly FestivalDef[] = [
  {
    id: 'festival.spring',
    season: 'spring',
    day: 4,
    hub: 'region2',
    baked: false,
    dressing: [],
    contests: [],
    stall: false,
  },
  {
    id: 'festival.summer',
    season: 'summer',
    day: 4,
    hub: 'region3',
    baked: false,
    dressing: [],
    contests: [],
    stall: false,
  },
  {
    id: 'festival.harvest',
    season: 'autumn',
    day: 4,
    hub: 'hearthford',
    baked: true,
    // Hearthford's square, in world tiles (the town's top left is 164, 164).
    dressing: [
      { kind: 'fixture.fair_stall', x: 188, y: 197 },
      { kind: 'fixture.fair_stage', x: 200, y: 194 },
      ...[183, 187, 197, 202].map((x) => ({ kind: 'fixture.fair_bunting', x, y: 187 })),
      ...[190, 198].map((x) => ({ kind: 'fixture.fair_bunting', x, y: 200 })),
    ],
    contests: CONTEST_IDS,
    stall: true,
  },
  {
    id: 'festival.winter',
    season: 'winter',
    day: 4,
    hub: 'region4',
    baked: false,
    dressing: [],
    contests: [],
    stall: false,
  },
];

export const FESTIVAL_BY_ID: Readonly<Record<string, FestivalDef>> = Object.fromEntries(
  FESTIVALS.map((f) => [f.id, f]),
);
