import { FAR_SITES } from '../../../content/balance/unwritten';
import { drawRoom } from '../../../content/world/dungeons/draw';
import { Terrain, tilesetId } from '../../../content/world/tileset';
import { FAR_KEYS, FAR_PART_CHARS, farPart } from '../../../content/world/unwritten/below';
import { FAR_FIXTURE, farChest, farHoard } from '../../../content/world/unwritten/finds';
import type { FarLand } from '../../../content/world/unwritten/lands';
import { FAR_LAYOUTS } from '../../../content/world/unwritten/layouts';
import { FAR_LIFE_OF } from '../../../content/world/unwritten/life';
import { FAR_THEME } from '../../../content/world/unwritten/rooms';
import { slotOf, slotTile, slotUnder, type Slot } from '../../../content/world/unwritten/slot';
import { CHUNK_TILES as T, createChunk, Solid, tileIndex, type Chunk } from '../chunk';
import { resolveStamp, type StampCell } from '../stamp';
import { farLayout, SIZE, type FarLayout, type FarThing } from './layout';
import { farTier, landAt } from './place';
import { outline } from './paint';
import { isUnder, siteIn, siteOf, type Site } from './places';
import { creatureBelow, keeperBelow } from './spawns';

/**
 * The rooms below (POW-M11-04): under one place in each group of blocks. Which dungeon it is comes from where
 * it is, and so do its land's looks, what lives in it and what it holds.
 */
export interface FarDungeon {
  slot: Slot;
  /** The place its stair is in. */
  site: Site;
  land: FarLand;
  tier: number;
  layout: FarLayout;
  /** Its top left, and where somebody stands who has come down. */
  x: number;
  y: number;
  start: { x: number; y: number };
}

const mod = (v: number, n: number): number => ((v % n) + n) % n;
/** Which of the layouts a slot has: none comes twice for a good twenty groups any way. */
export const layoutOf = (s: Slot): number => mod(s.gx, 20) * 25 + mod(s.gy, 25);

const known = new Map<string, FarDungeon | null>();

export function dungeonIn(s: Slot): FarDungeon | null {
  const key = `${s.gx},${s.gy}`;
  const have = known.get(key);
  if (have !== undefined) return have;
  if (known.size > 64) known.clear();
  const made = make(s);
  known.set(key, made);
  return made;
}

/** The place in a group with a way down, if it stands: an outpost or a place made by hand may have its block. */
function mouthOf(s: Slot): Site | null {
  const { w, h } = FAR_SITES.under;
  for (let i = 0; i < w * h; i++) {
    const [bx, by] = [s.gx * w + (i % w), s.gy * h + Math.floor(i / w)];
    if (!isUnder(bx, by)) continue;
    const site = siteOf(bx, by);
    return site?.kind === 'mouth' ? site : null;
  }
  return null;
}

function make(slot: Slot): FarDungeon | null {
  const site = mouthOf(slot);
  const layout = farLayout(FAR_LAYOUTS[layoutOf(slot)] as number);
  if (!site || !layout) return null;
  const up = layout.things.find((t) => t.ch === 'X') as FarThing;
  const { x, y } = slotTile(slot);
  return {
    ...{ slot, site, layout, x, y },
    land: landAt(site.x, site.y),
    tier: farTier(site.cx, site.cy),
    start: { x: x + up.x, y: y + up.y + 1 },
  };
}

/** The tile of the way down in a place. */
export function mouthTile(site: Site): { x: number; y: number } | null {
  for (const p of site.pieces)
    for (const { x, y, ch } of outline(p.rows))
      if (ch === 'M') {
        const w = (p.rows[0] as string).length;
        return { x: site.cx * T + p.x + (p.flip ? w - 1 - x : x), y: site.cy * T + p.y + y };
      }
  return null;
}

/** Where a stair leads, as the tile to stand on: down from a place, or up out of the rooms. */
export function throughStair(
  tx: number,
  ty: number,
  way: 'down' | 'up',
): { x: number; y: number } | null {
  if (way === 'down') {
    const site = siteIn(Math.floor(tx / T), Math.floor(ty / T));
    return site ? (dungeonIn(slotUnder(site.bx, site.by))?.start ?? null) : null;
  }
  const d = dungeonIn(slotOf(tx, ty));
  const m = d ? mouthTile(d.site) : null;
  return m ? { x: m.x, y: m.y + 1 } : null;
}

/** What a letter of a room's picture is here, or null for one that is only looks. */
function kindOf(d: FarDungeon, t: FarThing): string | null {
  if (t.ch === 'X') return FAR_FIXTURE.up;
  if (t.ch === '$') return farChest(d.land, d.tier);
  if (t.ch === 'H') return farHoard(d.land, d.tier);
  if (t.ch === 'r') return 'fixture.rest_point';
  if (t.ch === 'z') return 'fixture.reset_post';
  if (t.ch === 'g') {
    const key = FAR_KEYS.find((c) => d.layout.things.some((o) => o.room === t.room && o.ch === c));
    return farPart(d.land, t.room, `g${key}`);
  }
  if (FAR_PART_CHARS.includes(t.ch)) return farPart(d.land, t.room, t.ch);
  const at = { x: d.x + t.x, y: d.y + t.y };
  if (t.ch === 'K') return keeperBelow(FAR_LIFE_OF[d.land], d.tier, at);
  if (t.ch === 'k') return creatureBelow(FAR_LIFE_OF[d.land], d.tier, at);
  return null;
}

/** Furniture, by the letter it is drawn with. It is walked round. */
const FURNITURE: Readonly<Record<string, string>> = {
  c: 'crates',
  u: 'urn',
  s: 'sacks',
  n: 'bones',
  t: 'stump',
};

const drawn = new Map<string, { cells: (StampCell | null)[]; solid: number[] }>();

function picture(d: FarDungeon): { cells: (StampCell | null)[]; solid: number[] } {
  const key = `${d.slot.gx},${d.slot.gy}`;
  const have = drawn.get(key);
  if (have) return have;
  if (drawn.size > 8) drawn.clear();
  const grid = d.layout.rows.map((r) => [...r]);
  for (const t of d.layout.things) if (t.ch in FURNITURE) (grid[t.y] as string[])[t.x] = t.ch;
  const rows = grid.map((r) => r.join(''));
  const stamp = drawRoom(`far_${layoutOf(d.slot)}`, rows, {
    theme: FAR_THEME[d.land],
    keys: FURNITURE,
    doors: [],
    taken: d.layout.things.filter((t) => !(t.ch in FURNITURE)),
  });
  const solid = rows.flatMap((r) =>
    [...r].map((c) =>
      c === '.' ? Solid.None : c === '~' ? Solid.Water : c === '_' ? Solid.Chasm : Solid.Full,
    ),
  );
  const made = { cells: resolveStamp(stamp).cells, solid };
  drawn.set(key, made);
  return made;
}

/** A chunk of the rooms below: the piece of a dungeon that lies in it, and rock everywhere else. */
export function farBelow(cx: number, cy: number): Chunk {
  const c = createChunk(cx, cy);
  c.ground.fill(Terrain.Cave);
  c.collision.fill(Solid.Full);
  c.object.fill(tilesetId('tile.cave_wall_top'));
  const d = dungeonIn(slotOf(cx * T, cy * T));
  if (!d) return c;
  const [ox, oy] = [cx * T - d.x, cy * T - d.y];
  const { cells, solid } = picture(d);
  for (let y = Math.max(0, -oy); y < T && y + oy < SIZE; y++)
    for (let x = Math.max(0, -ox); x < T && x + ox < SIZE; x++) {
      const k = (y + oy) * SIZE + x + ox;
      const cell = cells[k];
      const i = tileIndex(x, y);
      c.ground[i] = cell?.ground ?? Terrain.Cave;
      c.object[i] = cell?.object ?? 0;
      c.detail[i] = cell?.detail ?? 0;
      c.collision[i] = solid[k] as number;
    }
  d.layout.things.forEach((t) => {
    const [x, y] = [t.x - ox, t.y - oy];
    if (x < 0 || y < 0 || x >= T || y >= T) return;
    const kind = kindOf(d, t);
    if (kind) c.objects.push({ x, y, kind });
  });
  return c;
}
