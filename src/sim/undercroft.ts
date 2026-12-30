/**
 * What the Undercroft's dark and its lamps mean to everything in it (POW-M9-09, regions/09-the-undercroft).
 * A lamp there has a ring round it that nothing of the dark comes into, a hand light can be put out, and
 * some things mind whatever is bright. The rooms' own rules are in `sim/under`, which comes with the region.
 */
import { UNDERCROFT as UC } from '../content/balance/undercroft';
import { ITEMS } from '../content/items';
import { FIXTURES } from '../content/world/fixtures';
import { UNDERCROFT } from '../content/world/undercroftStairs';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { len } from './combat/geometry';
import { centerPx } from './combat/center';
import { carriesFlame } from './flame';
import { getComp, query, type EntityId } from './kernel/entities';
import { SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { dayIndex } from './time';

const TILE = 16;
const WALL = 1;

export const inUndercroft = (state: SimState): boolean => state.region === UNDERCROFT;

/** The middle of a fixture's own tile, px. */
export const tileOf = (p: Vec): Vec => ({ x: p.x / SUBPX, y: p.y / SUBPX - TILE / 2 });

/** The first tile of rock on the way from `a` to `b`, px. A drop or water is not in its way. */
export function rockBetween(state: SimState, a: Vec, b: Vec): { x: number; y: number } | null {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2);
  for (let i = 1; i < n; i++) {
    const x = Math.floor((a.x + ((b.x - a.x) * i) / n) / TILE);
    const y = Math.floor((a.y + ((b.y - a.y) * i) / n) / TILE);
    if (state.world?.solidAt(x, y) === WALL) return { x, y };
  }
  return null;
}

interface Ring extends Vec {
  r: number;
}
const rings = new WeakMap<SimState, { tick: number; list: Ring[] }>();

/** The lit rings now, px. Worked out once a tick. */
export function litRings(state: SimState): readonly Ring[] {
  const had = rings.get(state);
  if (had?.tick === state.tick) return had.list;
  const list: Ring[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const ring = f?.open ? FIXTURES[f.kind]?.ring : undefined;
    if (ring) list.push({ ...tileOf(getComp(state.entities, id, 'pos')!), r: ring * TILE });
  }
  rings.set(state, { tick: state.tick, list });
  return list;
}

/** The lit ring a point (px) is in, if it is in one. */
export const ringAt = (state: SimState, at: Vec): Ring | undefined =>
  litRings(state).find((l) => len({ x: at.x - l.x, y: at.y - l.y }) < l.r);

/** Whether this creature keeps out of the light. */
export const ofTheDark = (creature: string): boolean => UC.dark.includes(creature);

/**
 * True where a creature will not go, nor look: a lit ring, for a thing of the dark down here, and for
 * anything at all the ring of a mended Waystone in the Unwritten (POW-M11-06).
 */
export const keptOff = (state: SimState, creature: string, at: Vec): boolean =>
  (state.region === UNWRITTEN || (inUndercroft(state) && ofTheDark(creature))) &&
  ringAt(state, at) !== undefined;

/** A Snuffer has had the light out of their hand, for a little yet. */
export const snuffed = (state: SimState): boolean => (state.snuffed ?? 0) > state.tick;

/** Whether `who` has a light in hand that is burning. */
export function handLight(state: SimState, who: EntityId): boolean {
  if (carriesFlame(state, who)) return true;
  const off = getComp(state.entities, who, 'inventory')?.equipment.off?.item;
  return !snuffed(state) && off !== undefined && ITEMS[off]?.gadget === 'lantern';
}

/** Where anything bright is, px: a light in a hand, or a lamp, a bowl or a fire that burns. */
export function brightSpots(state: SimState): Vec[] {
  const out: Vec[] = [];
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const at = handLight(state, who) ? centerPx(state, who) : null;
    if (at) out.push(at);
  }
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.open && FIXTURES[f.kind]?.glows) out.push(tileOf(getComp(state.entities, id, 'pos')!));
  }
  return out;
}

/** In Rootwalkers, nothing underfoot slows a walker or takes hold of them. */
export const rootshod = (state: SimState, who: EntityId): boolean =>
  getComp(state.entities, who, 'inventory')?.equipment.legs?.item === 'item.rootwalkers';

/** The day one of Forty Keys last fitted something. One flag, so a save remembers it and there is only ever one. */
const KEYED = 'uc.keyed.';

/** Whether Forty Keys has a key left for today, and it is for `who` to turn. */
export function keyFits(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv?.slots.some((s) => s?.item === 'item.forty_keys')) return false;
  const j = getComp(state.entities, who, 'journal');
  const today = `${KEYED}${dayIndex(state.worldTick)}`;
  if (!j || j.flags.includes(today)) return false;
  j.flags = [...j.flags.filter((f) => !f.startsWith(KEYED)), today];
  return true;
}
