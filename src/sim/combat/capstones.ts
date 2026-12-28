import { T100 } from '../../content/balance/techniques100';
import { TECHNIQUES } from '../../content/combat/techniques';
import { getComp, type EntityId } from '../kernel/entities';
import { isPartyEnt } from '../party';
import type { SimState } from '../state';
import { applyStatus, hasStatus } from '../statuses';
import { isGreatFoe } from '../systems/ai';
import { centerPx, foes } from './fighter';
import { len } from './geometry';
import { crowned } from './knowledge';

/**
 * The capstones of a fight (POW-M9-10 part C): what a Grandmaster's killing blow, parry, perfect dodge or
 * spell sets off. What a blow of theirs is worth is `crownedPct.ts`. Numbers: `balance/techniques100.ts`.
 */

const between = (state: SimState, a: EntityId, b: EntityId): number => {
  const p = centerPx(state, a);
  const q = centerPx(state, b);
  return p && q ? len({ x: p.x - q.x, y: p.y - q.y }) : Infinity;
};

/** Gives back a share of the Stamina bar. */
function wind(state: SimState, who: EntityId, pct: number): void {
  const p = getComp(state.entities, who, 'pools');
  if (p) p.sta = Math.min(p.staMax, p.sta + Math.floor((p.staMax * pct) / 100));
}

/** Runs after `masterySystem`, on the same events, before statuses run out. */
export function capstoneSystem(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (!e) continue;
    if (e.type === 'killed') {
      if (getComp(state.entities, e.src, 'avatar')) felled(state, e.src, e.dst, e.tag);
    } else if (e.type === 'parried') {
      if (!crowned(state, e.who, 'skill.shieldcraft')) continue;
      wind(state, e.who, T100.shield.staPct);
      applyStatus(state, e.who, 'warded', e.who, { ticks: T100.shield.wardTicks });
    } else if (e.type === 'perfectDodge') {
      const f = getComp(state.entities, e.id, 'fighter');
      if (f && crowned(state, e.id, 'skill.evasion'))
        f.cooldowns = f.cooldowns.map((n) => Math.max(0, n - T100.evasion.restTicks));
    } else if (e.type === 'techniqueUsed') {
      const skill = TECHNIQUES[e.technique]?.skill;
      if (!skill || !crowned(state, e.who, skill)) continue;
      if (skill === 'skill.gale')
        applyStatus(state, e.who, 'tailwind', e.who, { ticks: T100.gale.ticks });
      if (skill === 'skill.mending') {
        wind(state, e.who, T100.mending.staPct);
        for (const id of state.crowd?.ents.keys() ?? [])
          if (isPartyEnt(state, id) && between(state, id, e.who) <= T100.mending.radius)
            wind(state, id, T100.mending.staPct);
      }
    }
  }
}

/** A foe the avatar felled: what that sets off. */
function felled(state: SimState, who: EntityId, dst: EntityId, tag: string): void {
  const has = (skill: string): boolean => crowned(state, who, skill);
  const near = (r: number): EntityId[] =>
    foes(state, 0)
      .filter((id) => id !== dst && between(state, id, dst) <= r)
      .sort((a, b) => between(state, a, dst) - between(state, b, dst) || a - b);
  if (tag === 'blades' && has('skill.blades')) {
    wind(state, who, T100.blades.staPct);
    const f = getComp(state.entities, who, 'fighter');
    if (f)
      f.cooldowns = f.cooldowns.map((n, i) =>
        TECHNIQUES[f.slots[i] ?? '']?.skill === 'skill.blades' ? 0 : n,
      );
  }
  if (tag === 'heavy' && has('skill.heavy_arms'))
    for (const id of near(T100.heavy.radius))
      if (!isGreatFoe(state, id)) applyStatus(state, id, 'dazed', who, { ticks: T100.heavy.ticks });
  if (has('skill.ember') && hasStatus(state, dst, 'burning'))
    for (const id of near(T100.ember.radius)) applyStatus(state, id, 'burning', who);
  if (has('skill.hexing') && hasStatus(state, dst, 'hexed')) {
    const next = near(T100.hexing.radius).find((id) => !hasStatus(state, id, 'hexed'));
    if (next !== undefined) applyStatus(state, next, 'hexed', who);
  }
}
