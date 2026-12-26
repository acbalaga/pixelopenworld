/**
 * The Undercroft's own rules come with its region (POW-M9-09): `platform/under` brings them with the region's
 * pack, so the first download does not carry them. The region is never entered before its pack is here, and
 * nothing outside it needs them.
 */
import type { BossDef } from '../../content/creatures/bosses/types';
import { findBoss } from '../../content/registry';
import { UNDERCROFT } from '../../content/world/undercroftStairs';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import type { Hands } from '../systems/bossDesert';

export interface UnderSim {
  /** The rooms' rules, once a tick. */
  system(state: SimState): void;
  /** Once a tick for a boss that is up. True while it leaves its pattern alone. */
  bossTurn(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean;
  /** Uses a piece of the rope works. */
  useRope(state: SimState, who: EntityId, id: EntityId): void;
  /** A hand on a fixture with a rule of the deep. True when that was all there was to it. */
  use(state: SimState, who: EntityId, id: EntityId): boolean;
  /** How far off a creature of the deep notices somebody, percent of its own reach. */
  notices(state: SimState, creature: string, by: EntityId, who: EntityId): number;
  /** Whether somebody weighs exactly this much. */
  pressed(state: SimState, who: EntityId, exact: number): boolean;
  /** What somebody weighs, stones and all. */
  weight(state: SimState, who: EntityId): number;
  /** How hard a lodestone has somebody, percent of a walk. */
  pull(state: SimState, who: EntityId): number;
}

let sim: UnderSim | null = null;
export const bringUnderSim = (s: UnderSim): void => {
  sim = s;
};
export const underSim = (): UnderSim | null => sim;

/** How far off a creature notices somebody, percent of its own reach: only the deep has its own ideas. */
export const deepNotice = (
  state: SimState,
  creature: string,
  by: EntityId,
  who: EntityId,
): number => (state.region === UNDERCROFT ? (sim?.notices(state, creature, by, who) ?? 100) : 100);

/** Percent of a blow's damage for how heavy whoever it lands on is: the Weigher's, and nobody else's. */
export function weighsPct(state: SimState, src: EntityId, dst: EntityId): number {
  const b = getComp(state.entities, src, 'boss');
  const pct = b ? findBoss(b.id)?.weighs : undefined;
  return pct && sim && getComp(state.entities, dst, 'avatar') ? pct * sim.weight(state, dst) : 100;
}

/** Runs after the fixtures and the movers, before the bosses. */
export const undercroftSystem = (state: SimState): void => sim?.system(state);
