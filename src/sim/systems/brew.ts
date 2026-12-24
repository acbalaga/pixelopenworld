/**
 * Pouring (POW-M9-03 part A, regions/05-sunken-mire section 8, the Still). Taps are plain switches; a
 * pouring lever stays down only if each stands as its mix asks. A wrong pour goes up in a cloud that
 * hurts everything in it, creatures too, and shuts the taps. A salt tub is a cloud with no mix.
 */
import { MIRE } from '../../content/balance/mire';
import { FIXTURES } from '../../content/world/fixtures';
import { len } from '../combat/geometry';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { drain } from '../statuses';
import { shutTap, tapOpen } from '../taps';

const TILE = 16;

/** Uses a pouring lever or a tub. */
function pour(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const p = getComp(state.entities, id, 'pos');
  if (!f || !def || !p || f.open) return;
  if (def.pour && Object.entries(def.pour).every(([k, on]) => tapOpen(state, k) === on)) {
    f.open = true;
    emit(state.events, { type: 'switchChanged', id, on: true });
    return;
  }
  for (const k of Object.keys(def.pour ?? {})) shutTap(state, k);
  const c = def.cloud;
  if (!c) return;
  const at = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
  emit(state.events, { type: 'brewCloud', who, ...at, radius: c.radius, salt: !def.pour });
  for (const u of query(state.entities, 'fighter', 'pos', 'pools')) {
    const q = getComp(state.entities, u, 'pos');
    const pools = getComp(state.entities, u, 'pools');
    const me = getComp(state.entities, u, 'avatar') !== undefined;
    if (!q || !pools || !isAlive(state.entities, u) || (me && c.harms === 'creatures')) continue;
    if (len({ x: q.x / SUBPX - at.x, y: q.y / SUBPX - at.y }) > c.radius) continue;
    const pct = getComp(state.entities, u, 'boss') ? 3 : (c.pct ?? MIRE.brew.cloudPct);
    drain(state, u, Math.ceil((pools.hpMax * pct) / 100), who, 'hazard');
  }
  if (def.pour) return;
  // A tub is spent for a while, then full again.
  f.open = true;
  f.until = state.worldTick + MIRE.brew.refillTicks;
}

/** After the fixtures: pours what was poured this tick, and fills spent tubs again. */
export function brewSystem(state: SimState): void {
  for (const e of [...state.events.list]) if (e.type === 'poured') pour(state, e.who, e.id);
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f?.open ? FIXTURES[f.kind] : undefined;
    if (!f || !def?.cloud || def.pour || (f.until ?? 0) > state.worldTick) continue;
    f.open = false;
    delete f.until;
  }
}
