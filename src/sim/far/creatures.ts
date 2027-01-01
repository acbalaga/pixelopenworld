import { FAR_PAR, FAR_WARN } from '../../content/balance/unwritten';
import type { CreatureDef, SpawnerDef } from '../../content/creatures/types';
import { findCreature } from '../../content/registry';
import { foeOf } from '../../content/world/unwritten/foes';
import { FAR_TWISTS, type FarTwistDef } from '../../content/world/unwritten/twists';
import { centerPx } from '../combat/fighter';
import { facingOf, hitAngle256 } from '../combat/guard';
import { len } from '../combat/geometry';
import { hardnessOf } from '../combat/outmatched';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { Vec } from '../kernel/fixed';
import type { Ai, SimState } from '../state';

/** How the creatures of the Unwritten differ from what they were (POW-M11-03, design/17). */

const twistsOf = (state: SimState, id: EntityId): FarTwistDef[] =>
  (getComp(state.entities, id, 'ai')?.twists ?? []).map((t) => FAR_TWISTS[t]);

const share = (n: number, pct: number): number => Math.max(1, Math.round((n * pct) / 100));

/** Makes a creature as hard as the land it stands in, and gives it its twists. */
export function dress(state: SimState, id: EntityId, far: NonNullable<SpawnerDef['far']>): void {
  const ai = getComp(state.entities, id, 'ai');
  const cb = getComp(state.entities, id, 'combatant');
  const pools = getComp(state.entities, id, 'pools');
  const body = getComp(state.entities, id, 'body');
  const def = ai ? findCreature(ai.creature) : undefined;
  const to = FAR_PAR[far.tier];
  const own = def ? FAR_PAR[Math.max(5, def.tier)] : undefined;
  if (!ai || !cb || !pools || !body || !def || !to || !own) return;
  const twists = far.twists.map((t) => FAR_TWISTS[t]);
  const all = (of: (t: FarTwistDef) => number | undefined): number =>
    twists.reduce((n, t) => (n * (of(t) ?? 100)) / 100, 100);
  pools.hpMax = share(pools.hpMax, ((to.hp * 100) / own.hp) * (all((t) => t.hpPct) / 100));
  pools.hp = pools.hpMax;
  cb.power = share(cb.power, ((to.power * 100) / own.power) * (all((t) => t.powerPct) / 100));
  cb.defense = Math.round((cb.defense * to.defense) / own.defense);
  cb.tier = Math.min(8, far.tier);
  if (far.tier > 8) cb.hard = far.tier;
  if (twists.length === 0) return;
  ai.twists = [...far.twists];
  cb.name = [...twists.map((t) => t.name), def.name].join(' ');
  const big = all((t) => t.sizePct);
  if (big !== 100) {
    // Its feet are not twice as far apart as it is tall: it still has to fit between two trees.
    body.w = share(body.w, (100 + big) / 2);
    body.h = share(body.h, (100 + big) / 2);
  }
  if (twists.some((t) => t.buriedPx)) bury(state, id, ai);
}

// ---- Buried

function bury(state: SimState, id: EntityId, ai: Ai): void {
  const body = getComp(state.entities, id, 'body');
  if (body) {
    body.pass = true;
    body.solid = false;
  }
  ai.state = 'buried';
  ai.t = 0;
  ai.target = null;
}

/** It waits under its mound, out of reach, until somebody walks up to it. */
function waitUnder(state: SimState, id: EntityId, ai: Ai, def: CreatureDef, near: number): void {
  const f = getComp(state.entities, id, 'fighter');
  const me = centerPx(state, id);
  if (!f || !me) return;
  f.invuln = Math.max(f.invuln, 2);
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const c = centerPx(state, who);
    if (!c || getComp(state.entities, who, 'fighter')?.state === 'dead') continue;
    if (len({ x: c.x - me.x, y: c.y - me.y }) > near) continue;
    const body = getComp(state.entities, id, 'body');
    if (body) {
      if (def.archetype !== 'flyer') delete body.pass;
      body.solid = true;
    }
    f.invuln = 0;
    ai.target = who;
    ai.provoked = true;
    ai.state = 'notice';
    ai.t = 0;
    emit(state.events, { type: 'surfaced', id });
    emit(state.events, { type: 'noticed', id, target: who });
    return;
  }
}

/** A twisted creature's turn before its own brain's. True when that was all of it. */
export function turn(state: SimState, id: EntityId, ai: Ai, def: CreatureDef): boolean {
  const twists = twistsOf(state, id);
  if (ai.state === 'buried') {
    const near = twists.find((t) => t.buriedPx)?.buriedPx;
    if (near !== undefined) {
      waitUnder(state, id, ai, def, near);
      return true;
    }
    ai.state = 'idle';
  }
  // It never stands still: whenever it would, it sets off again.
  if (ai.state === 'idle' && ai.t > 4 && def.speed > 0 && twists.some((t) => t.restless)) {
    ai.heading = (ai.heading + 1 + ((state.tick + id) % 3)) % 8;
    ai.state = 'wander';
    ai.t = 0;
  }
  return false;
}

// ---- Warnings

/**
 * The first creatures met at each new tier on a trip out hold their ground, and warn whoever comes on
 * before they attack. Hit one, and it is done warning.
 */
export function holds(
  state: SimState,
  id: EntityId,
  ai: Ai,
): { radius: number; warnTicks: number } | null {
  if (ai.provoked || ai.twists?.includes('buried')) return null;
  // A great foe warns everybody, and for as long as its other way takes (POW-M11-08).
  if (foeOf(ai.creature)) return findCreature(ai.creature)?.territory ?? null;
  const met = (state.farMet ??= {});
  const list = (met[hardnessOf(state, id)] ??= []);
  if (!list.includes(id)) {
    if (list.length >= FAR_WARN.holders) return null;
    list.push(id);
  }
  return { radius: FAR_WARN.radius, warnTicks: FAR_WARN.warnTicks };
}

/** A loud one has noticed somebody: everything in earshot comes. */
export function noticed(state: SimState, id: EntityId, target: EntityId): void {
  const call = twistsOf(state, id).find((t) => t.callPx)?.callPx;
  const me = centerPx(state, id);
  if (call === undefined || !me) return;
  emit(state.events, { type: 'creatureCalls', id, target });
  for (const other of query(state.entities, 'ai', 'pos')) {
    const oai = getComp(state.entities, other, 'ai');
    const o = centerPx(state, other);
    const def = oai ? findCreature(oai.creature) : undefined;
    if (other === id || !oai || !o || !def) continue;
    if (oai.state !== 'idle' && oai.state !== 'wander') continue;
    // Shy things have the sense to stay where they are.
    if (def.temperament === 'skittish' || def.temperament === 'passive') continue;
    if (getComp(state.entities, other, 'fighter')?.state === 'dead') continue;
    if (len({ x: o.x - me.x, y: o.y - me.y }) > call) continue;
    oai.target = target;
    oai.provoked = true;
    oai.state = 'notice';
    oai.t = 0;
    emit(state.events, { type: 'noticed', id: other, target });
  }
}

/** How far off it notices, percent of its own reach. */
export const sightPct = (state: SimState, id: EntityId): number =>
  twistsOf(state, id).reduce((n, t) => (n * (t.noticePct ?? 100)) / 100, 100);

/** What a blow from `from` (px) does to it, percent. */
export function takes(state: SimState, dst: EntityId, from: Vec, staggered: boolean): number {
  let pct = 100;
  const me = centerPx(state, dst);
  if (!me) return pct;
  for (const t of twistsOf(state, dst)) {
    if (t.frontPct && !staggered && hitAngle256(facingOf(state, dst), me, from) >= 0)
      pct = (pct * t.frontPct) / 100;
    if (t.twinPct && twinNear(state, dst, me, t.twinPx ?? 0)) pct = (pct * t.twinPct) / 100;
  }
  return pct;
}

/** Whether the other of a pair stands at its back. */
function twinNear(state: SimState, id: EntityId, me: Vec, px: number): boolean {
  const spawner = getComp(state.entities, id, 'ai')?.spawner ?? -1;
  if (spawner < 0) return false;
  for (const other of query(state.entities, 'ai', 'pos')) {
    if (other === id || getComp(state.entities, other, 'ai')?.spawner !== spawner) continue;
    if (getComp(state.entities, other, 'fighter')?.state === 'dead') continue;
    const o = centerPx(state, other);
    if (o && len({ x: o.x - me.x, y: o.y - me.y }) <= px) return true;
  }
  return false;
}
