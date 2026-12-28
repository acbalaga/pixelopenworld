/**
 * The Cellars (POW-M9-09, regions/09-the-undercroft): the first depth, tier 3. Other people's back stairs
 * all come down to one road, the Underway, which goes round under the whole Continent. Idea: lamps. Light
 * one and it stays lit, and what lives in the dark keeps out of its ring.
 *
 * - Sixteen rooms in a ring. Every other one has a land's stair in it, and a door that is shut.
 * - The lamplighter's store, inside the ring: it opens to whoever has the whole road alight.
 * - The bottle cellar and the cats' cellar, inside it too.
 * - The lift, and the stair down to the Taproots.
 */
import { ROAD_FLAG, UNDERCROFT_STAIRS } from '../undercroftStairs';
import type { FixtureDef } from '../fixtures';
import { doorKind } from '../../lore/theory';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { chest, gate, reading } from './parts';
import { SHAFT_FIXTURES } from './shaftHall';
import type { DungeonEdge } from './types';
import { cageAt, fill, hangingLamp, left, liftParts, strongbox, tucked } from './undercroftParts';

const ID = 'dungeon.uc_cellars';
export const CELLARS_ORIGIN = { x: 0, y: 0 } as const;

const M = roomMaps({
  // The Frostspine corner.
  u1: fill([
    '##########################',
    '#######..S..##############',
    '####d...........##########',
    '####..O.......O....#######',
    '###..................#####',
    '###..b...........b....####',
    '###......l.............A##',
    '###....................###',
    '###..b...........b...#####',
    '####..O.......O....#######',
    '######............########',
    '#########..T..############',
    '##########################',
  ]),
  u2: fill([
    '########################',
    '###......####......#####',
    '##..q..q..##..h..h...###',
    '#A...................B##',
    '##....k.......l......###',
    '##..q..q..##..h..h...###',
    '###......####......#####',
    '#####..#####...#########',
    '######Q#################',
    '########################',
  ]),
  // Under the Crown.
  u3: fill([
    '##########################',
    '###########.S.############',
    '#######...........########',
    '#####d..O.......O..#######',
    '####..................####',
    '#B.........w...........C##',
    '####.........l........####',
    '#####...O.......O..#######',
    '#######...........########',
    '#########.......##########',
    '##########################',
  ]),
  u4: fill([
    '######################',
    '####....######...#####',
    '###..b...####..b..####',
    '#C........##.......E##',
    '###..~~~......k...####',
    '###..~~~~..l......####',
    '###...~~~.....b..#####',
    '####......##....######',
    '######...####..#######',
    '######################',
  ]),
  // The Glass Desert corner.
  u5: fill([
    '########################',
    '##########.S.###########',
    '######d..........#######',
    '####..O........O...#####',
    '###.................####',
    '#E..................####',
    '###......l..........####',
    '###..u.........u....####',
    '####..O........O...#####',
    '######..........########',
    '#########.F.############',
    '########################',
  ]),
  u6: fill([
    '################',
    '######.F.#######',
    '#####.....######',
    '###..h...h..####',
    '###..h...h..####',
    '###.........####',
    '####...l...#####',
    '#####.....######',
    '####.......#####',
    '#U..........####',
    '####...k...#####',
    '###..h...h..####',
    '###..h...h..####',
    '#####.....######',
    '######.G.#######',
    '################',
  ]),
  // Under Sunken Mire.
  u7: fill([
    '##################',
    '########.G.#######',
    '######.......#####',
    '####d..O...O..####',
    '###............###',
    '###....w.......###',
    '###.........l..S##',
    '###............###',
    '####...O...O..####',
    '######.......#####',
    '########.H.#######',
    '##################',
  ]),
  u8: fill([
    '##############',
    '#####.H.######',
    '####.....#####',
    '###..q.q..####',
    '###.......####',
    '###..q.q..####',
    '####..k..#####',
    '#####.l.######',
    '####.....#####',
    '###..b.b..####',
    '###.......####',
    '###..b.b..####',
    '####.....#####',
    '#####.I.######',
    '##############',
  ]),
  // The Whisperwood corner.
  u9: fill([
    '########################',
    '#############.I.########',
    '#######...........######',
    '#####d..O.......O..#####',
    '####................####',
    '#J...........l......####',
    '####................####',
    '#####..O........O..#####',
    '#######............S####',
    '#########.......########',
    '########################',
  ]),
  // The stair down.
  u10: fill([
    '########################',
    '####.....######....#####',
    '###...Z....###..c...####',
    '###.........#........###',
    '#K..................J###',
    '###.....l.......k....###',
    '###..c......#...c...####',
    '####.....######....#####',
    '########################',
  ]),
  // Under Hearthford.
  u11: fill([
    '##########################',
    '############.S.###########',
    '########...........#######',
    '######d..O.......O..######',
    '####..................####',
    '#L.......l....w........K##',
    '####..................####',
    '######...O.......O..######',
    '########..t..n..t..#######',
    '##########.......#########',
    '##########################',
  ]),
  // The lift.
  u12: fill([
    '#######################',
    '#####V########X########',
    '####...#######.########',
    '####....######g########',
    '###..............v.####',
    '#M...................L#',
    '###.....l...........###',
    '####..b....####..b.####',
    '######....######..#####',
    '#######################',
  ]),
  // The Saltreach corner.
  u13: fill([
    '########################',
    '#########.N.############',
    '######..........########',
    '#####d..O......O..######',
    '####...............#####',
    '####......l.........M###',
    '####...............#####',
    '##S...b......b....######',
    '######..O......O.#######',
    '########.......#########',
    '########################',
  ]),
  u14: fill([
    '##############',
    '######P#######',
    '#####...######',
    '###..s.s..####',
    '###.......####',
    '####..k..#####',
    '#####...######',
    '#####.l.######',
    '####.....#####',
    '###..s.s..####',
    '###.......####',
    '####.....#####',
    '######N#######',
    '##############',
  ]),
  // Under Ironvale.
  u15: fill([
    '##################',
    '#######.R.########',
    '#####.......######',
    '####d.O...O..#####',
    '###............###',
    '##S....l.......###',
    '###............###',
    '####..O...O..#####',
    '#####.......######',
    '#######.P.########',
    '##################',
  ]),
  u16: fill([
    '##############',
    '######T#######',
    '####.....#####',
    '###..b.b..####',
    '###.......####',
    '####..l..#####',
    '#####...######',
    '####..k..#####',
    '###.......####',
    '###..b.b..####',
    '####.....#####',
    '######R#######',
    '##############',
  ]),
  // The lamplighter's store.
  c1: fill([
    '################',
    '#######Q########',
    '######...#######',
    '####.......#####',
    '###..h...h..####',
    '###.n.......####',
    '####.l.....#####',
    '#######g########',
    '######...#######',
    '#####..p..######',
    '######...#######',
    '################',
  ]),
  // The bottle cellar.
  c2: fill([
    '################',
    '####......######',
    '###..q..q...####',
    '###..........###',
    '###...l.......U#',
    '###..........###',
    '###..q..q...####',
    '####..m...######',
    '################',
  ]),
  // The cats' cellar.
  c3: fill([
    '##############',
    '####.....#####',
    '###..s.s..####',
    '###.......####',
    '###..y.y..####',
    '###....l..####',
    '####.....#####',
    '######V#######',
    '##############',
  ]),
});

const k = (n: string): string => `fixture.uc1_${n}`;

/** The rooms of the road, round from the Frostspine corner by the Crown, and their cell on the ring. */
const RING = [
  ['u1', 0, 0],
  ['u2', 1, 0],
  ['u3', 2, 0],
  ['u4', 3, 0],
  ['u5', 4, 0],
  ['u6', 4, 1],
  ['u7', 4, 2],
  ['u8', 4, 3],
  ['u9', 4, 4],
  ['u10', 3, 4],
  ['u11', 2, 4],
  ['u12', 1, 4],
  ['u13', 0, 4],
  ['u14', 0, 3],
  ['u15', 0, 2],
  ['u16', 0, 1],
] as const;
export const UNDERWAY_ROOMS: readonly string[] = RING.map(([id]) => id);

export const UNDERWAY_LAMPS: readonly string[] = UNDERWAY_ROOMS.map((r) => k(`lamp_${r}`));

const FURNITURE: RoomKeys = {
  b: 'barrel',
  q: 'casks',
  h: 'shelf',
  c: 'crates',
  s: 'sacks',
  t: 'table',
  u: 'urn',
  w: 'fixture.waystone',
};
/** What lives between the lamps: shriekers of the caves, and rats, which are only rats. */
const DWELLS: Readonly<Record<string, string>> = {
  u2: 'spawner.ucd_cellar_rat',
  u4: 'spawner.ucd_vault_shrieker',
  u6: 'spawner.ucd_vault_shrieker',
  u8: 'spawner.ucd_vault_shrieker',
  u10: 'spawner.ucd_cellar_rat',
  u14: 'spawner.ucd_cellar_rat',
  u16: 'spawner.ucd_vault_shrieker',
};

/** Which of the eight shut doors stands under each land (POW-M10-07). */
const DOOR_OF: Readonly<Record<string, number>> = {
  dawnmeadow: 1,
  ironvale: 2,
  saltreach: 3,
  frostspine: 4,
  sunken_mire: 5,
  glass_desert: 6,
  crown: 7,
  whisperwood: 8,
};
const regionOf = (room: string): string =>
  UNDERCROFT_STAIRS.find((x) => x.room === room)?.region ?? '';
const stairKind = (room: string): string | undefined => {
  const s = UNDERCROFT_STAIRS.find((x) => x.room === room);
  return s ? `fixture.cross_uc_${s.region}_undercroft` : undefined;
};

const room = (id: string, col: number, row: number, keys: RoomKeys = {}): RoomSpec => {
  const up = stairKind(id);
  return {
    id,
    col,
    row,
    ...M.size(id as 'u1'),
    keys: {
      l: k(`lamp_${id}`),
      ...(DWELLS[id] ? { k: DWELLS[id] } : {}),
      ...(up ? { S: up, d: doorKind(DOOR_OF[regionOf(id)]!) } : {}),
      ...keys,
    },
    extra: { dark: true },
  };
};

const SPECS: readonly RoomSpec[] = [
  ...RING.map(([id, col, row]) =>
    room(
      id,
      col,
      row,
      id === 'u12'
        ? { g: k('lift_gate'), v: k('lift_wheel') }
        : id === 'u11'
          ? { n: k('board_road') }
          : {},
    ),
  ),
  room('c1', 1, 1, { g: k('store_gate'), p: k('chest_store'), n: k('board_store') }),
  {
    ...room('c2', 3, 1, { m: 'fixture.uc_secret_bottles' }),
    objects: [{ ...left(M.at('c2', 'm')), kind: 'fixture.uc_secret_bottles_vigil' }],
  },
  {
    ...room('c3', 1, 3, { y: 'spawner.ucd_cellar_cat' }),
    objects: [{ x: 4, y: 5, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  ...(
    [
      ['u1', 'u2', 'A'],
      ['u2', 'u3', 'B'],
      ['u3', 'u4', 'C'],
      ['u4', 'u5', 'E'],
      ['u5', 'u6', 'F'],
      ['u6', 'u7', 'G'],
      ['u7', 'u8', 'H'],
      ['u8', 'u9', 'I'],
      ['u9', 'u10', 'J'],
      ['u10', 'u11', 'K'],
      ['u11', 'u12', 'L'],
      ['u12', 'u13', 'M'],
      ['u13', 'u14', 'N'],
      ['u14', 'u15', 'P'],
      ['u15', 'u16', 'R'],
      ['u16', 'u1', 'T'],
      ['u2', 'c1', 'Q'],
      ['u6', 'c2', 'U'],
      ['u12', 'c3', 'V'],
    ] as const
  ).map(([a, b, m]) => ({ ...M.join(a, b, m), kind: 'open' as const })),
];

const PARTS: FixtureDef[] = [
  ...SHAFT_FIXTURES,
  // The road's lamps are the easiest in the Undercroft, and hold the dark off farthest.
  ...UNDERWAY_ROOMS.map((r) =>
    // Somebody left the one under Hearthford burning.
    hangingLamp(`uc1_lamp_${r}`, 12, r === 'u11' ? { litAtStart: true } : {}),
  ),
  ...['c1', 'c2', 'c3'].map((r) => hangingLamp(`uc1_lamp_${r}`)),
  strongbox(ID, 1, 35, { items: [{ item: 'item.cobalt_ingot', qty: 2 }], coin: 220 }),
  ...liftParts(1),
  gate('uc1_store_gate', undefined, { flagGate: ROAD_FLAG }),
  chest(ID, 'uc1_chest_store', {
    items: [{ item: 'item.cellar_lantern', qty: 1 }],
    coin: 180,
  }),
  ...tucked(
    ID,
    'bottles',
    { items: [{ item: 'item.essence_ember_deep', qty: 2 }], coin: 260 },
    { skill: 'skill.alchemy', points: 35 },
  ),
  reading('uc1_board_road', 'board'),
  reading('uc1_board_store', 'board'),
  // The lands' stairs, on this side of them.
  ...UNDERCROFT_STAIRS.map((s): FixtureDef => ({
    kind: `fixture.cross_uc_${s.region}_undercroft`,
    type: 'portal',
    sprite: 'prop.uc_stair_up',
    cross: { region: s.region, ...s.land },
  })),
];

/** The Cellars. Their mouth is their own lift, in the shaft hall: the eight stairs come straight down to the road. */
export const CELLARS = defineDungeon({
  id: ID,
  prefix: 'uc1',
  origin: CELLARS_ORIGIN,
  theme: 'uc1',
  keys: FURNITURE,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: cageAt(1),
    exit: M.at('u12', 'X'),
    kind: 'fixture.uc1_cage',
    exitKind: 'fixture.uc1_lift',
  },
  def: { skills: [], entrance: 'u12', region: 'undercroft', estMinutes: 45 },
  parts: PARTS,
});

/** Where the next depth's stair goes down, in region tiles. */
export const CELLARS_STAIR = CELLARS.regionTile('u10', M.at('u10', 'Z'));
/** The tile each land's stair stands on, in region tiles. */
export const stairTile = (room: string): { x: number; y: number } =>
  CELLARS.regionTile(room, M.at(room as 'u1', 'S'));
/** The Underway's Waystones. */
export const cellarsStone = (room: 'u3' | 'u7' | 'u11'): { x: number; y: number } =>
  CELLARS.regionTile(room, M.at(room, 'w'));

/** The region tile of each shut door, by its number. */
export const SHUT_DOOR_TILES: Readonly<Record<number, { x: number; y: number }>> =
  Object.fromEntries(
    UNDERCROFT_STAIRS.map(({ region, room: r }) => [
      DOOR_OF[region]!,
      CELLARS.regionTile(r, M.at(r as 'u1', 'd')),
    ]),
  );
