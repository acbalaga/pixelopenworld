/**
 * The Greywater Causeway (regions/02-whisperwood section 8, the pass): six drowned gatehouses on an
 * old road into the fen. The idea is fog and sound: a person sees the stones at their feet and the
 * warnings of what is about to strike, and no more. Boss: the Veiled Stag. The other way: the six
 * Warden's Lanterns lit in the song's order, then a Fine moss cake and Taming 30 at its stone.
 *
 *   g1 - g2 - g3 - g4 - g5 - g6 - g7 (boss) - g8 = out to the yard        g9 = the Reedwalk only
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { bell, chest, flood, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.greywater';
export const GREYWATER_ORIGIN = { x: 0, y: 14 * 32 } as const;

/** The six Warden's Lanterns of the causeway, in the order the Wardens' old song names them. */
export const LANTERN_ORDER: readonly number[] = [4, 1, 6, 2, 5, 3];

const M = roomMaps({
  // The toll arch: four piers, the lantern between them, and the song cut in a stone.
  g1: [
    '#############',
    '#####.A.#####',
    '##~~~...~~~##',
    '#~~~~...~~~~#',
    '#~~..k....~~#',
    '#~~.O...O.~~#',
    '#....y.s....#',
    '#~~.O...O.~~#',
    '#~~.....k.~~#',
    '#~~~~...~~~~#',
    '##~~~...~~~##',
    '#####.X.#####',
    '#############',
  ],
  // The broken road: planks laid from stone to stone.
  g2: [
    '#############',
    '###.B.#######',
    '#~~...~~~~~~#',
    '#~~~.~~~~~~~#',
    '#~~~......~~#',
    '#~~~~~~~~.~~#',
    '#~...~~~~.~~#',
    '#~.y......~~#',
    '#~...~~~~~~~#',
    '#~~.~~~.t.~~#',
    '#~~.......~~#',
    '#~~~~~~...~~#',
    '#~~~~~~.~~~~#',
    '######.A.####',
    '#############',
  ],
  // The island: high enough to sleep on.
  g3: [
    '#############',
    '#######.C.###',
    '#~~~~~~...~~#',
    '#~~~~~...~~~#',
    '#~~.....~~~~#',
    '#~..w.....~~#',
    '#~.....y..~~#',
    '#~..r.....~~#',
    '#~~......~~~#',
    '#~~~...~~~~~#',
    '#~~...~~~~~~#',
    '###.B.#######',
    '#############',
  ],
  // The sluice house: the road is gone, and a raft hangs where it was.
  g4: [
    '#############',
    '#####.D.#####',
    '##~~.....~~##',
    '#~~..f.f..~~#',
    '#~....y....~#',
    '#~~.......~~#',
    '#~~~~a..~~~~#',
    '#~~~~...~~~~#',
    '#~~~~...~~~~#',
    '#~~.......~~#',
    '#~..n......~#',
    '#~~.......~~#',
    '##~~~~...~~##',
    '#######.C.###',
    '#############',
  ],
  // The reeds: the road winds, and something keeps to the far side of every bend.
  g5: [
    '#############',
    '###.E.#######',
    '##.....~~~~##',
    '#~~~~~..~~~~#',
    '#~~~~~~..t.~#',
    '#~~......~.~#',
    '#~..~~~~~~.~#',
    '#~.w.......~#',
    '#~.....y..~~#',
    '#~~~~~~~..~~#',
    '#~~~~~...~~~#',
    '##~~~...~~~##',
    '#####.D.#####',
    '#############',
  ],
  // The last gate, with its bell tower fallen in.
  g6: [
    '#############',
    '#####.F.#####',
    '##......y..##',
    '#~~O.....O~~#',
    '#~~.......~~#',
    '#~~~.b....~~#',
    '#~~....w..~~#',
    '#~~O.....O~~#',
    '#~~~.....~~~#',
    '#~~..r..~~~~#',
    '#~~...~~~~~~#',
    '###.E.#######',
    '#############',
  ],
  // The stag's ground, round its resting stone. Not dark: the fog here is the stag's own.
  g7: [
    '#################',
    '#######.G.#######',
    '###~~.......~~###',
    '##~.....s.....~##',
    '#~.............~#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#.......e.......#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#~.............~#',
    '##~..........h~##',
    '###~~.......~~###',
    '#######.F.#######',
    '#################',
  ],
  // Out to the landing yard, once the stag is down or calmed.
  g8: [
    '#########',
    '###.Q.###',
    '##.....##',
    '#~.....~#',
    '#~~...~~#',
    '#~.....~#',
    '##.....##',
    '###.G.###',
    '#########',
  ],
  // The toll-keeper's room.
  g9: [
    '#########',
    '##..h..##',
    '#l.....l#',
    '#...d...#',
    '#T.....t#',
    '#.......#',
    '##.b.c.##',
    '#########',
  ],
});

const K = {
  s: 'spawner.wdg_sinkfly',
  t: 'spawner.wdg_mire_toad',
  w: 'spawner.wdg_fog_wolf',
} as const;

const gatehouse = (n: 1 | 2 | 3 | 4 | 5 | 6, more: Partial<RoomSpec> = {}): RoomSpec => ({
  id: `g${n}`,
  col: n - 1,
  row: 0,
  ...M.size(`g${n}`),
  extra: { dark: true },
  ...more,
  keys: { t: K.t, w: K.w, y: `fixture.gc_lantern_${n}`, ...more.keys },
});

const ROOMS: readonly RoomSpec[] = [
  gatehouse(1, {
    keys: { k: K.s, s: 'fixture.gc_stone_song' },
    extra: { dark: true, start: { x: 6, y: 9 } },
  }),
  gatehouse(2),
  gatehouse(3),
  gatehouse(4, { keys: { a: 'fixture.gc_raft', n: 'fixture.gc_wheel', f: K.s } }),
  gatehouse(5),
  gatehouse(6, { keys: { b: 'bellwreck' } }),
  {
    id: 'g7',
    col: 6,
    row: 0,
    ...M.size('g7'),
    keys: { e: 'spawner.gc_stag', s: 'fixture.gc_stone', h: 'fixture.gc_chest_boss' },
  },
  { id: 'g8', col: 5, row: 1, ...M.size('g8') },
  {
    id: 'g9',
    col: 6,
    row: 1,
    ...M.size('g9'),
    keys: {
      h: 'fixture.gc_chest_toll',
      t: 'fixture.lore_ww_f09',
      d: 'desk',
      l: 'shelf',
      b: 'barrel',
      c: 'crates',
    },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('g1', 'g2', 'A'), kind: 'open' },
  { ...M.join('g2', 'g3', 'B'), kind: 'open' },
  { ...M.join('g3', 'g4', 'C'), kind: 'open' },
  { ...M.join('g4', 'g5', 'D'), kind: 'open' },
  { ...M.join('g5', 'g6', 'E'), kind: 'open' },
  { ...M.join('g6', 'g7', 'F'), kind: 'open' },
  { ...M.join('g7', 'g8', 'G'), kind: 'open' },
];

export const greywaterAt = (at: {
  mouth: { x: number; y: number };
  yard: { x: number; y: number };
  toll: { x: number; y: number };
}) =>
  defineDungeon({
    id: ID,
    prefix: 'gc',
    origin: GREYWATER_ORIGIN,
    theme: 'greywater',
    keys: { r: 'fixture.rest_point' },
    rooms: ROOMS.map((r) => ({ pool: 'fen' as const, ...r })),
    edges: EDGES,
    mouth: {
      at: at.mouth,
      exit: M.at('g1', 'X'),
      kind: 'fixture.gc_mouth',
      exitKind: 'fixture.gc_exit',
      more: LOOKS.steps,
    },
    def: {
      skills: [],
      entrance: 'g1',
      boss: 'boss.veiled_stag',
      region: 'whisperwood',
      estMinutes: 35,
    },
    doors: [
      {
        // The way out, west, into the landing yard: shut until the stag is down or calmed.
        room: 'g8',
        tile: M.at('g8', 'Q'),
        at: at.yard,
        kind: 'fixture.gc_out',
        outKind: 'fixture.gc_yard',
        look: LOOKS.stepsDirt,
        unlockedBy: 'creature.veiled_stag',
      },
      {
        // From the Reedwalk into the toll-keeper's room.
        room: 'g9',
        tile: M.at('g9', 'T'),
        at: at.toll,
        kind: 'fixture.gc_toll',
        outKind: 'fixture.reed_toll',
        look: LOOKS.stepsDirt,
      },
    ],
    parts: [
      reading('gc_stone_song', 'stone'),
      ...[1, 2, 3, 4, 5, 6].map((n) =>
        bell(`gc_lantern_${n}`, 'greywater', LANTERN_ORDER.indexOf(n) + 1, {
          sprite: 'prop.lamp_post',
          glows: true,
        }),
      ),
      lever('gc_wheel'),
      flood('gc_raft', 'gc_wheel', 'low', 3, 3, 'fen'),
      // The stag's resting stone: Taming 30 calms it there.
      skilled('gc_stone', 'taming', 30),
      chest(
        ID,
        'gc_chest_boss',
        {
          items: [
            { item: 'item.hide_rough', qty: 3 },
            { item: 'item.essence_gale', qty: 2 },
          ],
          coin: 260,
        },
        { needsFlag: 'cleared:boss.veiled_stag' },
      ),
      chest(ID, 'gc_chest_toll', { items: [{ item: 'item.potion_health_m', qty: 2 }], coin: 180 }),
    ],
  });
