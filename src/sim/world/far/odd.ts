import { FAR, FAR_ODD as O } from '../../../content/balance/unwritten';
import { FAR_LANDS } from '../../../content/world/unwritten/lands';
import { leafKind, ODD_SPOTS, type OddPicture } from '../../../content/world/unwritten/odd';
import { tilesetId } from '../../../content/world/tileset';
import { CHUNK_TILES as T, tileIndex, type Chunk } from '../chunk';
import { h32 } from '../fill/roll';
import { farDistance, landAt } from './place';
import { blockOf, leanOf, siteIn, stands } from './places';
import { farSolid } from './solid';

/** Where a few odd spots are far out, and how they are laid on the ground (POW-M11-05). */

const { seed, footprint: F } = FAR;
const SALT = { chunk: 601, kind: 602, here: 603, leaf: 604 } as const;

export interface OddSpot {
  /** Its block, as a save has it. */
  id: string;
  cx: number;
  cy: number;
  kind: number;
}

const known = new Map<string, OddSpot | null>();

/** The odd spot of a block, or null where there is none. */
export function oddOf(bx: number, by: number): OddSpot | null {
  const id = `${bx},${by}`;
  const have = known.get(id);
  if (have !== undefined) return have;
  if (known.size > 256) known.clear();
  const made = make(bx, by, id);
  known.set(id, made);
  return made;
}

function make(bx: number, by: number, id: string): OddSpot | null {
  const ask = (salt: number, n: number, k = 0): number => h32(seed + k, bx, by, salt) % n;
  if (ask(SALT.here, 100) >= O.pct) return null;
  for (let k = 0; k < O.tries; k++) {
    const cx = F.x + bx * O.block + ask(SALT.chunk, O.block, 2 * k);
    const cy = F.y + by * O.block + ask(SALT.chunk, O.block, 2 * k + 1);
    if (farDistance(cx, cy) < O.from || siteIn(cx, cy) || !stands(cx, cy)) continue;
    const lean = leanOf(blockOf(cx, F.x), blockOf(cy, F.y));
    if (lean && Math.floor(lean.x / T) === cx && Math.floor(lean.y / T) === cy) continue;
    return { id, cx, cy, kind: ask(SALT.kind, ODD_SPOTS.length) };
  }
  return null;
}

/** The odd spot in a chunk, if one is there. */
export function oddIn(cx: number, cy: number): OddSpot | null {
  const s = oddOf(Math.floor((cx - F.x) / O.block), Math.floor((cy - F.y) / O.block));
  return s && s.cx === cx && s.cy === cy ? s : null;
}

/** The odd spot an id names, or null for an id that names none. */
export function oddById(id: string): OddSpot | null {
  const m = /^(-?\d{1,6}),(-?\d{1,6})$/.exec(id);
  const s = m ? oddOf(Number(m[1]), Number(m[2])) : null;
  return s?.id === id ? s : null;
}

const picture = (s: OddSpot, form: number): OddPicture => ODD_SPOTS[s.kind]![form === 1 ? 1 : 0];
const corner = (p: OddPicture): { x: number; y: number } => ({
  x: (T - Math.max(...p.rows.map((r) => r.length))) >> 1,
  y: (T - p.rows.length) >> 1,
});

/** The tile of a mark in a picture, as tiles of the region, or null where it has none. */
export function oddMark(
  s: OddSpot,
  form: number,
  mark: '@' | '!',
): { x: number; y: number } | null {
  const p = picture(s, form);
  const y = p.rows.findIndex((r) => r.includes(mark));
  if (y < 0) return null;
  const at = corner(p);
  return { x: s.cx * T + at.x + p.rows[y]!.indexOf(mark), y: s.cy * T + at.y + y };
}

/** Whether a leaf lies at a better one. */
export const hasLeaf = (s: OddSpot): boolean =>
  h32(seed, s.cx, s.cy, SALT.leaf) % O.leafOneIn === 0;

/** Lays one on its chunk. Nothing that bites is left in the chunk, and nothing to take where it lies. */
export function layOdd(c: Chunk, s: OddSpot, form: number, leaf: boolean): void {
  const p = picture(s, form);
  const at = corner(p);
  const land = FAR_LANDS[landAt(c.cx * T + 16, c.cy * T + 16)];
  const bare = land.ground[1].ground;
  const w = Math.max(...p.rows.map((r) => r.length));
  const over = (x: number, y: number): boolean =>
    x >= at.x - 1 && y >= at.y - 1 && x <= at.x + w && y <= at.y + p.rows.length;
  c.objects = c.objects.filter((o) => !o.kind.startsWith('spawner.') && !over(o.x, o.y));
  for (let y = Math.max(0, at.y - 1); y <= Math.min(T - 1, at.y + p.rows.length); y++)
    for (let x = Math.max(0, at.x - 1); x <= Math.min(T - 1, at.x + w); x++) {
      const i = tileIndex(x, y);
      const ch = p.rows[y - at.y]?.[x - at.x] ?? '';
      const cell = p.key[ch] ?? {};
      const id = (tile: string | undefined): number => (tile ? tilesetId(tile) : 0);
      c.ground[i] = cell.ground ?? bare;
      c.detail[i] = id(cell.detail);
      c.object[i] = id(cell.object);
      c.overhead[i] = id(cell.overhead);
      c.elevation[i] = 0;
      c.collision[i] = farSolid(c.ground[i] as number, c.object[i] as number);
    }
  const on = leaf ? oddMark(s, form, '!') : null;
  if (on) c.objects.push({ x: on.x - c.cx * T, y: on.y - c.cy * T, kind: leafKind(s.kind) });
}
