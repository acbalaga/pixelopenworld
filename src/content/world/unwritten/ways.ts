import { FAR } from '../../balance/unwritten';
import { Terrain } from '../tileset';
import type { FarLand } from './lands';

/**
 * The four ways out of the Continent (POW-M11-02, design/17, Ways out). Each keeps its place on the map: it
 * comes out in the Unwritten right beside where it leaves. Each land's own map cuts its road through the
 * wall round the Continent (`wayOut`).
 */
export type FarWayId = 'peatcut' | 'last_posts' | 'salt_pan' | 'the_white';

export interface FarWay {
  id: FarWayId;
  /** The land it leaves, where that land's map lies in the footprint (cells of twelve chunks), and its tier. */
  from: { region: string; col: number; row: number; tier: number };
  /** Where it leaves: tiles of that land, on its edge. */
  at: { x: number; y: number };
  /** The way it runs, out from the Continent. */
  dir: { x: number; y: number };
  /** The land on the far side: always the one that grows out of this one. */
  into: FarLand;
  /** What the old track past it is laid with. */
  track: number;
}

export const FAR_WAYS: readonly FarWay[] = [
  {
    id: 'peatcut',
    from: { region: 'sunken_mire', col: 0, row: 2, tier: 5 },
    at: { x: 0, y: 178 },
    dir: { x: -1, y: 0 },
    into: 'grey_marsh',
    track: Terrain.Deck,
  },
  {
    id: 'last_posts',
    from: { region: 'sunken_mire', col: 0, row: 2, tier: 5 },
    at: { x: 104, y: 383 },
    dir: { x: 0, y: 1 },
    into: 'grey_marsh',
    track: Terrain.Deck,
  },
  {
    id: 'salt_pan',
    from: { region: 'glass_desert', col: 0, row: 1, tier: 7 },
    at: { x: 0, y: 190 },
    dir: { x: -1, y: 0 },
    into: 'red_waste',
    track: Terrain.Drove,
  },
  {
    id: 'the_white',
    from: { region: 'frostspine', col: 3, row: 0, tier: 6 },
    at: { x: 276, y: 0 },
    dir: { x: 0, y: -1 },
    into: 'white_fells',
    track: Terrain.Court,
  },
];

/** The road to a way out, for its land's map: from inside the wall to where it leaves. */
export function wayOut(id: FarWayId, long: number): { in: Tile; out: Tile; land: Tile } {
  const { at, dir } = FAR_WAYS.find((w) => w.id === id) as FarWay;
  const back = (n: number): Tile => ({ x: at.x - dir.x * n, y: at.y - dir.y * n });
  return { in: back(long), out: at, land: back(3) };
}
/**
 * Whether a tile is on a road out through the wall round a land. Nothing past the Continent's edge counts
 * toward anything, so the part of a road that is in the wall is no part of that land to uncover.
 */
export const onWayOut = (region: string, x: number, y: number): boolean =>
  FAR_WAYS.some((w) => {
    if (w.from.region !== region) return false;
    const [dx, dy] = [x - w.at.x, y - w.at.y];
    const inward = -(dx * w.dir.x + dy * w.dir.y);
    return inward >= 0 && inward < WALL && Math.abs(dx * w.dir.y + dy * w.dir.x) <= 3;
  });
/** How thick the wall round a land is, tiles. */
const WALL = 32;

interface Tile {
  x: number;
  y: number;
}

/** How far past the wall a way comes out, tiles. */
const PAST = 4;

/** Where a way comes out: tiles of the Unwritten. */
export function farLanding(w: FarWay): { x: number; y: number } {
  const F = FAR.footprint;
  return {
    x: F.x * 32 + w.from.col * FAR.cell + w.at.x + w.dir.x * PAST,
    y: F.y * 32 + w.from.row * FAR.cell + w.at.y + w.dir.y * PAST,
  };
}
