/**
 * Thornwall Pass (POW-M4-11, regions/01-dawnmeadow section 8): the briar-choked gorge and ruined
 * keep that are the road west. Idea: cutting and growing. A briar wall is cut (Heavy Arms), burnt
 * (Ember, or the watch's fire basket, which anyone can push), or the withered root beside it is
 * grown aside (Mending). Rooms: the gorge mouth, the
 * briar walk, the keep hall with the carving of the bell order, the bell wall (three ledges up,
 * Athletics 20), the Warden's grove, the way out (shut behind a slab until the Warden is down or
 * asleep) and the keep's upper room, which only the Fernside climb reaches from outside.
 * Boss: the Hedge Warden. Non-combat: the Keeper's Bells in order, then a song at its root
 * (Performance 30). 3 to 5 minutes at par; 25 to 35 for a first clear.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import type { DungeonEdge } from './types';
import { LANDING_SPOTS } from './west';

const ID = 'dungeon.thornwall';
export const THORNWALL_ORIGIN = { x: 0, y: 14 * 32 } as const;
/** The gorge mouth, at the west end of the road. */
export const THORNWALL_MOUTH = { stamp: 'dg_mouth_arch', x: 26, y: 152 } as const;
/** The door from the Fernside climb into the keep's upper room (a tile of the climb, region tiles). */
export const KEEP_DOOR = { x: 49, y: 109 } as const;

/** The rooms as they lie. Capitals are the two ends of a way between rooms. */
const M = roomMaps({
  // The gorge mouth.
  t1: [
    '###############',
    '#####..A.######',
    '####......#####',
    '##....s....####',
    '#..f.........##',
    '#.............#',
    '##......s...f.#',
    '###..........##',
    '##..o........##',
    '#...........###',
    '####..X...#####',
    '###############',
  ],
  // The briar walk. The watch left its fire basket: pushed up against a briar, it burns it.
  t2: [
    '#############',
    '####B....####',
    '###.......###',
    '##.........##',
    '########bb###',
    '######....###',
    '##.........##',
    '#....s......#',
    '#..O........#',
    '#v##bbb######',
    '#.##...######',
    '#...........#',
    '#....f......#',
    '#...........#',
    '#A.........z#',
    '#############',
  ],
  // The keep hall. The carving `c` gives the order of the bells.
  t3: [
    '###############',
    '#####..C..#####',
    '###.........###',
    '##.o.O...O.o.##',
    '#......c......#',
    '#D............#',
    '#....O...O....#',
    '##...........##',
    '##.o.s...h.o.##',
    '#....O...O....#',
    '#.............#',
    '#..r..........#',
    '##...........##',
    '####...B...####',
    '###############',
  ],
  // The bell wall: two climbs, and three bells at the top.
  t4: [
    '#############',
    '##..1.2.3..##',
    '##.........##',
    '#eeeeeeeeeee#',
    '#...........#',
    '##.........##',
    '#eeeeeeeeeee#',
    '#...........#',
    '##.........##',
    '#..f.....f..#',
    '##.........##',
    '####..D..####',
    '#############',
  ],
  // The Warden's grove.
  t5: [
    '###################',
    '########.E.########',
    '#####.........#####',
    '###.............###',
    '##...............##',
    '##.O...........O.##',
    '#.................#',
    '#.................#',
    '#........w........#',
    '#.................#',
    '#...............m.#',
    '##.O...........O.##',
    '##.......t.......##',
    '###.............###',
    '#####.........#####',
    '#######h.C..#######',
    '###################',
  ],
  // The way out, west.
  t6: [
    '###########',
    '####.Y.####',
    '###.....###',
    '##.o...o.##',
    '##.......##',
    '###.....###',
    '####.E.####',
    '###########',
  ],
  // The keep's upper room, reached from the Fernside climb only.
  t7: [
    '############',
    '#....##....#',
    '#.o......t.#',
    '#Z....h....#',
    '#..........#',
    '##.f....f.##',
    '############',
  ],
});

const KEYS: RoomKeys = {
  s: 'spawner.dg_thornling_scout',
  f: 'bramble',
  o: 'statue',
};

const SPECS: readonly RoomSpec[] = [
  { id: 't1', col: 0, row: 0, ...M.size('t1'), extra: { start: { x: 6, y: 8 } } },
  {
    id: 't2',
    col: 1,
    row: 0,
    ...M.size('t2'),
    keys: {
      b: 'fixture.tw_briar',
      v: 'fixture.tw_vine',
      f: 'fixture.tw_basket',
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 't3',
    col: 2,
    row: 0,
    ...M.size('t3'),
    keys: {
      c: 'fixture.tw_order',
      h: 'spawner.dgp_hedge_sparrow',
      r: 'fixture.rest_point',
    },
  },
  {
    id: 't4',
    col: 3,
    row: 0,
    ...M.size('t4'),
    keys: {
      e: 'fixture.tw_ledge',
      1: 'fixture.tw_bell_1',
      2: 'fixture.tw_bell_2',
      3: 'fixture.tw_bell_3',
    },
  },
  {
    id: 't5',
    col: 0,
    row: 1,
    ...M.size('t5'),
    keys: {
      w: 'spawner.tw_warden',
      m: 'fixture.tw_bloom',
      t: 'fixture.tw_root',
      h: 'fixture.tw_chest_grove',
    },
  },
  { id: 't6', col: 1, row: 1, ...M.size('t6') },
  {
    id: 't7',
    col: 2,
    row: 1,
    ...M.size('t7'),
    // A fragment slot, empty (DM-F10). Lore arrives in M10.
    keys: { h: 'fixture.tw_chest_keep', t: 'marker.fragment.dm_f10' },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('t1', 't2', 'A'), kind: 'open' },
  // Two briar walls stand between the way in and the way on.
  { ...M.join('t2', 't3', 'B'), kind: 'open' },
  { ...M.join('t3', 't4', 'D'), kind: 'open' },
  { ...M.join('t3', 't5', 'C'), kind: 'open' },
  { ...M.join('t5', 't6', 'E'), kind: 'open' },
];

const chest = (kind: string, loot: NonNullable<FixtureDef['loot']>): FixtureDef => ({
  kind,
  type: 'chest',
  dungeon: ID,
  sprite: 'prop.chest',
  size: 12,
  loot,
});

const PARTS: FixtureDef[] = [
  // Briar: cut by a heavy swing or burnt by Ember.
  {
    kind: 'fixture.tw_briar',
    type: 'breakable',
    sprite: 'prop.dg_gate_thorn',
    size: 16,
    breaksBy: ['heavy', 'ember'],
  },
  // The watch's fire basket, on runners. It burns the briar it is pushed against.
  {
    kind: 'fixture.tw_basket',
    type: 'block',
    sprite: 'prop.dg_block_brazier',
    size: 14,
    brazier: true,
    room: `${ID}.t2`,
  },
  // A withered root in the briar wall: Mending grows it aside.
  {
    kind: 'fixture.tw_vine',
    type: 'element',
    sprite: 'prop.withered_vine',
    size: 16,
    onElement: { mending: 'grow' },
  },
  // The bloom of the Warden's last phase: burnt or cut.
  {
    kind: 'fixture.tw_bloom',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['heavy', 'ember'],
  },
  // The ledges of the bell wall: Athletics 20.
  {
    kind: 'fixture.tw_ledge',
    type: 'ledge',
    sprite: 'prop.dg_ledge',
    size: 12,
    climb: { skill: 'skill.athletics', points: 20, stamina: 30 },
  },
  // The carving of the bell order (read it: three marks, left, middle or right).
  { kind: 'fixture.tw_order', type: 'tablet', sprite: 'prop.dg_read_stone', size: 12 },
  // The Warden's root: the song is Performance 30.
  {
    kind: 'fixture.tw_root',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.performance', points: 30 },
  },
  chest('fixture.tw_chest_grove', { items: [{ item: 'item.ash_plank', qty: 4 }], coin: 120 }),
  chest('fixture.tw_chest_keep', { items: [{ item: 'item.iron_ingot', qty: 3 }], coin: 80 }),
];

export const THORNWALL_BUILT = defineDungeon({
  id: ID,
  prefix: 'tw',
  origin: THORNWALL_ORIGIN,
  theme: 'thornwall',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: { x: THORNWALL_MOUTH.x + 1, y: THORNWALL_MOUTH.y + 1 },
    exit: M.at('t1', 'X'),
    kind: 'fixture.tw_mouth',
    exitKind: 'fixture.tw_exit',
  },
  def: {
    // Heavy Arms or Mending for the briar, Athletics for the bells. Performance is for the sleep.
    skills: ['skill.heavy_arms', 'skill.athletics'],
    entrance: 't1',
    boss: 'boss.hedge_warden',
    region: 'dawnmeadow',
    estMinutes: 35,
  },
  doors: [
    {
      // The way out, west, into the closed yard: shut until the Warden is down or asleep.
      room: 't6',
      tile: M.at('t6', 'Y'),
      at: LANDING_SPOTS.pass,
      kind: 'fixture.tw_out',
      outKind: 'fixture.wl_pass',
      unlockedBy: 'creature.hedge_warden',
    },
    {
      // From the Fernside climb into the keep's upper room.
      room: 't7',
      tile: M.at('t7', 'Z'),
      at: KEEP_DOOR,
      kind: 'fixture.tw_keep',
      outKind: 'fixture.fc_keep',
    },
  ],
  parts: PARTS,
});
