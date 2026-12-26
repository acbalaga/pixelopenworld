/**
 * The rules of the Undercroft's rooms (POW-M9-09, regions/09-the-undercroft): lamps that are lit for good,
 * roots that mind light and water, stones that show where the shoal is, the rope, and what a Snuffer
 * does to a light in the hand. What the dark means to its creatures is in `sim/undercroft`.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { FIXTURES } from '../../content/world/fixtures';
import { roomAt } from '../../content/world/rooms';
import { ROAD_FLAG, SHAFT_FLAG, STREET_FLAG } from '../../content/world/undercroftStairs';
import { len } from '../combat/geometry';
import { centerPx } from '../combat/center';
import { flameOut } from '../flame';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px, SUBPX, type Vec } from '../kernel/fixed';
import { hasStatus } from '../mods';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { brightSpots, inUndercroft, tileOf } from '../undercroft';
import { setGate } from '../systems/desertRooms';
import { leaving } from '../systems/dungeon';
import { shiftBlock } from '../systems/fixtures';
import { ropeSystem } from './rope';

const TILE = 16;

/** How far a point is from a gate's own tile, or from the edge of a flood's water, px. */
function gapTo(state: SimState, id: EntityId, at: Vec): number {
  const p = getComp(state.entities, id, 'pos')!;
  const size = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.flood;
  if (!size) {
    const c = tileOf(p);
    return len({ x: at.x - c.x, y: at.y - c.y });
  }
  const x = p.x / SUBPX;
  const y = p.y / SUBPX;
  const dx = Math.max(0, Math.abs(at.x - x) - (size.w * TILE) / 2);
  const dy = Math.max(0, Math.abs(at.y - (y - (size.h * TILE) / 2)) - (size.h * TILE) / 2);
  return len({ x: dx, y: dy });
}

/** The middle of a flood's water, px. */
function middle(state: SimState, id: EntityId): Vec {
  const p = getComp(state.entities, id, 'pos')!;
  const h = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.flood?.h ?? 1;
  return { x: p.x / SUBPX, y: p.y / SUBPX - (h * TILE) / 2 };
}

/** Leaves the mark of a lamp that is lit, and brings whoever lit it back there from now on. */
function lamps(state: SimState, who: EntityId): void {
  const flags = getComp(state.entities, who, 'journal')?.flags;
  const a = getComp(state.entities, who, 'avatar');
  if (!flags || !a) return;
  const set = (flag: string): boolean => {
    if (flags.includes(flag)) return false;
    flags.push(flag);
    emit(state.events, { type: 'flagSet', who, flag });
    return true;
  };
  for (const e of state.events.list) {
    if (e.type !== 'switchChanged' || !e.on) continue;
    const def = FIXTURES[getComp(state.entities, e.id, 'fixture')?.kind ?? ''];
    const p = getComp(state.entities, e.id, 'pos');
    if (def?.ring && p) a.respawn = { x: p.x, y: p.y + px(12) };
  }
  let lit = false;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f?.open ? FIXTURES[f.kind] : undefined;
    if (def?.type !== 'switch' || !def.setsFlag || !set(def.setsFlag)) continue;
    if (def.setsFlag.startsWith('uc.lift.')) set(SHAFT_FLAG);
    lit = true;
  }
  if (!lit) return;
  for (const [flag, of, step] of WHOLE)
    if (of.every((l) => flags.includes(l)) && set(flag))
      emit(state.events, { type: 'under', who, step });
}

/** What comes of every lamp of a road or a street: its flag, and the flags of its lamps. */
const lampsOf = (names: readonly string[]): string[] => names.map((n) => `uc.lamp.${n}`);
export const WHOLE: readonly (readonly [string, readonly string[], 'road' | 'street'])[] = [
  [ROAD_FLAG, lampsOf(Array.from({ length: 16 }, (_, i) => `uc1_lamp_u${i + 1}`)), 'road'],
  [
    STREET_FLAG,
    lampsOf(['07', '15', '16', '17', '18', '19', '20'].map((n) => `uc5_lamp_h${n}`)),
    'street',
  ],
];

/** The Cellar Lantern lights the nearest lamp by itself. */
function lantern(state: SimState, who: EntityId): void {
  if (state.tick % 10 !== 0) return;
  if (getComp(state.entities, who, 'inventory')?.equipment.off?.item !== 'item.cellar_lantern')
    return;
  const me = centerPx(state, who);
  if (!me) return;
  const here = feetTile(getComp(state.entities, who, 'pos')!);
  const room = roomAt(here.x, here.y, state.region!)?.id;
  let best: EntityId | null = null;
  let least = UC.lanternReach * TILE;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || f.open || !FIXTURES[f.kind]?.ring) continue;
    const p = getComp(state.entities, id, 'pos')!;
    const at = tileOf(p);
    const d = len({ x: at.x - me.x, y: at.y - me.y });
    const t = feetTile(p);
    if (d > least || roomAt(t.x, t.y, state.region!)?.id !== room) continue;
    least = d;
    best = id;
  }
  if (best === null) return;
  getComp(state.entities, best, 'fixture')!.open = true;
  emit(state.events, { type: 'switchChanged', id: best, on: true });
}

/** A Snuffer's blow has the light out of the hand it lands on. */
function snuffs(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'damageDealt' || getComp(state.entities, e.dst, 'avatar') === undefined)
      continue;
    if (getComp(state.entities, e.src, 'combatant')?.kind !== 'creature.snuffer') continue;
    flameOut(state, e.dst);
    state.snuffed = state.tick + UC.snuffTicks;
    emit(state.events, { type: 'under', who: e.dst, step: 'snuffed' });
  }
}

/** Roots that draw back from light, or reach for water, and stones that show by the shoal. */
function minds(state: SimState): void {
  let bright: Vec[] | null = null;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!def?.root && !def?.near) continue;
    if (def.near) {
      const { kind, px: reach } = def.near;
      const c = middle(state, id);
      const by = query(state.entities, 'fixture', 'pos').some((o) => {
        if (getComp(state.entities, o, 'fixture')?.kind !== kind) return false;
        const at = tileOf(getComp(state.entities, o, 'pos')!);
        return len({ x: at.x - c.x, y: at.y - c.y }) <= reach;
      });
      setGate(state, id, by, true);
      continue;
    }
    const { minds: what, px: reach } = def.root!;
    bright ??= brightSpots(state);
    const lit = bright.some((b) => gapTo(state, id, b) <= reach);
    const open =
      what === 'light'
        ? lit || leaving(state, id)
        : !lit &&
          query(state.entities, 'avatar', 'pos').some((a) => {
            const at = hasStatus(state, a, 'wet') ? centerPx(state, a) : null;
            return at !== null && gapTo(state, id, at) <= reach;
          });
    setGate(state, id, open);
  }
}

/** Runs after the fixtures and the movers, before the bosses. */
export function lampSystem(state: SimState): void {
  if (!inUndercroft(state)) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    lantern(state, who);
    lamps(state, who);
  }
  snuffs(state);
  minds(state);
  ropeSystem(state, shiftBlock);
}
