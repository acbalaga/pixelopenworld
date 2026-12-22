/**
 * Spinner's Deep (regions/02-whisperwood section 8): web galleries over a black drop. The idea is
 * sticking and cutting: a web is cut by a heavy blade or burnt, and fire runs along the strands that
 * cross the drop, so the strand to light is the one that leads to the web in the way. Silk harvested
 * from the right strands (Foraging 20) lets a rope down. Boss: Mother Gloom, who hangs from two
 * anchors that fall to a flame, a blade or a bolt.
 *
 *   s1 --- s2 --- s3 --- s5 (boss) --- s6 (Tailoring 25)
 *    \___________/  \
 *     (Stealth)      s4 (Foraging 20)
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { basket, chest, gate, skilled, thrower, waylight } from './parts';
import type { FixtureDef } from '../fixtures';
import type { DungeonEdge } from './types';

const ID = 'dungeon.spinners_deep';
export const SPINNERS_ORIGIN = { x: 4 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The lip of the drop. The left way is hung with webs, the right one with what they caught.
  s1: [
    '#############',
    '##.A.####.S.#',
    '##...####...#',
    '##..........#',
    '#..k......k.#',
    '#...______..#',
    '#...______..#',
    '#..c.____...#',
    '##..........#',
    '#..c......c.#',
    '####..X..####',
    '#############',
  ],
  // The strands. One runs to the curtain over the way on, the other to something wrapped up.
  s2: [
    '#############',
    '#####.B.#####',
    '#####...#####',
    '#####www#####',
    '##....v..k.##',
    '#..___v___..#',
    '#..___vv__..#',
    '##.____v__..#',
    '#ywvv__vv_..#',
    '##._v___v_..#',
    '#.._v___v_..#',
    '#...........#',
    '#..O.....O..#',
    '#.....b.....#',
    '##.l.....z.##',
    '#####.A.#####',
    '#############',
  ],
  // The silk gallery. The rope hangs down the hole in the corner.
  s3: [
    '#############',
    '#####.G.#####',
    '##.........##',
    '#..__...__..#',
    '#..__.k.__..#',
    '#...........#',
    '##....f....##',
    '#...........#',
    '#..__...__..#',
    '#..__...__..#',
    '#.r.........#',
    '#........#p##',
    '#........#.##',
    '##B###S###R##',
    '#############',
  ],
  // Down the rope.
  s4: [
    '###########',
    '####.R.####',
    '##.......##',
    '#..c...c..#',
    '#.k.......#',
    '#..__h__..#',
    '#..__.__..#',
    '#.........#',
    '##.c...c.##',
    '####...####',
    '###########',
  ],
  // Mother Gloom's floor. Two old bolt throwers still point at the roof she hangs from.
  s5: [
    '#################',
    '#######.V.#######',
    '####c.......c####',
    '##.a.........q.##',
    '#...............#',
    '#...............#',
    '#...............#',
    '#c..............#',
    '#.......e.......#',
    '#..............c#',
    '#...............#',
    '#...............#',
    '#..m.........n..#',
    '##.............##',
    '###..h........###',
    '#######.G.#######',
    '#################',
  ],
  // The silk vault, behind a cocoon sewn shut.
  s6: [
    '#########',
    '##.h.t.##',
    '##.....##',
    '####g####',
    '#..c.c..#',
    '#.......#',
    '#..o....#',
    '##.....##',
    '###.V.###',
    '#########',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  { id: 's1', col: 0, row: 0, ...M.size('s1'), extra: { start: { x: 6, y: 8 } } },
  {
    id: 's2',
    col: 1,
    row: 0,
    ...M.size('s2'),
    keys: {
      w: 'fixture.sp_web',
      v: '_fixture.sp_strand',
      y: 'fixture.sp_chest_wrapped',
      b: 'fixture.sp_basket',
      l: 'fixture.sp_light',
      z: 'fixture.reset_post',
    },
    extra: { dark: true, reset: true },
  },
  {
    id: 's3',
    col: 2,
    row: 0,
    ...M.size('s3'),
    keys: { f: 'fixture.sp_silk', p: 'fixture.sp_rope' },
  },
  { id: 's4', col: 2, row: 1, ...M.size('s4'), keys: { h: 'fixture.sp_chest_gallery' } },
  {
    id: 's5',
    col: 0,
    row: 1,
    ...M.size('s5'),
    keys: {
      e: 'spawner.sp_gloom',
      a: 'fixture.sp_anchor_a',
      q: 'fixture.sp_anchor_b',
      m: 'fixture.sp_thrower_a',
      n: 'fixture.sp_thrower_b',
      h: 'fixture.sp_chest_boss',
    },
  },
  {
    id: 's6',
    col: 1,
    row: 1,
    ...M.size('s6'),
    keys: {
      g: 'fixture.sp_cocoon_gate',
      o: 'fixture.sp_cocoon',
      h: 'fixture.sp_chest_vault',
      t: 'marker.fragment.ww_f06',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('s1', 's2', 'A'), kind: 'open' },
  // Past the web: cut, burnt, or (the edge below) crept round under Stealth.
  { ...M.join('s2', 's3', 'B'), kind: 'open' },
  { ...M.join('s1', 's3', 'S'), kind: 'open', skill: 'skill.stealth' },
  // The rope, once the strands are harvested.
  { ...M.join('s3', 's4', 'R'), kind: 'open' },
  { ...M.join('s3', 's5', 'G'), kind: 'open' },
  { ...M.join('s5', 's6', 'V'), kind: 'open' },
];

/** A web: a heavy blade cuts it, and fire runs through it into the next. */
const web = (name: string, sprite: string, more: Partial<FixtureDef> = {}): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'breakable',
  sprite,
  size: 16,
  breaksBy: ['heavy', 'ember'],
  fuse: true,
  ...more,
});

export const spinnersAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'sp',
    origin: SPINNERS_ORIGIN,
    theme: 'spinners',
    keys: { k: 'spawner.wdg_gloom_spider', c: 'cocoon', r: 'fixture.rest_point' },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('s1', 'X'),
      kind: 'fixture.sp_mouth',
      exitKind: 'fixture.sp_exit',
    },
    def: {
      // Webs are cut or burnt, or crept past.
      skills: ['skill.heavy_arms', 'skill.stealth'],
      entrance: 's1',
      boss: 'boss.mother_gloom',
      region: 'whisperwood',
      estMinutes: 30,
    },
    parts: [
      waylight('sp_light'),
      basket('sp_basket', `${ID}.s2`, 'sp_web'),
      web('sp_web', 'prop.dg_gate_web'),
      web('sp_strand', 'prop.dg_strand', { breaksBy: ['ember'], flat: true }),
      web('sp_anchor_a', 'prop.dg_gate_web', { breaksBy: ['heavy', 'ember', 'shot'] }),
      web('sp_anchor_b', 'prop.dg_gate_web', { breaksBy: ['heavy', 'ember', 'shot'] }),
      thrower('sp_thrower_a', 0),
      thrower('sp_thrower_b', 0),
      skilled('sp_silk', 'foraging', 20),
      gate('sp_rope', 'sp_silk'),
      skilled('sp_cocoon', 'tailoring', 25),
      gate('sp_cocoon_gate', 'sp_cocoon'),
      chest(ID, 'sp_chest_wrapped', { items: [{ item: 'item.silk_floss', qty: 2 }], coin: 30 }),
      chest(ID, 'sp_chest_gallery', { items: [{ item: 'item.silk_floss', qty: 6 }], coin: 70 }),
      chest(
        ID,
        'sp_chest_boss',
        {
          items: [
            { item: 'item.silk_floss', qty: 5 },
            { item: 'item.nightshade', qty: 2 },
          ],
          coin: 160,
        },
        { needsFlag: 'cleared:boss.mother_gloom' },
      ),
      chest(ID, 'sp_chest_vault', { items: [{ item: 'item.silk_floss', qty: 10 }], coin: 120 }),
    ],
  });
