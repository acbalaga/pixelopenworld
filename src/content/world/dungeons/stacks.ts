/**
 * The Shrieking Stacks (regions/03-saltreach section 8): sea stacks joined by rope bridges over a
 * long drop. The idea is wind. Gusts come on a beat, flags stream before each, and a windbreak or a
 * Gale technique gives a moment's calm. Some gaps are crossed only by riding the gust. Boss: the
 * Razorbeak Queen, who dives on the beat. The other way: past her three nests unseen.
 *
 *   k1 --- k2 (bridge) --- k3 (gap) --- k4 (roost) --- k5 (boss) --> k1
 *                                                       \
 *                                                        k6 (in a storm, Gale 30)
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, plate } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.stacks';
export const STACKS_ORIGIN = { x: 0, y: 16 * 32 } as const;

const M = roomMaps({
  // The landing, out of the wind.
  k1: [
    '#############',
    '#####.A.#####',
    '##.........##',
    '#..n.....k..#',
    '#...........#',
    '#Z..O...O...#',
    '#...........#',
    '#..k.....n..#',
    '##.r.......##',
    '###.......###',
    '#####.X.#####',
    '#############',
  ],
  // The rope bridge: a headwind on a beat, and a windbreak every few steps.
  k2: [
    '#############',
    '#####.B.#####',
    '####.....####',
    '#__..w....__#',
    '#___.....___#',
    '#___.....___#',
    '#____...____#',
    '#____...____#',
    '#____.bb____#',
    '#____...____#',
    '#____...____#',
    '#____.p.____#',
    '#____...____#',
    '#____bb.____#',
    '#____...____#',
    '#____...____#',
    '#____...____#',
    '#____.bb____#',
    '#____...____#',
    '#___.....___#',
    '#__.......__#',
    '####.....####',
    '#####.A.#####',
    '#############',
  ],
  // The gap: nothing for five tiles. Stand by the flags and let the gust carry you.
  k3: [
    '#############',
    '#####.C.#####',
    '##.........##',
    '#..k........#',
    '#.........n.#',
    '##.........##',
    '#____v..____#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#____.u.____#',
    '#____...____#',
    '##.........##',
    '#...........#',
    '#.r......b..#',
    '##.........##',
    '#####.B.#####',
    '#############',
  ],
  // The roost: three nests, and something asleep by each.
  k4: [
    '###############',
    '######.D.######',
    '##...........##',
    '#...x.....y...#',
    '#.k.....w...q.#',
    '#..b.......b..#',
    '#.............#',
    '#......O......#',
    '#.............#',
    '#..b.......b..#',
    '#.....h.......#',
    '#.......k.....#',
    '##...........##',
    '######.C.######',
    '###############',
  ],
  // The Queen's crown: the top of the tallest stack, wind on every beat.
  k5: [
    '#################',
    '#######.S.#######',
    '########.########',
    '########t########',
    '##w...........h##',
    '#...............#',
    '#n..............#',
    '#...............#',
    '#...............#',
    '#.......e.......#',
    '#...............#',
    '#...............#',
    '#..............n#',
    '#...............#',
    '#...............#',
    '##.............##',
    '###...........###',
    '####Z..D.....####',
    '#################',
  ],
  // The eye of the stack.
  k6: [
    '#########',
    '###...###',
    '##..h..##',
    '#...n...#',
    '#.O...O.#',
    '#......t#',
    '##.....##',
    '###.S.###',
    '#########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  { id: 'k1', col: 0, row: 0, ...M.size('k1'), extra: { start: { x: 6, y: 8 } } },
  {
    id: 'k2',
    col: 1,
    row: 0,
    ...M.size('k2'),
    keys: { w: 'fixture.sk_gust_a', p: 'spawner.sdg_storm_petrel' },
  },
  {
    id: 'k3',
    col: 2,
    row: 0,
    ...M.size('k3'),
    keys: { u: 'fixture.sk_cross_a', v: 'fixture.sk_cross_b' },
  },
  {
    id: 'k4',
    col: 3,
    row: 0,
    ...M.size('k4'),
    keys: {
      x: 'fixture.sk_nest_a',
      h: 'fixture.sk_nest_b',
      y: 'fixture.sk_nest_c',
      q: 'spawner.sdg_razorbeak',
      w: 'fixture.sk_gust_b',
    },
  },
  {
    id: 'k5',
    col: 0,
    row: 1,
    ...M.size('k5'),
    keys: {
      e: 'spawner.sk_queen',
      w: 'fixture.sk_gust_c',
      h: 'fixture.sk_chest_boss',
      t: 'fixture.sk_storm_door',
    },
  },
  {
    id: 'k6',
    col: 1,
    row: 1,
    ...M.size('k6'),
    keys: {
      h: 'fixture.sk_chest_secret',
      // Old writing (SR-F08).
      t: 'fixture.lore_sr_f08',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('k1', 'k2', 'A'), kind: 'open' },
  { ...M.join('k2', 'k3', 'B'), kind: 'open' },
  { ...M.join('k3', 'k4', 'C'), kind: 'open' },
  { ...M.join('k4', 'k5', 'D'), kind: 'open' },
  // Behind the Queen's crown, through the storm door.
  { ...M.join('k5', 'k6', 'S'), kind: 'open' },
  { ...M.join('k5', 'k1', 'Z'), kind: 'shortcut' },
];

const gust = (name: string, g: NonNullable<FixtureDef['gust']>): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'gust',
  dungeon: ID,
  sprite: 'prop.wind_flag',
  size: 8,
  gust: g,
});

export const stacksAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'sk',
    origin: STACKS_ORIGIN,
    theme: 'stacks',
    keys: {
      k: 'spawner.sdg_gull_raider',
      n: 'nest',
      b: 'fixture.sk_windbreak',
      r: 'fixture.rest_point',
    },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('k1', 'X'),
      kind: 'fixture.sk_mouth',
      exitKind: 'fixture.sk_exit',
      more: LOOKS.rope,
    },
    def: {
      skills: [],
      entrance: 'k1',
      boss: 'boss.razorbeak_queen',
      region: 'saltreach',
      estMinutes: 25,
    },
    parts: [
      // A headwind down the bridge.
      gust('sk_gust_a', { dir: 4, w: 3, h: 17 }),
      // The lane at the gap: standing by the flag on the beat carries you north over the drop.
      gust('sk_cross_a', { dir: 0, w: 2, h: 2, crossing: { dx: 0, dy: -6 } }),
      // And the one that blows back.
      gust('sk_cross_b', { dir: 4, w: 2, h: 1, phase: 90, crossing: { dx: 0, dy: 6 } }),
      // The roost's wind, shoving south across the middle.
      gust('sk_gust_b', { dir: 4, w: 3, h: 8, phase: 90 }),
      // The crown's gale, shoving east across the arena on every beat.
      gust('sk_gust_c', { dir: 2, w: 13, h: 12, phase: 45 }),
      {
        kind: 'fixture.sk_windbreak',
        type: 'decor',
        dungeon: ID,
        sprite: 'prop.block',
        size: 14,
        shelter: true,
      },
      ...['a', 'b', 'c'].map((n) => plate(`sk_nest_${n}`, ['avatar'])),
      gate('sk_storm_door', undefined, { stormGate: { skill: 'skill.gale', rank: 30 } }),
      chest(
        ID,
        'sk_chest_boss',
        {
          items: [
            { item: 'item.essence_gale', qty: 2 },
            { item: 'item.crow_feather', qty: 4 },
          ],
          coin: 150,
        },
        { needsFlag: 'cleared:boss.razorbeak_queen' },
      ),
      chest(ID, 'sk_chest_secret', { items: [{ item: 'item.essence_gale', qty: 3 }], coin: 110 }),
    ],
  });
