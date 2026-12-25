/**
 * Bosses and the fires round them (POW-M9-05, regions/06-frostspine section 8). The Shardback breaks
 * apart, and a piece caught by a brazier melts. The Hearthless and the Whitemane go for the fires and
 * put them out, and a blow lands best while one still burns beside them. The rules are in `BossDef`.
 */
import { FIXTURES } from '../content/world/fixtures';
import { findBoss } from '../content/registry';
import type { BossDef } from '../content/creatures/bosses/types';
import { centerPx } from './combat/center';
import { len } from './combat/geometry';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';

/** How near it has to come to put a fire out, px. */
const SNUFF_PX = 30;

export interface Fire {
  id: EntityId;
  at: Vec;
  lit: boolean;
}

/** The fires of a boss's arena, as far as they are streamed in. */
export function firesOf(state: SimState, def: BossDef): Fire[] {
  if (!def.fires) return [];
  const out: Fire[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    if (f && p && def.fires.kinds.includes(f.kind))
      out.push({ id, at: { x: p.x / SUBPX, y: p.y / SUBPX - 8 }, lit: f.open });
  }
  return out;
}

const bossOf = (state: SimState, id: EntityId) => {
  const b = getComp(state.entities, id, 'boss');
  const def = b ? findBoss(b.id) : undefined;
  return b && def ? { b, def } : null;
};

const apart = (a: Vec, b: Vec): number => len({ x: a.x - b.x, y: a.y - b.y });

/** Percent of a blow that lands on `dst` for where it stands: 100 for anything with no fires. */
export function fireTakePct(state: SimState, dst: EntityId): number {
  const k = bossOf(state, dst);
  const at = k?.def.fires ? centerPx(state, dst) : null;
  if (!k?.def.fires || !at) return 100;
  const r = k.def.fires;
  return firesOf(state, k.def).some((f) => f.lit && apart(f.at, at) <= r.px)
    ? r.nearPct
    : r.awayPct;
}

/** The lit fire a boss is going for now, or null while it has other things on its mind. */
export function douseTarget(state: SimState, id: EntityId): Fire | null {
  const k = bossOf(state, id);
  const r = k?.def.fires;
  const at = r ? centerPx(state, id) : null;
  if (!k || !r?.douses?.includes(k.b.phase) || !at) return null;
  if (k.b.douseAt === undefined) k.b.douseAt = state.tick + (r.every ?? 0);
  if (state.tick < k.b.douseAt) return null;
  let best: Fire | null = null;
  for (const f of firesOf(state, k.def))
    if (f.lit && (!best || apart(f.at, at) < apart(best.at, at))) best = f;
  return best;
}

/** The blow a boss puts a fire out with, if it has one. */
export const snuffOf = (state: SimState, id: EntityId): string | undefined =>
  bossOf(state, id)?.def.fires?.snuff;

/** Puts a fire out if it is close enough. True once it has. The caller plays `fires.snuff`. */
export function trySnuff(state: SimState, id: EntityId, fire: Fire): boolean {
  const k = bossOf(state, id);
  const at = centerPx(state, id);
  if (!k?.def.fires || !at || apart(fire.at, at) > SNUFF_PX) return false;
  putOut(state, fire.id, id);
  k.b.douseAt = state.tick + (k.def.fires.every ?? 0);
  return true;
}

export function putOut(state: SimState, fire: EntityId, by: EntityId): void {
  const f = getComp(state.entities, fire, 'fixture');
  if (!f?.open || !FIXTURES[f.kind]) return;
  f.open = false;
  delete f.until;
  emit(state.events, { type: 'switchChanged', id: fire, on: false });
  emit(state.events, { type: 'doused', id: fire, by });
}

/** True while a boss leaves everyone be: unhurt, and every fire round it burning (the Whitemane). */
export function atPeace(state: SimState, id: EntityId): boolean {
  const k = bossOf(state, id);
  const pools = getComp(state.entities, id, 'pools');
  if (!k?.def.fires?.calm || !pools || pools.hp < pools.hpMax) return false;
  const all = firesOf(state, k.def);
  return all.length === k.def.fires.kinds.length && all.every((f) => f.lit);
}

/** True while a boss is in pieces. */
export const inPieces = (state: SimState, id: EntityId): boolean =>
  getComp(state.entities, id, 'boss')?.shards !== undefined;
