import { FAR, FAR_SITES as S } from '../../../content/balance/unwritten';
import { FAR_DRESS } from '../../../content/world/unwritten/dress';
import {
  FAR_CORES,
  FAR_OUTPOSTS,
  FAR_SIDES,
  type FarPlaceKind,
} from '../../../content/world/unwritten/stamps';
import { HANDMADE_PLACES, type Handmade } from '../../../content/world/unwritten/handmade';
import { Terrain } from '../../../content/world/tileset';
import { CHUNK_TILES as T, tileIndex, type Chunk } from '../chunk';
import { h32 } from '../fill/roll';
import { sway } from './noise';
import { nearestOutpost, outpostIn } from './outposts';
import { ashore, landAt, nearLanding, trackAt, wallAt } from './place';
import { outline, paintPiece, type Piece } from './paint';

/**
 * Places in the Unwritten (POW-M11-04, design/17, Never empty): every block of three chunks by three holds
 * one. A block's outpost or handmade place is its place. Any other block has one put together from pieces,
 * by the block's own hash. From each a path runs toward the next.
 */

const { seed, footprint: F } = FAR;
const SALT = {
  chunk: 311,
  kind: 312,
  core: 313,
  at: 314,
  side: 315,
  next: 316,
  path: 317,
} as const;
const LEAN = { chunk: 321, at: 322 } as const;
/** Percent of places of each kind. Those with rooms under them are counted out first. */
const KINDS: readonly (readonly [FarPlaceKind, number])[] = [
  ['camp', 22],
  ['ruin', 20],
  ['garden', 17],
  ['den', 16],
  ['wreck', 14],
  ['well', 11],
];

export const blockOf = (c: number, from: number): number => Math.floor((c - from) / S.block);

export interface Site {
  kind: FarPlaceKind | 'outpost' | 'handmade';
  /** The block it is the place of. */
  bx: number;
  by: number;
  cx: number;
  cy: number;
  /** Its middle, in tiles of the region, where paths start and end. */
  x: number;
  y: number;
  /** What it is put together from, in tiles of its chunk. */
  pieces: readonly Piece[];
  /** The form it has: a core's name, or an outpost's. */
  form: string;
  /** Which handmade place it is. */
  made?: Handmade;
}

/** The places made by hand, by their chunk. */
const MADE: ReadonlyMap<string, Site> = new Map(
  HANDMADE_PLACES.map((made) => {
    const [cx, cy] = [Math.floor(made.x / T), Math.floor(made.y / T)];
    const [w, h] = [(made.rows[0] as string).length, made.rows.length];
    const piece: Piece = {
      rows: made.rows,
      x: made.x - cx * T - (w >> 1),
      y: made.y - cy * T - (h >> 1),
      flip: false,
    };
    const site: Site = {
      ...{ kind: 'handmade', bx: blockOf(cx, F.x), by: blockOf(cy, F.y), cx, cy },
      ...{ x: made.x, y: made.y, pieces: [piece], form: made.id, made },
    };
    return [`${cx},${cy}`, site];
  }),
);

/** The place made by hand in a chunk, if there is one. */
export const madeIn = (cx: number, cy: number): Site | null => MADE.get(`${cx},${cy}`) ?? null;

const ask = (bx: number, by: number, k: number, salt: number, n: number): number =>
  h32(seed + k, bx, by, salt) % n;

/** Whether a place can stand in a chunk: dry land, clear of the wall, the landings and the old tracks. */
export function stands(cx: number, cy: number): boolean {
  for (const [x, y] of [
    [16, 16],
    [4, 4],
    [27, 4],
    [4, 27],
    [27, 27],
  ] as const) {
    const [wx, wy] = [cx * T + x, cy * T + y];
    if (wallAt(wx, wy) || ashore(wx, wy) < 14) return false;
    if (trackAt(wx, wy, 8) || nearLanding(wx, wy, 14)) return false;
  }
  return true;
}

/** Whether a block's place has rooms under it: one in each group of blocks, so no two are ever near. */
export const isUnder = (bx: number, by: number): boolean => {
  const { w, h } = S.under;
  const [gx, gy] = [Math.floor(bx / w), Math.floor(by / h)];
  const at = h32(seed, gx, gy, SALT.kind) % (w * h);
  return bx - gx * w + (by - gy * h) * w === at;
};

function kindOf(bx: number, by: number): FarPlaceKind {
  if (isUnder(bx, by)) return 'mouth';
  let r = ask(bx, by, 0, SALT.kind, 100);
  for (const [kind, pct] of KINDS) {
    if (r < pct) return kind;
    r -= pct;
  }
  return 'camp';
}

const CORES = Object.fromEntries(
  Object.entries(FAR_CORES).map(([kind, all]) => [kind, Object.entries(all)]),
) as Record<FarPlaceKind, [string, readonly string[]][]>;
const SIDES = Object.values(FAR_SIDES);
const FORMS = Object.entries(FAR_OUTPOSTS);

const sites = new Map<string, Site | null>();

/** The place of a block, or null where the block is all sea or all wall. */
export function siteOf(bx: number, by: number): Site | null {
  const key = `${bx},${by}`;
  const have = sites.get(key);
  if (have !== undefined) return have;
  // A walk asks for a few dozen at a time. The answer is the same if it is worked out again.
  if (sites.size > 1024) sites.clear();
  const site = make(bx, by);
  sites.set(key, site);
  return site;
}

function make(bx: number, by: number): Site | null {
  const B = S.block;
  const chunks = Array.from({ length: B * B }, (_, i) => ({
    cx: F.x + bx * B + (i % B),
    cy: F.y + by * B + Math.floor(i / B),
  }));
  for (const { cx, cy } of chunks) {
    const o = outpostIn(cx, cy);
    if (!o) continue;
    const [form, rows] = FORMS[o.form % FORMS.length] as [string, readonly string[]];
    const stone = outline(rows).find((c) => c.ch === 'P') as { x: number; y: number };
    const piece: Piece = {
      rows,
      x: o.x - cx * T - stone.x,
      y: o.y - cy * T - stone.y,
      flip: false,
    };
    return { kind: 'outpost', bx, by, cx, cy, x: o.x, y: o.y, pieces: [piece], form };
  }
  for (const { cx, cy } of chunks) {
    const made = madeIn(cx, cy);
    if (made) return made;
  }
  const first = ask(bx, by, 0, SALT.chunk, chunks.length);
  for (let i = 0; i < chunks.length; i++) {
    // 5 has no factor in common with nine, so this goes through them all.
    const { cx, cy } = chunks[(first + i * 5) % chunks.length] as { cx: number; cy: number };
    if (stands(cx, cy)) return compose(bx, by, cx, cy);
  }
  return null;
}

/** Puts a place together: its middle, and a thing or two beside it. */
function compose(bx: number, by: number, cx: number, cy: number): Site {
  const kind = kindOf(bx, by);
  const list = CORES[kind];
  const [form, rows] = list[ask(bx, by, 0, SALT.core, list.length)] as [string, readonly string[]];
  const w = (rows[0] as string).length;
  const h = rows.length;
  const x = Math.floor((T - w) / 2) + ask(bx, by, 0, SALT.at, 7) - 3;
  const y = Math.floor((T - h) / 2) + ask(bx, by, 1, SALT.at, 5) - 2;
  const pieces: Piece[] = [{ rows, x, y, flip: ask(bx, by, 2, SALT.at, 2) === 1 }];
  const sides = ask(bx, by, 0, SALT.side, 3);
  for (let k = 0; k < sides; k++) {
    const side = SIDES[ask(bx, by, 1 + k * 4, SALT.side, SIDES.length)] as readonly string[];
    const [sw, sh] = [(side[0] as string).length, side.length];
    // The first stands to one side of it, the second to the other.
    const west = (ask(bx, by, 0, SALT.next, 2) + k) % 2 === 0;
    const sx = west
      ? 1 + ask(bx, by, 2 + k * 4, SALT.side, 3)
      : T - 1 - sw - ask(bx, by, 2 + k * 4, SALT.side, 3);
    const sy = 2 + ask(bx, by, 3 + k * 4, SALT.side, T - 4 - sh);
    const clash = sx < x + w + 1 && x < sx + sw + 1 && sy < y + h + 1 && y < sy + sh + 1;
    if (!clash) pieces.push({ rows: side, x: sx, y: sy, flip: false });
  }
  return {
    ...{ kind, bx, by, cx, cy, pieces, form },
    x: cx * T + x + Math.floor(w / 2),
    y: cy * T + y + Math.floor(h / 2),
  };
}

const AROUND = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
] as const;

/** The place a path runs toward from this one: one of those next to it. */
export function nextSite(s: Site): Site | null {
  const from = ask(s.bx, s.by, 1, SALT.next, 4);
  for (let i = 0; i < 8; i++) {
    const [dx, dy] = AROUND[i < 4 ? (from + i) % 4 : i] as readonly [number, number];
    const to = siteOf(s.bx + dx, s.by + dy);
    if (to) return to;
  }
  return null;
}

/** The middle of a path, from a place toward the next. It gives out before it gets there. */
export function pathOf(s: Site): { x: number; y: number }[] {
  const to = nextSite(s);
  if (!to) return [];
  const [dx, dy] = [to.x - s.x, to.y - s.y];
  const along = Math.max(Math.abs(dx), Math.abs(dy));
  const n = Math.min(along, S.path.long);
  const wide = Math.abs(dx) >= Math.abs(dy);
  return Array.from({ length: n }, (_, k) => {
    const off = Math.floor(
      (sway(seed, k, s.bx * 64 + s.by, S.path.scale, SALT.path, S.path.stray) * Math.min(k, 12)) /
        12,
    );
    return {
      x: s.x + Math.round((dx * k) / along) + (wide ? 0 : off),
      y: s.y + Math.round((dy * k) / along) + (wide ? off : 0),
    };
  });
}

/** The way a leaning stone leans: 0 north, then round by eighths, as facings are numbered. */
export interface LeanStone {
  x: number;
  y: number;
  dir: number;
  /** The outpost it leans to. */
  to: string;
}

/** An eighth of the compass, from whole numbers alone. */
export function eighth(dx: number, dy: number): number {
  const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
  if (ax * 12 < ay * 5) return dy < 0 ? 0 : 4;
  if (ay * 12 < ax * 5) return dx > 0 ? 2 : 6;
  return dx > 0 ? (dy < 0 ? 1 : 3) : dy < 0 ? 7 : 5;
}

/** The leaning stone of a block: it stands in the open, not in the chunk with the place. */
export function leanOf(bx: number, by: number): LeanStone | null {
  const site = siteOf(bx, by);
  const B = S.block;
  for (let k = 0; k < 12; k++) {
    const i = ask(bx, by, k, LEAN.chunk, B * B);
    const cx = F.x + bx * B + (i % B);
    const cy = F.y + by * B + Math.floor(i / B);
    if ((site && site.cx === cx && site.cy === cy) || madeIn(cx, cy)) continue;
    const x = cx * T + 4 + ask(bx, by, 2 * k, LEAN.at, T - 8);
    const y = cy * T + 4 + ask(bx, by, 2 * k + 1, LEAN.at, T - 8);
    if (wallAt(x, y) || ashore(x, y) < 10 || trackAt(x, y, 6) || nearLanding(x, y, 10)) continue;
    const o = nearestOutpost(x, y);
    if (!o) return null;
    return { x, y, dir: eighth(o.x - x, o.y - y), to: o.id };
  }
  return null;
}

/** The place in a chunk: one made by hand, or the one of its block if it stands here. */
export function siteIn(cx: number, cy: number): Site | null {
  const made = madeIn(cx, cy);
  if (made) return made;
  const s = siteOf(blockOf(cx, F.x), blockOf(cy, F.y));
  return s && s.cx === cx && s.cy === cy ? s : null;
}

/** Lays the paths that cross a chunk, its leaning stone and its place on the ground made for it. */
export function farPlaces(c: Chunk): void {
  const [bx, by] = [blockOf(c.cx, F.x), blockOf(c.cy, F.y)];
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const s = siteOf(bx + i, by + j);
      if (s) layPath(c, s);
    }
  const lean = leanOf(bx, by);
  if (lean && Math.floor(lean.x / T) === c.cx && Math.floor(lean.y / T) === c.cy)
    paintPiece(
      c,
      {
        rows: [' , ', ',S,', ' , '],
        x: lean.x - c.cx * T - 1,
        y: lean.y - c.cy * T - 1,
        flip: false,
      },
      lean.dir,
    );
  const site = siteIn(c.cx, c.cy);
  if (site) for (const p of site.pieces) paintPiece(c, p, 0);
}

function layPath(c: Chunk, s: Site): void {
  const { half } = S.path;
  // Nothing of it can reach this chunk.
  const far = S.path.long + S.path.stray + half;
  const [x0, y0] = [c.cx * T, c.cy * T];
  if (s.x + far < x0 || s.y + far < y0 || s.x - far >= x0 + T || s.y - far >= y0 + T) return;
  for (const p of pathOf(s))
    for (let j = -half; j <= half; j++)
      for (let i = -half; i <= half; i++) {
        const [x, y] = [p.x + i - x0, p.y + j - y0];
        if (x < 0 || y < 0 || x >= T || y >= T) continue;
        const [wx, wy] = [p.x + i, p.y + j];
        if (wallAt(wx, wy) || ashore(wx, wy) < FAR.sea.sand || trackAt(wx, wy)) continue;
        const k = tileIndex(x, y);
        c.object[k] = 0;
        c.overhead[k] = 0;
        c.collision[k] = 0;
        // Worn at the edges: the middle is laid all along, and the sides here and there.
        const worn = (i !== 0 || j !== 0) && h32(seed, wx, wy, SALT.path) % 100 < 38;
        if (worn && c.ground[k] !== Terrain.BlackWater && c.ground[k] !== Terrain.Spring) continue;
        c.ground[k] = FAR_DRESS[landAt(wx, wy)].path;
        c.detail[k] = 0;
      }
}
