/**
 * The Switchyard (POW-M8-08 part B1, regions/04-ironvale section 8, design in
 * `docs/design/regions/04-ironvale-dungeons-b1.md`): a buried rail junction under the rail yards,
 * where an old line was lost. Idea: switches and carts. Its tracks are part of Ironvale's rail
 * network (`rails/ironvale.ts` lays them from the tiles here), joined between rooms by tunnels, and
 * each switch's lever shows how its points lie.
 *
 * - The platform: a cart on a short line, and a Tunnel Rat riding in on the far line until the
 *   buffer throws it, stunned. That shows the twist before it is needed.
 * - The fan: a cart and two switches. Straight on runs to the buffers; the second switch thrown
 *   takes the cart down the lost line's tunnel to the terminus, the one room a walker never reaches.
 * - The sidings: dead carts packed too tight to ride; on foot only.
 * - The loop: Tunnel Crawlers ride round it. Thrown ahead of one, the lever sends its cart down the
 *   spur to the buffer, and it lies stunned long enough to pass.
 * - Clatterjaw's yard: a ring of track with a spur off two corners. Clatterjaw charges along the
 *   track at whoever is near. Thrown ahead of it, a lever runs the charge into a buffer: stunned,
 *   open, a third of its Health gone. Or mend the brake line (three parts from the rooms before,
 *   then Tinkering 25 at the brake house) and it stops for good.
 * - The terminus: an old platform at the end of the lost line, fragment slot IV-F07, and a door
 *   along the line into Number Nine's sealed level.
 *
 * Rooms sit in the rock under the rail yards' west, from chunk row 14, on 32 tile cells.
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { chest, lever, reading, skilled } from './parts';
import type { DungeonEdge, Tile } from './types';
import type { FixtureDef } from '../fixtures';

const ID = 'dungeon.switchyard';
/** Set when the terminus chest is opened: the Lost Line Thread asks for it (POW-M8-10). */
export const TERMINUS_FLAG = 'flag.iv_terminus';
export const SWITCHYARD_ORIGIN = { x: 128, y: 14 * 32 } as const;
const CELL = 32;

const M = roomMaps({
  // The platform: the far line on the west side, the cart's line on the east, the walk between.
  s1: [
    '##########',
    '####X#####',
    '##.......#',
    '#........#',
    '#........#',
    '#........#',
    '#..l.....#',
    '#........#',
    '#........#',
    '#........#',
    '#.g......#',
    '#........#',
    '#........#',
    '#........#',
    '#........#',
    '#........#',
    '#........#',
    '#........#',
    '#........#',
    '#....Y...#',
    '####B#####',
    '##########',
  ],
  // The fan: one throat, two switches, three ends: two buffers and the lost line's tunnel.
  s2: [
    '##########################',
    '########...###############',
    '#######.....##############',
    '######.......#############',
    '#####.........######...C##',
    '####...................###',
    '###....................###',
    '##.....................###',
    '#B......................##',
    '#...........r...........##',
    '#.......................##',
    '##....q.................##',
    '###.....................##',
    '####....................##',
    '#####.........#####.....##',
    '######.......#######...###',
    '#######.....##############',
    '##########################',
  ],
  // The sidings: dead carts on short lines, packed too tight for anything but feet.
  s3: [
    '##############',
    '#C...........#',
    '#.OO.OOO.OO..#',
    '#............#',
    '#.OOO..OO.OO.#',
    '#............#',
    '##.OO.OOO.OO.#',
    '#............#',
    '#.OO.OO..OOO.#',
    '#....q.......#',
    '#.OOO.OOO.OO.#',
    '#............#',
    '#.OO.OOO.OO.##',
    '#............#',
    '#.OOO.OO.OOO.#',
    '#............#',
    '#.OO.OO.OOO..#',
    '#...........D#',
    '##############',
  ],
  // The loop: a ring of track round a brick island, a spur off the north-west corner.
  s4: [
    '########################',
    '####.###################',
    '####...#################',
    '###......D.........#####',
    '##........r.........####',
    '##..................####',
    '##..................####',
    '##.....######.......####',
    '##.....#####q.......####',
    '##.....######.......####',
    '##..................####',
    '##..................####',
    '##..................####',
    '##........r.........####',
    '##.................E####',
    '########################',
  ],
  // Clatterjaw's yard: the ring, a spur off two corners, the brake house in the middle.
  s5: [
    '############################',
    '#####.######################',
    '####...#####################',
    '###.....................####',
    '##.......................###',
    '##........................##',
    '##........................##',
    '##..k.....................##',
    '##........................##',
    '##..........m.............##',
    '##........................##',
    '##........................##',
    '##........................##',
    '##........................##',
    '##...........b............##',
    '##........................##',
    '###...E.........h.......Y###',
    '######################.#####',
    '############################',
    '############################',
  ],
  // The terminus: an old platform at the end of the lost line. A door along the line goes on.
  s6: [
    '################',
    '#############Z##',
    '##.............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#...t...h......#',
    '#..............#',
    '################',
  ],
});

/** Where the tracks lie in each room, in room tiles: rails/ironvale lays them from these. */
export const SY_TRACK = {
  // The platform: the cart's line, a stop at the top and a buffer at the foot; the far line.
  platformStop: { room: 's1', x: 7, y: 4 },
  platformCart: { room: 's1', x: 8, y: 5 },
  platformStand: { room: 's1', x: 6, y: 5 },
  platformEnd: { room: 's1', x: 7, y: 18 },
  farTop: { room: 's1', x: 2, y: 4 },
  farEnd: { room: 's1', x: 2, y: 18 },
  // The fan.
  fanStop: { room: 's2', x: 3, y: 9 },
  fanCart: { room: 's2', x: 3, y: 10 },
  fanStand: { room: 's2', x: 4, y: 11 },
  fan1: { room: 's2', x: 9, y: 9 },
  fan1Lever: { room: 's2', x: 8, y: 11 },
  fanNorth: { room: 's2', x: 9, y: 3 },
  fan2: { room: 's2', x: 15, y: 9 },
  fan2Lever: { room: 's2', x: 14, y: 11 },
  fanEast: { room: 's2', x: 22, y: 9 },
  fanMouth: { room: 's2', x: 15, y: 13 },
  // The loop: its corners, the spur's end and the lever.
  loopNw: { room: 's4', x: 4, y: 4 },
  loopNe: { room: 's4', x: 17, y: 4 },
  loopSe: { room: 's4', x: 17, y: 12 },
  loopSw: { room: 's4', x: 4, y: 12 },
  loopSpur: { room: 's4', x: 4, y: 2 },
  loopLever: { room: 's4', x: 6, y: 6 },
  // The yard: the same ring, a spur off its north-west and south-east corners.
  yardNw: { room: 's5', x: 5, y: 5 },
  yardNe: { room: 's5', x: 22, y: 5 },
  yardSe: { room: 's5', x: 22, y: 14 },
  yardSw: { room: 's5', x: 5, y: 14 },
  yardSpurN: { room: 's5', x: 5, y: 2 },
  yardSpurS: { room: 's5', x: 22, y: 16 },
  yardLeverNw: { room: 's5', x: 7, y: 7 },
  yardLeverSe: { room: 's5', x: 20, y: 12 },
  // The terminus: the tunnel's mouth and the stop.
  termMouth: { room: 's6', x: 2, y: 4 },
  termStop: { room: 's6', x: 12, y: 4 },
  termCart: { room: 's6', x: 12, y: 5 },
  termStand: { room: 's6', x: 11, y: 5 },
} as const;

const KEYS: RoomKeys = {
  O: 'cart',
  q: 'fixture.sy_brake_part_a',
  k: 'barrel',
};

const SPECS: readonly RoomSpec[] = [
  {
    id: 's1',
    col: 0,
    row: 0,
    ...M.size('s1'),
    keys: { l: 'fixture.sy_timetable', g: 'spawner.ivr_tunnel_rat' },
  },
  { id: 's2', col: 1, row: 0, ...M.size('s2'), keys: { r: 'spawner.ivr_tunnel_rat' } },
  {
    id: 's3',
    col: 2,
    row: 0,
    ...M.size('s3'),
    keys: { q: 'fixture.sy_brake_part_b' },
  },
  {
    id: 's4',
    col: 3,
    row: 0,
    ...M.size('s4'),
    keys: { q: 'fixture.sy_brake_part_c', r: 'spawner.ivr_tunnel_crawler' },
  },
  {
    id: 's5',
    col: 0,
    row: 1,
    ...M.size('s5'),
    keys: {
      b: 'spawner.sy_clatterjaw',
      m: 'fixture.sy_brake',
      h: 'fixture.sy_chest_yard',
    },
  },
  {
    id: 's6',
    col: 1,
    row: 1,
    ...M.size('s6'),
    // A fragment slot, empty (IV-F07). Lore arrives in M10.
    keys: { t: 'marker.fragment.iv_f07', h: 'fixture.sy_chest_terminus' },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('s1', 's2', 'B'), kind: 'open' },
  { ...M.join('s2', 's3', 'C'), kind: 'open' },
  { ...M.join('s3', 's4', 'D'), kind: 'open' },
  { ...M.join('s4', 's5', 'E'), kind: 'open' },
  // From the yard back up to the platform, once Clatterjaw is down: the lift.
  { ...M.join('s5', 's1', 'Y'), kind: 'shortcut' },
];

const part = (name: string): FixtureDef => lever(name, { latch: true });

const PARTS: FixtureDef[] = [
  reading('sy_timetable', 'board'),
  // The brake line's three parts, one in each room before the yard, and the brake house.
  part('sy_brake_part_a'),
  part('sy_brake_part_b'),
  part('sy_brake_part_c'),
  skilled('sy_brake', 'tinkering', 25),
  chest(ID, 'sy_chest_yard', {
    items: [
      { item: 'item.iron_ingot', qty: 4 },
      { item: 'item.deepiron_ore', qty: 3 },
    ],
    coin: 150,
  }),
  chest(
    ID,
    'sy_chest_terminus',
    {
      items: [
        { item: 'item.gorge_key', qty: 1 },
        { item: 'item.deepiron_ingot', qty: 2 },
        { item: 'item.fire_opal', qty: 1 },
      ],
      coin: 200,
    },
    { setsFlag: TERMINUS_FLAG },
  ),
];

const ROOM_CELL: Readonly<Record<string, readonly [number, number]>> = Object.fromEntries(
  SPECS.map((s) => [s.id, [s.col, s.row] as const]),
);

/** A room tile of the Switchyard, in region tiles (as `defineDungeon`'s `regionTile`). */
export function switchyardTile(t: { room: string; x: number; y: number }): Tile {
  const c = ROOM_CELL[t.room];
  if (!c) throw new Error(`switchyard: no room ${t.room}`);
  return {
    x: SWITCHYARD_ORIGIN.x + c[0] * CELL + 2 + t.x,
    y: SWITCHYARD_ORIGIN.y + c[1] * CELL + 2 + t.y,
  };
}

/** The tile of the terminus the door into Number Nine's sealed level stands on. */
export const TERMINUS_DOOR = switchyardTile({ room: 's6', ...M.at('s6', 'Z') });

/** The Switchyard, its mouth beside the cart depot in the rail yards (a cage down from the yard). */
export function switchyardAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'sy',
    origin: SWITCHYARD_ORIGIN,
    theme: 'switchyard',
    keys: KEYS,
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('s1', 'X'),
      kind: 'fixture.sy_mouth',
      exitKind: 'fixture.sy_exit',
      via: 'ladder',
    },
    def: {
      skills: [],
      entrance: 's1',
      boss: 'boss.clatterjaw',
      region: 'ironvale',
      estMinutes: 30,
    },
    parts: PARTS,
  });
}
