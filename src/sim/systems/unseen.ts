/**
 * Watching statues (POW-M8-08 part B2c, regions/04-ironvale section 8, the Old Works Hall): a
 * creature whose spawner is `unseen` moves only while no avatar is looking at it. In an avatar's
 * facing cone, in reach and in the light, it stands still mid-step; in the dark, or behind the
 * avatar's back, it comes on. It runs just before the creatures' minds: a statue looked at is held
 * for the tick as a blow would hold it, so it neither steps nor carries on a swing.
 */
import { MINES_BALANCE } from '../../content/balance/mines';
import { findSpawner } from '../../content/registry';
import { centerPx } from '../combat/fighter';
import { facingOf, hitAngle256 } from '../combat/guard';
import { len } from '../combat/geometry';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { litFor } from './dungeon';

const B = MINES_BALANCE.unseen;

/** True if this creature's spawner makes it a watching statue. */
export function isUnseen(state: SimState, id: EntityId): boolean {
  const ai = getComp(state.entities, id, 'ai');
  const sp = ai && ai.spawner >= 0 ? getComp(state.entities, ai.spawner, 'spawner') : undefined;
  return sp ? findSpawner(sp.kind)?.unseen === true : false;
}

/** True while some avatar, in the light, has this creature in its facing cone and in reach. */
export function watched(state: SimState, id: EntityId): boolean {
  const me = centerPx(state, id);
  if (!me) return false;
  for (const a of query(state.entities, 'avatar', 'pos')) {
    if (!isAlive(state.entities, a)) continue;
    const c = centerPx(state, a);
    if (!c || len({ x: me.x - c.x, y: me.y - c.y }) > B.reach) continue;
    // The cone is measured at the avatar: is the statue in front of it?
    if (hitAngle256(facingOf(state, a), c, me) < B.cos256) continue;
    if (!litFor(state, a)) continue;
    return true;
  }
  return false;
}

/** Once per tick, before `aiSystem`: holds every watching statue that is looked at. */
export function unseenSystem(state: SimState): void {
  for (const id of query(state.entities, 'ai', 'fighter')) {
    if (!isUnseen(state, id) || !isAlive(state.entities, id) || !watched(state, id)) continue;
    const f = getComp(state.entities, id, 'fighter')!;
    f.hitstop = Math.max(f.hitstop, 1);
  }
}
