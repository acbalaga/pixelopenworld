/**
 * Light beams (POW-M8-12): a lamp throws a beam along the tiles it faces, a mirror turns it a
 * quarter, and a lens it reaches wakes and works like a pressed plate. Walls, shut gates, doors and
 * blocks stop a beam. Water, drops and people do not, so a beam is never lost by standing in it.
 *
 * The beam is worked out afresh from where things stand, for the rules here and for the renderer,
 * so nothing about it is saved.
 */
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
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
}

/** The runs of every beam in the loaded world, and the lenses they reach. */
export function traceBeams(state: SimState): { runs: BeamRun[]; lit: Set<EntityId> } {
  const runs: BeamRun[] = [];
  const lit = new Set<EntityId>();
  const at = new Map<string, EntityId>();
  const lamps: { tx: number; ty: number; dir: Dir }[] = [];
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
        lamps.push({ tx, ty, dir: def.beam.dir });
    }
    if (def.type === 'beam' || def.type === 'lens' || def.prism) at.set(`${tx},${ty}`, id);
    else if (getComp(state.entities, id, 'body')?.solid) at.set(`${tx},${ty}`, id);
  }
  if (lamps.length === 0) return { runs, lit };
  for (const l of lamps) {
    let { tx, ty } = l;
    let dir = l.dir;
    let start = { x: tx, y: ty };
    for (let n = 0; n < MAX_TILES; n++) {
      const nx = tx + STEP[dir][0];
      const ny = ty + STEP[dir][1];
      if (state.world && state.world.solidAt(nx, ny) === Solid.Full) break;
      const id = at.get(`${nx},${ny}`);
      const f = id === undefined ? undefined : getComp(state.entities, id, 'fixture');
      const def = f ? FIXTURES[f.kind] : undefined;
      if (id !== undefined && f && def) {
        if (def.prism) {
          tx = nx;
          ty = ny;
          runs.push({ x0: start.x, y0: start.y, x1: tx, y1: ty });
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
    }
    if (tx !== start.x || ty !== start.y) runs.push({ x0: start.x, y0: start.y, x1: tx, y1: ty });
  }
  return { runs, lit };
}

function kindOpen(state: SimState, kind: string): boolean {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind && f.open) return true;
  }
  return false;
}

/** Wakes the lenses that light reaches and lets the others go dark. Runs before the plates are read. */
export function beamSystem(state: SimState): void {
  const lenses = query(state.entities, 'fixture', 'pos').filter(
    (id) => FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? '']?.type === 'lens',
  );
  if (lenses.length === 0) return;
  const { lit } = traceBeams(state);
  for (const id of lenses) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || f.open === lit.has(id)) continue;
    f.open = lit.has(id);
    emit(state.events, { type: 'plateChanged', id, pressed: f.open });
  }
}
