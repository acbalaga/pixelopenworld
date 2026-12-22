/**
 * Stonecrop Deeps (POW-M4-11, regions/01-dawnmeadow section 8): the old quarry galleries. Idea:
 * weight. Carts (blocks) press plates that open gates; a plate under the avatar or a Stone wall
 * holds a timed gate for a few seconds. Boss: the Foreman's Engine, a clockwork digger that adds
 * rail each phase. Non-combat: Tinkering 15 at the gear box jams it. Return secret: a sealed vein
 * that needs Mining 20 to open. 25 to 35 minutes.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import type { DungeonEdge } from './types';

const ID = 'dungeon.deeps';
export const DEEPS_ORIGIN = { x: 0, y: 12 * 32 } as const;
/** The way down: a mine mouth south of the quarry camp. */
export const DEEPS_MOUTH = { stamp: 'dg_mouth_arch', x: 175, y: 63 } as const;

/** The rooms as they lie. Capitals are the two ends of a way between rooms. */
const M = roomMaps({
  // The quarry gallery.
  d1: [
    '################',
    '#####....#######',
    '###........#####',
    '##..k....k...###',
    '#..............#',
    '#.n..........A.#',
    '#...........####',
    '##..o......#####',
    '###......n.#####',
    '####.X..E..#####',
    '################',
  ],
  // The cart yard: a cart rolls until something stops it. The old rails show how the ore went.
  d2: [
    '#############',
    '######B######',
    '######.######',
    '######p######',
    '######q######',
    '#y--........#',
    '#....|...O..#',
    '#....|...x..#',
    '##...|...|.##',
    '##...|k..|.##',
    '#....|...|..#',
    '#..a-----.O.#',
    '#....|......#',
    '#....b......#',
    '#A.........z#',
    '#############',
  ],
  // The long gallery: the plate lets the far gate fall shut again, unless something stays on it.
  d3: [
    '#############',
    '###C#####F###',
    '###.#####.###',
    '###g#####v###',
    '##........s##',
    '#...O...O...#',
    '#...........#',
    '#####..######',
    '#####..######',
    '#...........#',
    '#..a......O.#',
    '#.....k.....#',
    '#.O.......k.#',
    '#........w..#',
    '#...n....O..#',
    '#B.........z#',
    '#############',
  ],
  // The foreman's office, such as it was.
  d4: [
    '#############',
    '#C....#....##',
    '#.....#..y.##',
    '#..e..#....##',
    '##.........##',
    '###...k...###',
    '##...###...##',
    '#...#####..##',
    '#.r.#####..o#',
    '##...###...##',
    '###.......###',
    '######d######',
    '######.######',
    '######D######',
    '#############',
  ],
  // The engine's floor, ringed by the track it rides.
  d5: [
    '#################',
    '######..D..######',
    '###...........###',
    '##..n.......n..##',
    '#...............#',
    '#..-----------..#',
    '#..|.........|..#',
    '#..|.........|..#',
    '#..|....e....|..#',
    '#..|.........|..#',
    '#..|.........|..#',
    '#..-----------..#',
    '#...............#',
    '##j............##',
    '###..........h###',
    '#####..E...######',
    '#################',
  ],
  // The sealed vein.
  d6: [
    '###########',
    '####.F.####',
    '###.....###',
    '##.o...o.##',
    '#....h....#',
    '#.o.....t.#',
    '##..b....##',
    '###..o..###',
    '####...####',
    '###########',
  ],
});

const KEYS: RoomKeys = {
  n: 'crane',
  o: 'cart',
  e: 'engine',
  k: 'spawner.dg_rubblet',
  '-': 'tile.rail_h',
  '|': 'tile.rail_v',
};

const SPECS: readonly RoomSpec[] = [
  { id: 'd1', col: 0, row: 0, ...M.size('d1'), extra: { start: { x: 5, y: 7 } } },
  {
    id: 'd2',
    col: 1,
    row: 0,
    ...M.size('d2'),
    keys: {
      a: 'fixture.sd_cart_a',
      b: 'fixture.sd_cart_b',
      x: 'fixture.sd_plate_a',
      y: 'fixture.sd_plate_b',
      p: 'fixture.sd_gate_a',
      q: 'fixture.sd_gate_b',
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 'd3',
    col: 2,
    row: 0,
    ...M.size('d3'),
    keys: {
      a: 'fixture.sd_cart_c',
      w: 'fixture.sd_plate_c',
      g: 'fixture.sd_gate_c',
      s: 'fixture.sd_vein_switch',
      v: 'fixture.sd_vein_gate',
      k: 'spawner.dgp_rubblet',
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 'd4',
    col: 3,
    row: 0,
    ...M.size('d4'),
    keys: { y: 'fixture.sd_chest_key', r: 'fixture.rest_point', d: 'fixture.sd_door' },
    extra: { keys: ['item.foreman_key'] },
  },
  {
    id: 'd5',
    col: 0,
    row: 1,
    ...M.size('d5'),
    keys: {
      e: 'spawner.sd_engine',
      j: 'fixture.sd_gear_jam',
      h: 'fixture.sd_chest_den',
    },
  },
  {
    id: 'd6',
    col: 1,
    row: 1,
    ...M.size('d6'),
    keys: {
      h: 'fixture.sd_chest_vein',
      // A fragment slot, empty (DM-F09). Lore arrives in M10.
      t: 'marker.fragment.dm_f09',
      b: 'fixture.chest_firebrick',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('d1', 'd2', 'A'), kind: 'open' },
  { ...M.join('d2', 'd3', 'B'), kind: 'open' },
  { ...M.join('d3', 'd4', 'C'), kind: 'open' },
  { ...M.join('d4', 'd5', 'D'), kind: 'locked', key: 'item.foreman_key' },
  { ...M.join('d5', 'd1', 'E'), kind: 'oneWay' },
  // The return visit: the sealed vein, behind a switch that needs Mining 20.
  { ...M.join('d3', 'd6', 'F'), kind: 'open', skill: 'skill.mining' },
];

const chest = (
  kind: string,
  loot: NonNullable<FixtureDef['loot']>,
  extra: Partial<FixtureDef> = {},
): FixtureDef => ({
  kind,
  type: 'chest',
  dungeon: ID,
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...extra,
});

const PARTS: FixtureDef[] = [
  ...(['a', 'b'] as const).flatMap((k): FixtureDef[] => [
    {
      kind: `fixture.sd_cart_${k}`,
      type: 'block',
      sprite: 'prop.block',
      size: 14,
      rolls: true,
      gate: `fixture.sd_gate_${k}`,
      room: `${ID}.d2`,
    },
    { kind: `fixture.sd_plate_${k}`, type: 'plate', sprite: 'prop.plate' },
    {
      kind: `fixture.sd_gate_${k}`,
      type: 'gate',
      sprite: 'prop.gate',
      size: 16,
      plate: `fixture.sd_plate_${k}`,
    },
  ]),
  {
    kind: 'fixture.sd_cart_c',
    type: 'block',
    sprite: 'prop.block',
    size: 14,
    rolls: true,
    room: `${ID}.d3`,
  },
  {
    kind: 'fixture.sd_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.foreman_key',
  },
  // Held by a cart, the avatar, or a Stone wall. The gate stays open 15 seconds after it is released.
  {
    kind: 'fixture.sd_plate_c',
    type: 'plate',
    sprite: 'prop.plate',
    holds: ['avatar', 'block', 'wall'],
  },
  {
    kind: 'fixture.sd_gate_c',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.sd_plate_c',
    holdTicks: 450,
  },
  {
    kind: 'fixture.sd_vein_switch',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.mining', points: 20 },
  },
  {
    kind: 'fixture.sd_vein_gate',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.sd_vein_switch',
  },
  {
    kind: 'fixture.sd_gear_jam',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.tinkering', points: 15 },
  },
  chest('fixture.sd_chest_key', { items: [{ item: 'item.foreman_key', qty: 1 }] }),
  chest(
    'fixture.sd_chest_den',
    { items: [{ item: 'item.iron_ingot', qty: 3 }], coin: 100 },
    {
      needsFlag: 'cleared:boss.foremans_engine',
    },
  ),
  chest('fixture.sd_chest_vein', { items: [{ item: 'item.iron_ore', qty: 4 }], coin: 70 }),
];

export const DEEPS_BUILT = defineDungeon({
  id: ID,
  prefix: 'sd',
  origin: DEEPS_ORIGIN,
  theme: 'deeps',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: { x: DEEPS_MOUTH.x + 1, y: DEEPS_MOUTH.y + 1 },
    exit: M.at('d1', 'X'),
    kind: 'fixture.sd_mouth',
    exitKind: 'fixture.sd_exit',
  },
  def: {
    skills: ['skill.mining', 'skill.tinkering'],
    entrance: 'd1',
    boss: 'boss.foremans_engine',
    region: 'dawnmeadow',
    estMinutes: 35,
  },
  parts: PARTS,
});
