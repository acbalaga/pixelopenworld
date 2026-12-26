/**
 * The rope of the Old Diggings (POW-M9-09, regions/09-the-undercroft). Whoever takes an end pays it out behind
 * them. It is a line pulled tight: it catches on the corners of rock it is walked round, comes off them when
 * it is walked back, and slips out of the hand past its length. A ring takes it, a hook over a drop swings
 * whoever holds it, and a winch hauls what it is tied to toward the first corner it is caught on. All of
 * it is transient: a room left behind has its ropes coiled again.
 */
import { UNDERCROFT as UC } from '../content/balance/undercroft';
import { FIXTURES } from '../content/world/fixtures';
import { centerPx } from './combat/center';
import { arriveAt } from './doorstep';
import { countItem } from './items';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { dirStep, SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { applyStatus } from './statuses';
import { isGreatFoe } from './systems/ai';
import { nudge } from './systems/movement';
import { tileOf } from './undercroft';

const TILE = 16;
const WALL = 1;
const tile = (v: number): number => Math.floor(v / TILE);

/** A place the rope is caught, and which way it turns there. */
interface Bend extends Vec {
  turn: number;
}
export interface Rope {
  who: EntityId;
  /** What it is tied to: a coil on the wall, or a tub. */
  from: EntityId;
  /** From its tied end to the last corner. The hand is the end of it. */
  pts: Bend[];
  /** All there is of it, px. */
  len: number;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(b.x - a.x, b.y - a.y);
const cross = (a: Vec, b: Vec, c: Vec): number =>
  Math.sign((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x));

const wallAt = (state: SimState, tx: number, ty: number): boolean =>
  state.world?.solidAt(tx, ty) === WALL;

/** The first tile of rock on the way from `a` to `b`, px. A drop or water is not in its way. */
function rockBetween(state: SimState, a: Vec, b: Vec): { x: number; y: number } | null {
  const n = Math.ceil(dist(a, b) / 2);
  for (let i = 1; i < n; i++) {
    const x = Math.floor((a.x + ((b.x - a.x) * i) / n) / TILE);
    const y = Math.floor((a.y + ((b.y - a.y) * i) / n) / TILE);
    if (wallAt(state, x, y)) return { x, y };
  }
  return null;
}

/** The corner of rock a line from `a` to `b` is caught on: the one nearest the line that `a` can see. */
function cornerFor(state: SimState, a: Vec, b: Vec, t: { x: number; y: number }): Vec | null {
  let best: Vec | null = null;
  let least = Infinity;
  for (const [cx, cy] of [
    [t.x * TILE - 1, t.y * TILE - 1],
    [(t.x + 1) * TILE, t.y * TILE - 1],
    [t.x * TILE - 1, (t.y + 1) * TILE],
    [(t.x + 1) * TILE, (t.y + 1) * TILE],
  ] as const) {
    const c = { x: cx, y: cy };
    if (wallAt(state, Math.floor(cx / TILE), Math.floor(cy / TILE))) continue;
    if (dist(a, c) < 1 || rockBetween(state, a, c)) continue;
    const more = dist(a, c) + dist(c, b);
    if (more < least) {
      least = more;
      best = c;
    }
  }
  return best;
}

/** Lets the line lie as it would, tight, from its last corner to `end`. */
function tighten(state: SimState, r: Rope, end: Vec): void {
  for (let i = 0; i < 6; i++) {
    const last = r.pts[r.pts.length - 1]!;
    const before = r.pts[r.pts.length - 2];
    if (before && cross(before, last, end) !== last.turn && !rockBetween(state, before, end)) {
      r.pts.pop();
      continue;
    }
    const rock = rockBetween(state, last, end);
    const c = rock ? cornerFor(state, last, end, rock) : null;
    if (!c) return;
    r.pts.push({ ...c, turn: cross(last, c, end) });
  }
}

/** How much of it is out, px. */
export function ropeOut(r: Rope, end: Vec): number {
  let n = dist(r.pts[r.pts.length - 1]!, end);
  for (let i = 1; i < r.pts.length; i++) n += dist(r.pts[i - 1]!, r.pts[i]!);
  return n;
}

const say = (
  state: SimState,
  who: EntityId,
  step: 'roped' | 'tied' | 'slipped' | 'swung' | 'hauled',
) => emit(state.events, { type: 'under', who, step });

export function dropRope(state: SimState): void {
  const r = state.rope;
  if (!r) return;
  state.rope = undefined;
  say(state, r.who, 'slipped');
}

/** Uses a piece of the rope works. */
export function useRope(state: SimState, who: EntityId, id: EntityId): void {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  const p = getComp(state.entities, id, 'pos');
  const rope = def?.rope;
  if (!f || !rope || !p) return;
  const at = tileOf(p);
  const held = state.rope?.who === who ? state.rope : undefined;
  if (rope.does === 'coil') {
    if (held?.from === id) return dropRope(state);
    state.rope = { who, from: id, pts: [{ ...at, turn: 0 }], len: (rope.len ?? 20) * TILE };
    return say(state, who, 'roped');
  }
  if (rope.does === 'hook') {
    const inv = getComp(state.entities, who, 'inventory');
    if (!held && !(inv && countItem(inv, 'item.long_rope') > 0))
      return emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    const me = getComp(state.entities, who, 'pos');
    const [dx, dy] = rope.swing ?? [0, 0];
    if (!me) return;
    me.x = p.x + dx * TILE * SUBPX;
    me.y = p.y + dy * TILE * SUBPX - 2 * SUBPX;
    arriveAt(state, who);
    state.rope = undefined;
    return say(state, who, 'swung');
  }
  if (!held) return emit(state.events, { type: 'denied', id: who, reason: 'requires' });
  if (rope.does === 'ring') {
    if (f.open) return;
    tighten(state, held, at);
    (state.tied ??= []).push([...held.pts, at]);
    state.rope = undefined;
    f.open = true;
    emit(state.events, { type: 'switchChanged', id, on: true });
    return say(state, who, 'tied');
  }
  // A winch: it hauls for as long as its turn lasts (`ropeSystem`).
  if (FIXTURES[getComp(state.entities, held.from, 'fixture')?.kind ?? '']?.type !== 'block')
    return emit(state.events, { type: 'denied', id: who, reason: 'requires' });
  tighten(state, held, at);
  state.haul = { who, at: state.tick };
}

/** Which way a hauled thing goes next, in tiles, or null once it is at the corner the rope pulls it to. */
export function haulStep(r: Rope, end: Vec): readonly [number, number] | null {
  const me = r.pts[0]!;
  const to = r.pts[1] ?? end;
  // In tiles: a corner is caught just outside its rock, so its tile is the one that clears it.
  const d = { x: tile(to.x) - tile(me.x), y: tile(to.y) - tile(me.y) };
  if (d.x === 0 && d.y === 0) return null;
  const along = Math.abs(d.x) >= Math.abs(d.y);
  return along ? [Math.sign(d.x), 0] : [0, Math.sign(d.y)];
}

/** The rope behind whoever has hold of it, once a tick. `shift` moves a block a tile if it fits. */
export function ropeSystem(
  state: SimState,
  shift: (state: SimState, id: EntityId, dx: number, dy: number) => boolean,
): void {
  if (state.tied && state.events.list.some((e) => e.type === 'roomChanged')) state.tied = undefined;
  const r = state.rope;
  if (!r) {
    state.haul = undefined;
    return;
  }
  const end = centerPx(state, r.who);
  const gone =
    !end ||
    getComp(state.entities, r.who, 'fighter')?.state === 'dead' ||
    state.events.list.some((e) => e.type === 'roomChanged' && e.who === r.who);
  if (gone) return dropRope(state);
  const h = state.haul;
  if (h) {
    if ((state.tick - h.at) % UC.rope.haulTicks !== 0) return;
    // At its corner it is off it, and what is left of the rope pulls it toward the one after.
    while (r.pts.length > 1) {
      const [a, b] = [r.pts[0]!, r.pts[1]!];
      if (tile(a.x) !== tile(b.x) || tile(a.y) !== tile(b.y)) break;
      r.pts.splice(1, 1);
    }
    const now = haulStep(r, end);
    const go = h.dir ?? now;
    // One turn of the winch hauls one way, as far as the rope bends or as far as it will go.
    if (go && now && go[0] === now[0] && go[1] === now[1] && shift(state, r.from, go[0], go[1])) {
      h.dir = go;
      const p = getComp(state.entities, r.from, 'pos')!;
      r.pts[0] = { ...tileOf(p), turn: 0 };
      return;
    }
    state.haul = undefined;
    return say(state, r.who, 'hauled');
  }
  tighten(state, r, end);
  if (ropeOut(r, end) > r.len + UC.rope.giveTiles * TILE) dropRope(state);
}

/** The Long Rope, thrown ahead: up the ledge in front, or something small to your feet. */
export function throwLine(state: SimState, who: EntityId): boolean {
  const me = centerPx(state, who);
  const p = getComp(state.entities, who, 'pos');
  const facing = getComp(state.entities, who, 'avatar')?.facing;
  if (!me || !p || facing === undefined) return false;
  if (state.tick < (state.lineRest ?? 0)) {
    emit(state.events, { type: 'denied', id: who, reason: 'cooldown' });
    return true;
  }
  const d = dirStep(facing);
  const l = Math.hypot(d.x, d.y);
  const ahead = (at: Vec): number | null => {
    const v = { x: at.x - me.x, y: at.y - me.y };
    const on = (v.x * d.x + v.y * d.y) / l;
    const off = Math.abs(v.x * d.y - v.y * d.x) / l;
    return on > 0 && on <= UC.line.px && off <= TILE ? on : null;
  };
  const used = (): true => {
    state.lineRest = state.tick + UC.line.rest;
    emit(state.events, { type: 'gadgetUsed', who, item: 'item.long_rope', gadget: 'line' });
    return true;
  };
  // A ledge, square on: it takes you where climbing it would.
  for (const id of query(state.entities, 'fixture', 'pos')) {
    if (!FIXTURES[getComp(state.entities, id, 'fixture')!.kind]?.climb || (d.x && d.y)) continue;
    const q = getComp(state.entities, id, 'pos')!;
    if (ahead(tileOf(q)) === null) continue;
    p.x = q.x + d.x * TILE * SUBPX;
    p.y = q.y + d.y * TILE * SUBPX;
    arriveAt(state, who);
    emit(state.events, { type: 'climbed', who, id });
    return used();
  }
  let best: EntityId | null = null;
  let least = Infinity;
  for (const id of query(state.entities, 'fighter', 'ai', 'pos')) {
    const f = getComp(state.entities, id, 'fighter')!;
    const at = centerPx(state, id);
    if (f.team === 0 || f.state === 'dead' || !at || isGreatFoe(state, id)) continue;
    if ((getComp(state.entities, id, 'body')?.w ?? 0) > UC.line.bodyW * SUBPX) continue;
    const on = ahead(at);
    if (on === null || on >= least || rockBetween(state, me, at)) continue;
    least = on;
    best = id;
  }
  if (best === null) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return true;
  }
  const pull = Math.max(0, least - 20) * SUBPX;
  nudge(state, best, Math.round((-d.x / l) * pull), Math.round((-d.y / l) * pull));
  applyStatus(state, best, 'dazed', who, { ticks: 20 });
  return used();
}
