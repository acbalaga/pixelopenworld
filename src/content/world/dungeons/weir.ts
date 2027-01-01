/**
 * The Weir (POW-M9-03 part A, regions/05-sunken-mire section 8): the old flood works that hold the
 * Mire back from the desert road, and the pass to it. Idea: one water level for the whole place. High,
 * rafts float level and the races are full. Low, the races can be walked. Twist: low water leaves bad
 * water behind.
 *
 * - The foot of the works (teach): a full channel with a chest across it.
 * - The wheel hall: the hub, its one wheel, and two bars before the pool.
 * - The float room asks for high water, the drained race for low. A lever in each lifts a bar.
 * - The Heron's pool (regional boss): the Grey Heron strikes where the ripples are. Without a fight,
 *   the Long Quiet: the small bell from under the drowned tower, a Stillwater draught (Alchemy 50) and
 *   a Fen Eel laid in its pool with a quiet hand (Stealth 50), and the bell rung.
 * - The gate's back: the yard on the desert road, and a stair down to the wheel hall.
 * - The old culvert (another way, and the return secret): Delving 50 through the fallen stone, one
 *   dive in the dark, and the lock-keeper's loft. Past the loft the culvert is dry, and comes up in the
 *   Glass Desert (POW-M9-06).
 *
 * Every room is beside the wheel hall, so the wheel is always loaded where its water is. Rooms sit
 * from chunk row 14, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, diveHole, flood, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.the_weir';
/** The loft's floor, two tiles below the way out to the Glass Desert, in region tiles. */
export const LOFT_LANDING = { x: 10, y: 485 } as const;
export const WEIR_ORIGIN = { x: 0, y: 14 * 32 } as const;

const M = roomMaps({
  // The foot of the works (teach): a channel full to the lip, and a chest across it.
  w1: [
    '##############',
    '####......####',
    '###..h.....###',
    '###........###',
    '##f.........##',
    '##..........##',
    '##..........##',
    '##..........A#',
    '##..........##',
    '##...n......##',
    '###........###',
    '#####....#####',
    '######X#######',
    '##############',
  ],
  // The wheel hall: the hub. One wheel sets the water for the whole works.
  w2: [
    '########################',
    '###########F############',
    '###########.############',
    '###########b############',
    '###########a############',
    '########.......#########',
    '#####..............#####',
    '####......w.........####',
    '#A....................E#',
    '###..................###',
    '####..O..........O..####',
    '####.....r....n.....####',
    '#####....k......Z..#####',
    '########........########',
    '##########..############',
    '##########D#############',
    '########################',
  ],
  // The float room: rafts that sit level only while the water is high.
  w3: [
    '##################',
    '#####.v....#######',
    '####........######',
    '####........######',
    '####R.......######',
    '####........######',
    '####........######',
    '###............###',
    '##..............##',
    '##..............##',
    '##Q.............##',
    '##..............##',
    '##..............##',
    '##....k...k.....##',
    '#E..............##',
    '##..............##',
    '####..........####',
    '##################',
  ],
  // The drained race: low water opens it, and what is left in it is bad.
  w4: [
    '##################',
    '########D#########',
    '#####.......######',
    '###............###',
    '##..............##',
    '##f.............##',
    '##..............##',
    '##..............##',
    '##..............##',
    '##......k.......##',
    '##..............##',
    '##g.............##',
    '##..............##',
    '##..............##',
    '##..............##',
    '###....v...h...###',
    '######......######',
    '##################',
  ],
  // The Heron's pool. It strikes where the ripples are.
  w5: [
    '##########################',
    '############G#############',
    '############.#############',
    '############u#############',
    '#########.......##########',
    '######::::::::::::::######',
    '####::::::::::::::::::####',
    '###::::..::::::::..::::###',
    '###::::..::::::::..::::###',
    '##::::::::::::::::::::::##',
    '##::::::::::::::::::::::##',
    '##::::::::::w:::::::::::##',
    '##::::::::::::::::::::::##',
    '##::::::::::::::::::::::##',
    '###::::..::::::::..::::###',
    '###::::..::::::::..::::###',
    '####::::::::::::::::::####',
    '######::::::::::::::######',
    '########..........########',
    '########.pn...b.h.########',
    '############F#############',
    '##########################',
  ],
  // The gate's back: the desert road's yard on one side, a stair down to the wheel on the other.
  w6: [
    '##############',
    '######Y#######',
    '#####...######',
    '###........###',
    '###..O..O..###',
    '###........###',
    '###.Z......###',
    '######G#######',
    '##############',
  ],
  // The old culvert: dark, blocked with stone, and one dive to the lock-keeper's loft.
  w7: [
    '############',
    '####....D..#',
    '####.h...d.#',
    '##.......z.#',
    '####.......#',
    '############',
    '############',
    '######..y..#',
    '######.....#',
    '########q###',
    '######.....#',
    '######.v...#',
    '######.....#',
    '########K###',
    '############',
  ],
});

const k = (n: string): string => `fixture.wr_${n}`;

const SPECS: readonly RoomSpec[] = [
  {
    id: 'w1',
    col: 0,
    row: 0,
    ...M.size('w1'),
    keys: { f: k('race_1'), h: k('chest_foot'), n: k('board_foot') },
  },
  {
    id: 'w2',
    col: 1,
    row: 0,
    ...M.size('w2'),
    keys: {
      w: k('wheel'),
      a: k('bar_a'),
      b: k('bar_b'),
      n: k('board_wheel'),
      r: 'fixture.rest_point',
      k: 'spawner.smd_vat_slime',
    },
  },
  {
    id: 'w3',
    col: 2,
    row: 0,
    ...M.size('w3'),
    keys: { Q: k('raft_1'), R: k('raft_2'), v: k('lever_a'), k: 'spawner.smd_reed_mantis' },
  },
  {
    id: 'w4',
    col: 1,
    row: 1,
    ...M.size('w4'),
    keys: {
      f: k('race_2'),
      g: k('race_3'),
      v: k('lever_b'),
      h: k('chest_race'),
      k: 'spawner.smd_rot_toad',
    },
  },
  {
    id: 'w5',
    col: 2,
    row: 1,
    ...M.size('w5'),
    keys: {
      ':': 'wade@',
      w: 'wade@spawner.wr_grey_heron',
      p: k('pool'),
      b: k('bell'),
      n: k('board_pool'),
      h: k('chest_boss'),
      u: k('yard_gate'),
    },
  },
  { id: 'w6', col: 3, row: 1, ...M.size('w6'), keys: {} },
  {
    id: 'w7',
    col: 0,
    row: 1,
    ...M.size('w7'),
    keys: {
      q: k('stone_gate'),
      v: k('stone'),
      y: k('culvert_a'),
      z: k('culvert_b'),
      D: k('loft_way'),
      h: k('chest_loft'),
      d: 'desk',
    },
    extra: { dark: true, outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('w1', 'w2', 'A'), kind: 'open' },
  { ...M.join('w2', 'w3', 'E'), kind: 'open' },
  { ...M.join('w2', 'w4', 'D'), kind: 'open' },
  { ...M.join('w2', 'w5', 'F'), kind: 'open' },
  { ...M.join('w5', 'w6', 'G'), kind: 'open' },
  { ...M.join('w6', 'w2', 'Z'), kind: 'shortcut' },
];

/** A race: full, it blocks. Drained, it can be waded, and the dregs in it are bad. */
const race = (name: string, w: number, h: number): FixtureDef => {
  const f = flood(name, 'wr_wheel', 'low', w, h);
  return { ...f, flood: { w, h, bad: true } };
};

const PARTS: FixtureDef[] = [
  // Turned, the wheel lets the water down. Turned back, or once the dungeon is left, it rises.
  lever('wr_wheel', { dungeon: ID, perVisit: true }),
  race('wr_race_1', 10, 2),
  race('wr_race_2', 14, 3),
  race('wr_race_3', 14, 3),
  flood('wr_raft_1', 'wr_wheel', 'high', 14, 3),
  flood('wr_raft_2', 'wr_wheel', 'high', 8, 3),
  lever('wr_lever_a', { latch: true }),
  lever('wr_lever_b', { latch: true }),
  gate('wr_bar_a', 'wr_lever_a'),
  gate('wr_bar_b', 'wr_lever_b'),
  reading('wr_board_foot', 'board'),
  reading('wr_board_wheel', 'board'),
  reading('wr_board_pool', 'stone'),
  // The Long Quiet: the eel and the draught go in the pool, then the bell is rung.
  {
    kind: k('pool'),
    type: 'pool',
    dungeon: ID,
    sprite: 'prop.heron_basin',
    size: 14,
    pool: {
      fish: ['item.fish_fen_eel', 'item.elixir_stillwater'],
      skill: 'skill.stealth',
      points: 50,
    },
  },
  {
    kind: k('bell'),
    type: 'pool',
    dungeon: ID,
    sprite: 'prop.heron_bell_post',
    size: 12,
    pool: { fish: ['item.drowned_bell'], skill: 'skill.stealth', points: 0 },
  },
  gate('wr_yard_gate', undefined, { flagGate: 'cleared:boss.grey_heron' }),
  skilled('wr_stone', 'delving', 50),
  gate('wr_stone_gate', 'wr_stone'),
  diveHole('wr_culvert_a', 'wr_culvert', 'a'),
  diveHole('wr_culvert_b', 'wr_culvert', 'b'),
  // The rest of the old culvert, dry past the loft (POW-M9-06): it comes up in the Glass Desert.
  {
    kind: 'fixture.wr_loft_way',
    type: 'portal',
    cross: { region: 'glass_desert', x: 83, y: 332 },
  },
  // Its other end, in the desert's culvert mouth: back down to the loft's floor.
  {
    kind: 'fixture.cross_old_culvert_glass_desert',
    type: 'portal',
    cross: { region: 'sunken_mire', ...LOFT_LANDING },
  },
  chest(ID, 'wr_chest_foot', { items: [{ item: 'item.antidote_5', qty: 2 }], coin: 120 }),
  chest(ID, 'wr_chest_race', { items: [{ item: 'item.bog_iron_ore', qty: 6 }], coin: 150 }),
  chest(ID, 'wr_chest_loft', { items: [{ item: 'item.amber', qty: 4 }], coin: 320 }),
  chest(
    ID,
    'wr_chest_boss',
    {
      items: [
        { item: 'item.bog_iron_ingot', qty: 5 },
        { item: 'item.essence_tide_old', qty: 3 },
      ],
      coin: 480,
    },
    { needsFlag: 'cleared:boss.grey_heron' },
  ),
];

/** The Weir: its mouth the gatehouse door, and its back doors the desert yard and the old culvert. */
export function weirAt(
  mouth: { x: number; y: number },
  out: {
    yard: { x: number; y: number };
    culvert: { x: number; y: number };
  },
) {
  return defineDungeon({
    id: ID,
    prefix: 'wr',
    origin: WEIR_ORIGIN,
    theme: 'weir',
    keys: {},
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('w1', 'X'),
      kind: 'fixture.wr_mouth',
      exitKind: 'fixture.wr_exit',
      more: LOOKS.opening,
    },
    def: {
      skills: ['skill.alchemy', 'skill.stealth'],
      entrance: 'w1',
      boss: 'boss.grey_heron',
      region: 'sunken_mire',
      estMinutes: 45,
    },
    doors: [
      {
        room: 'w6',
        tile: M.at('w6', 'Y'),
        at: out.yard,
        kind: 'fixture.wr_yard',
        outKind: 'fixture.wr_yard_out',
        look: LOOKS.opening,
      },
      {
        room: 'w7',
        tile: M.at('w7', 'K'),
        at: out.culvert,
        kind: 'fixture.wr_culvert_door',
        outKind: 'fixture.wr_culvert_mouth',
        look: LOOKS.opening,
      },
    ],
    parts: PARTS,
  });
}
