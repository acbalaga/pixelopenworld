/**
 * The Burning Glass (POW-M9-07 part A, regions/07-glass-desert): a tower of lenses. Idea: turn mirrors
 * to steer one beam of sunlight, and the beam opens, burns and lifts things. Twist: what stands in the
 * light stops it, and sometimes that is what is wanted.
 *
 * - The porch (teach): one lamp, one mirror, one eye over the door.
 * - The turning stair: the hub. Two bars before the lamp room.
 * - The wax rooms: the beam burns through what it is turned on, and burns whoever stands in it.
 * - The shutter room: an eye that wants the dark, and a mirror on wheels.
 * - The lamp room (boss): the Lens turns its beam on you. Stand behind a mirror turned to face it, and
 *   it gets it back. Without a fight: bring the old lamp's light to the prism, and split it into its
 *   seven colors (Enchanting 60). It closes.
 * - The dark room (return secret): behind a bar that lifts once the Lens is shut.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { sunLamp, veil } from './glassParts';
import { block, chest, gate, lamp, lens, lever, mirror, reading, skilled } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.burning_glass';
export const BURNING_GLASS_ORIGIN = { x: 3 * 32, y: 12 * 32 } as const;

const M = roomMaps({
  // The porch (teach): the light goes up from the mirror until it is turned, and then down to the eye.
  g1: [
    '##############',
    '######A#######',
    '######.#######',
    '######g#######',
    '####......####',
    '##..........##',
    '##l......m..##',
    '##..........##',
    '##...n......##',
    '####.....e####',
    '#####....#####',
    '######X#######',
    '##############',
  ],
  // The turning stair.
  g2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########t############',
    '###########u############',
    '######............######',
    '####................####',
    '###....O........O....###',
    '###...k..........k...###',
    '#B....................C#',
    '###..................###',
    '###....O........O..#####',
    '####....r....n....i.S###',
    '######............######',
    '########........########',
    '###########A############',
    '########################',
  ],
  // The wax rooms: one curtain between you and the far mirror, another round the chest.
  g3: [
    '##################',
    '##################',
    '###.e.###......###',
    '##.....##..k....##',
    '##.....##.......##',
    '##.....##.......##',
    '##..q...w.....m.##',
    '##.....##.......##',
    '##..k..##.......B#',
    '###...###.......##',
    '####v####.......##',
    '###.h.###.....l.##',
    '##################',
  ],
  // The shutter room: push the block into the first light, and the mirror on wheels into the second.
  g4: [
    '##################',
    '##################',
    '####..........####',
    '##a............E##',
    '##..............##',
    '##........e.....##',
    '##.....s........##',
    '##..........k...##',
    '#C..z.....p..#d###',
    '##...........#.v##',
    '##b..........#..##',
    '####......########',
    '##################',
  ],
  // The lamp room: four mirrors to stand behind, and the old lamp's light along the back wall.
  g5: [
    '##########################',
    '##########################',
    '###l................m..###',
    '###....................###',
    '##......................##',
    '##..................e...##',
    '##....1............2....##',
    '##......................##',
    '##......................##',
    '##..........w...........##',
    '##......................##',
    '##......................##',
    '##....3............4....##',
    '##......................##',
    '###.................q..###',
    '###....................###',
    '#####...h....n.....#######',
    '###########D##############',
    '##########################',
  ],
  // The dark room.
  g6: [
    '############',
    '####...#####',
    '###..h..####',
    '##o......###',
    '#S...n...###',
    '##o......###',
    '#####..#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.bg_${n}`;
const SENTRY = 'spawner.gdd_glass_sentry';
export const LENS_MIRRORS = ['1', '2', '3', '4'].map((n) => k(`turn_${n}`));

const SPECS: readonly RoomSpec[] = [
  {
    id: 'g1',
    col: 0,
    row: 0,
    ...M.size('g1'),
    keys: {
      l: k('lamp_porch'),
      m: k('mirror_porch'),
      e: k('eye_porch'),
      g: k('gate_porch'),
      n: k('board_porch'),
    },
  },
  {
    id: 'g2',
    col: 1,
    row: 0,
    ...M.size('g2'),
    keys: {
      t: k('bar_a'),
      u: k('bar_b'),
      i: k('dark_bar'),
      n: k('board_stair'),
      k: SENTRY,
      r: 'fixture.rest_point',
    },
  },
  {
    id: 'g3',
    col: 2,
    row: 0,
    ...M.size('g3'),
    keys: {
      l: k('lamp_wax'),
      m: k('mirror_wax_a'),
      q: k('mirror_wax_b'),
      w: k('veil_a'),
      v: k('veil_b'),
      e: k('eye_a'),
      h: k('chest_wax'),
      k: SENTRY,
    },
  },
  {
    id: 'g4',
    col: 0,
    row: 1,
    ...M.size('g4'),
    keys: {
      a: k('lamp_dim'),
      E: k('eye_dark'),
      s: k('shade'),
      p: k('wheels'),
      b: k('lamp_far'),
      e: k('eye_b'),
      d: k('gate_dark'),
      v: k('lever_far'),
      z: 'fixture.reset_post',
      k: 'spawner.gdd_mirrorfly',
    },
    extra: { reset: true },
  },
  {
    id: 'g5',
    col: 1,
    row: 1,
    ...M.size('g5'),
    keys: {
      l: k('lamp_old'),
      m: k('mirror_old'),
      e: k('eye_prism'),
      q: k('prism'),
      n: k('board_lamp'),
      '1': k('turn_1'),
      '2': k('turn_2'),
      '3': k('turn_3'),
      '4': k('turn_4'),
      w: 'spawner.bg_lens',
      h: k('chest_boss'),
    },
  },
  {
    id: 'g6',
    col: 2,
    row: 1,
    ...M.size('g6'),
    keys: { h: k('chest_dark'), n: k('board_dark'), o: 'lamp' },
    extra: { dark: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('g1', 'g2', 'A'), kind: 'open' },
  { ...M.join('g2', 'g3', 'B'), kind: 'open' },
  { ...M.join('g2', 'g4', 'C'), kind: 'open' },
  { ...M.join('g2', 'g5', 'D'), kind: 'open' },
  { ...M.join('g2', 'g6', 'S'), kind: 'open' },
];

const TURN = { sprite: 'prop.bg_turn', perVisit: true, dungeon: ID } as const;

const PARTS: FixtureDef[] = [
  lamp('bg_lamp_porch', 2),
  mirror('bg_mirror_porch'),
  lens('bg_eye_porch'),
  gate('bg_gate_porch', 'bg_eye_porch'),
  reading('bg_board_porch', 'stone'),
  reading('bg_board_stair', 'stone'),
  gate('bg_bar_a', 'bg_eye_a'),
  gate('bg_bar_b', 'bg_eye_b'),
  gate('bg_dark_bar', undefined, { flagGate: 'cleared:boss.burning_lens' }),
  sunLamp('bg_lamp_wax', 0),
  mirror('bg_mirror_wax_a'),
  mirror('bg_mirror_wax_b'),
  veil('bg_veil_a'),
  veil('bg_veil_b'),
  lens('bg_eye_a'),
  lamp('bg_lamp_dim', 2),
  lens('bg_eye_dark'),
  block('bg_shade', `${ID}.g4`, 'bg_bar_b'),
  block('bg_wheels', `${ID}.g4`, 'bg_bar_b', { prism: true, sprite: 'prop.bg_wheels' }),
  gate('bg_gate_dark', undefined, { allOff: [k('eye_dark')] }),
  lever('bg_lever_far', { latch: true }),
  lamp('bg_lamp_far', 2, 'bg_lever_far'),
  lens('bg_eye_b'),
  // The lamp room. The four mirrors face the wall until somebody turns them.
  ...['1', '2', '3', '4'].map((n) => lever(`bg_turn_${n}`, TURN)),
  lamp('bg_lamp_old', 2),
  mirror('bg_mirror_old'),
  lens('bg_eye_prism'),
  skilled('bg_prism', 'enchanting', 60, {
    sprite: 'prop.bg_prism',
    perVisit: true,
    dungeon: ID,
    race: k('eye_prism'),
  }),
  reading('bg_board_lamp', 'stone'),
  reading('bg_board_dark', 'mural'),
  chest(ID, 'bg_chest_wax', { items: [{ item: 'item.glass_resin', qty: 5 }], coin: 230 }),
  chest(ID, 'bg_chest_dark', { items: [{ item: 'item.sunstone', qty: 4 }], coin: 460 }),
  chest(
    ID,
    'bg_chest_boss',
    {
      items: [
        { item: 'item.star_iron_ingot', qty: 3 },
        { item: 'item.essence_ember_great', qty: 2 },
      ],
      coin: 580,
    },
    { needsFlag: 'cleared:boss.burning_lens' },
  ),
];

/** The Burning Glass: its mouth is the door in the foot of the tower. */
export function burningGlassAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'bg',
    origin: BURNING_GLASS_ORIGIN,
    theme: 'burnglass',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('g1', 'X'),
      kind: 'fixture.bg_mouth',
      exitKind: 'fixture.bg_exit',
    },
    def: {
      skills: ['skill.enchanting'],
      entrance: 'g1',
      boss: 'boss.burning_lens',
      region: 'glass_desert',
      estMinutes: 32,
    },
    parts: PARTS,
  });
}
