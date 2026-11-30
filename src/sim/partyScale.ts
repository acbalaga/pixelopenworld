import { PARTY } from '../content/balance/party';
import { getComp, type EntityId } from './kernel/entities';
import { rankOf } from './party';
import type { SimState } from './state';

/**
 * Creatures scale with the party (POW-M6-22, D29). A creature's Health is multiplied once, when it
 * first engages, by `1 + sum of perMember * (floor + (1 - floor) * c)` over the party's members,
 * `c` being competence from 0 to 1. Pure: no clock, no randomness.
 */

/** Competence from 0 to 1 for a rank: the straight line the party competence table uses. */
export const competenceOf = (rank: number): number =>
  Math.min(1, Math.max(0, rank / PARTY.rankFull));

/** The scale for members of these competences (0 to 1 each). A bare player is exactly 1. */
export function scaleFor(competences: readonly number[], boss: boolean): number {
  const S = PARTY.scale;
  const per = boss ? S.bossPerMember : S.perMember;
  let sum = 0;
  for (const c of competences) sum += per * (S.floor + (1 - S.floor) * c);
  return 1 + sum;
}

/**
 * Tamed companions (M6-06) will count as members by their own competence. Nothing yields one yet,
 * so this is the hook and it is empty.
 */
export function companionCompetences(state: SimState): number[] {
  void state;
  return [];
}

/** The competence of every party member now, downed ones included, plus companions. */
export function memberCompetences(state: SimState): number[] {
  const out = (state.party?.members ?? []).map((m) => competenceOf(rankOf(state, m.slot)));
  return [...out, ...companionCompetences(state)];
}

/** True if a creature entity is a boss or a mini boss. */
export function isBossLike(state: SimState, id: EntityId, creature: string): boolean {
  return !!getComp(state.entities, id, 'boss') || PARTY.miniBosses.includes(creature);
}
