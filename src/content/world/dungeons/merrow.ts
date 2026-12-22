/**
 * The Wreck of the Merrow (regions/03-saltreach section 8): hulls lashed into one ruin. The idea is
 * weight and tilt. Decks are `tilt` fixtures: they tip toward the heavier side, and loose barrels
 * and creatures slide to the low side. The avatar's own weight counts on the smallest boat. Boss:
 * the Drowned Captain, who slides and is open at each tip. The captain's sea chest is reached by
 * tilting the flagship with two barrels brought from Port Brine.
 *
 *   m1 --- m2 --- m3 --- m4 (boss) --> m1
 *     \
 *      m5 (the hold)
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { block, chest, gate, lever, plate } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.merrow';
export const MERROW_ORIGIN = { x: 0, y: 14 * 32 } as const;

const M = roomMaps({
  // The breach in the hull, round the stump of the mainmast.
  m1: [
    '#############',
    '#####.X.#####',
    '##.........##',
    '#..k.....c..#',
    '#..........o#',
    '#Z....m....A#',
    '#...........#',
    '#.c......k..#',
    '##...r...b.##',
    '###.......###',
    '#####.H.#####',
    '#############',
  ],
  // The dinghy. Anyone's own weight tips it.
  m2: [
    '#############',
    '##.B.########',
    '###.#########',
    '###g#########',
    '##.....l.o.##',
    '#d..........#',
    '#...........#',
    '#......b...p#',
    '#...........#',
    '#...........#',
    '##.....z...##',
    '##.A.########',
    '#############',
  ],
  // The lashed hulls: a bigger deck with a line on each side and one barrel.
  m3: [
    '#############',
    '#####.C.#####',
    '######.######',
    '######h######',
    '######g######',
    '##.l.....m.##',
    '#d..........#',
    '#...........#',
    '#....k......#',
    '#...........#',
    '#p..b......q#',
    '#...........#',
    '#...........#',
    '##.z.....o.##',
    '#####.B.#####',
    '#############',
  ],
  // The flagship's quarterdeck. Two lines a side, and the wheel that no longer steers.
  m4: [
    '#################',
    '#####.h.Z.w.#####',
    '##.a.b.....c.f.##',
    '#d..............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#......e........#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '##.............##',
    '#######.C.#######',
    '#################',
  ],
  // The hold: a barrel on a deck, two hatches that take ballast, and the captain's closet.
  m5: [
    '#############',
    '##h.t##..H.##',
    '##...##....##',
    '###g###s.v.##',
    '#d..........#',
    '#...........#',
    '#...........#',
    '#..b.......p#',
    '#...........#',
    '#...........#',
    '#...........#',
    '##.z..o..c.##',
    '#############',
  ],
});

const ROOMS: readonly RoomSpec[] = [
  {
    id: 'm1',
    col: 0,
    row: 0,
    ...M.size('m1'),
    keys: { k: 'spawner.sdg_wreck_rat', m: 'mast', b: 'barrel', r: 'fixture.rest_point' },
    extra: { start: { x: 6, y: 8 } },
  },
  {
    id: 'm2',
    col: 1,
    row: 0,
    ...M.size('m2'),
    keys: {
      d: 'fixture.mr_deck_a',
      b: 'fixture.mr_barrel_a',
      p: 'fixture.mr_plate_a',
      z: 'fixture.reset_post',
      l: 'fixture.mr_line_a',
      g: 'fixture.mr_gate_a',
    },
    extra: { reset: true },
  },
  {
    id: 'm3',
    col: 2,
    row: 0,
    ...M.size('m3'),
    keys: {
      d: 'fixture.mr_deck_b',
      b: 'fixture.mr_barrel_b',
      p: 'fixture.mr_plate_b1',
      q: 'fixture.mr_plate_b2',
      z: 'fixture.reset_post',
      l: 'fixture.mr_line_b1',
      m: 'fixture.mr_line_b2',
      g: 'fixture.mr_gate_b1',
      h: 'fixture.mr_gate_b2',
      k: 'spawner.sdg_drowned_sailor',
    },
    extra: { reset: true },
  },
  {
    id: 'm4',
    col: 2,
    row: 1,
    ...M.size('m4'),
    keys: {
      d: 'fixture.mr_deck_c',
      a: 'fixture.mr_line_c1',
      b: 'fixture.mr_line_c2',
      c: 'fixture.mr_line_c3',
      f: 'fixture.mr_line_c4',
      e: 'spawner.mr_captain',
      h: 'fixture.mr_chest_boss',
      w: 'helm',
    },
  },
  {
    id: 'm5',
    col: 0,
    row: 1,
    ...M.size('m5'),
    keys: {
      d: 'fixture.mr_deck_d',
      b: 'fixture.mr_barrel_c',
      p: 'fixture.mr_plate_c',
      z: 'fixture.reset_post',
      s: 'fixture.mr_stow_a',
      v: 'fixture.mr_stow_b',
      g: 'fixture.mr_gate_c',
      h: 'fixture.mr_chest_secret',
      // A fragment slot, empty (SR-F07). Lore arrives in M10.
      t: 'marker.fragment.sr_f07',
    },
    extra: { reset: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('m1', 'm2', 'A'), kind: 'open' },
  { ...M.join('m2', 'm3', 'B'), kind: 'open' },
  { ...M.join('m3', 'm4', 'C'), kind: 'open' },
  // Down into the hold from the breach.
  { ...M.join('m1', 'm5', 'H'), kind: 'open' },
  { ...M.join('m4', 'm1', 'Z'), kind: 'shortcut' },
];

type Ballast = NonNullable<NonNullable<FixtureDef['tilt']>['ballast']>[number];
const hung = (name: string, side: Ballast['side'], weight: number): Ballast => ({
  kind: `fixture.${name}`,
  side,
  weight,
  while: 'shut',
});
const stowed = (name: string): Ballast => ({
  kind: `fixture.${name}`,
  side: 'starboard',
  weight: 4,
  while: 'open',
});
const deck = (
  name: string,
  w: number,
  h: number,
  margin: number | undefined,
  ballast: Ballast[],
): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'tilt',
  dungeon: ID,
  tilt: { w, h, ...(margin === undefined ? {} : { margin }), ballast },
});
const line = (name: string): FixtureDef => lever(name, { sprite: 'prop.ballast_line' });
/** A cargo barrel: a block that is solved when `solves` is open. */
const barrel = (name: string, room: string, solves: string): FixtureDef =>
  block(name, `${ID}.${room}`, solves, { sprite: 'prop.barrel' });

export const merrowAt = (mouth: { x: number; y: number }) =>
  defineDungeon({
    id: ID,
    prefix: 'mr',
    origin: MERROW_ORIGIN,
    theme: 'merrow',
    keys: { c: 'crates', o: 'netrack' },
    rooms: ROOMS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('m1', 'X'),
      kind: 'fixture.mr_mouth',
      exitKind: 'fixture.mr_exit',
      // A rib of the wreck stands right below the hole.
      out: [16, 24],
    },
    def: {
      skills: [],
      entrance: 'm1',
      boss: 'boss.drowned_captain',
      region: 'saltreach',
      estMinutes: 30,
    },
    parts: [
      // The dinghy. Its own port line is the only ballast, so a barrel's weight or anyone's own tips it.
      deck('mr_deck_a', 11, 6, undefined, [hung('mr_line_a', 'port', 2)]),
      line('mr_line_a'),
      barrel('mr_barrel_a', 'm2', 'mr_gate_a'),
      plate('mr_plate_a'),
      gate('mr_gate_a', 'mr_plate_a'),
      // The lashed hulls: a line each side, and a deck that asks for more than anyone's weight.
      deck('mr_deck_b', 11, 7, 3, [
        hung('mr_line_b1', 'port', 4),
        hung('mr_line_b2', 'starboard', 4),
      ]),
      line('mr_line_b1'),
      line('mr_line_b2'),
      barrel('mr_barrel_b', 'm3', 'mr_gate_b2'),
      plate('mr_plate_b1'),
      plate('mr_plate_b2'),
      gate('mr_gate_b1', 'mr_plate_b1'),
      gate('mr_gate_b2', 'mr_plate_b2'),
      // The quarterdeck: four lines of 6 and a margin of 5, so one cut tips it and a body's weight alone cannot.
      deck('mr_deck_c', 15, 11, 5, [
        hung('mr_line_c1', 'port', 6),
        hung('mr_line_c2', 'port', 6),
        hung('mr_line_c3', 'starboard', 6),
        hung('mr_line_c4', 'starboard', 6),
      ]),
      line('mr_line_c1'),
      line('mr_line_c2'),
      line('mr_line_c3'),
      line('mr_line_c4'),
      chest(
        ID,
        'mr_chest_boss',
        {
          items: [
            { item: 'item.rope', qty: 3 },
            { item: 'item.sail_canvas', qty: 2 },
          ],
          coin: 160,
        },
        { needsFlag: 'cleared:boss.drowned_captain' },
      ),
      // The hold: two hatches that each take a barrel, and a deck that tips only with both aboard.
      deck('mr_deck_d', 11, 7, 3, [stowed('mr_stow_a'), stowed('mr_stow_b')]),
      barrel('mr_barrel_c', 'm5', 'mr_gate_c'),
      plate('mr_plate_c'),
      gate('mr_gate_c', 'mr_plate_c'),
      ...['a', 'b'].map(
        (k): FixtureDef => ({
          kind: `fixture.mr_stow_${k}`,
          type: 'door',
          dungeon: ID,
          sprite: 'prop.door_locked',
          size: 14,
          key: 'item.ballast_barrel',
        }),
      ),
      chest(ID, 'mr_chest_secret', {
        items: [
          { item: 'item.sail_canvas', qty: 3 },
          { item: 'item.pitch', qty: 2 },
        ],
        coin: 120,
      }),
    ],
  });
