/**
 * The Halfway Houses (POW-M9-09, regions/09-the-undercroft): the fifth depth, tier 5, a street cut in rock with
 * nobody in it. Idea: doors. Forty front doors, and every house has two of them: the way out at the back is
 * some other house's front. A window is lit once somebody has been in and seen to the lamp.
 *
 * - Four stretches of street, ten doors to each, and no way from one to the next but through the houses.
 * - Twenty houses. Lodgers keep some of them.
 * - The last stretch: a bed, a pot, a stall, a Waystone and the lift.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys, type RoomMap } from './draw';
import { chest, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  fill,
  hangingLamp,
  lampFlag,
  liftDoor,
  liftParts,
  STAIR_DOWN,
  strongbox,
  tucked,
} from './undercroftParts';
import { UNDERLAKE_STAIR } from './underlake';

const ID = 'dungeon.uc_halfway';
export const HALFWAY_ORIGIN = { x: 8 * 32, y: 3 * 32 } as const;

/** A stretch of street, with whatever stands in the middle of it. */
const street = (mid: readonly string[]): RoomMap =>
  fill([
    '############################',
    '###A####B####C####E####F####',
    ...mid,
    '###G####H####I####J####K####',
    '############################',
  ]);

/** The five plans the houses are built to. `B` is the front door on the far side. */
const PLANS: Readonly<Record<string, RoomMap>> = {
  hall: fill([
    '############',
    '#####B######',
    '##........##',
    '##.h....t.##',
    '##...l....##',
    '##.......c##',
    '###......###',
    '#####A######',
    '############',
  ]),
  long: fill([
    '##############',
    '##########B###',
    '##..........##',
    '##.b.####.t.##',
    '##...####...##',
    '##....l..h..##',
    '###.......####',
    '####A#########',
    '##############',
  ]),
  parlor: fill([
    '############',
    '##.B.#######',
    '##...#######',
    '##...##.h.##',
    '##.l......##',
    '##......t.##',
    '#######...##',
    '########A.##',
    '############',
  ]),
  stairs: fill([
    '##########',
    '######B###',
    '##......##',
    '##.O..h.##',
    '##...l..##',
    '##.b....##',
    '##....O.##',
    '##...t..##',
    '###A######',
    '##########',
  ]),
  attic: fill([
    '#############',
    '##B##########',
    '##........###',
    '##..t......##',
    '###....l...##',
    '####.......##',
    '####..h.c..##',
    '#########A###',
    '#############',
  ]),
};

/** Each house: its plan, and the two doors it stands between, as a street and a letter. */
const HOUSES = [
  ['h01', 'hall', 's1', 'A', 's1', 'H'],
  ['h02', 'long', 's1', 'C', 's1', 'K'],
  ['h03', 'attic', 's1', 'F', 's1', 'G'],
  ['h04', 'parlor', 's1', 'B', 's2', 'A'],
  ['h05', 'stairs', 's1', 'J', 's2', 'F'],
  ['h06', 'long', 's1', 'E', 's3', 'K'],
  ['h07', 'stairs', 's4', 'G', 's1', 'I'],
  ['h08', 'attic', 's2', 'B', 's2', 'I'],
  ['h09', 'hall', 's2', 'C', 's2', 'G'],
  ['h10', 'parlor', 's2', 'E', 's2', 'K'],
  ['h11', 'long', 's2', 'H', 's3', 'A'],
  ['h12', 'hall', 's2', 'J', 's3', 'C'],
  ['h13', 'stairs', 's3', 'B', 's3', 'J'],
  ['h14', 'attic', 's3', 'E', 's3', 'G'],
  ['h15', 'parlor', 's3', 'F', 's4', 'B'],
  ['h16', 'long', 's3', 'H', 's4', 'E'],
  ['h17', 'stairs', 's3', 'I', 's4', 'K'],
  ['h18', 'hall', 's4', 'A', 's4', 'I'],
  ['h19', 'parlor', 's4', 'C', 's4', 'J'],
  ['h20', 'attic', 's4', 'F', 's4', 'H'],
] as const;

const STREETS = {
  s1: street([
    '##........................##',
    '##..l......O......O.......##',
    '##........................##',
    '##.......................X##',
    '##....u...........u.......##',
    '##............n...........##',
  ]),
  s2: street([
    '##........................##',
    '##.....O...........O......##',
    '##...........l............##',
    '##.....u...........u......##',
    '##............k...........##',
    '##........................##',
  ]),
  s3: street([
    '##........................##',
    '##..u...................u.##',
    '##........O....l...O......##',
    '##........................##',
    '##..u.........k.........u.##',
    '##........................##',
  ]),
  s4: street([
    '##......................####',
    '##.....m.....w.......l..g.Y#',
    '##...............Z......####',
    '##.....t...f......e..q.v..##',
    '##......................p.##',
    '##........................##',
  ]),
} as const;

type StreetId = keyof typeof STREETS;
const M = roomMaps({
  ...STREETS,
  ...(Object.fromEntries(HOUSES.map(([id, plan]) => [id, PLANS[plan]])) as Record<
    (typeof HOUSES)[number][0],
    RoomMap
  >),
});

const k = (n: string): string => `fixture.uc5_${n}`;
/** The houses somebody keeps, one Lodger to each. */
const KEPT: readonly string[] = ['h02', 'h05', 'h08', 'h11', 'h14', 'h16', 'h19'];

const KEYS: RoomKeys = { h: 'shelf', t: 'table', b: 'bunk', c: 'crates', u: 'lamp' };

/** The lit panes beside a house's two front doors, for whoever has been in and lit the lamp. */
const panesOf = (id: string): { x: number; y: number; kind: string }[] =>
  HOUSES.flatMap(([h, , a, da, b, db]) =>
    (
      [
        [a, da],
        [b, db],
      ] as const
    ).flatMap(([s, d]) => {
      if (s !== id) return [];
      const at = M.at(s as StreetId, d);
      // A house on the south side shows only what its window throws on the street.
      const south = at.y > 4;
      return [
        { x: at.x + 1, y: south ? at.y - 2 : at.y, kind: k(`${south ? 'spill' : 'pane'}_${h}`) },
      ];
    }),
  );

const SPECS: readonly RoomSpec[] = [
  ...(['s1', 's2', 's3', 's4'] as const).map((id, row): RoomSpec => ({
    id,
    col: 0,
    row,
    ...M.size(id),
    keys: {
      l: k(`lamp_${id}`),
      ...(id === 's1' ? { n: k('board_street') } : {}),
      ...(id === 's2' || id === 's3' ? { k: 'spawner.ucd_night_porter' } : {}),
      ...(id === 's4'
        ? {
            g: k('lift_gate'),
            v: k('lift_wheel'),
            w: 'fixture.waystone',
            f: 'prop.camp_pot',
            e: 'fixture.rest_point',
            q: k('stall'),
            p: k('chest_street'),
            m: 'fixture.uc_secret_street',
          }
        : {}),
    },
    objects: panesOf(id),
    extra: { dark: true },
  })),
  ...HOUSES.map(([id], i): RoomSpec => ({
    id,
    col: 2 + (i % 5),
    row: Math.floor(i / 5),
    ...M.size(id),
    keys: { l: k(`lamp_${id}`) },
    ...(KEPT.includes(id)
      ? { objects: [{ ...M.at(id, 'l'), y: M.at(id, 'l').y - 1, kind: 'spawner.ucd_lodger' }] }
      : id === 'h09'
        ? { objects: [{ x: 3, y: 5, kind: k('strongbox') }] }
        : {}),
    extra: { dark: true },
  })),
];

const EDGES: readonly DungeonEdge[] = HOUSES.flatMap(([id, , a, da, b, db]) => [
  { ...M.join(a, id, da, 'A'), kind: 'open' as const },
  { ...M.join(id, b, 'B', db), kind: 'open' as const },
]);

const PARTS: FixtureDef[] = [
  ...['s1', 's2', 's3', 's4', ...HOUSES.map(([id]) => id)].map((r) =>
    hangingLamp(`uc5_lamp_${r}`, r.startsWith('s') ? 8 : 6),
  ),
  ...HOUSES.flatMap(([id]) =>
    (['pane', 'spill'] as const).map((what): FixtureDef => ({
      kind: k(`${what}_${id}`),
      type: 'decor',
      sprite: `prop.uc_${what}`,
      size: 0,
      present: { from: lampFlag(`uc5_lamp_${id}`) },
    })),
  ),
  reading('uc5_board_street', 'board'),
  // Shut until every window on the last stretch of street is lit.
  ...tucked(ID, 'street', { items: [{ item: 'item.pearl', qty: 3 }], coin: 460 }),
  strongbox(ID, 5, 50, { items: [{ item: 'item.pearl', qty: 2 }], coin: 360 }),
  ...liftParts(5),
  // Whoever comes down this far has something to sell: the Travelers' market, from under the world.
  { kind: k('stall'), type: 'market', sprite: 'prop.uc_stall', size: 16 },
  chest(ID, 'uc5_chest_street', { items: [{ item: 'item.forty_keys', qty: 1 }], coin: 420 }),
];

/** The Halfway Houses. Their mouth is the stair past the deep basin. */
export const HALFWAY = defineDungeon({
  id: ID,
  prefix: 'uc5',
  origin: HALFWAY_ORIGIN,
  cell: 16,
  theme: 'uc5',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: UNDERLAKE_STAIR,
    exit: M.at('s1', 'X'),
    kind: 'fixture.uc5_mouth',
    exitKind: 'fixture.uc5_exit',
    more: STAIR_DOWN,
  },
  doors: [liftDoor(5, 's4', M.at('s4', 'Y'))],
  def: { skills: [], entrance: 's1', region: 'undercroft', estMinutes: 60 },
  parts: PARTS,
});

export const HALFWAY_STONE = HALFWAY.regionTile('s4', M.at('s4', 'w'));
/** The way down to the sixth depth. */
export const HALFWAY_STAIR = HALFWAY.regionTile('s4', M.at('s4', 'Z'));
/** Where whoever jumps off the Crown comes down: the middle of the first stretch. */
export const HALFWAY_FALL = HALFWAY.regionTile('s1', { x: 13, y: 4 });
