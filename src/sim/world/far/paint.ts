import { FAR } from '../../../content/balance/unwritten';
import { FAR_COMMON, FAR_DRESS, type FarDress } from '../../../content/world/unwritten/dress';
import { FAR_LANDS } from '../../../content/world/unwritten/lands';
import { FAR_THINGS } from '../../../content/world/unwritten/things';
import { tilesetId } from '../../../content/world/tileset';
import { CHUNK_TILES as T, tileIndex, type Chunk } from '../chunk';
import { h32 } from '../fill/roll';
import { farSolid } from './solid';
import { landAt } from './place';

/** Paints the pictures of `stamps.ts` onto a made chunk, in the land's own stone, wood and water (POW-M11-04). */
export interface Piece {
  rows: readonly string[];
  /** Its top left, in tiles of the chunk. */
  x: number;
  y: number;
  /** Turned over, east for west. */
  flip: boolean;
}

const SALT = { pick: 331, litter: 332 } as const;

/** Every character of a picture that says something, and where. */
export function outline(rows: readonly string[]): { x: number; y: number; ch: string }[] {
  return rows.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === ' ' ? [] : [{ x, y, ch }])));
}

/** The characters that stand for a thing and not a tile, on trodden ground. */
const THINGS: ReadonlySet<string> = new Set(Object.keys(FAR_THINGS));
const CLEARED = ',"H';

export function paintPiece(c: Chunk, p: Piece, dir: number): void {
  const w = (p.rows[0] as string).length;
  const at = (x: number, y: number): string => p.rows[y]?.[p.flip ? w - 1 - x : x] ?? ' ';
  const land = landAt(c.cx * T + p.x + (w >> 1), c.cy * T + p.y + (p.rows.length >> 1));
  const dress = FAR_DRESS[land];
  const bare = FAR_LANDS[land].ground[1].ground;
  p.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = at(x, y);
      const [tx, ty] = [p.x + x, p.y + y];
      if (ch === ' ' || tx < 0 || ty < 0 || tx >= T || ty >= T) continue;
      const i = tileIndex(tx, ty);
      const roll = (salt: number): number =>
        h32(FAR.seed, c.cx * T + tx, c.cy * T + ty, salt) >>> 4;
      const one = <V>(list: readonly V[]): V => list[roll(SALT.pick) % list.length] as V;
      const put = (layer: 'object' | 'detail' | 'overhead', tile: string): void => {
        c[layer][i] = tilesetId(tile);
      };
      c.ground[i] = ch === '~' ? dress.pond : CLEARED.includes(ch) ? bare : dress.path;
      c.object[i] = 0;
      c.overhead[i] = 0;
      c.detail[i] = 0;
      if (ch === '#')
        put(
          'object',
          wallTile(dress, (dx, dy) => at(x + dx, y + dy) === '#'),
        );
      else if (ch === 'f')
        put(
          'object',
          run(FAR_COMMON.fence, (dx, dy) => at(x + dx, y + dy) === 'f'),
        );
      else if (ch === '%') put('detail', one(dress.fallen));
      else if (ch === '-') put('detail', one(dress.litter));
      else if (ch === '"') put('detail', one(dress.bloom));
      else if (ch === 'T') {
        const tree = one(dress.tree);
        put('object', tree.object);
        if (tree.overhead) put('overhead', tree.overhead);
      } else if (ch === 'S') put('object', `tile.lean_${dir}`);
      else if (ch === 'n') put('detail', FAR_COMMON.bones);
      else if (ch in SOLO) put('object', SOLO[ch]!(dress, one));
      else if (THINGS.has(ch)) c.objects.push({ x: tx, y: ty, kind: `far:${ch}` });
      c.collision[i] = farSolid(c.ground[i] as number, c.object[i] as number);
    }
  });
}

type One = <V>(list: readonly V[]) => V;
const SOLO: Readonly<Record<string, (d: FarDress, one: One) => string>> = {
  I: (d) => d.column,
  i: (d) => d.stone,
  '^': (d) => d.tent,
  l: (d) => d.seat,
  c: (d) => d.crates,
  b: (d) => d.barrel,
  j: (d) => d.jars,
  h: (d) => d.fuel,
  r: (d) => d.rack,
  w: (d) => d.well,
  W: (d, one) => one(d.wrecks),
  o: (d, one) => one(d.boulder),
  H: (d) => d.bush,
  B: () => FAR_COMMON.bigBones,
  e: () => FAR_COMMON.nest,
  g: (d) => d.cairn,
  p: (d) => d.pole,
  L: (d) => d.light,
};

type Same = (dx: number, dy: number) => boolean;

/** A piece of a fence or a low wall: across, down, or a post where it turns or ends. */
function run([across, down, post]: readonly [string, string, string], same: Same): string {
  const x = same(-1, 0) && same(1, 0);
  const y = same(0, -1) && same(0, 1);
  if (x && !same(0, -1) && !same(0, 1)) return across;
  if (y && !same(-1, 0) && !same(1, 0)) return down;
  return post;
}

const wallTile = (d: FarDress, same: Same): string =>
  'low' in d.wall ? run(d.wall.low, same) : (d.wall.high[same(0, 1) ? 1 : 0] as string);
