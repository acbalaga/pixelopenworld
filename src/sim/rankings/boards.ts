import { CREATURE_IDS, UNCOUNTED_REGIONS, indexedRegion } from '../../content/regionIndex';
import { DUELS } from '../../content/balance/mail';
import { RANKINGS } from '../../content/balance/rankings';
import { SKILLS } from '../../content/skills';
import type { Archetype } from '../../content/travelers/types';
import { identitiesOf } from '../travelers/generate';
import { hash01 } from '../travelers/dice';
import { SKILL_LIST } from '../travelers/lists';
import type { TravelerIdentity, TravelerLife } from '../travelers/types';

/**
 * Rankings (POW-M5-09, design/07 Rankings, design/12 3.4). Pure: a board is a sort of the Travelers'
 * values and the player's, computed from lives and the player's facts and never saved. A tie goes to
 * the Traveler, so the player must pass a Traveler to stand above them.
 */

/** The boards that are not skills. Festivals count contests won (POW-M8-10 part B). */
export const OTHER_BOARDS = [
  'wealth',
  'bestiary',
  'map',
  'fishing',
  'duels',
  'festivals',
  'renown',
] as const;
/** A board id: a skill id (`skill.fishing`) or one of the others. */
export type BoardId = string;

export const isSkillBoard = (b: BoardId): boolean => b.startsWith('skill.');

/**
 * Every board, skills first in content order. The last is how far out anybody has walked in the Unwritten
 * (POW-M11-08): it is not one of those everybody knows of, and is there once the player has a value on it.
 */
export const ALL_BOARDS: readonly BoardId[] = [...Object.keys(SKILLS), ...OTHER_BOARDS, 'furthest'];

/** What the player brings to a board. The caller reads these from the sim state and the map. */
export interface PlayerFacts {
  handle: string;
  /** Points by skill id. */
  points: Readonly<Record<string, number>>;
  coin: number;
  /** Creatures in the Bestiary. */
  bestiary: number;
  /** Percent of the map uncovered, 0 to 100. */
  mapPercent: number;
  /** Fish landed, in total. */
  fishLanded: number;
  /** Duels the player has won (M5-12). */
  duelWins: number;
  /** Contests won at the fair and the festivals (POW-M8-10 part B). */
  festivalWins: number;
  /** The furthest past the edge of the map they have been, in steps. */
  furthest: number;
}

export interface BoardRow {
  /** The Traveler's slot, null for the player, or -1 for one who is none of the Travelers. */
  slot: number | null;
  handle: string;
  value: number;
  /** 1 for the top. */
  rank: number;
}

export interface Board {
  id: BoardId;
  /** Every placed row, best first. The player is in it when they have a value above zero. */
  rows: readonly BoardRow[];
  /** The player's rank, or null when they have no value on this board. */
  playerRank: number | null;
  /** The player's value on this board. */
  playerValue: number;
}

/** Every creature a Bestiary can hold, in every region (the index: whatever packs are loaded). */
const BESTIARY_ENTRIES = CREATURE_IDS.filter(
  (c) =>
    !c.endsWith('training_dummy') && !UNCOUNTED_REGIONS.has(indexedRegion('creature', c) ?? ''),
).length;
const pointsIn = (life: TravelerLife, skill: string): number => {
  const i = SKILL_LIST.indexOf(skill);
  if (i < 0) return 0;
  for (const [s, p] of life.build) if (s === i) return p;
  return 0;
};
const totalPoints = (life: TravelerLife): number => life.build.reduce((a, [, p]) => a + p, 0);

/** The value a Traveler has on a board, from their life and identity. Whole numbers. */
export function travelerValue(board: BoardId, t: TravelerIdentity, life: TravelerLife): number {
  if (isSkillBoard(board)) return pointsIn(life, board);
  const arch: Archetype = t.archetype;
  const R = RANKINGS;
  switch (board) {
    case 'wealth':
      return life.coin;
    case 'bestiary':
      return Math.min(
        Math.floor(BESTIARY_ENTRIES * R.travelerCap),
        Math.round(totalPoints(life) * R.bestiaryPerPoint[arch]),
      );
    case 'map':
      return Math.min(
        Math.floor(100 * R.travelerCap),
        Math.round(totalPoints(life) * R.mapPerPoint[arch]),
      );
    case 'fishing':
      return Math.round(pointsIn(life, 'skill.fishing') * R.fishPerPoint);
    case 'duels':
      return Math.round(totalPoints(life) * DUELS.boardPerPoint[t.temper]);
    case 'festivals':
      return Math.round(totalPoints(life) * R.festivalPerPoint[arch]);
    case 'furthest':
      return stepsOut(t, totalPoints(life));
    case 'renown':
      return renownOf(totalPoints(life), travelerValue('bestiary', t, life), life.coin);
    default:
      return 0;
  }
}

/** How far out a Traveler has been: nobody new goes at all, and nobody goes as far as they say. */
function stepsOut(t: TravelerIdentity, points: number): number {
  const R = RANKINGS.furthest;
  if (points < R.fromPoints) return 0;
  const most = R.most * (0.55 + 0.45 * hash01(1120, t.slot, 1120, 0));
  return Math.round(Math.min(most, points * R.perPoint[t.archetype]));
}

function renownOf(points: number, bestiary: number, coin: number): number {
  const R = RANKINGS.renown;
  return Math.floor(points / R.pointsPer) + bestiary + Math.floor(coin / R.coinPer);
}

/** The value the player has on a board. */
export function playerValue(board: BoardId, f: PlayerFacts): number {
  if (isSkillBoard(board)) return f.points[board] ?? 0;
  switch (board) {
    case 'wealth':
      return f.coin;
    case 'bestiary':
      return f.bestiary;
    case 'map':
      return f.mapPercent;
    case 'fishing':
      return f.fishLanded;
    case 'duels':
      return f.duelWins;
    case 'festivals':
      return f.festivalWins;
    case 'furthest':
      return f.furthest;
    case 'renown':
      return renownOf(
        Object.values(f.points).reduce((a, b) => a + b, 0),
        f.bestiary,
        f.coin,
      );
    default:
      return 0;
  }
}

/**
 * One board: the Travelers with a value above zero and the player, best first. Ties go to the
 * lower slot, and the player stands below every Traveler of equal value.
 */
export function computeBoard(
  board: BoardId,
  seed: number,
  lives: readonly TravelerLife[],
  facts: PlayerFacts,
): Board {
  const ids = identitiesOf(seed);
  const entries: { slot: number | null; handle: string; value: number }[] = [];
  for (const t of ids) {
    const life = lives[t.slot];
    if (!life) continue;
    const value = travelerValue(board, t, life);
    if (value > 0) entries.push({ slot: t.slot, handle: t.handle, value });
  }
  if (board === 'furthest') entries.push({ slot: -1, ...RANKINGS.furthest.first });
  const mine = playerValue(board, facts);
  if (mine > 0) entries.push({ slot: null, handle: facts.handle, value: mine });
  entries.sort((a, b) => {
    if (a.value !== b.value) return b.value - a.value;
    if ((a.slot === null) !== (b.slot === null)) return a.slot === null ? 1 : -1;
    return (a.slot ?? 0) - (b.slot ?? 0);
  });
  const rows = entries.map((e, i) => ({ ...e, rank: i + 1 }));
  const me = rows.find((r) => r.slot === null);
  return { id: board, rows, playerRank: me?.rank ?? null, playerValue: mine };
}

/**
 * The Travelers the player has newly passed on a board: they stood above the player before (a
 * player with no value stands below everyone) and stand below now, and they are among the top `n`
 * Travelers of the board.
 */
export function passedBetween(prev: Board | null, next: Board, n: number): number[] {
  if (next.playerRank === null) return [];
  const above = (b: Board | null, slot: number): boolean => {
    if (b === null || b.playerRank === null) return true;
    const r = b.rows.find((x) => x.slot === slot);
    return r !== undefined && r.rank < b.playerRank;
  };
  const out: number[] = [];
  let place = 0;
  for (const r of next.rows) {
    if (r.slot === null) continue;
    place++;
    if (place > n) break;
    if (r.rank > next.playerRank && above(prev, r.slot)) out.push(r.slot);
  }
  return out;
}
