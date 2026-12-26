/**
 * Moving platforms (POW-M8-06 part B2). A mover rides its tile path there and back at
 * `ticksPerTile`, pauses at each end, and carries every unit standing on it by the same step. It
 * never crushes: before each step it checks the tiles and bodies it would move into, and if
 * something that is not riding it is in the way it waits where it is. It halts while its switch is
 * thrown (a fixture of kind `stopsOn` is open) or while the journal holds its `stopFlag`. One that
 * `follows` something goes only where that sends it (POW-M9-08): a floor on a winch, a statue under orders.
 */
import { MOVER } from '../../content/balance/dungeons';
import { FIXTURES, type FixtureDef } from '../../content/world/fixtures';
import { getComp, query, type EntityId } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { partNow } from '../evening';
import { dialAt } from '../slots';
import { tapOpen } from '../taps';

const TILE = 16;

/** The platform's rectangle in px: left, top, right, bottom. */
function rectOf(state: SimState, id: EntityId): [number, number, number, number] | null {
  const f = getComp(state.entities, id, 'fixture');
  const p = getComp(state.entities, id, 'pos');
  const m = f ? FIXTURES[f.kind]?.mover : undefined;
  if (!p || !m) return null;
  const x0 = p.x / SUBPX - TILE / 2;
  const y0 = p.y / SUBPX - TILE;
  return [x0, y0, x0 + m.w * TILE, y0 + m.h * TILE];
}

const within = (r: [number, number, number, number], x: number, y: number): boolean =>
  x >= r[0] && x < r[2] && y >= r[1] && y < r[3];

function stopped(state: SimState, kind: string | undefined, flag: string | undefined): boolean {
  if (kind)
    for (const e of query(state.entities, 'fixture'))
      if (state.entities.comps.fixture[e]?.kind === kind && state.entities.comps.fixture[e]?.open)
        return true;
  if (flag)
    for (const e of query(state.entities, 'avatar', 'journal'))
      if (state.entities.comps.journal[e]?.flags.includes(flag)) return true;
  return false;
}

/** Units standing on a rectangle: the avatar and creatures by their feet, blocks by their centre. */
function riders(state: SimState, r: [number, number, number, number], self: EntityId): EntityId[] {
  const out: EntityId[] = [];
  for (const e of query(state.entities, 'pos')) {
    if (e === self) continue;
    const isAvatar = !!state.entities.comps.avatar[e];
    const isCreature = !!state.entities.comps.ai[e];
    const kind = state.entities.comps.fixture[e]?.kind;
    const isBlock = kind !== undefined && FIXTURES[kind]?.type === 'block';
    const mine =
      kind !== undefined && FIXTURES[kind]?.rides === state.entities.comps.fixture[self]?.kind;
    if (mine) {
      out.push(e);
      continue;
    }
    if (!isAvatar && !isCreature && !isBlock) continue;
    const p = state.entities.comps.pos[e]!;
    if (within(r, p.x / SUBPX, p.y / SUBPX - 1)) out.push(e);
  }
  return out;
}

/** Keeps the whole of whoever rides a hanging floor on it, so nobody is left with a heel on the bank. */
function aboard(state: SimState, e: EntityId, r: [number, number, number, number]): void {
  const q = getComp(state.entities, e, 'pos');
  const b = getComp(state.entities, e, 'body');
  if (!q || !b || getComp(state.entities, e, 'fixture')) return;
  const half = b.w >> 1;
  q.x = Math.round(Math.min(r[2] * SUBPX - (b.w - half), Math.max(r[0] * SUBPX + half, q.x)));
  q.y = Math.round(Math.min(r[3] * SUBPX, Math.max(r[1] * SUBPX + b.h, q.y)));
}

/** True if the platform could stand at `r` without crushing: no rock, no body that is not riding. */
function clear(
  state: SimState,
  r: [number, number, number, number],
  self: EntityId,
  carried: Set<EntityId>,
  passing = false,
): boolean {
  if (state.world)
    for (let ty = Math.floor(r[1] / TILE); ty * TILE < r[3]; ty++)
      for (let tx = Math.floor(r[0] / TILE); tx * TILE < r[2]; tx++)
        if (state.world.solidAt(tx, ty) === 1) return false;
  for (const e of query(state.entities, 'pos', 'body')) {
    if (e === self || carried.has(e)) continue;
    const b = state.entities.comps.body[e]!;
    if (!b.solid && !state.entities.comps.avatar[e] && !state.entities.comps.ai[e]) continue;
    if (passing && FIXTURES[state.entities.comps.fixture[e]?.kind ?? '']?.mover?.passes) continue;
    const p = state.entities.comps.pos[e]!;
    const x = p.x / SUBPX;
    const y = p.y / SUBPX - 1;
    const hw = b.w / SUBPX / 2;
    if (x + hw > r[0] && x - hw < r[2] && y > r[1] && y - b.h / SUBPX < r[3]) return false;
  }
  return true;
}

/** The place on its path that a mover is wanted at, or undefined when it goes round by itself. */
function wanted(state: SimState, m: NonNullable<FixtureDef['mover']>): number | undefined {
  if (m.follows === undefined) return undefined;
  const last = m.path.length - 1;
  if (typeof m.follows !== 'string')
    return Math.min(last, m.follows.filter((k) => tapOpen(state, k)).length);
  return Math.min(last, m.follows === 'evening' ? partNow(state) : dialAt(state, m.follows));
}

export function moverSystem(state: SimState): void {
  moves(state);
  const floors = query(state.entities, 'fixture', 'pos').flatMap((id) => {
    const def = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? ''];
    const r = def?.mover?.floor ? rectOf(state, id) : null;
    return r ? [{ x0: r[0], y0: r[1], x1: r[2], y1: r[3] }] : [];
  });
  state.floors = floors.length > 0 ? floors : undefined;
}

function moves(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || def?.type !== 'mover' || !def.mover || def.mover.path.length < 2) continue;
    const m = def.mover;
    const want = wanted(state, m);
    if (!f.mv && want !== undefined) {
      // It is where it was told to be when somebody first comes in (a guest, halfway through the evening).
      const [x, y] = m.path[want] as readonly [number, number];
      const p = getComp(state.entities, id, 'pos')!;
      p.x = f.home.x + x * TILE * SUBPX;
      p.y = f.home.y + y * TILE * SUBPX;
      f.mv = { i: want, dir: 1, s: 0, wait: 0 };
    }
    const mv = (f.mv ??= { i: 0, dir: 1, s: 0, wait: 0 });
    if (stopped(state, m.stopsOn, m.stopFlag)) continue;
    if (want !== undefined && mv.s === 0) {
      if (want === mv.i) continue;
      mv.dir = want > mv.i ? 1 : -1;
    } else if (want === undefined && mv.wait > 0) {
      mv.wait--;
      continue;
    }
    const per = m.ticksPerTile ?? MOVER.ticksPerTile;
    const from = m.path[mv.i] as readonly [number, number];
    const to = m.path[mv.i + mv.dir] as readonly [number, number];
    const len = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    const total = Math.max(1, len * per);
    const at = (s: number): { x: number; y: number } => ({
      x: f.home.x + Math.round((from[0] + ((to[0] - from[0]) * s) / total) * TILE * SUBPX),
      y: f.home.y + Math.round((from[1] + ((to[1] - from[1]) * s) / total) * TILE * SUBPX),
    });
    const next = at(mv.s + 1);
    const p = getComp(state.entities, id, 'pos')!;
    const dx = next.x - p.x;
    const dy = next.y - p.y;
    const here = rectOf(state, id)!;
    const carried = new Set(m.airy ? [] : riders(state, here, id));
    const moved: [number, number, number, number] = [
      here[0] + dx / SUBPX,
      here[1] + dy / SUBPX,
      here[2] + dx / SUBPX,
      here[3] + dy / SUBPX,
    ];
    // Never crush: a unit in the way that is not riding makes the platform wait.
    const passing = !!m.passes && mv.s < total - per;
    if (!m.airy && !clear(state, moved, id, carried, passing)) continue;
    p.x = next.x;
    p.y = next.y;
    for (const e of carried) {
      const q = state.entities.comps.pos[e]!;
      q.x += dx;
      q.y += dy;
      if (m.floor) aboard(state, e, moved);
    }
    mv.s++;
    if (mv.s >= total) {
      mv.s = 0;
      mv.i += mv.dir;
      mv.wait = m.pauseTicks ?? MOVER.pauseTicks;
      if (want !== undefined) mv.wait = 0;
      else if (mv.i + mv.dir < 0 || mv.i + mv.dir >= m.path.length) mv.dir = mv.dir === 1 ? -1 : 1;
    }
  }
}
