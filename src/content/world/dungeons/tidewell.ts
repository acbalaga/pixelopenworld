/**
 * The Tidewell (regions/03-saltreach section 8): sea caves under the lighthouse. The idea is the
 * tide clock. Its rooms flood and drain with the tide (the bands below, and the swim rules of
 * POW-M8-05). Some ways are shut while the water is up, one is open only while it is up, and the
 * deepest grotto only while `isLowestTide` holds. The old keeper's sluice holds the water where it
 * stands for one turn, once a visit. The bell cave can be reached at any tide, dry or swum, so
 * nobody has to wait for the clock. Boss: the Sea Hag's Crab, faster in water.
 *
 *   t1 --- t2 --- t3 --- t4 (the sump) --- t5 (at high water)
 *                  |  \   |
 *   t7 (lowest) ___/   \_ t6 (boss) --> t1
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, lever, reading } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.tidewell';
export const TIDEWELL_ORIGIN = { x: 0, y: 12 * 32 } as const;

/** The wet rooms and the tide band of each: a tile floods while the tide is at least band * 10. */
export const TIDEWELL_BANDS: Readonly<Record<string, number>> = { t2: 6, t4: 4, t5: 6, t6: 5 };

const ROWS: readonly [number, number] = [TIDEWELL_ORIGIN.y, TIDEWELL_ORIGIN.y + 2 * 32];

const M = roomMaps({
  // The foot of the well shaft, with the keepers' stores still stacked round it.
  t1: [
    '#############',
    '#####.X.#####',
    '###.......###',
    '##.b....u..##',
    '#..b......u.#',
    '#....___....#',
    '#.k..___..k.#',
    '#....___....#',
    '#Z.........w#',
    '##...r.....##',
    '###.......###',
    '#####.A.#####',
    '#############',
  ],
  // The upper cave: coral to the knees, and the keeper's sluice on its far wall.
  t2: [
    '#############',
    '#####.A.#####',
    '##.........##',
    '#..u.....c..#',
    '#.....k.....#',
    '#~~~.....~~~#',
    '#~~~~...~~~~#',
    '#~~~.....~~~#',
    '#..c..g..u..#',
    '#...........#',
    '##.s.....t.##',
    '#....a......#',
    '###.......###',
    '#####.B.#####',
    '#############',
  ],
  // The dry gallery, with three ways down and each on its own clock.
  t3: [
    '#############',
    '#####.B.#####',
    '##.........##',
    '#...h....##.#',
    '#........#.H#',
    '#..O...O.n..#',
    '#.r......####',
    '#.....e.....#',
    '#...........#',
    '##.........##',
    '###.######m##',
    '##...####...#',
    '##.D.####.E.#',
    '#############',
  ],
  // The sump: wet most of the time. The way east stands above the low water.
  t4: [
    '#############',
    '##.D.########',
    '##...~~~~~###',
    '#...~~~~~~~##',
    '#.l..~~~~~..#',
    '#.....~~~..u#',
    '##..u...a..##',
    '#........####',
    '#..c.....p.G#',
    '#........####',
    '##.....u...##',
    '#..x........#',
    '####..F..####',
    '#############',
  ],
  // The drowned vault.
  t5: [
    '#########',
    '##..x..##',
    '#.O...O.#',
    '#.......#',
    '#G..l...#',
    '#.O...O.#',
    '##....c##',
    '#########',
  ],
  // The bell cave: open sand at low tide, water at high.
  t6: [
    '#################',
    '####E.......F####',
    '###...........###',
    '##..u.......c..##',
    '#...............#',
    '#c..............#',
    '#...............#',
    '#...............#',
    '#.......e.......#',
    '#...............#',
    '#...............#',
    '#..............u#',
    '#...............#',
    '##..c.......u..##',
    '###....x......###',
    '####....Z....####',
    '#################',
  ],
  // The deepest grotto.
  t7: [
    '#########',
    '###...###',
    '##..x..##',
    '#.c...c.#',
    '#H.....t#',
    '#.u...u.#',
    '##.....##',
    '#########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  {
    id: 't1',
    col: 0,
    row: 0,
    ...M.size('t1'),
    keys: { b: 'barrel', k: 'spawner.sdg_saltcrab', w: 'fixture.tdw_marks' },
    extra: { start: { x: 6, y: 9 } },
  },
  {
    id: 't2',
    col: 1,
    row: 0,
    ...M.size('t2'),
    keys: {
      s: 'fixture.tdw_sluice',
      g: 'spawner.sdw_brine_slug',
      a: 'spawner.sdw_coral_crawler',
      k: 'spawner.sdw_saltcrab',
      t: 'fixture.tdw_stone_sluice',
    },
  },
  {
    id: 't3',
    col: 2,
    row: 0,
    ...M.size('t3'),
    keys: {
      m: 'fixture.tdw_gate_low',
      n: 'fixture.tdw_gate_lowest',
      h: 'spawner.sdg_cave_shrieker',
      e: 'spawner.sdg_barnacle_brute',
    },
  },
  {
    id: 't4',
    col: 2,
    row: 1,
    ...M.size('t4'),
    keys: {
      p: 'fixture.tdw_gate_high',
      x: 'fixture.tdw_chest_sump',
      l: 'spawner.sdw_drowned_sailor',
      a: 'spawner.sdw_coral_crawler',
    },
  },
  {
    id: 't5',
    col: 3,
    row: 1,
    ...M.size('t5'),
    keys: { x: 'fixture.tdw_chest_vault', l: 'spawner.sdw_drowned_sailor' },
  },
  {
    id: 't6',
    col: 1,
    row: 1,
    ...M.size('t6'),
    keys: { e: 'spawner.tdw_crab', x: 'fixture.tdw_chest_boss' },
  },
  {
    id: 't7',
    col: 3,
    row: 0,
    ...M.size('t7'),
    keys: {
      x: 'fixture.tdw_chest_secret',
      // Old writing (SR-F06).
      t: 'fixture.lore_sr_f06',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('t1', 't2', 'A'), kind: 'open' },
  { ...M.join('t2', 't3', 'B'), kind: 'open' },
  // Down into the sump, swum at high water.
  { ...M.join('t3', 't4', 'D'), kind: 'open' },
  // The dry road to the bell cave, through a gate that stands open only while the water is low.
  { ...M.join('t3', 't6', 'E'), kind: 'open' },
  { ...M.join('t4', 't6', 'F'), kind: 'open' },
  // East from the sump, through a gate that is open only while the water is up.
  { ...M.join('t4', 't5', 'G'), kind: 'open' },
  // To the deepest grotto, open only at the lowest tide.
  { ...M.join('t3', 't7', 'H'), kind: 'open' },
  { ...M.join('t6', 't1', 'Z'), kind: 'shortcut' },
];

export const tidewellAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'tdw',
    origin: TIDEWELL_ORIGIN,
    theme: 'tidewell',
    keys: { u: 'corals', c: 'kelpbed', r: 'fixture.rest_point' },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('t1', 'X'),
      kind: 'fixture.tdw_mouth',
      exitKind: 'fixture.tdw_exit',
      more: LOOKS.tidewell,
    },
    def: {
      skills: [],
      entrance: 't1',
      boss: 'boss.sea_hags_crab',
      region: 'saltreach',
      estMinutes: 30,
    },
    parts: [
      reading('tdw_marks', 'board'),
      reading('tdw_stone_sluice', 'stone'),
      lever('tdw_sluice', {
        dungeon: ID,
        sprite: 'prop.sluice',
        latch: true,
        sluice: { rows: ROWS },
      }),
      gate('tdw_gate_low', undefined, { dungeon: ID, tideGate: { band: 4, opensWhen: 'dry' } }),
      gate('tdw_gate_high', undefined, {
        dungeon: ID,
        tideGate: { band: 6, opensWhen: 'flooded' },
      }),
      gate('tdw_gate_lowest', undefined, { dungeon: ID, tideGate: { opensWhen: 'lowest' } }),
      chest(ID, 'tdw_chest_sump', { items: [{ item: 'item.salt', qty: 3 }], coin: 40 }),
      chest(ID, 'tdw_chest_vault', { items: [{ item: 'item.essence_tide', qty: 1 }], coin: 70 }),
      chest(
        ID,
        'tdw_chest_boss',
        {
          items: [
            { item: 'item.essence_tide', qty: 2 },
            { item: 'item.bone_shard', qty: 3 },
          ],
          coin: 160,
        },
        { needsFlag: 'cleared:boss.sea_hags_crab' },
      ),
      chest(ID, 'tdw_chest_secret', {
        items: [{ item: 'item.manual_undertow', qty: 1 }],
        coin: 90,
      }),
    ],
  });
