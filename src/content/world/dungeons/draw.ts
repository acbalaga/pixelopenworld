/**
 * Drawing a dungeon room from a map of characters (POW-M8-12), so a room can be any shape and its
 * picture in the code is its picture in the game. The walls turn themselves into faces, rims and
 * doorways, pools and drops get their near edge, and loose things are strewn by a seeded scatter.
 *
 *   `#` wall   `.` floor   `O` pillar   `~` the room's pool   `_` a drop (shots cross it, people do not)
 *
 * Every other character is named in `keys`: a fixture or spawner kind (`fixture.x`, `spawner.x`),
 * something hung over a drop (`_fixture.x`), a piece of furniture (`barrel`), a flat tile
 * (`tile.rail_h`), a tile that stands in the way (`=tile.rock`), or `*` for a tile that is only a mark, which `markOf` finds again. A key may open
 * with the ground it stands on (`wade@`, `murk@`, `deep@`, `slick@`, `snow@`, `trod@`, `climb@`, `iceclimb@` or `glass@`), alone for that ground bare. A capital that `keys` leaves out is a mark: by custom the two ends of a way between rooms.
 * A marked tile is floor and is kept clear of litter.
 */
import type { StampCell, StampV2 } from '../../../sim/world/stamp';
import { Terrain, tilesetId } from '../tileset';
import { PIECES, type PoolName } from './setDressing';
import {
  FACE_VARIANTS,
  THEME_BY_ID,
  floorTerrain,
  themeDoor,
  themePillar,
  wallFace,
  wallTop,
} from './themes';
import type { Tile } from './types';

export type RoomMap = readonly string[];
export type RoomKeys = Readonly<Record<string, string>>;

/** The tile a character stands on. Throws when the map has none or more than one of it. */
export function markOf(map: RoomMap, ch: string): Tile {
  const found = marksOf(map, ch);
  if (found.length !== 1) throw new Error(`${found.length} of '${ch}' in a room map`);
  return found[0] as Tile;
}

/** Every tile a character stands on, top to bottom and left to right. */
export function marksOf(map: RoomMap, ch: string): Tile[] {
  const out: Tile[] = [];
  map.forEach((row, y) => [...row].forEach((c, x) => void (c === ch && out.push({ x, y }))));
  return out;
}

/**
 * The maps of a dungeon's rooms, with the tile of any mark at hand. A portal's two ends carry the
 * same character, so `join('r1', 'r2', '1')` is the edge between the two `1`s.
 */
export function roomMaps<R extends string>(maps: Readonly<Record<R, RoomMap>>) {
  for (const [id, m] of Object.entries<RoomMap>(maps))
    m.forEach((row, y) => {
      if (row.length !== m[0]?.length)
        throw new Error(`room ${id} row ${y}: width ${row.length}, expected ${m[0]?.length}`);
    });
  const at = (room: R, ch: string): Tile => markOf(maps[room], ch);
  return {
    maps,
    at,
    size: (room: R): { w: number; h: number; map: RoomMap } => ({
      w: maps[room][0]!.length,
      h: maps[room].length,
      map: maps[room],
    }),
    join: (from: R, to: R, ch: string, back = ch) => ({
      from,
      to,
      at: at(from, ch),
      arrive: at(to, back),
    }),
  };
}

/** A steady number, 0 to 1, for a tile of a room. */
function noise(seed: string, x: number, y: number, k: number): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (x * 374761393 + y * 668265263 + k * 1274126177), 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/** Which way a portal's doorway faces: the side of its tile the wall is on. Null out in the open. */
export function doorSide(map: RoomMap, t: Tile): 'n' | 'e' | 's' | 'w' | null {
  const wall = (x: number, y: number): boolean => (map[y]?.[x] ?? '#') === '#';
  // A wall behind and open floor ahead comes first, so a door in a corner faces into the room.
  const sides = [
    ['n', 0, -1],
    ['s', 0, 1],
    ['w', -1, 0],
    ['e', 1, 0],
  ] as const;
  for (const [s, dx, dy] of sides)
    if (wall(t.x + dx, t.y + dy) && !wall(t.x - dx, t.y - dy)) return s;
  return null;
}

/** Chance that a floor tile by a wall, and one in the open, has something lying on it. */
const LITTER_BY_WALL = 0.2;
const LITTER_IN_OPEN = 0.035;

const FIRST_CHAR = 0xe000;
/** Water, ice and snow in the ground layer, by terrain id. */
const WET_CHAR = 0xf000;

/** The legend character of every doorway, so a room's ways out can be found in its stamp. */
export const DOORWAY = 'A';

/** A key for something people walk round: a bare name is furniture, and `=` stands a tile up. */
export const standsInWay = (k: string): boolean =>
  k.startsWith('=') || (k !== '*' && !/[.@]/.test(k));

/**
 * Ground a key's opening names: the Mire's water (waded, waded with bad water in it, and deep), and
 * Frostspine's ice to slide on, deep snow, and walls to climb, in rock and in ice (POW-M9-05), and the
 * Desert's glass, which rings under a run (POW-M9-07).
 */
const WATERS: Readonly<Record<string, number>> = {
  wade: Terrain.Wade,
  murk: Terrain.Murk,
  deep: Terrain.BlackWater,
  slick: Terrain.SlickIce,
  snow: Terrain.DeepSnow,
  trod: Terrain.Snow,
  climb: Terrain.Holds,
  iceclimb: Terrain.IceHolds,
  glass: Terrain.Glass,
};

/** A key's ground, when it names one, and what stands on it. */
function wetKey(k: string): { ground?: number; kind: string } {
  const at = k.indexOf('@');
  if (at < 0) return { kind: k };
  const ground = WATERS[k.slice(0, at)];
  if (ground === undefined) throw new Error(`no water named ${k.slice(0, at)}`);
  return { ground, kind: k.slice(at + 1) || '*' };
}

/** Turns a room map into a stamp in its theme's tiles. `doors` are the portal tiles with a doorway. */
export function drawRoom(
  id: string,
  map: RoomMap,
  opt: {
    theme: string;
    keys: RoomKeys;
    pool?: PoolName;
    doors: readonly Tile[];
    /** Tiles that carry something placed by number, kept clear of litter. */
    taken?: readonly Tile[];
  },
): StampV2 {
  const theme = THEME_BY_ID.get(opt.theme);
  if (!theme) throw new Error(`${id}: no theme ${opt.theme}`);
  const h = map.length;
  const w = map[0]!.length;
  const at = (x: number, y: number): string => map[y]?.[x] ?? '#';
  const wall = (x: number, y: number): boolean => at(x, y) === '#';
  /** A drop, or a thing that hangs over one: `_fixture.x` in the keys. */
  const drop = (x: number, y: number): boolean =>
    at(x, y) === '_' || (opt.keys[at(x, y)]?.startsWith('_') ?? false);
  const ground = floorTerrain(opt.theme);
  const legend: Record<string, StampCell> = { '.': { ground } };
  const chars = new Map<string, string>();
  /** The legend character for a tile in a layer. */
  const char = (layer: 'object' | 'detail', tile: string): string => {
    const key = `${layer}:${tile}`;
    let c = chars.get(key);
    if (c === undefined) {
      c = String.fromCharCode(FIRST_CHAR + chars.size);
      chars.set(key, c);
      legend[c] = { ground, [layer]: tilesetId(tile) };
    }
    return c;
  };
  const object = Array.from({ length: h }, () => Array<string>(w).fill(' '));
  const detail = Array.from({ length: h }, () => Array<string>(w).fill(' '));
  const wet = Array.from({ length: h }, () => Array<string>(w).fill('.'));
  const objects: { x: number; y: number; kind: string }[] = [];
  const clear = new Set<string>();
  const keep = (x: number, y: number): void => void clear.add(`${x},${y}`);
  for (const t of [...opt.doors, ...(opt.taken ?? [])]) keep(t.x, t.y);
  for (const t of opt.doors)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) keep(t.x + dx, t.y + dy);

  const pool = opt.pool ?? 'water';
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      if (c === '.') continue;
      const row = object[y] as string[];
      if (c === '#') {
        if (!wall(x, y + 1) && y + 1 < h) {
          const n = noise(id, x, y, 1);
          const v = n < 0.55 ? 0 : n < 0.8 ? 1 : 2;
          row[x] = char('object', wallFace(opt.theme, v % FACE_VARIANTS));
        } else {
          const mask =
            (y > 0 && !wall(x, y - 1) ? 1 : 0) |
            (x < w - 1 && !wall(x + 1, y) ? 2 : 0) |
            (x > 0 && !wall(x - 1, y) ? 4 : 0);
          row[x] = char('object', wallTop(opt.theme, mask));
        }
      } else if (c === 'O') row[x] = char('object', themePillar(opt.theme));
      else if (c === '~')
        row[x] = char('object', `tile.dg_${pool}${at(x, y - 1) === '~' ? '' : '_lip'}`);
      else if (drop(x, y)) {
        (detail[y] as string[])[x] = char('detail', `tile.dg_chasm${drop(x, y - 1) ? '' : '_lip'}`);
        if (c !== '_') objects.push({ x, y, kind: (opt.keys[c] as string).slice(1) });
      } else {
        const key = opt.keys[c] ?? (/[A-Z]/.test(c) ? '*' : undefined);
        if (key === undefined)
          throw new Error(`${id}: '${c}' at ${x},${y} is not in the room's keys`);
        keep(x, y);
        const { ground: water, kind: k } = wetKey(key);
        if (water !== undefined) {
          const ch = String.fromCharCode(WET_CHAR + water);
          legend[ch] = { ground: water };
          (wet[y] as string[])[x] = ch;
        }
        if (k === '*') continue;
        if (k.startsWith('tile.')) (detail[y] as string[])[x] = char('detail', k);
        else if (k.startsWith('=')) row[x] = char('object', k.slice(1));
        else if (k.includes('.')) objects.push({ x, y, kind: k });
        else if ((PIECES as readonly string[]).includes(k))
          row[x] = char('object', `tile.dg_p_${k}`);
        else throw new Error(`${id}: no furniture named ${k}`);
      }
    }
  // The doorways, cut into the wall behind each portal, or on its own tile when it stands clear.
  for (const t of opt.doors) {
    const side = doorSide(map, t);
    const [dx, dy] = side
      ? ({ n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] } as const)[side]
      : ([0, 0] as const);
    const c = side === null || side === 'n' ? DOORWAY : `${DOORWAY}${side}`;
    const ch = c === DOORWAY ? DOORWAY : ({ As: 'B', Aw: 'C', Ae: 'D' } as const)[c as 'As'];
    legend[ch] = { ground, object: tilesetId(themeDoor(opt.theme, side ?? 'n')) };
    (object[t.y + dy] as string[])[t.x + dx] = ch;
  }
  // Loose things: most of them gather by the walls.
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      if (at(x, y) !== '.' || clear.has(`${x},${y}`)) continue;
      const near = wall(x - 1, y) || wall(x + 1, y) || wall(x, y - 1) || wall(x, y + 1);
      if (noise(id, x, y, 2) >= (near ? LITTER_BY_WALL : LITTER_IN_OPEN)) continue;
      const pick = theme.litter[Math.floor(noise(id, x, y, 3) * theme.litter.length)] as string;
      (detail[y] as string[])[x] = char('detail', `tile.dg_l_${pick}`);
    }
  const join = (rows: string[][]): string[] => rows.map((r) => r.join(''));
  return {
    version: 2,
    id,
    legend,
    layers: {
      ground: join(wet),
      detail: join(detail),
      object: join(object),
    },
    objects,
  };
}
