/**
 * Molten flows (POW-M8-08 part B2a, regions/04-ironvale section 8, the Forge of Ash): a flow of
 * slag or metal that blocks the way and burns what stands at its edge. A Tide technique cast near
 * it, or the steam valve that names it, crusts it over: the crust can be walked for a time, then
 * it glows and melts again. A unit standing on it when it melts is moved to the nearest tile that
 * is safe and burned, never below 1 Health: the melt alone does not kill. Creatures of the forge
 * live with the heat: a flow moves them off when it melts, and burns only the avatar.
 *
 * Its state is the fixture's: `open` while crusted, `until` the world tick it melts. Both are saved
 * as the chunk delta, as every fixture's are. A valve is a switch used once: it crusts its flows
 * and springs back off, so it can be used again.
 */
import { MINES_BALANCE } from '../../content/balance/mines';
import { TECHNIQUES } from '../../content/combat/techniques';
import { FIXTURES } from '../../content/world/fixtures';
import { len } from '../combat/geometry';
import { getComp, isAlive, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, px } from '../kernel/fixed';
import { applyStatus, clearStatus, drain } from '../statuses';
import { hasStatus } from '../mods';
import { isSlag } from '../combat/fighter';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { blocks } from './collision';

const B = MINES_BALANCE.molten;
const TILE = 16;

interface Flow {
  id: EntityId;
  /** Its centre, in px. */
  at: { x: number; y: number };
  tile: { x: number; y: number };
  crusted: boolean;
  valve?: string;
}

function flows(state: SimState): Flow[] {
  const out: Flow[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || !p || def?.type !== 'molten') continue;
    const at = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    out.push({
      id,
      at,
      tile: { x: Math.floor(at.x / TILE), y: Math.floor(at.y / TILE) },
      crusted: f.open === true,
      ...(def.molten?.valve ? { valve: def.molten.valve } : {}),
    });
  }
  return out;
}

/** Crusts a flow over for `crustTicks`: it no longer blocks. A crust already there is renewed. */
export function quench(state: SimState, id: EntityId, by: 'tide' | 'valve'): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f) return;
  f.open = true;
  f.until = state.worldTick + B.crustTicks;
  const body = getComp(state.entities, id, 'body');
  if (body) body.solid = false;
  emit(state.events, { type: 'moltenQuenched', id, by });
}

/** Living units with a body, as ids. */
function units(state: SimState): EntityId[] {
  return query(state.entities, 'fighter', 'pos').filter((u) => isAlive(state.entities, u));
}

/** The nearest tile to `from` that is open ground and not a flow, searched outward ring by ring. */
function safeTile(
  state: SimState,
  from: { x: number; y: number },
  molten: ReadonlySet<string>,
): { x: number; y: number } | null {
  const w = state.world;
  for (let r = 1; r <= 4; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = from.x + dx;
        const y = from.y + dy;
        if (molten.has(`${x},${y}`)) continue;
        if (w && blocks(w.solidAt(x, y))) continue;
        return { x, y };
      }
  return null;
}

/** The crust gives way: the flow blocks again, and whoever stands on it is moved off and burned. */
function melt(
  state: SimState,
  flow: Flow,
  molten: ReadonlySet<string>,
  thrown: Set<EntityId>,
): void {
  const f = getComp(state.entities, flow.id, 'fixture');
  if (!f) return;
  for (const u of units(state)) {
    const p = getComp(state.entities, u, 'pos');
    if (!p) continue;
    const t = feetTile(p);
    if (t.x !== flow.tile.x || t.y !== flow.tile.y) continue;
    const to = safeTile(state, t, molten);
    if (to) {
      p.x = px(to.x * TILE + TILE / 2);
      p.y = px(to.y * TILE + TILE - 1);
    }
    const pools = getComp(state.entities, u, 'pools');
    if (pools && getComp(state.entities, u, 'avatar'))
      drain(state, u, Math.min(B.meltBurn, pools.hp - 1), flow.id, 'hazard');
    thrown.add(u);
    emit(state.events, { type: 'moltenThrown', id: flow.id, who: u, to: to ?? t });
  }
  f.open = false;
  delete f.until;
  const body = getComp(state.entities, flow.id, 'body');
  if (body) body.solid = true;
  emit(state.events, { type: 'moltenMelted', id: flow.id });
}

/**
 * The Slag Golem (POW-M8-08 part B2a): passing a quench tub wets it, and wet it is slowed (Chilled)
 * as well as cracked, which `fighter.ts` reads.
 */
function slagSystem(state: SimState): void {
  let tubs: { x: number; y: number }[] | null = null;
  for (const id of query(state.entities, 'ai', 'pos')) {
    if (!isSlag(state, id) || !isAlive(state.entities, id)) continue;
    tubs ??= query(state.entities, 'fixture', 'pos')
      .filter((t) => {
        const f = getComp(state.entities, t, 'fixture');
        return f !== undefined && FIXTURES[f.kind]?.quench === true;
      })
      .map((t) => {
        const p = getComp(state.entities, t, 'pos') as { x: number; y: number };
        return { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
      });
    const p = getComp(state.entities, id, 'pos');
    if (!p) continue;
    const c = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    if (tubs.some((t) => len({ x: t.x - c.x, y: t.y - c.y }) <= MINES_BALANCE.slag.tubReach))
      applyStatus(state, id, 'wet');
    // The slow is the water's: wet, it is chilled; dried out (or flashed off by Ember), it is not.
    // The chill it puts on itself is marked as its own (`src` is the golem), so drying out ends only
    // that one: a Chilled from a player's reaction (Gale on wet) runs its full time.
    if (hasStatus(state, id, 'wet')) {
      if (!hasStatus(state, id, 'chilled')) applyStatus(state, id, 'chilled', id);
    } else if (
      getComp(state.entities, id, 'statuses')?.some((st) => st.id === 'chilled' && st.src === id)
    )
      clearStatus(state, id, 'chilled');
  }
}

/**
 * Once per tick, after combat: Tide casts and valves crust flows, crusts melt on their time, and
 * a flow burns what stands at its edge.
 */
export function moltenSystem(state: SimState): void {
  slagSystem(state);
  const all = flows(state);
  if (all.length === 0) return;
  // A valve that is on crusts every flow that names it, then springs back off.
  const valves = new Set<EntityId>();
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f?.open || FIXTURES[f.kind]?.type !== 'switch') continue;
    const mine = all.filter((w) => w.valve === f.kind);
    if (mine.length === 0) continue;
    for (const w of mine) {
      quench(state, w.id, 'valve');
      w.crusted = true;
    }
    valves.add(id);
  }
  for (const id of valves) {
    const f = getComp(state.entities, id, 'fixture');
    if (f) f.open = false;
  }
  // A Tide technique crusts the flows near its caster.
  for (const e of state.events.list) {
    if (e.type !== 'techniqueUsed' || TECHNIQUES[e.technique]?.skill !== 'skill.tide') continue;
    const p = getComp(state.entities, e.who, 'pos');
    if (!p) continue;
    const c = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    for (const w of all)
      if (len({ x: w.at.x - c.x, y: w.at.y - c.y }) <= B.tideReach) {
        quench(state, w.id, 'tide');
        w.crusted = true;
      }
  }
  // Crusts melt on their time. Whoever a melt throws off has been burned once this tick already.
  const thrown = new Set<EntityId>();
  const molten = new Set(all.filter((w) => !w.crusted).map((w) => `${w.tile.x},${w.tile.y}`));
  for (const w of all) {
    if (!w.crusted) continue;
    const f = getComp(state.entities, w.id, 'fixture');
    if (state.worldTick < (f?.until ?? 0)) continue;
    molten.add(`${w.tile.x},${w.tile.y}`);
    w.crusted = false;
    melt(state, w, molten, thrown);
  }
  // A molten flow burns the avatar at its edge.
  if (state.worldTick % B.burnEvery !== 0) return;
  for (const u of query(state.entities, 'avatar', 'pos')) {
    if (!isAlive(state.entities, u) || thrown.has(u)) continue;
    const p = getComp(state.entities, u, 'pos');
    if (!p) continue;
    const c = { x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 };
    const near = all.find(
      (w) => !w.crusted && len({ x: w.at.x - c.x, y: w.at.y - c.y }) <= TILE / 2 + B.edge,
    );
    if (near) drain(state, u, B.burn, near.id, 'hazard');
  }
}
