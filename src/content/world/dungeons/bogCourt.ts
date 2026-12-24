/**
 * The Bog Court (POW-M9-03 part A, regions/05-sunken-mire section 8): a law court swallowed by peat,
 * its people kept whole. Idea: a curse you pass on. A mark sits on you and bites when its time runs
 * out, unless a totem takes it or a blow hands it to someone else. Twist: some doors open only to
 * whoever carries it.
 *
 * - The steps (teach): the brand by the door, and a gate that wants a carrier.
 * - The gallery: too far to carry it in one go. A totem halfway, and Peatmen to hand it to.
 * - The records: the hub. The robing room and the cells open off it, and the court's gate.
 * - Three finds, the writ, the seal and the glove, lie in the gallery, the robing room and the cells.
 * - The court (boss): the Peat Judge passes sentence with a heavy blow, and a blow sends it back.
 *   Without a fight: bring the three finds to the dock and read the mark (Hexing 50).
 * - The Judge's chambers (return secret): the clerk's drawer opens to a mark carried from the front
 *   door to the last room, totem by totem.
 *
 * Rooms sit from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.bog_court';
export const BOG_COURT_ORIGIN = { x: 3 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The steps (teach): a stone finger points at whoever comes in, and the door opens only to the accused.
  c1: [
    '################',
    '#######A########',
    '#######.########',
    '#######g########',
    '######...#######',
    '####........####',
    '###..e....e..###',
    '###..........###',
    '##....e..e....##',
    '##............##',
    '##..n......s..##',
    '###..........###',
    '####........####',
    '#####......#####',
    '#######X########',
    '################',
  ],
  // The gallery: a long way round with the mark on you, a totem to rest it on, and Peatmen to hand it to.
  c2: [
    '####################',
    '###B################',
    '###.################',
    '###g################',
    '##....##############',
    '##....###......#####',
    '##.............#####',
    '##..k..........#####',
    '##....###..t...#####',
    '########.......#####',
    '#########.....######',
    '##########...#######',
    '#########.....######',
    '####............####',
    '###...k......k...###',
    '###..............###',
    '###.h............###',
    '####............####',
    '#######......#######',
    '########...n########',
    '#########A##########',
    '####################',
  ],
  // The records: the hub, its shelves gone soft. Two side rooms, and a way to the court that wants a carrier.
  c3: [
    '########################',
    '###########C############',
    '###########.############',
    '###########g############',
    '########.......#########',
    '#####.............######',
    '###..v..v.....v..v..####',
    '###................k####',
    '#D........t..........E##',
    '###.................####',
    '###..v..v.....v..v..####',
    '####................####',
    '#####...r......n..######',
    '#######.........########',
    '##########B#############',
    '########################',
  ],
  // The robing room: pegs of coats gone to leather. Its press opens for the marked, and the brand is across the room.
  c4: [
    '##################',
    '####..........####',
    '###..o......o..###',
    '##.....k........##',
    '##..............E#',
    '##..n...........##',
    '###..o......o..###',
    '####..........####',
    '####...###...#####',
    '####...###...#####',
    '###....###..k..###',
    '###............###',
    '#####g############',
    '#####h############',
    '##################',
  ],
  // The cells: Peatmen behind bars that rotted long ago, and the third find behind the one door that holds.
  c5: [
    '##################',
    '###..#...#..#..###',
    '###k.#.h.#k.#..###',
    '###..#...#..#..###',
    '###..##g##..#..###',
    '##..............##',
    '#D......t.......##',
    '##..............##',
    '###..#...#..#..###',
    '###k.#...#k.#n.###',
    '###..#...#..#..###',
    '##################',
  ],
  // The court: benches either side, the Judge under the canopy, the dock by the door.
  c6: [
    '##########################',
    '############F#############',
    '########..........########',
    '#####................#####',
    '###..e..............e..###',
    '##......................##',
    '##..e......w.........e..##',
    '##......................##',
    '##..e................e..##',
    '##......................##',
    '##..e................e..##',
    '##......................##',
    '###....................###',
    '#####....d......t....#####',
    '#######..h........########',
    '############C#############',
    '##########################',
  ],
  // The Judge's chambers. The clerk's drawer opens to a mark carried all the way here.
  c7: [
    '##############',
    '####......####',
    '###..o..o..###',
    '###........###',
    '###.t.....####',
    '###......g.h##',
    '####......####',
    '######F#######',
    '##############',
  ],
});

const PEATMAN = 'spawner.smd_peatman';
const k = (n: string): string => `fixture.bc_${n}`;

const SPECS: readonly RoomSpec[] = [
  {
    id: 'c1',
    col: 0,
    row: 0,
    ...M.size('c1'),
    keys: { g: k('gate_1'), n: k('board_steps'), s: k('brand_1'), e: 'pew' },
  },
  {
    id: 'c2',
    col: 1,
    row: 0,
    ...M.size('c2'),
    keys: { g: k('gate_2'), n: k('brand_2'), t: k('totem_2'), h: k('chest_writ'), k: PEATMAN },
  },
  {
    id: 'c3',
    col: 1,
    row: 1,
    ...M.size('c3'),
    keys: {
      g: k('gate_3'),
      t: k('totem_3'),
      k: PEATMAN,
      n: k('board_records'),
      r: 'fixture.rest_point',
      v: 'bookcase',
    },
  },
  {
    id: 'c4',
    col: 0,
    row: 1,
    ...M.size('c4'),
    keys: { g: k('gate_4'), n: k('brand_4'), h: k('chest_seal'), o: 'cage', k: PEATMAN },
  },
  {
    id: 'c5',
    col: 2,
    row: 1,
    ...M.size('c5'),
    keys: { g: k('gate_5'), n: k('brand_5'), t: k('totem_5'), h: k('chest_glove'), k: PEATMAN },
  },
  {
    id: 'c6',
    col: 2,
    row: 0,
    ...M.size('c6'),
    keys: {
      w: 'spawner.bc_peat_judge',
      d: k('dock'),
      t: k('totem_6'),
      h: k('chest_boss'),
      e: 'pew',
    },
  },
  {
    id: 'c7',
    col: 3,
    row: 0,
    ...M.size('c7'),
    keys: { g: k('drawer_gate'), t: k('totem_7'), h: k('chest_drawer'), o: 'desk' },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('c1', 'c2', 'A'), kind: 'open' },
  { ...M.join('c2', 'c3', 'B'), kind: 'open' },
  { ...M.join('c3', 'c4', 'D', 'E'), kind: 'open' },
  { ...M.join('c3', 'c5', 'E', 'D'), kind: 'open' },
  { ...M.join('c3', 'c6', 'C'), kind: 'open' },
  { ...M.join('c6', 'c7', 'F'), kind: 'open' },
];

/** The stone finger that sets the mark, and the totem that holds it. */
const brand = (name: string): FixtureDef =>
  lever(name, { markRole: 'brand', sprite: 'prop.court_brand', size: 12 });
const totem = (name: string): FixtureDef =>
  lever(name, { markRole: 'totem', sprite: 'prop.court_totem', size: 12 });
const markGate = (name: string): FixtureDef => gate(name, undefined, { markGate: true });
const find = (name: string, item: string, coin: number): FixtureDef =>
  chest(ID, name, { items: [{ item, qty: 1 }], coin });

const PARTS: FixtureDef[] = [
  ...['1', '2', '4', '5'].map((n) => brand(`bc_brand_${n}`)),
  ...['2', '3', '5', '6', '7'].map((n) => totem(`bc_totem_${n}`)),
  ...['1', '2', '3', '4', '5'].map((n) => markGate(`bc_gate_${n}`)),
  markGate('bc_drawer_gate'),
  reading('bc_board_steps', 'stone'),
  reading('bc_board_records', 'ledger'),
  find('bc_chest_writ', 'item.court_writ', 110),
  find('bc_chest_seal', 'item.court_seal', 110),
  find('bc_chest_glove', 'item.court_glove', 110),
  skilled('bc_dock', 'hexing', 50, { sprite: 'prop.court_dock' }),
  chest(ID, 'bc_chest_drawer', { items: [{ item: 'item.amber', qty: 3 }], coin: 280 }),
  chest(
    ID,
    'bc_chest_boss',
    {
      items: [
        { item: 'item.bog_iron_ingot', qty: 3 },
        { item: 'item.essence_tide_old', qty: 2 },
      ],
      coin: 380,
    },
    { needsFlag: 'cleared:boss.peat_judge' },
  ),
];

/** The Bog Court, its mouth the pediment sunk in the quaking bog. */
export function bogCourtAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'bc',
    origin: BOG_COURT_ORIGIN,
    theme: 'court',
    keys: {},
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('c1', 'X'),
      kind: 'fixture.bc_mouth',
      exitKind: 'fixture.bc_exit',
    },
    def: {
      skills: ['skill.hexing'],
      entrance: 'c1',
      boss: 'boss.peat_judge',
      region: 'sunken_mire',
      estMinutes: 35,
    },
    parts: PARTS,
  });
}
