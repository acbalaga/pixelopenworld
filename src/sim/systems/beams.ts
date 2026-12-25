/**
 * Light beams (POW-M8-12): a lamp throws a beam along the tiles it faces, a mirror turns it a
 * quarter, and a lens it reaches wakes and works like a pressed plate. Walls, shut gates, doors and
 * blocks stop a beam. Water, drops and people do not, so a beam is never lost by standing in it. A beam
 * that `burns` (POW-M9-07) is stopped by a creature in its way, and hurts it; it hurts whoever stands in
 * it, breaks what light breaks and lights what burns.
 *
 * The beam is worked out afresh from where things stand, for the rules here and for the renderer,
 * so nothing about it is saved.
 */
import { DESERT } from '../../content/balance/desert';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { drain } from '../statuses';
import { feetTile } from '../tide';
import { Solid } from '../world/chunk';

const TILE = 16;
/** A beam goes no further than this many tiles, mirrors included. */
const MAX_TILES = 96;

type Dir = 0 | 2 | 4 | 6;
const STEP: Readonly<Record<Dir, readonly [number, number]>> = {
  0: [0, -1],
  2: [1, 0],
  4: [0, 1],
  6: [-1, 0],
};
/** What a `/` mirror and a `\` mirror do to each heading. */
const SLASH: Readonly<Record<Dir, Dir>> = { 0: 2, 2: 0, 4: 6, 6: 4 };
const BACKSLASH: Readonly<Record<Dir, Dir>> = { 0: 6, 6: 0, 4: 2, 2: 4 };

/** One straight run of a beam, in tiles, both ends included. */
export interface BeamRun {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  burns?: true;
}

/** Living creatures by the tile they stand on. */
function standing(state: SimState): Map<string, EntityId> {
  const out = new Map<string, EntityId>();
  for (const id of query(state.entities, 'ai', 'fighter', 'pos')) {
    if (getComp(state.entities, id, 'fighter')?.state === 'dead') continue;
    const t = feetTile(getComp(state.entities, id, 'pos')!);
    out.set(`${t.x},${t.y}`, id);
  }
  return out;
}

/** The runs of every beam in the loaded world, the lenses they reach, and where the burning ones fall. */
export function traceBeams(state: SimState): {
  runs: BeamRun[];
  lit: Set<EntityId>;
  hot: Set<string>;
} {
  const runs: BeamRun[] = [];
  const lit = new Set<EntityId>();
  const hot = new Set<string>();
  const at = new Map<string, EntityId>();
  const lamps: { tx: number; ty: number; dir: Dir; burns: boolean }[] = [];
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const p = getComp(state.entities, id, 'pos');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || !p || !def) continue;
    const tx = Math.floor(p.x / SUBPX / TILE);
    const ty = Math.floor((p.y / SUBPX - 1) / TILE);
    if (def.type === 'beam' && def.beam) {
      // A lamp that waits for something stays dark until it is on.
      if (!def.beam.needs || kindOpen(state, def.beam.needs))
        lamps.push({ tx, ty, dir: def.beam.dir, burns: def.beam.burns === true });
    }
    if (def.type === 'beam' || def.type === 'lens' || def.prism) at.set(`${tx},${ty}`, id);
    else if (getComp(state.entities, id, 'body')?.solid) at.set(`${tx},${ty}`, id);
  }
  if (lamps.length === 0) return { runs, lit, hot };
  const stood = lamps.some((l) => l.burns) ? standing(state) : new Map<string, EntityId>();
  for (const l of lamps) {
    let { tx, ty } = l;
    let dir = l.dir;
    let start = { x: tx, y: ty };
    const burns = l.burns ? { burns: true as const } : {};
    for (let n = 0; n < MAX_TILES; n++) {
      const nx = tx + STEP[dir][0];
      const ny = ty + STEP[dir][1];
      if (state.world && state.world.solidAt(nx, ny) === Solid.Full) break;
      const id = at.get(`${nx},${ny}`);
      if (l.burns) hot.add(`${nx},${ny}`);
      const f = id === undefined ? undefined : getComp(state.entities, id, 'fixture');
      const def = f ? FIXTURES[f.kind] : undefined;
      if (id !== undefined && f && def) {
        if (def.prism) {
          tx = nx;
          ty = ny;
          runs.push({ x0: start.x, y0: start.y, x1: tx, y1: ty, ...burns });
          start = { x: tx, y: ty };
          dir = (f.open ? BACKSLASH : SLASH)[dir];
          continue;
        }
        if (def.type === 'lens') {
          lit.add(id);
          tx = nx;
          ty = ny;
        }
        break;
      }
      tx = nx;
      ty = ny;
      if (l.burns && stood.has(`${tx},${ty}`)) break;
    }
    if (tx !== start.x || ty !== start.y)
      runs.push({ x0: start.x, y0: start.y, x1: tx, y1: ty, ...burns });
  }
  return { runs, lit, hot };
}

function kindOpen(state: SimState, kind: string): boolean {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind && f.open) return true;
  }
  return false;
}

/** What a burning beam does where it falls. */
function burn(state: SimState, hot: ReadonlySet<string>): void {
  const B = DESERT.rooms.beam;
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    const p = getComp(state.entities, id, 'pos');
    if (!f || f.open || !p || !def?.breaksBy?.includes('light')) continue;
    if (!hot.has(`${Math.floor(p.x / SUBPX / TILE)},${Math.floor((p.y / SUBPX - 1) / TILE)}`))
      continue;
    f.open = true;
    const body = getComp(state.entities, id, 'body');
    if (body) body.solid = false;
    emit(state.events, { type: 'wallBroken', id, kind: 'light' });
  }
  if (state.tick % B.every !== 0) return;
  for (const id of query(state.entities, 'fighter', 'pos', 'pools')) {
    if (getComp(state.entities, id, 'fighter')?.state === 'dead') continue;
    const t = feetTile(getComp(state.entities, id, 'pos')!);
    if (!hot.has(`${t.x},${t.y}`)) continue;
    const pct = getComp(state.entities, id, 'avatar')
      ? B.heroPct
      : getComp(state.entities, id, 'boss')
        ? B.bossPct
        : B.creaturePct;
    const hpMax = getComp(state.entities, id, 'pools')!.hpMax;
    drain(state, id, Math.ceil((hpMax * pct) / 100), -1, 'hazard');
  }
}

/** Wakes the lenses that light reaches and lets the others go dark. Runs before the plates are read. */
export function beamSystem(state: SimState): void {
  const lenses = query(state.entities, 'fixture', 'pos').filter(
    (id) => FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.type === 'lens',
  );
  if (lenses.length === 0) return;
  const { lit, hot } = traceBeams(state);
  if (hot.size > 0) burn(state, hot);
  for (const id of lenses) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || f.open === lit.has(id)) continue;
    f.open = lit.has(id);
    emit(state.events, { type: 'plateChanged', id, pressed: f.open });
  }
}
