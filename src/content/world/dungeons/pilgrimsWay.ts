/**
 * The Pilgrims' Way (POW-M9-05 part A, regions/06-frostspine section 8): old tunnels and bridges down
 * to the Crown, and the pass to it. Idea: carry a flame, from the first shrine to the last. It keeps you
 * warm and opens the doors, and wind and water put it out. Twist: some doors open only in the dark.
 *
 * - The first shrine (teach): a flame to take, and a door that wants to see it.
 * - The windy tunnel: gusts from the side, stones to stand behind, and bowls to leave the flame in.
 * - The cistern: the hub, with water to go round. A door for the flame, a door for the dark, and the
 *   way on barred twice.
 * - The dark gallery: only for whoever comes with nothing in their hands. A lever lifts one bar.
 * - The three bowls: light all of them across the wind, and the other bar lifts.
 * - The last shrine (regional boss): the Whitemane. It charges out of the snow, then it stamps the
 *   braziers out, then its roar brings the roof's snow down. Without a fight, the Vigil: five braziers
 *   kept burning a whole night (Survival 50), and the monks' night song at dawn (Performance 50).
 * - The far door: the old road goes on down from here. It is shut, and has been since the monks left it.
 * - The first pilgrim's cell (return secret): only by the old rope line, from outside. The night song
 *   is cut into its wall.
 *
 * Every room is cold (`chill`). Rooms sit from chunk row 14, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { FROST } from '../../balance/frost';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, flameBowl, gate, lever, reading, shrine, skilled, wind, windbreak } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.pilgrims_way';
/** The end of the way, two tiles below the gate to the Crown, in region tiles. */
export const ROAD_LANDING = { x: 72, y: 486 } as const;
export const PILGRIMS_WAY_ORIGIN = { x: 0, y: 14 * 32 } as const;
/** Knowing the monks' night song: from its carving here, or from whoever still sings it. */
export const NIGHT_SONG = 'song:night';

const COLD = 26;

const M = roomMaps({
  // The first shrine (teach).
  p1: [
    '################',
    '#######A########',
    '#######.########',
    '#######g########',
    '#####.....######',
    '####.......#####',
    '###..o...o..####',
    '###....s....####',
    '###.........####',
    '###..o...o..####',
    '####...n...#####',
    '###Y......######',
    '#######X########',
    '################',
  ],
  // The windy tunnel: two crosswinds, a stone in each, and a bowl after each.
  p2: [
    '################',
    '#######B########',
    '#####.....######',
    '#####..f..######',
    '#####.....######',
    '##v..........###',
    '##...........###',
    '##....b......###',
    '##...........###',
    '##...........###',
    '#####.....######',
    '#####e....######',
    '#####.....######',
    '##u..........###',
    '##...........###',
    '##......b....###',
    '##...........###',
    '##...........###',
    '#####.....######',
    '#####..k..######',
    '#####.....######',
    '#######A########',
    '################',
  ],
  // The cistern: water in the middle of it, and stones to go round by.
  p3: [
    '########################',
    '###########C############',
    '###########.############',
    '###########t############',
    '###########u############',
    '#####........f.....#####',
    '###..~~~~~~.~~~~~~..####',
    '###..~~~~~~.~~~~~~..####',
    '####.:::::..::::::...###',
    '#D.d.:::::..::::::..e.E#',
    '####.:::::..::::::...###',
    '###..~~~~~~.~~~~~~..####',
    '###..~~~~~~.~~~~~~..####',
    '#####..j..r..n..j..#####',
    '########........########',
    '###########B############',
    '########################',
  ],
  // The dark gallery: pilgrims who sat down to rest.
  p4: [
    '####################',
    '##o..o..o.######v.##',
    '##.........###....##',
    '##...k............##',
    '##.........###..k.##',
    '##o..o..o.####...###',
    '##.......######.####',
    '###..............D##',
    '####################',
  ],
  // The three bowls: the wind crosses between each and the next.
  p5: [
    '####################',
    '####....q....#######',
    '####.........#######',
    '##u................#',
    '##......b..........#',
    '##.................#',
    '####.........#######',
    '#E.....s...k..######',
    '####.........#######',
    '##v................#',
    '##...........b.....#',
    '##.................#',
    '####...p.....#######',
    '####........h#######',
    '####################',
  ],
  // The last shrine: five braziers, the stone where the song was sung, and what sleeps past them.
  p6: [
    '############################',
    '#############F##############',
    '#############.##############',
    '#############x##############',
    '#######..............#######',
    '#####..................#####',
    '###..........1...........###',
    '##........................##',
    '##........................##',
    '##...2................3...##',
    '##........................##',
    '##...........w............##',
    '##........................##',
    '##........................##',
    '##........................##',
    '##....4..............5....##',
    '###......................###',
    '####........m...........####',
    '######.................#####',
    '########..s....n.h..########',
    '#############C##############',
    '############################',
  ],
  // The far door.
  p7: [
    '##############',
    '######d#######',
    '####..u...####',
    '###........###',
    '###.o....o.###',
    '###........###',
    '####.n....####',
    '####.....Y####',
    '######F#######',
    '##############',
  ],
  // The first pilgrim's cell: one bed, one lamp, and a wall with a song cut into it.
  p8: [
    '##########',
    '###.n.####',
    '##.....###',
    '##b..h.###',
    '###....###',
    '####K#####',
    '##########',
  ],
});

const k = (n: string): string => `fixture.pw_${n}`;
const PILGRIM = 'spawner.fsd_frozen_pilgrim';

const SPECS: readonly RoomSpec[] = [
  {
    id: 'p1',
    col: 0,
    row: 0,
    ...M.size('p1'),
    keys: { s: k('shrine_first'), g: k('gate_first'), n: k('board_first'), o: 'statue' },
    extra: { chill: COLD },
  },
  {
    id: 'p2',
    col: 1,
    row: 0,
    ...M.size('p2'),
    keys: {
      u: k('wind_a'),
      v: k('wind_b'),
      b: k('stone'),
      e: k('bowl_a'),
      f: k('bowl_b'),
      k: 'spawner.fsd_ice_sprite',
    },
    extra: { chill: COLD },
  },
  {
    id: 'p3',
    col: 2,
    row: 0,
    ...M.size('p3'),
    keys: {
      t: k('bar_a'),
      u: k('bar_b'),
      d: k('dark_gate'),
      e: k('flame_gate'),
      f: k('bowl_c'),
      n: k('board_cistern'),
      r: 'fixture.rest_point',
      j: 'spawner.fsd_ice_sprite',
      ':': 'wade@',
    },
    extra: { chill: COLD },
  },
  {
    id: 'p4',
    col: 3,
    row: 0,
    ...M.size('p4'),
    keys: { v: k('lever_dark'), o: 'pew', k: PILGRIM },
    extra: { chill: COLD, dark: true },
  },
  {
    id: 'p5',
    col: 0,
    row: 1,
    ...M.size('p5'),
    keys: {
      q: k('bowl_1'),
      p: k('bowl_2'),
      s: k('bowl_3'),
      u: k('wind_c'),
      v: k('wind_d'),
      b: k('stone'),
      h: k('chest_bowls'),
      k: PILGRIM,
    },
    extra: { chill: COLD },
  },
  {
    id: 'p6',
    col: 1,
    row: 1,
    ...M.size('p6'),
    keys: {
      '1': k('fire_1'),
      '2': k('fire_2'),
      '3': k('fire_3'),
      '4': k('fire_4'),
      '5': k('fire_5'),
      s: k('shrine_last'),
      m: k('song_stone'),
      n: k('board_last'),
      w: 'spawner.pw_whitemane',
      h: k('chest_boss'),
      x: k('road_gate'),
    },
    extra: { chill: COLD * 2 },
  },
  {
    id: 'p7',
    col: 2,
    row: 1,
    ...M.size('p7'),
    keys: { d: '=tile.pilgrim_gate', n: k('board_road'), o: 'brazier', u: k('top') },
  },
  {
    id: 'p8',
    col: 3,
    row: 1,
    ...M.size('p8'),
    keys: { n: k('song_wall'), b: 'bunk', h: k('chest_cell') },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('p1', 'p2', 'A'), kind: 'open' },
  { ...M.join('p2', 'p3', 'B'), kind: 'open' },
  { ...M.join('p3', 'p4', 'D'), kind: 'open' },
  { ...M.join('p3', 'p5', 'E'), kind: 'open' },
  { ...M.join('p3', 'p6', 'C'), kind: 'open' },
  { ...M.join('p6', 'p7', 'F'), kind: 'open' },
  { ...M.join('p7', 'p1', 'Y'), kind: 'shortcut' },
];

const FIRES = ['1', '2', '3', '4', '5'] as const;

const PARTS: FixtureDef[] = [
  shrine('pw_shrine_first'),
  shrine('pw_shrine_last'),
  gate('pw_gate_first', undefined, { flameGate: 'carried' }),
  gate('pw_flame_gate', undefined, { flameGate: 'carried' }),
  gate('pw_dark_gate', undefined, { flameGate: 'dark' }),
  wind('pw_wind_a', { dir: 2, w: 11, h: 5 }),
  wind('pw_wind_b', { dir: 2, w: 11, h: 5, phase: 90 }),
  wind('pw_wind_c', { dir: 2, w: 17, h: 3 }),
  wind('pw_wind_d', { dir: 2, w: 17, h: 3, phase: 90 }),
  windbreak('pw_stone'),
  ...['a', 'b', 'c', '1', '2', '3'].map((n) => flameBowl(`pw_bowl_${n}`)),
  lever('pw_lever_dark', { latch: true }),
  gate('pw_bar_a', 'pw_lever_dark'),
  gate('pw_bar_b', undefined, { allOn: [k('bowl_1'), k('bowl_2'), k('bowl_3')] }),
  ...FIRES.map((n) => flameBowl(`pw_fire_${n}`, { runs: FROST.brazierTicks })),
  skilled('pw_song_stone', 'performance', 50, {
    sprite: 'prop.fs_song_stone',
    needsFlag: NIGHT_SONG,
    dungeon: ID,
    perVisit: true,
  }),
  gate('pw_road_gate', undefined, { flagGate: 'cleared:boss.whitemane' }),
  reading('pw_board_first', 'stone'),
  reading('pw_board_cistern', 'stone'),
  reading('pw_board_last', 'stone'),
  // The gate at the end of the way, and the Crown's own side of it (POW-M9-08).
  {
    kind: k('top'),
    type: 'portal',
    cross: { region: 'crown', x: 377, y: 144 },
  },
  {
    kind: 'fixture.cross_pilgrims_way_crown',
    type: 'portal',
    cross: { region: 'frostspine', ...ROAD_LANDING },
  },
  reading('pw_board_road', 'stone'),
  {
    kind: k('song_wall'),
    type: 'chest',
    dungeon: ID,
    sprite: 'prop.fs_song_wall',
    size: 14,
    loot: { items: [] },
    setsFlag: NIGHT_SONG,
  },
  chest(ID, 'pw_chest_bowls', { items: [{ item: 'item.warming_tonic', qty: 2 }], coin: 170 }),
  chest(ID, 'pw_chest_cell', { items: [{ item: 'item.moonstone', qty: 3 }], coin: 380 }),
  chest(
    ID,
    'pw_chest_boss',
    {
      items: [
        { item: 'item.froststeel_ingot', qty: 5 },
        { item: 'item.essence_tide_high', qty: 3 },
      ],
      coin: 580,
    },
    { needsFlag: 'cleared:boss.whitemane' },
  ),
];

/** The Pilgrims' Way: its mouth the pass gate, and its back door the old rope line. */
export function pilgrimsWayAt(
  mouth: { x: number; y: number },
  out: { rope: { x: number; y: number } },
) {
  return defineDungeon({
    id: ID,
    prefix: 'pw',
    origin: PILGRIMS_WAY_ORIGIN,
    theme: 'pilgrims',
    keys: {},
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('p1', 'X'),
      kind: 'fixture.pw_mouth',
      exitKind: 'fixture.pw_exit',
    },
    def: {
      skills: [],
      entrance: 'p1',
      boss: 'boss.whitemane',
      region: 'frostspine',
      estMinutes: 50,
    },
    doors: [
      {
        room: 'p8',
        tile: M.at('p8', 'K'),
        at: out.rope,
        kind: 'fixture.pw_rope',
        outKind: 'fixture.pw_rope_out',
      },
    ],
    parts: PARTS,
  });
}
