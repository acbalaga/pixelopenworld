/**
 * Gusts (POW-M8-06 part B2). A gust fixture owns a lane of tiles and blows along it on a beat, set
 * by the world clock so it needs no saved state. The flags (the fixture's `open` state) stream for
 * `warnTicks` before the push. In the push everything in the lane that is not sheltered (rock, or a
 * fixture marked `shelter`, between it and the upwind end of the lane) is moved `pushPx` a tick. A
 * Gale technique cast in the lane cancels the one beat. A gust with a `crossing` carries a unit
 * standing in the lane to the far side when it blows.
 */
import { GUST } from '../../content/balance/dungeons';
import { findCreature } from '../../content/registry';
import { FIXTURES } from '../../content/world/fixtures';
import { TECHNIQUES } from '../../content/combat/techniques';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { flameOut } from '../flame';
import { tapOpen } from '../taps';
import { nudge } from './movement';

const TILE = 16;
/** Facing to a unit step: N, E, S, W. */
const STEP: Record<number, [number, number]> = { 0: [0, -1], 2: [1, 0], 4: [0, 1], 6: [-1, 0] };

type Rect = [number, number, number, number];

function lane(state: SimState, id: EntityId): Rect | null {
  const f = getComp(state.entities, id, 'fixture');
  const p = getComp(state.entities, id, 'pos');
  const g = f ? FIXTURES[f.kind]?.gust : undefined;
  if (!f || !p || !g) return null;
  const x0 = Math.floor(p.x / SUBPX / TILE) * TILE;
  const y0 = Math.floor((p.y / SUBPX - 1) / TILE) * TILE;
  return [x0, y0, x0 + g.w * TILE, y0 + g.h * TILE];
}
const inside = (r: Rect, x: number, y: number): boolean =>
  x >= r[0] && x < r[2] && y >= r[1] && y < r[3];

/** The beat a tick falls in, and how far into it. */
export function beatOf(tick: number, phase = 0): { beat: number; t: number } {
  const n = tick + phase;
  return { beat: Math.floor(n / GUST.periodTicks), t: n % GUST.periodTicks };
}
/** True while the push of a beat is on (the first `blowTicks` of each period). */
export const blowing = (t: number): boolean => t < GUST.blowTicks;
/** True while the flags stream: the last `warnTicks` of the beat before, and the push itself. */
export const warning = (t: number): boolean =>
  t >= GUST.periodTicks - GUST.warnTicks || t < GUST.blowTicks;

/** True if rock or a wind break stands between this unit and the upwind end of the lane. */
export function sheltered(state: SimState, r: Rect, dir: number, x: number, y: number): boolean {
  const [sx, sy] = STEP[dir] as [number, number];
  const breaks = new Set<string>();
  for (const e of query(state.entities, 'fixture', 'pos')) {
    const g = getComp(state.entities, e, 'fixture');
    if (!g || !FIXTURES[g.kind]?.shelter) continue;
    const p = getComp(state.entities, e, 'pos')!;
    breaks.add(`${Math.floor(p.x / SUBPX / TILE)},${Math.floor((p.y / SUBPX - 1) / TILE)}`);
  }
  let cx = x - sx * TILE;
  let cy = y - sy * TILE;
  while (inside(r, cx, cy)) {
    const tx = Math.floor(cx / TILE);
    const ty = Math.floor(cy / TILE);
    if (breaks.has(`${tx},${ty}`)) return true;
    if (state.world && state.world.solidAt(tx, ty) === 1) return true;
    cx -= sx * TILE;
    cy -= sy * TILE;
  }
  return false;
}

/** Units the wind moves: the avatar and every creature that is not a flyer and not dead. */
function movable(state: SimState): EntityId[] {
  const out: EntityId[] = [];
  for (const e of query(state.entities, 'avatar', 'pos'))
    if (getComp(state.entities, e, 'fighter')?.state !== 'dead') out.push(e);
  for (const e of query(state.entities, 'ai', 'fighter', 'pos', 'body')) {
    const ai = getComp(state.entities, e, 'ai');
    if (getComp(state.entities, e, 'fighter')?.state === 'dead') continue;
    if (ai && findCreature(ai.creature)?.archetype === 'flyer') continue;
    out.push(e);
  }
  return out;
}

export function gustSystem(state: SimState): void {
  const casts = state.events.list.filter(
    (e): e is { type: 'techniqueUsed'; who: number; technique: string } =>
      e.type === 'techniqueUsed' &&
      (e.technique.startsWith(GUST.cancelSkill) ||
        TECHNIQUES[e.technique]?.tags?.includes('calm') === true),
  );
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || def?.type !== 'gust' || !def.gust) continue;
    const r = lane(state, id);
    if (!r) continue;
    const { beat, t } = beatOf(state.worldTick, def.gust.phase ?? 0);
    // A Gale technique cast in the lane calms the beat that is warned or blowing now.
    for (const c of casts) {
      const p = getComp(state.entities, c.who, 'pos');
      if (p && inside(r, p.x / SUBPX, p.y / SUBPX - 1))
        f.calm = t >= GUST.periodTicks - GUST.warnTicks ? beat + 1 : beat;
    }
    // A shutter that stands the wrong way keeps the wind out of this lane (POW-M9-05).
    const shut = Object.entries(def.gust.shutters ?? {}).some(
      ([k, on]) => tapOpen(state, k) !== on,
    );
    const calmed = f.calm === beat || shut;
    f.open = warning(t) && !calmed;
    if (!blowing(t) || calmed) continue;
    if (t === 0) emit(state.events, { type: 'gustBlew', id, dir: def.gust.dir });
    const [sx, sy] = STEP[def.gust.dir] as [number, number];
    for (const e of movable(state)) {
      const p = getComp(state.entities, e, 'pos')!;
      const x = p.x / SUBPX;
      const y = p.y / SUBPX - 1;
      if (!inside(r, x, y) || sheltered(state, r, def.gust.dir, x, y)) continue;
      flameOut(state, e);
      if (def.gust.crossing && t === 0 && getComp(state.entities, e, 'avatar')) {
        p.x += def.gust.crossing.dx * TILE * SUBPX;
        p.y += def.gust.crossing.dy * TILE * SUBPX;
        emit(state.events, { type: 'gustCarried', id, who: e });
        continue;
      }
      if (def.gust.crossing) continue;
      nudge(state, e, Math.round(sx * GUST.pushPx * SUBPX), Math.round(sy * GUST.pushPx * SUBPX));
    }
  }
}
