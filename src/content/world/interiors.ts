/**
 * Interiors (POW-M6-07): a building's inside, as one small walled room in the rock under the sea,
 * like a dungeon room and built with the same plumbing (`defineDungeon`), but with no dungeon in it:
 * no boss, no pacing line, no validator graph. The room is a camera room, so the view snaps to it,
 * and its door is a pair of portals (POW-M5-20 doorways). Furniture is placed on its floor grid
 * (`sim/home.ts`, `content/furniture`).
 *
 * The baked `interiors` list of a region spec has no runtime loader, and twelve dungeons already
 * run on rooms in the rock, so interiors reuse that path.
 */
import { Terrain } from './tileset';
import { defineDungeon } from './dungeons/build';
import type { RoomDef } from './fixtures';
import type { StampV2 } from '../../sim/world/stamp';
import { HOUSING } from '../balance/housing';
import { MIRAGE_AT } from './camps';

/** Region tile of grid cell (0, 0) for interiors: chunk column 11, row 15, free of the dungeons. */
export const INTERIOR_ORIGIN = { x: 11 * 32, y: 15 * 32 } as const;
/** Tiles in one interior cell. A room, its walls included, fits one. */
export const INTERIOR_CELL = 16;

export interface InteriorSpec {
  /** `interior.inn_room`. */
  id: string;
  /** Short fixture prefix. */
  prefix: string;
  /** Floor tiles across and down, walls not counted. */
  w: number;
  h: number;
  /** Grid cell (col, row) in the interior block. */
  col: number;
  row: number;
  /** The floor tile, in floor coordinates (0 to w-1), that leads out. It must be on the bottom row. */
  door: { x: number };
  /** The region tile of the door outside, and the fixture kinds of the two ends. */
  outside: { x: number; y: number };
  kinds: { out: string; in: string };
  /** The region it is in, and the tile of its block's first cell. Default: Dawnmeadow's block. */
  region?: string;
  origin?: { x: number; y: number };
  floor?: number;
  wall?: string;
  /** The tile drawn at the doorway inside. Default: an open house door. */
  doorway?: string;
  /** Last touch on the room stamp, after the doorway: ledges, torches. */
  paint?: (stamp: StampV2) => StampV2;
}

/** The camera room and the way in and out of an interior, from its spec. */
export function defineInterior(spec: InteriorSpec) {
  if (spec.door.x < 0 || spec.door.x >= spec.w) throw new Error(`${spec.id}: door off the floor`);
  const built = defineDungeon({
    id: `dungeon.${spec.prefix}`,
    prefix: spec.prefix,
    origin: spec.origin ?? INTERIOR_ORIGIN,
    cell: INTERIOR_CELL,
    doorway: spec.doorway ?? 'tile.door_open',
    rooms: [
      {
        id: 'room',
        col: spec.col,
        row: spec.row,
        w: spec.w + 2,
        h: spec.h + 2,
        floor: spec.floor ?? Terrain.Planks,
        wall: spec.wall ?? 'tile.wall_timber',
      },
    ],
    edges: [],
    mouth: {
      at: spec.outside,
      // In room coordinates the floor starts at (1, 1): the bottom floor row is h.
      exit: { x: spec.door.x + 1, y: spec.h },
      kind: spec.kinds.out,
      exitKind: spec.kinds.in,
    },
    def: { skills: [], entrance: 'room', region: spec.region ?? 'dawnmeadow' },
  });
  const origin = built.roomOrigin('room');
  return {
    ...spec,
    region: spec.region ?? 'dawnmeadow',
    /** The region tile of the floor's top left. */
    floorOrigin: { x: origin.x + 1, y: origin.y + 1 },
    fixtures: built.fixtures,
    stamps: spec.paint ? built.stamps.map(spec.paint) : built.stamps,
    placements: built.placements,
    outside: built.outside,
    rooms: (): RoomDef[] => built.rooms(),
    roomId: built.roomId('room'),
  };
}

export type Interior = ReturnType<typeof defineInterior>;

/**
 * The inn room (design/13 section 1): upstairs at the inn, a 6 by 5 floor (POW-M7-19: 4 by 4 felt
 * cramped). Rooms grow right and down from their top left, so placed pieces keep their tiles.
 */
export const INN_ROOM = defineInterior({
  id: 'interior.inn_room',
  prefix: 'innroom',
  w: 6,
  h: 5,
  col: 0,
  row: 0,
  door: { x: 1 },
  // Hearthford's origin is (164, 164): the stair house door is east of the inn yard, entered from (19, 51).
  outside: { x: 183, y: 215 },
  kinds: { out: 'fixture.innroom_stairs', in: 'fixture.innroom_exit' },
});

/**
 * The two house plots in Hearthford (POW-M6-13): a 9 by 7 floor each (`HOUSING.interior`, POW-M7-19), in the next two cells of the
 * interior block (the block is two cells wide: house 2 takes the second row). Hearthford's origin is (164, 164). House 1 stands in the north east strip, its
 * door on the east street; house 2 in the south east, its door on the yard below it.
 */
export const HOUSE_1 = defineInterior({
  id: 'interior.house_1',
  prefix: 'house1',
  ...HOUSING.interior,
  col: 1,
  row: 0,
  door: { x: 3 },
  outside: { x: 164 + 43, y: 164 + 26 },
  kinds: { out: 'fixture.house1_door', in: 'fixture.house1_exit' },
  floor: Terrain.Planks,
});

export const HOUSE_2 = defineInterior({
  id: 'interior.house_2',
  prefix: 'house2',
  ...HOUSING.interior,
  col: 0,
  row: 1,
  door: { x: 3 },
  outside: { x: 164 + 51, y: 164 + 43 },
  kinds: { out: 'fixture.house2_door', in: 'fixture.house2_exit' },
  floor: Terrain.Planks,
});

/** The houses, in plot order (plot 1 is index 0). */
export const HOUSES: readonly Interior[] = [HOUSE_1, HOUSE_2];

/**
 * The wagon a player can buy in the caravan (POW-M9-07 part B, regions/07-glass-desert): a floor the size
 * of the inn room, in the free rows under Mirage. Its door is the middle of the first wagon plot, and
 * goes with the city from well to well. Its boards are ironpalm, its walls planks.
 */
export const MIRAGE_WAGON = defineInterior({
  id: 'interior.mirage_wagon',
  prefix: 'gdwagon',
  region: 'glass_desert',
  origin: { x: 0, y: 496 },
  ...HOUSING.wagon.interior,
  col: 0,
  row: 0,
  door: { x: 3 },
  outside: { x: MIRAGE_AT.x + 71, y: MIRAGE_AT.y + 75 },
  kinds: { out: 'fixture.gdwagon_door', in: 'fixture.gdwagon_exit' },
});

/** Every home: each can be furnished. */
export const INTERIORS: readonly Interior[] = [INN_ROOM, HOUSE_1, HOUSE_2, MIRAGE_WAGON];

/**
 * The Pit hall (POW-M6-21): the old working cut into the quarry wall, reached through an open arch on
 * the Pit ring. One room, 12 by 12 floor tiles (about two and a half times the ring), with a fighting
 * floor of dirt and raised cobble ledges on the west, east and north sides for the crowd. It is not a
 * house and not a dungeon: nothing is placed in it and nothing lives in it. Its cell is the last free
 * one in the interior block.
 */
export const HALL_LEDGE = 2;
export const PIT_HALL = defineInterior({
  id: 'interior.pit_hall',
  prefix: 'pithall',
  w: 12,
  h: 12,
  col: 1,
  row: 1,
  door: { x: 5 },
  // The north rim of the Pit ring, which stands at region tile (190, 32): the arch is in its 8th column.
  outside: { x: 197, y: 32 },
  kinds: { out: 'fixture.pithall_door', in: 'fixture.pithall_exit' },
  floor: Terrain.Dirt,
  wall: 'tile.wall_stone_h',
  doorway: 'tile.cave_arch',
  paint: (stamp) => {
    // Room coordinates: the floor starts at (1, 1). Ledges are the first two columns, the last two,
    // and the first two rows, all of cobble; the rest is the dirt floor.
    const rows = (stamp.layers.ground ?? []).map((row, y) =>
      [...row]
        .map((c, x) => {
          const fx = x - 1;
          const fy = y - 1;
          const onFloor = fx >= 0 && fx < 12 && fy >= 0 && fy < 12;
          return onFloor && (fx < HALL_LEDGE || fx >= 12 - HALL_LEDGE || fy < HALL_LEDGE) ? 'L' : c;
        })
        .join(''),
    );
    return {
      ...stamp,
      legend: { ...stamp.legend, L: { ground: Terrain.Cobble } },
      layers: { ...stamp.layers, ground: rows },
    };
  },
});

/** Every interior the world builds: the homes and the hall. Only `INTERIORS` can be furnished. */
export const WORLD_INTERIORS: readonly Interior[] = [...INTERIORS, PIT_HALL];

/** The interiors of one region. */
export const interiorsOf = (region: string): readonly Interior[] =>
  WORLD_INTERIORS.filter((i) => i.region === region);
