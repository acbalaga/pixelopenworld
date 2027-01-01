/**
 * The Quiet Rows (POW-M9-03 part A, regions/05-sunken-mire section 8): long aisles under the straight
 * ruins that all look alike. Idea: patrols that never vary. Row Sentries walk the same steps in the
 * same time and see only ahead, so a round can be learned and slipped through. Twist: put out a lamp
 * and the round it lights changes. The rooms have no other light, and a lantern gives its bearer away.
 *
 * - The first aisles (teach): one round.
 * - The second aisles: two rounds that cross, and a lamp that moves one of them.
 * - The crossing: the hub. A side aisle opens only while all three lamps are out (return secret).
 * - The long stacks: three rounds, and the lever for the last door.
 * - The Sexton's aisles (boss): a stone figure that walks its round whatever happens. Stone in front:
 *   strike from behind. Without a fight: Stealth 50, one step behind it to its niche.
 *
 * Rooms sit from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { addRounds, type RoundPoint } from '../rounds';
import { chest, gate, lever, reading } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.quiet_rows';
export const QUIET_ROWS_ORIGIN = { x: 7 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The first aisles (teach): one Sentry, one round, and gaps to stand in while it goes by.
  r1: [
    '################',
    '######A#########',
    '######.#########',
    '##............##',
    '##.cccc.cccc..##',
    '##s...........##',
    '##.cccc.cccc..##',
    '##............##',
    '##.cccc.cccc..##',
    '##............##',
    '##.cccc.cccc..##',
    '##............##',
    '##.cccc.cccc..##',
    '##............##',
    '######....######',
    '######.Xl.######',
    '################',
  ],
  // Two rounds that cross, and a lamp. Put out, it sends one Sentry another way.
  r2: [
    '####################',
    '#########B##########',
    '#########.##########',
    '#########g##########',
    '##s..............v##',
    '##.ccccc.ccccc.cc.##',
    '##...............u##',
    '##.ccccc.ccccc.cc.##',
    '##................##',
    '##.ccccc.ccccc.cc.##',
    '##................##',
    '##.ccccc.ccccc.cc.##',
    '##................##',
    '##.ccccc.ccccc.cc.##',
    '##................##',
    '######........######',
    '######.l......######',
    '#########A##########',
    '####################',
  ],
  // The crossing: the hub, three lamps, and an aisle that is a wall while any of them burns.
  r3: [
    '#######################',
    '######h...#############',
    '######....#############',
    '#######q###############',
    '###s...............####',
    '###.cccccc..cccccc.####',
    '###................####',
    '#C..cccccc..cccccc.g.D#',
    '###................####',
    '###.cccccc..cccccc.####',
    '###.a......b.....e.####',
    '#####............######',
    '######...r..n...#######',
    '########......#########',
    '##########B############',
    '#######################',
  ],
  // The long stacks: three rounds, the lever in the far corner, the takings in the near one.
  r4: [
    '##################',
    '##v..s..........##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##u.............##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc..##',
    '##............w.C#',
    '##.cc.cc.cc.cc..##',
    '##.cc.cc.cc.cc.l##',
    '##h.............##',
    '##################',
  ],
  // The Sexton's aisles. It turns only at the corners the lamp shows it, and its niche is at the head of the room.
  r5: [
    '########################',
    '######.....mm.....######',
    '####................####',
    '###.w................###',
    '###...cccc....cccc...###',
    '###...cccc....cccc...###',
    '###n.................###',
    '###..................###',
    '##....................##',
    '#D.........l..........##',
    '##....................##',
    '###..................###',
    '###..................###',
    '###...cccc....cccc...###',
    '###...cccc....cccc...###',
    '###..................###',
    '####................####',
    '######....h.......######',
    '########################',
  ],
});

const k = (n: string): string => `fixture.qr_${n}`;
const dark = { dark: true } as const;

const SPECS: readonly RoomSpec[] = [
  {
    id: 'r1',
    col: 0,
    row: 0,
    ...M.size('r1'),
    keys: { s: 'spawner.sm_round_a', l: k('lamp_1'), c: '=tile.row_cabinet_0' },
    extra: dark,
  },
  {
    id: 'r2',
    col: 1,
    row: 0,
    ...M.size('r2'),
    keys: {
      g: k('gate_2'),
      v: k('lever_2'),
      l: k('lamp_2'),
      s: 'spawner.sm_round_b',
      u: 'spawner.sm_round_c',
      c: '=tile.row_cabinet_0',
    },
    extra: dark,
  },
  {
    id: 'r3',
    col: 1,
    row: 1,
    ...M.size('r3'),
    keys: {
      g: k('gate_3'),
      q: k('side_aisle'),
      h: k('chest_side'),
      a: k('lamp_3a'),
      b: k('lamp_3b'),
      e: k('lamp_3c'),
      n: k('board_crossing'),
      r: 'fixture.rest_point',
      s: 'spawner.sm_round_d',
      c: '=tile.row_cabinet_0',
    },
    extra: dark,
  },
  {
    id: 'r4',
    col: 0,
    row: 1,
    ...M.size('r4'),
    keys: {
      v: k('lever_4'),
      h: k('chest_stacks'),
      l: k('lamp_4'),
      s: 'spawner.sm_round_e',
      u: 'spawner.sm_round_f',
      w: 'spawner.sm_round_g',
      c: '=tile.row_cabinet_0',
    },
    extra: dark,
  },
  {
    id: 'r5',
    col: 2,
    row: 1,
    ...M.size('r5'),
    keys: {
      w: 'spawner.qr_sexton',
      l: k('lamp_5'),
      n: k('board_aisles'),
      h: k('chest_boss'),
      m: 'statue',
      c: '=tile.row_cabinet_0',
    },
    extra: dark,
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('r1', 'r2', 'A'), kind: 'open' },
  { ...M.join('r2', 'r3', 'B'), kind: 'open' },
  { ...M.join('r3', 'r4', 'C'), kind: 'open' },
  { ...M.join('r3', 'r5', 'D'), kind: 'open' },
];

/** A lamp on a hook: it burns at the start, lights its room, and can be put out and lit again. */
const aisleLamp = (name: string): FixtureDef =>
  lever(name, { sprite: 'prop.dg_lantern', litAtStart: true, glows: true });

const PARTS: FixtureDef[] = [
  ...['1', '2', '3a', '3b', '3c', '4', '5'].map((n) => aisleLamp(`qr_lamp_${n}`)),
  lever('qr_lever_2', { latch: true }),
  gate('qr_gate_2', 'qr_lever_2'),
  lever('qr_lever_4', { latch: true }),
  gate('qr_gate_3', 'qr_lever_4'),
  gate('qr_side_aisle', undefined, { allOff: [k('lamp_3a'), k('lamp_3b'), k('lamp_3c')] }),
  reading('qr_board_crossing', 'stone'),
  reading('qr_board_aisles', 'stone'),
  chest(ID, 'qr_chest_side', { items: [{ item: 'item.garnet', qty: 3 }], coin: 280 }),
  chest(ID, 'qr_chest_stacks', { items: [{ item: 'item.brass_fittings', qty: 4 }], coin: 140 }),
  chest(
    ID,
    'qr_chest_boss',
    {
      items: [
        { item: 'item.bog_iron_ingot', qty: 3 },
        { item: 'item.essence_stone_true', qty: 2 },
      ],
      coin: 360,
    },
    { needsFlag: 'cleared:boss.sexton' },
  ),
];

/** The Quiet Rows, its mouth the iron hatch in the straight ruins. */
export function quietRowsAt(mouth: { x: number; y: number }) {
  const built = defineDungeon({
    id: ID,
    prefix: 'qr',
    origin: QUIET_ROWS_ORIGIN,
    theme: 'rows',
    keys: {},
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('r1', 'X'),
      kind: 'fixture.qr_mouth',
      exitKind: 'fixture.qr_exit',
      more: LOOKS.opening,
    },
    def: {
      skills: ['skill.stealth'],
      entrance: 'r1',
      boss: 'boss.sexton',
      region: 'sunken_mire',
      estMinutes: 30,
    },
    parts: PARTS,
  });
  const walk = (room: string, ...pts: RoundPoint[]): RoundPoint[] =>
    pts.map(([x, y]) => {
      const t = built.regionTile(room, { x, y });
      return [t.x, t.y] as const;
    });
  addRounds([
    { id: 'round.a', path: walk('r1', [2, 5], [13, 5], [13, 9], [2, 9]) },
    {
      id: 'round.b',
      path: walk('r2', [2, 4], [14, 4], [14, 8], [2, 8]),
      alt: { lamp: k('lamp_2'), path: walk('r2', [2, 4], [8, 4], [8, 14], [2, 14]) },
    },
    { id: 'round.c', path: walk('r2', [17, 6], [17, 12], [8, 12], [8, 6]) },
    { id: 'round.d', path: walk('r3', [3, 4], [18, 4], [18, 8], [3, 8]) },
    { id: 'round.e', path: walk('r4', [5, 1], [11, 1], [11, 6], [5, 6]) },
    { id: 'round.f', path: walk('r4', [2, 6], [8, 6], [8, 11], [2, 11]) },
    {
      id: 'round.g',
      path: walk('r4', [14, 11], [14, 14], [5, 14], [5, 11]),
      alt: { lamp: k('lamp_4'), path: walk('r4', [14, 11], [14, 1], [15, 1], [15, 11]) },
    },
    {
      id: 'round.sexton',
      path: walk('r5', [4, 3], [19, 3], [19, 15], [4, 15]),
      alt: { lamp: k('lamp_5'), path: walk('r5', [4, 3], [12, 3], [12, 15], [4, 15]) },
    },
  ]);
  return built;
}
