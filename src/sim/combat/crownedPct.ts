import { T100 } from '../../content/balance/techniques100';
import { getComp, type EntityId } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import { hasStatus } from '../mods';
import type { SimState } from '../state';
import { crowned } from './knowledge';

/** Blows in a row on one foe with bare hands, by who strikes. Not saved: it lasts a few seconds. */
const runs = new WeakMap<SimState, { dst: EntityId; n: number; at: number }>();

/** Px between two units' feet. */
const apart = (state: SimState, a: EntityId, b: EntityId): number => {
  const p = getComp(state.entities, a, 'pos');
  const q = getComp(state.entities, b, 'pos');
  return p && q ? Math.hypot(p.x - q.x, p.y - q.y) / SUBPX : 0;
};

/**
 * What a blow is worth with the capstones of whoever deals it and whoever takes it, in percent. `lead` is
 * the leader of the party that whoever deals it is a member of.
 */
export function crownedPct(
  state: SimState,
  h: { src: EntityId; tag: string },
  dst: EntityId,
  lead?: EntityId,
): number {
  if (h.src === dst) return 100;
  const e = state.entities;
  let pct = 100;
  if (getComp(e, h.src, 'avatar')) {
    const has = (skill: string): boolean => crowned(state, h.src, skill);
    if (h.tag === 'polearms' && has('skill.polearms')) {
      if (apart(state, h.src, dst) >= T100.polearms.fromPx) pct += T100.polearms.pct;
    } else if (h.tag === 'archery' && has('skill.archery')) {
      const p = getComp(e, dst, 'pools');
      if (p && p.hp >= p.hpMax) pct += T100.archery.pct;
    } else if (h.tag === 'unarmed' && has('skill.unarmed')) {
      const U = T100.unarmed;
      const was = runs.get(state);
      const n = was && was.dst === dst && state.tick - was.at <= U.ticks ? was.n + 1 : 0;
      runs.set(state, { dst, n, at: state.tick });
      pct += Math.min(U.max, n * U.each);
    }
    if (has('skill.tide') && hasStatus(state, dst, 'wet')) pct += T100.tide.pct;
  } else if (lead !== undefined && crowned(state, lead, 'skill.leadership'))
    pct += T100.leadership.pct;
  if (getComp(e, dst, 'avatar') && crowned(state, dst, 'skill.stone')) {
    const v = getComp(e, dst, 'vel');
    if (!v || (v.x === 0 && v.y === 0)) pct -= T100.stone.pct;
  }
  return pct;
}
