/**
 * Firedamp (POW-M8-08 part B1, regions/04-ironvale section 8): pockets of gas in a mine's low
 * galleries, shown by a shimmer and a smell line. An open flame inside a pocket's radius sets it
 * off: a lit torch, a fire basket or lamp trolley pushed in, an Ember technique cast there or
 * landing there, a burning unit, or a lantern with no glass guard in the off hand. A guarded lantern is safe. The blast takes Health from every
 * unit in its radius and clears any breakable wall there, so a player can set one off on purpose to
 * blast a rock fall clear, if they get out of the way. The pocket fills again in time.
 *
 * Its state is the fixture's: `open` while burnt out, `until` the world tick it is full again. Both
 * are saved as the chunk delta, as every fixture's are.
 */
import { MINES_BALANCE } from '../../content/balance/mines';
import { TECHNIQUES } from '../../content/combat/techniques';
import { FIXTURES } from '../../content/world/fixtures';
import { len } from '../combat/geometry';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import { hasStatus } from '../mods';
import { drain } from '../statuses';
import type { SimState } from '../state';

const TILE = 16;
const B = MINES_BALANCE.firedamp;

/** A fixture's centre, px. */
function centre(state: SimState, id: EntityId): Vec | null {
  const p = getComp(state.entities, id, 'pos');
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 } : null;
}

/** A unit's centre, px: its feet, a little up. */
function unitAt(state: SimState, id: EntityId): Vec | null {
  const p = getComp(state.entities, id, 'pos');
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX - 6 } : null;
}

const within = (a: Vec, b: Vec, r: number): boolean => len({ x: a.x - b.x, y: a.y - b.y }) <= r;

const standing = (state: SimState, id: EntityId): boolean =>
  isAlive(state.entities, id) && getComp(state.entities, id, 'fighter')?.state !== 'dead';

/** Every charged pocket, with its centre. */
function pockets(state: SimState): { id: EntityId; at: Vec }[] {
  const out: { id: EntityId; at: Vec }[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || FIXTURES[f.kind]?.type !== 'firedamp' || f.open) continue;
    const at = centre(state, id);
    if (at) out.push({ id, at });
  }
  return out;
}

/** True while an open flame is within the pocket's radius. */
function flameNear(state: SimState, at: Vec): boolean {
  // A lit torch on a wall, or a fire basket or lamp trolley on its runners (always alight).
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const lit = (f?.open && def?.type === 'torch') || (def?.type === 'block' && def.brazier);
    if (!lit) continue;
    const c = centre(state, id);
    if (c && within(c, at, B.radius)) return true;
  }
  for (const id of query(state.entities, 'fighter', 'pos')) {
    if (!standing(state, id)) continue;
    const u = unitAt(state, id);
    if (!u || !within(u, at, B.radius)) continue;
    // A burning unit, or a lantern with no glass guard in the off hand.
    if (hasStatus(state, id, 'burning')) return true;
    const off = getComp(state.entities, id, 'inventory')?.equipment.off?.item;
    if (off && MINES_BALANCE.openFlames.includes(off)) return true;
  }
  // An Ember technique cast this tick from inside the radius.
  for (const e of state.events.list) {
    if (e.type !== 'techniqueUsed' || TECHNIQUES[e.technique]?.skill !== 'skill.ember') continue;
    const u = unitAt(state, e.who);
    if (u && within(u, at, B.radius)) return true;
  }
  return false;
}

/** Sets a pocket off: every unit in reach is hurt, every breakable wall in reach comes down. */
function blast(state: SimState, id: EntityId, at: Vec): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f) return;
  f.open = true;
  f.until = state.worldTick + B.refillTicks;
  emit(state.events, { type: 'firedampBlast', id });
  for (const u of query(state.entities, 'fighter', 'pos')) {
    if (!standing(state, u)) continue;
    const c = unitAt(state, u);
    if (c && within(c, at, B.radius)) drain(state, u, B.damage, id, 'hazard');
  }
  for (const w of query(state.entities, 'fixture', 'pos')) {
    const wf = getComp(state.entities, w, 'fixture');
    if (!wf || wf.open || FIXTURES[wf.kind]?.type !== 'breakable') continue;
    const c = centre(state, w);
    if (!c || !within(c, at, B.radius + (FIXTURES[wf.kind]?.size ?? TILE) / 2)) continue;
    wf.open = true;
    const body = getComp(state.entities, w, 'body');
    if (body) body.solid = false;
    emit(state.events, { type: 'wallBroken', id: w, kind: 'blast' });
  }
}

/**
 * An Ember hit that lands at `at` (px), from wherever it was cast, sets off any pocket it lands in.
 * Called by `hitFixtures` for Ember hits. Returns how many went off.
 */
export function igniteAt(state: SimState, at: Vec): number {
  let n = 0;
  for (const p of pockets(state))
    if (within(p.at, at, B.radius)) {
      blast(state, p.id, p.at);
      n++;
    }
  return n;
}

/** Once per tick, after combat and the Ember light: pockets fill again, and flames set them off. */
export function firedampSystem(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f?.open || FIXTURES[f.kind]?.type !== 'firedamp') continue;
    if (state.worldTick < (f.until ?? 0)) continue;
    f.open = false;
    delete f.until;
    emit(state.events, { type: 'firedampRefilled', id });
  }
  const casts = state.events.list.some((e) => e.type === 'techniqueUsed');
  if (!casts && state.worldTick % B.everyTicks !== 0) return;
  for (const p of pockets(state)) if (flameNear(state, p.at)) blast(state, p.id, p.at);
}
