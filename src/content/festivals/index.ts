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
  /** Fixture kinds the square is dressed with while it runs. */
  dressing: readonly string[];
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
    dressing: ['fair.bunting', 'fair.stall', 'fair.stage'],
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
