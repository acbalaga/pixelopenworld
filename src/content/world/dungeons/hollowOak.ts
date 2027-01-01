/**
 * The Hollow Oak (regions/02-whisperwood section 8): up the inside of a great tree, ring by ring.
 * The idea is height and aim: bridges and ladders hang on targets across the drop, and the bolt
 * throwers the Wardens left reach them for anyone without a bow, once their line is clear. A fall
 * drops one floor, never more. Boss: the Canopy Talon, grounded by shooting its perch posts.
 *
 *   h1 --- h2 --- h3 --- h4 (boss)
 *    \       \___/ (a fall)  |
 *     \______ h5 ____________/ (down the trunk, Athletics 25)
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { block, chest, gate, target, thrower } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.hollow_oak';
export const HOLLOW_OAK_ORIGIN = { x: 7 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The foot of the trunk, round the heartwood.
  h1: [
    '#############',
    '#####.A.#####',
    '###.......###',
    '##.k.....k.##',
    '#...........#',
    '#....###....#',
    '#Z...###....#',
    '#....###....#',
    '#...........#',
    '##..s....s.##',
    '###.......###',
    '#####.X.#####',
    '#############',
  ],
  // The first ring: the bridge is up, the target is over the drop, and a log lies in the line.
  h2: [
    '#############',
    '##.B.####F###',
    '##...###...##',
    '#.........T.#',
    '#...k.......#',
    '#...........#',
    '#_____._____#',
    '#_____._____#',
    '#_____g_____#',
    '#...........#',
    '#....k....n.#',
    '#.........m.#',
    '##.........##',
    '##.s.....z.##',
    '###.......###',
    '#####.A.#####',
    '#############',
  ],
  // The second ring: one target opens the shutter in front of the other.
  h3: [
    '#############',
    '#####.C.#####',
    '##.........##',
    '#....k......#',
    '#...........#',
    '##.........##',
    '######g######',
    '######.######',
    '#...........#',
    '#m....n....u#',
    '#...........#',
    '#.____.___..#',
    '#T____v___.w#',
    '#.____.___..#',
    '##.........##',
    '##.z.....r.##',
    '###F##B######',
    '#############',
  ],
  // The crown, open to the sky but for the leaves. The hole at its heart goes all the way down.
  h4: [
    '#################',
    '########D########',
    '####.###j###.####',
    '###...........###',
    '##..p.......p..##',
    '#...............#',
    '#q..............#',
    '#...............#',
    '#.......e.......#',
    '#...............#',
    '#..............q#',
    '#...............#',
    '#...............#',
    '##q..........h.##',
    '###...........###',
    '#######.C.#######',
    '#################',
  ],
  // The heartwood, warm and gold.
  h5: [
    '#########',
    '###.D.###',
    '##.....##',
    '#.......#',
    '#g..h..g#',
    '#......t#',
    '#Z......#',
    '##.....##',
    '#########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  {
    id: 'h1',
    col: 0,
    row: 0,
    ...M.size('h1'),
    keys: { k: 'spawner.wdg_rootling' },
    extra: { start: { x: 6, y: 9 } },
  },
  {
    id: 'h2',
    col: 1,
    row: 0,
    ...M.size('h2'),
    keys: {
      T: 'fixture.ho_target_a',
      g: 'fixture.ho_bridge_a',
      n: 'fixture.ho_log_a',
      m: 'fixture.ho_thrower_a',
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 'h3',
    col: 2,
    row: 0,
    ...M.size('h3'),
    keys: {
      T: 'fixture.ho_target_b',
      u: 'fixture.ho_target_c',
      v: 'fixture.ho_shutter',
      g: 'fixture.ho_ladder_b',
      n: 'fixture.ho_log_b',
      m: 'fixture.ho_thrower_b',
      w: 'fixture.ho_thrower_c',
      z: 'fixture.reset_post',
    },
    extra: { reset: true },
  },
  {
    id: 'h4',
    col: 1,
    row: 1,
    ...M.size('h4'),
    keys: {
      e: 'spawner.ho_talon',
      p: 'fixture.ho_perch',
      j: 'fixture.ho_lip',
      h: 'fixture.ho_chest_boss',
    },
  },
  {
    id: 'h5',
    col: 2,
    row: 1,
    ...M.size('h5'),
    keys: {
      g: 'biglamp',
      h: 'fixture.ho_chest_heart',
      // Old writing (WW-F08).
      t: 'fixture.lore_ww_f08',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('h1', 'h2', 'A'), kind: 'open' },
  { ...M.join('h2', 'h3', 'B'), kind: 'open' },
  // A fall from the second ring drops one floor, never more, and lands past the bridge.
  { ...M.join('h3', 'h2', 'F'), kind: 'oneWay' },
  { ...M.join('h3', 'h4', 'C'), kind: 'open' },
  // Down the trunk's centre from the crown, with Athletics (or Gale's slow fall).
  { ...M.join('h4', 'h5', 'D'), kind: 'oneWay', skill: 'skill.athletics' },
  // A door at the foot of the heartwood, out to the base.
  { ...M.join('h5', 'h1', 'Z'), kind: 'shortcut' },
];

export const hollowOakAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'ho',
    origin: HOLLOW_OAK_ORIGIN,
    theme: 'hollowoak',
    keys: { k: 'spawner.wdg_hollow_owl', s: 'stump', q: 'nest', r: 'fixture.rest_point' },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('h1', 'X'),
      kind: 'fixture.ho_mouth',
      exitKind: 'fixture.ho_exit',
      more: LOOKS.opening,
    },
    def: {
      // Targets answer to any shot, arrow or bolt. The heartwood drop is Athletics.
      skills: ['skill.archery', 'skill.athletics'],
      entrance: 'h1',
      boss: 'boss.canopy_talon',
      region: 'whisperwood',
      estMinutes: 30,
    },
    parts: [
      target('ho_target_a'),
      target('ho_target_b'),
      target('ho_target_c'),
      thrower('ho_thrower_a', 0),
      thrower('ho_thrower_b', 2),
      thrower('ho_thrower_c', 6),
      block('ho_log_a', `${ID}.h2`, 'ho_bridge_a'),
      block('ho_log_b', `${ID}.h3`, 'ho_shutter'),
      gate('ho_bridge_a', 'ho_target_a'),
      gate('ho_shutter', 'ho_target_c'),
      gate('ho_ladder_b', 'ho_target_b'),
      {
        kind: 'fixture.ho_perch',
        type: 'breakable',
        sprite: 'prop.perch',
        size: 14,
        breaksBy: ['shot'],
      },
      {
        kind: 'fixture.ho_lip',
        type: 'ledge',
        sprite: 'prop.dg_ledge',
        size: 12,
        climb: { skill: 'skill.athletics', points: 25, stamina: 30 },
      },
      chest(
        ID,
        'ho_chest_boss',
        {
          items: [
            { item: 'item.crow_feather', qty: 4 },
            { item: 'item.essence_gale', qty: 2 },
          ],
          coin: 160,
        },
        { needsFlag: 'cleared:boss.canopy_talon' },
      ),
      chest(ID, 'ho_chest_heart', { items: [{ item: 'item.essence_gale', qty: 3 }], coin: 120 }),
    ],
  });
