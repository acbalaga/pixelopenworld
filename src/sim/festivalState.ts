import { CONTESTS, type Contest } from '../content/balance/festivals';
import { STALL_BY_ID } from '../content/festivals';
import { SONG_BY_ID } from '../content/festivals/songs';

/**
 * The saved shape of the fair and of Performance (POW-M6-10). Kept apart from `festival.ts` so the
 * state module can build and load it without pulling in the rules. Everything here is small: a few
 * entries, a token count and a play count per song.
 */

/** One contest entry in the fair now. `score` is null until the contest has one. */
export interface ContestEntry {
  score: number | null;
  /** 0 until the contest is placed, then 1 to 6. */
  place: number;
  /** Pit bracket only: bouts fought and won so far. */
  bouts?: number;
  wins?: number;
}

/** The crop carried to show: the best the player has harvested since the last fair. */
export interface ShowCrop {
  item: string;
  quality: number;
  soil: number;
  giant: boolean;
  /** A giant's weight, rolled when it was harvested. 0 for an ordinary crop. */
  weight: number;
}

export interface FestivalState {
  /** The day index of the fair these records belong to, or -1. */
  fair: number;
  /** The fair day the player was last welcomed on (friendship points were given once). */
  attended: number;
  entries: Partial<Record<Contest, ContestEntry>>;
  /** Tokens held, and earned in the fair now (at most `FAIR.tokens.perFair`). */
  tokens: number;
  earnedFair: number;
  /** Contests with a ribbon, kept for good. */
  ribbons: Contest[];
  /** Stall goods bought in the fair now, by good id. */
  bought: Record<string, number>;
  /** The derby's biggest fish this fair, in cm. */
  fishBest: number;
  show: ShowCrop | null;
}

export interface PerformState {
  /** Times each song was played through, by song id. A song with a count is known. */
  plays: Record<string, number>;
  /** The in-game day tips are counted for, and the coin they came to. */
  tipsDay: number;
  tips: number;
}

export function newFestival(): FestivalState {
  return {
    fair: -1,
    attended: -1,
    entries: {},
    tokens: 0,
    earnedFair: 0,
    ribbons: [],
    bought: {},
    fishBest: 0,
    show: null,
  };
}

export function newPerform(): PerformState {
  return { plays: {}, tipsDay: -1, tips: 0 };
}

const nat = (n: unknown): number =>
  typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;

/** Loaded records, with anything unreadable dropped and never invented. */
export function normalFestival(raw: FestivalState | undefined): FestivalState {
  if (!raw || typeof raw !== 'object') return newFestival();
  const entries: FestivalState['entries'] = {};
  for (const c of CONTESTS) {
    const e = raw.entries?.[c];
    if (!e) continue;
    entries[c] = {
      score: typeof e.score === 'number' && Number.isFinite(e.score) ? e.score : null,
      place: nat(e.place),
      ...(e.bouts !== undefined ? { bouts: nat(e.bouts) } : {}),
      ...(e.wins !== undefined ? { wins: nat(e.wins) } : {}),
    };
  }
  const bought: Record<string, number> = {};
  for (const [id, n] of Object.entries(raw.bought ?? {})) if (STALL_BY_ID[id]) bought[id] = nat(n);
  const s = raw.show;
  const show =
    s && typeof s.item === 'string'
      ? {
          item: s.item,
          quality: nat(s.quality),
          soil: nat(s.soil),
          giant: s.giant === true,
          weight: nat(s.weight),
        }
      : null;
  return {
    fair: Number.isInteger(raw.fair) ? raw.fair : -1,
    attended: Number.isInteger(raw.attended) ? raw.attended : -1,
    entries,
    tokens: nat(raw.tokens),
    earnedFair: nat(raw.earnedFair),
    ribbons: (raw.ribbons ?? []).filter((c, i, a) => CONTESTS.includes(c) && a.indexOf(c) === i),
    bought,
    fishBest: nat(raw.fishBest),
    show,
  };
}

export function normalPerform(raw: PerformState | undefined): PerformState {
  if (!raw || typeof raw !== 'object') return newPerform();
  const plays: Record<string, number> = {};
  for (const [id, n] of Object.entries(raw.plays ?? {})) if (SONG_BY_ID[id]) plays[id] = nat(n);
  return {
    plays,
    tipsDay: Number.isInteger(raw.tipsDay) ? raw.tipsDay : -1,
    tips: nat(raw.tips),
  };
}
