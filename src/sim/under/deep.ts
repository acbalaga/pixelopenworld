/**
 * What the deeper five depths keep while somebody is in a room (POW-M9-09, regions/09-the-undercroft). None of it is
 * saved: whoever comes in again finds the room as it was.
 */
import { FIXTURES } from '../../content/world/fixtures';
import type { Lane, UnderRule, Way } from '../../content/world/underRules';
import { centerPx } from '../combat/center';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit, type SimEvent } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';

const TILE = 16;

/** Something heard, px, `r` px off at the most, and who made it (a chime has nobody). */
export interface Sound extends Vec {
  r: number;
  at: number;
  by?: EntityId;
}

export interface Deep {
  /** What there was to hear lately (the Listening Dark), and the tick of the last step. */
  sounds: Sound[];
  step: number;
  /** Stones carried, and which pan or pile the hand was at last: whether it was taking (the Weighing Rooms). */
  stones: number;
  hand?: { kind: string; take: boolean } | undefined;
  /** Stones in each pan somebody has touched. */
  pans: Record<string, number>;
  /** Ticks stood on a floor that will not have it, or with one's back to a wall. */
  thin: number;
  shy: number;
  /** Each stretch of the Long Straight: right ones in a row, the odd door, and what is odd about it (1 to 8). */
  halls: Record<string, { run: number; odd: number; what: number }>;
  /** The Sleeper: the tick another part of it stirs, and how many have. */
  wake?: { at: number; n: number } | undefined;
}

export const deepOf = (state: SimState): Deep =>
  (state.deep ??= { sounds: [], step: 0, stones: 0, pans: {}, thin: 0, shy: 0, halls: {} });

export type Step = Extract<SimEvent, { type: 'under' }>['step'];
export const say = (state: SimState, who: EntityId, step: Step, n?: number): void =>
  void emit(state.events, { type: 'under', who, step, ...(n === undefined ? {} : { n }) });

/** Every fixture here that has a rule of one of these kinds, with it. */
export function* rulesOf<K extends UnderRule['is']>(
  state: SimState,
  ...is: K[]
): Generator<{ id: EntityId; kind: string; rule: Extract<UnderRule, { is: K }> }> {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const kind = getComp(state.entities, id, 'fixture')!.kind;
    const rule = FIXTURES[kind]?.under;
    if (rule && (is as string[]).includes(rule.is))
      yield { id, kind, rule: rule as Extract<UnderRule, { is: K }> };
  }
}

/** The tile something stands on. */
export const tileAt = (p: Vec): Vec => ({
  x: Math.floor(p.x / SUBPX / TILE),
  y: Math.floor((p.y / SUBPX - 1) / TILE),
});

/** Whether a tile is in a lane laid from the fixture `id`. */
export function inLane(state: SimState, id: EntityId, [x, y, w, h]: Lane, t: Vec): boolean {
  const o = tileAt(getComp(state.entities, id, 'pos')!);
  return t.x >= o.x + x && t.y >= o.y + y && t.x < o.x + x + w && t.y < o.y + y + h;
}

const STEPS: Readonly<Record<Way, Vec>> = {
  0: { x: 0, y: -1 },
  2: { x: 1, y: 0 },
  4: { x: 0, y: 1 },
  6: { x: -1, y: 0 },
};
export const way = (d: Way): Vec => STEPS[d];

/** Everybody playing who is up, with the tile their middle is on. */
export function heroes(state: SimState): { id: EntityId; tile: Vec; at: Vec }[] {
  return query(state.entities, 'avatar', 'pos').flatMap((id) => {
    if (getComp(state.entities, id, 'fighter')?.state === 'dead') return [];
    const at = centerPx(state, id);
    return at ? [{ id, at, tile: { x: Math.floor(at.x / TILE), y: Math.floor(at.y / TILE) } }] : [];
  });
}
