import { T75 } from '../../content/balance/techniques75';
import type { TechniqueDef, TechniqueEffect } from '../../content/combat/techniques';
import { findCreature } from '../../content/registry';
import { fightId } from '../fight';
import { getComp, query, type EntityId } from '../kernel/entities';
import { dirStep, SUBPX, type Vec } from '../kernel/fixed';
import { hasArrows } from '../quiver';
import type { SimState } from '../state';
import { centerPx } from './center';
import { len } from './geometry';

/**
 * Whether a rank 75 technique of a fight can go off (POW-M9-10B, design/16 section 5), asked
 * before anything is spent. The rules themselves run in `mastery.ts`, off the tick's events, so
 * this stays a leaf of the technique runner.
 */
const TILE = 16;

/** Within `r` px of a point. */
export const near = (state: SimState, id: EntityId, at: Vec, r: number): boolean => {
  const c = centerPx(state, id);
  return !!c && len({ x: c.x - at.x, y: c.y - at.y }) <= r;
};

// ---- Before anything is spent ----

/** Where Skystep lands: the farthest open ground ahead that no wall stands before. Null for none. */
export function skystepLanding(state: SimState, who: EntityId): Vec | null {
  const p = getComp(state.entities, who, 'pos');
  const a = getComp(state.entities, who, 'avatar');
  if (!p || !a) return null;
  const d = dirStep(a.facing);
  const l = len(d);
  const at = (n: number): Vec => ({
    x: p.x / SUBPX + (d.x / l) * n,
    y: p.y / SUBPX - 1 + (d.y / l) * n,
  });
  const solid = (v: Vec): number =>
    state.world?.solidAt(Math.floor(v.x / TILE), Math.floor(v.y / TILE)) ?? 0;
  const blocked = (v: Vec): boolean =>
    query(state.entities, 'fixture', 'body', 'pos').some((id) => {
      const b = getComp(state.entities, id, 'body')!;
      const q = getComp(state.entities, id, 'pos')!;
      return (
        b.solid &&
        Math.abs(q.x / SUBPX - v.x) <= b.w / SUBPX / 2 + 3 &&
        v.y <= q.y / SUBPX + 3 &&
        v.y >= (q.y - b.h) / SUBPX - 1
      );
    });
  for (const n of T75.skystep.px) {
    // Over water, a chasm and whoever stands there. Never through a wall, a gate or a door.
    let clear = true;
    for (let s = 4; clear && s <= n; s += 4) clear = solid(at(s)) !== 1 && !blocked(at(s));
    if (!clear) continue;
    const end = at(n);
    const feet = [-4, 4].every((o) => solid({ x: end.x + o, y: end.y }) === 0);
    if (feet)
      return {
        x: p.x + Math.round((d.x / l) * n * SUBPX),
        y: p.y + Math.round((d.y / l) * n * SUBPX),
      };
  }
  return null;
}

/** The foe Open Hand would take hold of: the one locked, or the nearest not behind the caster. */
export function inHand(state: SimState, who: EntityId): EntityId | null {
  const f = getComp(state.entities, who, 'fighter');
  const a = getComp(state.entities, who, 'avatar');
  const me = centerPx(state, who);
  if (!f || !a || !me) return null;
  if (f.lock !== null && near(state, f.lock, me, T75.openHand.reachPx + 8)) return f.lock;
  const d = dirStep(a.facing);
  let best: EntityId | null = null;
  let least: number = T75.openHand.reachPx;
  for (const id of query(state.entities, 'fighter', 'pos')) {
    const g = getComp(state.entities, id, 'fighter');
    const c = centerPx(state, id);
    if (!g || !c || g.team === f.team || g.state === 'dead') continue;
    const v = { x: c.x - me.x, y: c.y - me.y };
    if (len(v) > least || v.x * d.x + v.y * d.y < -4) continue;
    best = id;
    least = len(v);
  }
  return best;
}

/** True for a creature whose shadow can be borrowed: one with a blow of its own, and no boss. */
export const castsShadow = (kind: string | undefined): kind is string =>
  kind !== undefined && (findCreature(kind)?.attacks.length ?? 0) > 0;

const has = (t: TechniqueDef, kind: TechniqueEffect['kind']): boolean =>
  t.effects?.some((e) => e.kind === kind) === true;

/** False when a rank 75 technique has nothing to work on: no ground to land on, no foe in reach. */
export function masteryReady(state: SimState, who: EntityId, t: TechniqueDef): boolean {
  if (has(t, 'skystep')) return skystepLanding(state, who) !== null;
  if (has(t, 'openHand')) return inHand(state, who) !== null;
  if (has(t, 'arrowfall')) return hasArrows(state, who);
  if (has(t, 'borrowedShadow')) return castsShadow(state.mastery?.beaten);
  if (has(t, 'vanish')) return state.mastery?.vanished !== fightId(state, who);
  return true;
}

/** True while a Skystep may follow another without waiting for the cooldown. */
export function leapsOn(state: SimState, who: EntityId, t: TechniqueDef): boolean {
  const l = state.mastery?.leap;
  return (
    has(t, 'skystep') && !!l && l.who === who && l.n < T75.skystep.leaps && state.tick <= l.until
  );
}
