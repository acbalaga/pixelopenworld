import { PARTY } from '../content/balance/party';
import { getComp, query, type EntityId } from './kernel/entities';
import { rankOf } from './party';
import type { SimState } from './state';
import { activeCompanion, companionBody, companionCompetence } from './taming';

/**
 * Creatures scale with the party (POW-M6-22). When a creature first engages (it gets a target), its
 * Health and maximum Health are multiplied by a scale fixed for that fight. A solo player gets
 * exactly 1. The scale never changes mid-fight: a member who joins, leaves, falls or logs off does
 * not move it. A creature that resets at its leash drops the scale and takes a new one next time.
 * Damage, timing, XP and drops are untouched. No UI says anything about it.
 */

/** Creatures that have engaged since they last reset. Session only: a load starts every fight afresh. */
const engaged = new WeakMap<object, true>();

/** The members that count: Travelers in the party now. A tamed companion counts on its own below. */
function memberSlots(state: SimState): number[] {
  return (state.party?.members ?? []).map((m) => m.slot);
}

/** The Health scale for a fight started now. 1 with no party. `boss` picks `bossPerMember`. */
export function partyScale(state: SimState, boss: boolean): number {
  const S = PARTY.scale;
  const per = boss ? S.bossPerMember : S.perMember;
  let scale = 1;
  for (const slot of memberSlots(state)) {
    const c = Math.min(1, Math.max(0, rankOf(state, slot) / PARTY.rankFull));
    scale += per * (S.floor + (1 - S.floor) * c);
  }
  // A companion that fights beside the player counts by its bond, and takes no Traveler's slot (M6-06).
  const mine = activeCompanion(state);
  if (mine && mine.role === 'fight' && companionBody(state) !== null && !state.taming.mounted)
    scale += per * (S.floor + (1 - S.floor) * companionCompetence(state));
  return scale;
}

function isBossClass(state: SimState, id: EntityId): boolean {
  if (getComp(state.entities, id, 'boss')) return true;
  const kind = getComp(state.entities, id, 'ai')?.creature ?? '';
  return PARTY.scale.miniBossKinds.includes(kind);
}

/** Runs after the creature brains: scales the creatures that engaged this tick, restores those that reset. */
export function partyScaleSystem(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'leashReset') continue;
    const ai = getComp(state.entities, e.id, 'ai');
    const pools = getComp(state.entities, e.id, 'pools');
    if (!ai) continue;
    engaged.delete(ai);
    if (!ai.pscale || !pools) continue;
    pools.hpMax = ai.pscale.base;
    pools.hp = ai.pscale.base;
    delete ai.pscale;
  }
  for (const id of query(state.entities, 'ai', 'pools', 'fighter')) {
    const ai = getComp(state.entities, id, 'ai');
    const pools = getComp(state.entities, id, 'pools');
    const f = getComp(state.entities, id, 'fighter');
    if (!ai || !pools || !f || f.team !== 1 || f.state === 'dead') continue;
    if (ai.target === null || ai.pscale || engaged.has(ai)) continue;
    engaged.set(ai, true);
    const x = partyScale(state, isBossClass(state, id));
    if (x <= 1) continue;
    const base = pools.hpMax;
    ai.pscale = { x, base };
    pools.hpMax = Math.round(base * x);
    pools.hp = Math.round(pools.hp * x);
  }
}
