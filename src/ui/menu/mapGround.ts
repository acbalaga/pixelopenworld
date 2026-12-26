/**
 * What part of a region the map shows (POW-M8-31, Fred's playtest of 2026-12-24: dungeon areas are
 * "for reference only when Whole map is shown"). A region's dungeon rooms, mines and house insides
 * stand in the rock under its open land, on the same grid, so without a rule they show as odd
 * patches below the coast. The rule:
 *
 * - above ground: the open land alone;
 * - below ground: a sheet of the rooms entered so far, as a mine level has had since POW-M8-07;
 * - in the caravan city, which moves (POW-M9-06): a sheet of its own, and on the land its gate;
 * - in a house: the open land, with the player at its door;
 * - Whole map: all of it. Mine levels keep to their own sheets.
 *
 * Pure: no DOM.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { derived } from '../../content/registry';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { CAMP_REGION, MIRAGE_AT, MIRAGE_SIZE } from '../../content/world/camps';
import { MIRAGE_DOOR } from '../../content/world/desertFixtures';
import { builtDungeonsOf } from '../../content/world/dungeons/loaded';
import type { RoomDef } from '../../content/world/fixtures';
import { interiorsOf } from '../../content/world/interiors';
import { mineRoomsOf, minesOf } from '../../content/world/mines/registry';
import type { TilePoint } from '../../content/world/regions/types';
import { roomsOf } from '../../content/world/rooms';
import { CHUNK_TILES } from '../../sim/world/chunk';
import { blockOf, isRevealed, type Fog } from '../../sim/world/fog';
import { mineSheet, type MineSheet } from './mineSheet';

/** One dungeon, mine or house: its rooms, and the tile of its way in from the open land. */
interface Inside {
  id: string;
  kind: 'dungeon' | 'mine' | 'house' | 'town';
  rooms: readonly RoomDef[];
  mouth: TilePoint | null;
  /** The tile in the entrance room that leads out. */
  exit: TilePoint | null;
}

/** By region, made again when a pack brings more dungeons. */
const insides = derived(() => new Map<string, readonly Inside[]>());

function insidesOf(region: string): readonly Inside[] {
  const known = insides().get(region);
  if (known) return known;
  const out: Inside[] = [
    ...builtDungeonsOf(region).map((d) => ({ d, kind: 'dungeon' as const })),
    ...minesOf(region).map((d) => ({ d, kind: 'mine' as const })),
  ].map(({ d, kind }) => ({
    id: d.spec.id,
    kind,
    rooms: d.rooms(),
    mouth: d.spec.mouth.at,
    exit: d.regionTile(d.def.entrance, d.spec.mouth.exit),
  }));
  for (const i of interiorsOf(region))
    out.push({
      id: i.id,
      kind: 'house',
      rooms: i.rooms(),
      mouth: i.outside().find((o) => o.kind === i.kinds.out) ?? null,
      exit: null,
    });
  // The caravan city stands in the rows under the land, open to the sky (POW-M9-06).
  if (region === CAMP_REGION) {
    const { x, y } = MIRAGE_AT;
    out.push({
      id: 'mirage',
      kind: 'town',
      rooms: [
        { id: 'mirage', x0: x, y0: y, x1: x + MIRAGE_SIZE, y1: y + MIRAGE_SIZE, outdoors: true },
      ],
      mouth: null,
      exit: { x: x + MIRAGE_DOOR.x, y: y + MIRAGE_DOOR.y },
    });
  }
  // Rooms that belong to nothing above (the test slice's cave) are a dungeon of their own.
  const owned = new Set(out.flatMap((i) => i.rooms.map((r) => r.id)));
  const rest = roomsOf(region).filter((r) => !r.outdoors && !owned.has(r.id));
  if (rest.length > 0)
    out.push({ id: 'below', kind: 'dungeon', rooms: rest, mouth: null, exit: null });
  insides().set(region, out);
  return out;
}

const within = (r: RoomDef, x: number, y: number): boolean =>
  x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1;

/** The first tile row that is not open land: the top of the chunk row the highest room stands in. */
export function landEnd(region: string): number {
  const tops = insidesOf(region).flatMap((i) => i.rooms.map((r) => r.y0));
  return tops.length === 0 ? Infinity : Math.floor(Math.min(...tops) / CHUNK_TILES) * CHUNK_TILES;
}

const insideAt = (region: string, x: number, y: number): Inside | undefined =>
  insidesOf(region).find((i) => i.rooms.some((r) => within(r, x, y)));

/** The way in, on the open land, of the dungeon, mine or house a tile is in. Null on open land. */
export function mouthOf(region: string, x: number, y: number): TilePoint | null {
  const m = insideAt(region, x, y)?.mouth;
  return m ? { x: m.x, y: m.y } : null;
}

/** The sheet for a tile below ground: a mine's level, or the rooms entered of a dungeon. */
export function groundSheet(region: string, fog: Fog, x: number, y: number): MineSheet | null {
  const mine = mineSheet(region, fog, x, y);
  if (mine) return mine;
  const here = insideAt(region, x, y);
  if (here?.kind !== 'dungeon' && here?.kind !== 'town') return null;
  const seen = (r: RoomDef): boolean => {
    for (let by = blockOf(r.y0); by <= blockOf(r.y1 - 1); by++)
      for (let bx = blockOf(r.x0); bx <= blockOf(r.x1 - 1); bx++)
        if (isRevealed(fog, bx, by)) return true;
    return false;
  };
  const rooms = here.rooms.filter((r) => within(r, x, y) || seen(r));
  const { exit } = here;
  return {
    mine: here.id,
    level: 0,
    label: here.kind === 'town' ? S.mirage : (S.depths[here.id] ?? S.below),
    rooms,
    ways:
      exit && rooms.some((r) => within(r, exit.x, exit.y))
        ? [{ room: here.id, kind: 'ladder', x: exit.x, y: exit.y, to: 0, text: S.wayOut }]
        : [],
    rails: [],
  };
}

/** Which map cells may be painted. Undefined paints them all. */
export function mapMask(
  region: string,
  sheet: MineSheet | null,
  whole = false,
): ((x: number, y: number) => boolean) | undefined {
  const n = MAP_BALANCE.cellTiles;
  if (whole) {
    const mines = mineRoomsOf(region);
    if (mines.length === 0) return undefined;
    return (x, y) => !mines.some((r) => within(r, x * n, y * n));
  }
  if (sheet) return (x, y) => sheet.rooms.some((r) => within(r, x * n, y * n));
  const end = landEnd(region);
  return (_x, y) => y * n < end;
}
