/**
 * The High Seat (POW-M9-08 part B, regions/08-the-crown): the palace, and the last dungeon on the Continent's
 * surface. Idea: eight halls, one for each land, and each plays one of that land's tricks a new way. Twist:
 * you choose the order, and what you did in one hall changes the next.
 *
 * - The meadow hall: a block on one plate, and a soldier for the other, who minds the order board in the
 *   crown hall.
 * - The wood hall: a basket of coals through a floor of spores, which the damper in the iron hall stills.
 * - The tide hall: a way that wants low water and a way that wants high. What you leave it at is what the
 *   mire hall gets.
 * - The iron hall: a cart, a plate, and the damper.
 * - The mire hall: a causeway that is only there at low water.
 * - The frost hall: a floor of ice with nowhere to stop, till the burning glass has been at it.
 * - The glass hall: a beam, two mirrors and a lens. Its light goes on through the wall to the ice.
 * - The crown hall: a floor on a winch, and the order board.
 * - The seat (boss): the Regent, by the book, then from stone to stone, then in its own light. Without a
 *   fight: the words of the watch (Deciphering 60), and its post, stood through one night.
 * - The robing room (return secret): off the crown hall, for whoever leaves the soldier the right order.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { hung, live, post, settings, soldier, winch } from './crownParts';
import { roomMaps } from './draw';
import {
  basket,
  block,
  cart,
  chest,
  flood,
  gate,
  lamp,
  lens,
  lever,
  mirror,
  plate,
  reading,
  skilled,
  thaw,
  vent,
} from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.high_seat';
export const HIGH_SEAT_ORIGIN = { x: 9 * 32, y: 16 * 32 } as const;

const M = roomMaps({
  // The gallery: the hub.
  h0: [
    '############################',
    '#####1####2###T###3####4####',
    '#####.####.###.###.####.####',
    '#####.####.###g###.####.####',
    '###......................###',
    '##........................##',
    '##...O....O......O....O...##',
    '#5........................6#',
    '##.......k.........k......##',
    '##...O....O......O....O...##',
    '##.......r....n...........##',
    '###......................###',
    '#####7#######X########8#####',
    '############################',
  ],
  // The meadow hall.
  h1: [
    '#############',
    '#####.v.#####',
    '######g######',
    '##.........##',
    '##..p...q..##',
    '##.........##',
    '##..b......##',
    '##.......s.##',
    '##.........##',
    '##.z...n...##',
    '####.....####',
    '######1######',
    '#############',
  ],
  // The wood hall.
  h2: [
    '#############',
    '#####.v.#####',
    '#####ttt#####',
    '##....u....##',
    '##.........##',
    '##..u...u..##',
    '##.........##',
    '##....b....##',
    '##..u...u..##',
    '##.z...n...##',
    '####.....####',
    '######2######',
    '#############',
  ],
  // The tide hall.
  h3: [
    '#############',
    '#####.v.#####',
    '##.........##',
    '##.........##',
    '##B::::::::##',
    '##:::::::::##',
    '##.........##',
    '##..w......##',
    '##A::::::::##',
    '##:::::::::##',
    '##...w.n...##',
    '######3######',
    '#############',
  ],
  // The iron hall.
  h4: [
    '#############',
    '####d.v.#####',
    '#####ggg#####',
    '##........p##',
    '##.........##',
    '##..u...u..##',
    '##.........##',
    '##.........##',
    '##.c.......##',
    '##.....n.z.##',
    '####.....####',
    '######4######',
    '#############',
  ],
  // The mire hall.
  h5: [
    '#############',
    '#############',
    '##,,.a::...##',
    '##,..:::...##',
    '##,.,:::...##',
    '##,.,:::...##',
    '##v.,:::...5#',
    '##,.,:::...##',
    '##,,.:::.n.##',
    '##,,,:::...##',
    '##,,,:::...##',
    '#############',
  ],
  // The frost hall.
  h6: [
    '#############',
    '######v######',
    '##.,,,,,,,.##',
    '##.,,,,,,,.##',
    '##.,,,,,,,.##',
    '##.,,,,,,,.##',
    '#6.,,,m,,,.##',
    '##.,,,,,,,.##',
    '##.,,,,,,,.##',
    '##.,,,,,,,.##',
    '##n........##',
    '#############',
  ],
  // The glass hall.
  h7: [
    '#############',
    '######7######',
    '##.........##',
    '##...n.....##',
    '##l....a...##',
    '##.........##',
    '##.........##',
    '##.....b..e##',
    '##.........##',
    '######g######',
    '#####.v.#####',
    '#############',
  ],
  // The crown hall.
  h8: [
    '##############',
    '######8#######',
    '##.......n.###',
    '##o..s...c.###',
    '##.........###',
    '##___f____####',
    '##___w____j.S#',
    '##________####',
    '##________####',
    '##________####',
    '#####...######',
    '######g#######',
    '######v#######',
    '##############',
  ],
  // The seat.
  h9: [
    '##########################',
    '##########......##########',
    '####.....q..s..p......####',
    '##......................##',
    '##......................##',
    '##......................##',
    '##.....1..........2.....##',
    '##......................##',
    '##......................##',
    '##...........w..........##',
    '##......................##',
    '##......................##',
    '##.....3..........4.....##',
    '##......................##',
    '##......................##',
    '###.....n.........h....###',
    '######............########',
    '############T#############',
    '##########################',
  ],
  // The robing room.
  h10: [
    '############',
    '###o.h.o####',
    '##.......###',
    '##.......###',
    '#S...n...###',
    '##.......###',
    '####...#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.hs_${n}`;
export const LANDS = ['dawn', 'wood', 'tide', 'iron', 'mire', 'frost', 'glass', 'crown'] as const;
export const HALL_SEALS = LANDS.map((l) => k(`seal_${l}`));
export const REGENT_SHUTTERS = ['1', '2', '3', '4'].map((n) => k(`shutter_${n}`));

/** The doors of the eight halls, numbered at both ends. */
const DOORS = Object.fromEntries(LANDS.map((_, i) => [String(i + 1), '*']));

const hall = (n: number, col: number, row: number, keys: RoomSpec['keys']): RoomSpec => {
  const id = `h${n}` as 'h1';
  return {
    id,
    col,
    row,
    ...M.size(id),
    keys: { ...DOORS, v: HALL_SEALS[n - 1] as string, ...keys },
  };
};

const SPECS: readonly RoomSpec[] = [
  {
    id: 'h0',
    col: 2,
    row: 0,
    ...M.size('h0'),
    keys: {
      ...DOORS,
      g: k('throne_door'),
      n: k('board_gallery'),
      k: 'spawner.crd_footman',
      r: 'fixture.rest_point',
    },
  },
  {
    ...hall(1, 0, 0, {
      p: k('plate_block'),
      q: k('plate_soldier'),
      b: k('block'),
      s: k('soldier_dawn'),
      g: k('gate_dawn'),
      n: k('board_dawn'),
      z: 'fixture.reset_post',
    }),
    extra: { reset: true },
  },
  {
    ...hall(2, 1, 0, {
      t: k('bramble'),
      u: k('spore'),
      b: k('basket'),
      n: k('board_wood'),
      z: 'fixture.reset_post',
    }),
    extra: { reset: true },
  },
  {
    ...hall(3, 4, 0, {
      A: k('water_low'),
      B: k('water_high'),
      ':': '*',
      w: k('tide'),
      n: k('board_tide'),
    }),
    pool: 'brine',
  },
  {
    ...hall(4, 5, 0, {
      c: k('cart'),
      p: k('plate_cart'),
      g: k('gate_iron'),
      d: k('damper'),
      u: k('steam'),
      n: k('board_iron'),
      z: 'fixture.reset_post',
    }),
    extra: { reset: true },
  },
  hall(5, 0, 1, { a: k('causeway'), ':': '*', ',': 'murk@', n: k('board_mire') }),
  hall(6, 1, 1, { ',': 'slick@', m: `slick@${k('thaw')}`, n: k('board_frost') }),
  hall(7, 4, 1, {
    l: k('lamp'),
    a: k('mirror_a'),
    b: k('mirror_b'),
    e: k('sun_lens'),
    g: k('gate_glass'),
    n: k('board_glass'),
  }),
  {
    ...hall(8, 5, 1, {
      o: k('order'),
      s: k('soldier_crown'),
      f: `_${k('floor')}`,
      w: `_${k('winch')}`,
      c: k('winch_bank'),
      g: k('gate_crown'),
      j: k('robing_door'),
      n: k('board_crown'),
    }),
    // The soldier of the crown hall stands easy on his plate.
    objects: [{ ...M.at('h8', 's'), kind: k('plate_crown') }],
  },
  {
    id: 'h9',
    col: 2,
    row: 1,
    ...M.size('h9'),
    keys: {
      '1': k('shutter_1'),
      '2': k('shutter_2'),
      '3': k('shutter_3'),
      '4': k('shutter_4'),
      q: k('words'),
      p: k('post'),
      s: k('seat'),
      n: k('board_seat'),
      w: 'spawner.hs_regent',
      h: k('chest_boss'),
    },
  },
  {
    id: 'h10',
    col: 0,
    row: 2,
    ...M.size('h10'),
    keys: { h: k('chest_robing'), n: k('board_robing'), o: 'banner' },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('h0', 'h1', '1'), kind: 'open' },
  { ...M.join('h0', 'h2', '2'), kind: 'open' },
  { ...M.join('h0', 'h3', '3'), kind: 'open' },
  { ...M.join('h0', 'h4', '4'), kind: 'open' },
  { ...M.join('h0', 'h5', '5'), kind: 'open' },
  { ...M.join('h0', 'h6', '6'), kind: 'open' },
  { ...M.join('h0', 'h7', '7'), kind: 'open' },
  { ...M.join('h0', 'h8', '8'), kind: 'open' },
  { ...M.join('h0', 'h9', 'T'), kind: 'open' },
  { ...M.join('h8', 'h10', 'S'), kind: 'open' },
];

const WATCH = { perVisit: true, dungeon: ID } as const;
const WINCH = { twin: 'hs_winch' } as const;

const PARTS: FixtureDef[] = [
  ...LANDS.map((l) => lever(`hs_seal_${l}`, { latch: true, sprite: `prop.hs_seal_${l}` })),
  live(
    'hs_throne_door',
    LANDS.map((l) => `hs_seal_${l}`),
    { sprite: 'prop.hs_door' },
  ),
  reading('hs_board_gallery', 'mural'),
  // The meadow hall.
  block('hs_block', `${ID}.h1`, 'hs_gate_dawn'),
  plate('hs_plate_block'),
  post('hs_plate_soldier'),
  soldier('hs_soldier_dawn', 'hs_order', 'first', [
    [0, 0],
    [-1, -3],
  ]),
  live('hs_gate_dawn', ['hs_plate_block', 'hs_plate_soldier']),
  reading('hs_board_dawn', 'board'),
  // The wood hall.
  basket('hs_basket', `${ID}.h2`, 'hs_bramble'),
  {
    kind: k('bramble'),
    type: 'breakable',
    sprite: 'prop.dg_gate_thorn',
    size: 16,
    breaksBy: ['ember'],
    fuse: true,
  },
  vent('hs_spore', '_spore', {
    radius: 26,
    telegraph: 24,
    active: 30,
    period: 110,
    damage: 34,
    damper: k('damper'),
  }),
  reading('hs_board_wood', 'board'),
  // The tide hall: one wheel, and a handle on each side of the first channel.
  lever('hs_tide', { twin: 'hs_tide', sprite: 'prop.hs_wheel' }),
  flood('hs_water_low', 'hs_tide', 'low', 9, 2, 'brine'),
  flood('hs_water_high', 'hs_tide', 'high', 9, 2, 'brine'),
  reading('hs_board_tide', 'board'),
  // The iron hall.
  cart('hs_cart', `${ID}.h4`, 'hs_gate_iron'),
  plate('hs_plate_cart'),
  gate('hs_gate_iron', 'hs_plate_cart'),
  lever('hs_damper', { latch: true, sprite: 'prop.hs_damper' }),
  vent('hs_steam', '_steam', {
    radius: 24,
    telegraph: 24,
    active: 30,
    period: 120,
    damage: 34,
    damper: k('damper'),
  }),
  reading('hs_board_iron', 'board'),
  // The mire hall.
  flood('hs_causeway', 'hs_tide', 'low', 3, 9, 'fen'),
  reading('hs_board_mire', 'board'),
  // The frost hall.
  thaw('hs_thaw', 'hs_sun_lens'),
  reading('hs_board_frost', 'board'),
  // The glass hall.
  lamp('hs_lamp', 2),
  mirror('hs_mirror_a'),
  mirror('hs_mirror_b'),
  lens('hs_sun_lens'),
  gate('hs_gate_glass', 'hs_sun_lens'),
  reading('hs_board_glass', 'board'),
  // The crown hall.
  lever('hs_order', { sprite: 'prop.eg_board_first', dial: settings(2) }),
  soldier('hs_soldier_crown', 'hs_order', 'first', [
    [0, 0],
    [3, 1],
  ]),
  post('hs_plate_crown'),
  live('hs_gate_crown', ['hs_plate_crown']),
  hung('hs_floor', 'hs_winch', 3, 3, [
    [0, 0],
    [0, 2],
    [2, 0],
  ]),
  winch('hs_winch', 3, { ...WINCH, rides: k('floor') }),
  winch('hs_winch_bank', 3, WINCH),
  gate('hs_robing_door', undefined, { ruled: { hook: k('order'), sign: '1' } }),
  reading('hs_board_crown', 'board'),
  // The seat.
  { kind: k('seat'), type: 'decor', sprite: 'prop.hs_seat', size: 16 },
  ...['1', '2', '3', '4'].map((n) =>
    lever(`hs_shutter_${n}`, { sprite: 'prop.hs_shutter', ...WATCH }),
  ),
  skilled('hs_words', 'deciphering', 60, { sprite: 'prop.hs_words', ...WATCH }),
  lever('hs_post', { sprite: 'prop.hs_post', race: k('words'), ...WATCH }),
  reading('hs_board_seat', 'mural'),
  reading('hs_board_robing', 'ledger'),
  chest(ID, 'hs_chest_robing', { items: [{ item: 'item.diamond', qty: 3 }], coin: 800 }),
  chest(
    ID,
    'hs_chest_boss',
    {
      items: [
        { item: 'item.skysteel_ingot', qty: 5 },
        { item: 'item.star_sapphire', qty: 3 },
        { item: 'item.essence_gale_pure', qty: 3 },
      ],
      coin: 1100,
    },
    { needsFlag: 'cleared:boss.regent' },
  ),
];

/** The High Seat: its mouth is the palace door, at the head of the steps. */
export function highSeatAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'hs',
    origin: HIGH_SEAT_ORIGIN,
    cell: 16,
    theme: 'highseat',
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('h0', 'X'),
      kind: 'fixture.hs_mouth',
      exitKind: 'fixture.hs_exit',
    },
    def: {
      skills: ['skill.deciphering', 'skill.leadership'],
      entrance: 'h0',
      boss: 'boss.regent',
      region: 'crown',
      estMinutes: 46,
    },
    parts: PARTS,
  });
}
