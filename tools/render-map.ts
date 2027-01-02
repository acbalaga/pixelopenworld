// CLI: `tsx tools/render-map.ts [out.png] [x0,y0,x1,y1] [--region <id>]`. Stitches the baked chunks
// of the slice map (or of a baked region under baked/world/<id>) into one PNG, with the same layers and tile art the game draws (no entities). Optional
// rectangle in tiles crops the render. `--region unwritten` makes its chunks, and needs the rectangle.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { frontAt } from '../src/content/world/facades';
import { GRASS_VARIANTS, TERRAINS, TILESET } from '../src/content/world/tileset';
import type { Atlas } from '../src/render/atlas';
import { GroundWindow } from '../src/render/groundEdge';
import { GroundPainter, STRIP } from '../src/render/groundPaint';
import { CHUNK_TILES, decodeChunk, tileIndex, type Chunk } from '../src/sim/world/chunk';
import { farChunk } from '../src/sim/world/far';
import { TileWorld } from '../src/sim/world/world';
import { readdirSync } from 'node:fs';
import { PngPen } from './pngPen';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const baked = join(root, 'baked');
const manifest = JSON.parse(readFileSync(join(baked, 'manifest.json'), 'utf8')) as {
  sprites: Record<
    string,
    {
      group: string;
      origin: number[];
      frames: Record<string, { x: number; y: number; w: number; h: number }>;
      anims: Record<string, { frames: string[] }>;
    }
  >;
  atlases: Record<string, { image: string }>;
  tiles: Record<string, { sprite: string; frame: string; animated?: boolean; offset?: number[] }>;
};
/** Atlas images by group: a region's tiles may be in its own (Ironvale's are in `region-4`). */
const atlases = new Map(
  Object.entries(manifest.atlases).map(([group, a]) => [
    group,
    PNG.sync.read(readFileSync(join(baked, a.image))),
  ]),
);

const argv = process.argv.slice(2);
const ri = argv.indexOf('--region');
const region = ri >= 0 ? (argv[ri + 1] as string) : 'slice';
if (ri >= 0) argv.splice(ri, 2);
// `--down N` shrinks the picture by N (averaging), for a whole region on one screen.
const di = argv.indexOf('--down');
const down = di >= 0 ? Math.max(1, Number(argv[di + 1])) : 1;
if (di >= 0) argv.splice(di, 2);
const crop = argv[1]?.split(',').map(Number);
const world = new TileWorld(region === 'unwritten' ? madeChunks() : bakedChunks());
const b = world.bounds();
if (!b) throw new Error('no slice chunks baked');

const [cx0, cy0, cx1, cy1] =
  crop && crop.length === 4 ? (crop as [number, number, number, number]) : [b.x0, b.y0, b.x1, b.y1];
const out = new PNG({ width: (cx1 - cx0) * 16, height: (cy1 - cy0) * 16 });

function bakedChunks(): Chunk[] {
  const dir = join(baked, 'world', region);
  return readdirSync(dir)
    .filter((n) => /^chunk-\d+-\d+\.bin$/.test(n))
    .map((f) => decodeChunk(new Uint8Array(readFileSync(join(dir, f)))));
}

/** The Unwritten has no baked files: the chunks under the rectangle are made (POW-M11-02). */
function madeChunks(): Chunk[] {
  if (crop?.length !== 4) throw new Error('the Unwritten has no end: give a rectangle in tiles');
  const [x0, y0, x1, y1] = crop.map((v) => Math.floor(v / CHUNK_TILES)) as [
    number,
    number,
    number,
    number,
  ];
  const out: Chunk[] = [];
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) out.push(farChunk(cx, cy));
  return out;
}

/** Draws a frame with its top left at (dx, dy), alpha blended. */
function blit(sprite: string, frame: string, dx: number, dy: number): void {
  const s = manifest.sprites[sprite];
  const f = s?.frames[frame];
  const atlas = s ? atlases.get(s.group) : undefined;
  if (!s || !f || !atlas) throw new Error(`missing ${sprite}/${frame}`);
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < f.w; x++) {
      const ox = dx + x;
      const oy = dy + y;
      if (ox < 0 || oy < 0 || ox >= out.width || oy >= out.height) continue;
      const si = ((f.y + y) * atlas.width + f.x + x) * 4;
      const a = (atlas.data[si + 3] as number) / 255;
      if (a === 0) continue;
      const di = (oy * out.width + ox) * 4;
      for (let k = 0; k < 3; k++)
        out.data[di + k] = Math.round(
          (atlas.data[si + k] as number) * a + (out.data[di + k] as number) * (1 - a),
        );
      out.data[di + 3] = 255;
    }
  }
}

/** A tile sprite anchored like the game: bottom center of the tile is (8, 14) of its cell. */
function tileSprite(id: string, tx: number, ty: number): void {
  const t = manifest.tiles[id];
  if (!t) throw new Error(`tile ${id} missing`);
  const s = manifest.sprites[t.sprite];
  if (!s) throw new Error(`sprite ${t.sprite} missing`);
  const frame = t.animated ? (s.anims[t.frame]?.frames[0] as string) : t.frame;
  const off = (t.offset ?? [0, 0]) as [number, number];
  blit(
    t.sprite,
    frame,
    (tx - cx0) * 16 + 8 - (s.origin[0] as number) + off[0],
    (ty - cy0) * 16 + 14 - (s.origin[1] as number) + off[1],
  );
}

/** The game's own ground painter, drawing into the PNG: the same rounded edges as on screen. */
const pictures: { sprite: string; frame: string }[] = [];
const numbers = new Map<string, number>();
function picture(sprite: string, frame: string): number {
  const key = `${sprite}/${frame}`;
  let n = numbers.get(key);
  if (n === undefined) {
    n = pictures.push({ sprite, frame }) - 1;
    numbers.set(key, n);
  }
  return n;
}
const info = new Map(TERRAINS.map((t) => [t.id, t]));
function picturesOf(terrain: number, hash: number): readonly number[] {
  const t = info.get(terrain);
  const bases = t?.bases ?? GRASS_VARIANTS;
  const under = picture(bases[hash % bases.length] as string, 'base');
  return t?.overlay ? [under, picture(t.overlay.sprite, 'b46_0')] : [under];
}
const frameOf = (n: number): { x: number; y: number } => {
  const p = pictures[n]!;
  return manifest.sprites[p.sprite]!.frames[p.frame]!;
};
const painter = new GroundPainter(
  {
    image: (n: number) => atlases.get(manifest.sprites[pictures[n]!.sprite]!.group),
    srcX: (n: number) => frameOf(n).x,
    srcY: (n: number) => frameOf(n).y,
  } as unknown as Atlas,
  picturesOf,
);
const pen = new PngPen(out) as unknown as CanvasRenderingContext2D;
const ground = new GroundWindow(cx0, cy0, Math.max(cx1 - cx0, cy1 - cy0), (tx, ty) =>
  world.terrainAt(tx, ty),
);
for (let ty = cy0; ty < cy1; ty++) {
  for (let tx = cx0; tx < cx1; tx++) {
    const t = world.terrainAt(tx, ty);
    const slot = (tx - cx0) % STRIP;
    const [px, py] = [(tx - cx0) * 16, (ty - cy0) * 16];
    if (t !== 0) {
      const hash = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 7;
      for (const n of picturesOf(t, hash)) blit(pictures[n]!.sprite, pictures[n]!.frame, px, py);
      painter.paint([pen], ground, tx - cx0, ty - cy0, { terrain: t, tx, ty, px, py, hash }, slot);
    }
    if (slot === STRIP - 1 || tx === cx1 - 1) painter.drawTones([pen], px - slot * 16, py);
  }
}
const fronts = {
  object: (tx: number, ty: number) => layerAt('object', tx, ty),
  roofed: (tx: number, ty: number) => layerAt('overhead', tx, ty) !== 0,
};
function layerAt(layer: 'object' | 'overhead', tx: number, ty: number): number {
  const c = world.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
  return c ? (c[layer][tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES)] as number) : 0;
}
const layers = ['detail', 'object', 'overhead'] as const;
for (const layer of layers) {
  for (let ty = cy0 - 2; ty < cy1 + 4; ty++) {
    for (let tx = cx0 - 2; tx < cx1 + 2; tx++) {
      const c = world.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
      if (!c) continue;
      const v = c[layer][tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES)] as number;
      if (v === 0) continue;
      const front = layer === 'object' ? frontAt(fronts, tx, ty) : null;
      if (front) blit(front[0], front[1], (tx - cx0) * 16, (ty - cy0) * 16);
      else tileSprite(TILESET[v - 1] as string, tx, ty);
    }
  }
}
const target = argv[0] ?? join(root, region ? `map-${region}.png` : 'map-slice.png');
let final = out;
if (down > 1) {
  const w = Math.floor(out.width / down);
  const h = Math.floor(out.height / down);
  final = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const sum = [0, 0, 0];
      for (let j = 0; j < down; j++)
        for (let i = 0; i < down; i++) {
          const si = ((y * down + j) * out.width + x * down + i) * 4;
          for (let k = 0; k < 3; k++) sum[k] = (sum[k] as number) + (out.data[si + k] as number);
        }
      const di2 = (y * w + x) * 4;
      for (let k = 0; k < 3; k++)
        final.data[di2 + k] = Math.round((sum[k] as number) / (down * down));
      final.data[di2 + 3] = 255;
    }
}
writeFileSync(target, PNG.sync.write(final, { colorType: 2, deflateLevel: 9, filterType: 4 }));
console.log(`render-map: ${final.width}x${final.height} -> ${target}`);
