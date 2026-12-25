/**
 * The Blue Stair (POW-M9-05 part A, regions/06-frostspine section 8): caves inside the glacier. Idea:
 * ice you slide on. Step out and you go until something stops you. Twist: fire thaws a patch of floor
 * to meltwater, which stops a slide, and frost makes it ice again, so you draw your own path.
 *
 * - The lip (teach): one sheet of ice with a spire in the way of the straight line.
 * - The well: the hub, round a frozen pool. Two bars before the bear's hall.
 * - The long sheet: no way across until the brazier on its chain is let down over one tile.
 * - The crab beds: the same with company, and a chest off to one side.
 * - The hall (boss): the Shardback comes apart, and its pieces melt by the braziers. Without a fight:
 *   light its nine cold lamps (Survival 50), and it lies down and sleeps.
 * - The room under the ice (return secret): seen through the floor of the well. The basket of coals
 *   that thaws it is behind a bar that lifts once the hall is quiet.
 *
 * The sheets were searched for by machine: a test walks each one and proves nobody is ever stuck.
 * Rooms sit from chunk row 12, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { basket, chest, crack, gate, hearth, lever, reading, skilled, thaw } from './parts';
import type { DungeonEdge } from './types';

const ID = 'dungeon.blue_stair';
/** Set by the brazier at the back of the room under the ice: the door in the glacier melts. */
export const FS_ICE_DOOR_FLAG = 'secret.fs_ice_door';
export const BLUE_STAIR_ORIGIN = { x: 0, y: 12 * 32 } as const;

const M = roomMaps({
  // The lip (teach): slide straight from any column but the one with the spire in it.
  b1: [
    '##############',
    '######A#######',
    '#####...######',
    '####......####',
    '##::::::::::##',
    '##::::::::::##',
    '##::::::::::##',
    '##::::O:::::##',
    '##::::::::::##',
    '##::::::::::##',
    '##..........##',
    '####..n...####',
    '#####....#####',
    '######X#######',
    '##############',
  ],
  // The well: the frozen pool lies in the middle. East of it, a window of ice over a room below.
  b2: [
    '########################',
    '###########D############',
    '###########.############',
    '###########u############',
    '###########t############',
    '######....r.n.....######',
    '####................####',
    '###.....::::::::.....###',
    '###.....::::::::.....###',
    '#B......::::::::......C#',
    '###.....::::::::.....###',
    '###.....::::::::.....###',
    '####..z..........#..####',
    '######..k........i..eS##',
    '########.........#..####',
    '#########..j...#########',
    '#########......#########',
    '##########A#############',
    '########################',
  ],
  // The long sheet: a brazier on a chain by the door thaws one tile of it.
  b3: [
    '##################',
    '##############.j##',
    '##::::O::::::v..##',
    '##::::::::::::..##',
    '##::::O::::O::####',
    '##::::O:::::::::##',
    '##::::::::::::::##',
    '##:::::::::::m::##',
    '#C..O:::::::O:::##',
    '##..:::::O::::::##',
    '##p.::O:::::O:::##',
    '##::::::::::::::##',
    '##################',
  ],
  // The crab beds: two islands off the sheet, one with the lever on it and one with the chest.
  b4: [
    '##################',
    '##..##############',
    '##..::::O:::::::##',
    '##h.::::::::::::##',
    '####OO::::::::::##',
    '##:::::::::O::::##',
    '##:::::O::::::::##',
    '##::::::::::::..B#',
    '##::::::::::::..##',
    '##::::::::::O:..##',
    '##:::O::::::::::##',
    '##:::::O::::::::##',
    '##::::.c::::::::##',
    '##::::v.:O::::::##',
    '##################',
  ],
  // The hall: braziers for the pieces, and nine cold lamps round the wall.
  b5: [
    '##########################',
    '########.1....2...########',
    '#####................#####',
    '###..3..............4..###',
    '##......................##',
    '##....q............p....##',
    '##......................##',
    '##......................##',
    '##5.........w..........6##',
    '##......................##',
    '##......................##',
    '##......................##',
    '##....s............t....##',
    '##......................##',
    '###..7..............8..###',
    '#####..h.............#####',
    '########....9....#########',
    '###########D##############',
    '##########################',
  ],
  // Under the ice: blue light, and what the glacier has been keeping.
  b6: [
    '############',
    '####...#####',
    '###mv...####',
    '##..o....###',
    '#S.......h##',
    '###......###',
    '#####..#####',
    '############',
  ],
});

const k = (n: string): string => `fixture.bs_${n}`;
const LAMPS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const FIRES = ['1', '2', '3', '4'] as const;

const SPECS: readonly RoomSpec[] = [
  { id: 'b1', col: 0, row: 0, ...M.size('b1'), keys: { n: k('board_lip') } },
  {
    id: 'b2',
    col: 1,
    row: 0,
    ...M.size('b2'),
    keys: {
      t: k('bar_a'),
      u: k('bar_b'),
      e: k('window'),
      i: k('coal_bar'),
      k: k('basket'),
      z: 'fixture.reset_post',
      n: k('board_well'),
      r: 'fixture.rest_point',
      j: 'spawner.fsd_ice_sprite',
    },
    extra: { reset: true },
  },
  {
    id: 'b3',
    col: 2,
    row: 0,
    ...M.size('b3'),
    keys: {
      p: k('chain'),
      m: 'slick@fixture.bs_thaw',
      v: k('lever_a'),
      j: 'spawner.fsd_ice_sprite',
    },
  },
  {
    id: 'b4',
    col: 0,
    row: 1,
    ...M.size('b4'),
    keys: { v: k('lever_b'), h: k('chest_beds'), c: 'spawner.fsd_glacier_crab' },
  },
  {
    id: 'b5',
    col: 1,
    row: 1,
    ...M.size('b5'),
    keys: {
      ...Object.fromEntries(LAMPS.map((n) => [n, k(`lamp_${n}`)])),
      q: k('fire_1'),
      p: k('fire_2'),
      s: k('fire_3'),
      t: k('fire_4'),
      w: 'spawner.bs_shardback',
      h: k('chest_boss'),
    },
  },
  {
    id: 'b6',
    col: 2,
    row: 1,
    ...M.size('b6'),
    keys: { h: k('chest_under'), o: 'icestack', m: k('melt_fire'), v: k('melt_vigil') },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('b1', 'b2', 'A'), kind: 'open' },
  { ...M.join('b2', 'b3', 'C'), kind: 'open' },
  { ...M.join('b2', 'b4', 'B'), kind: 'open' },
  { ...M.join('b2', 'b5', 'D'), kind: 'open' },
  { ...M.join('b2', 'b6', 'S'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  reading('bs_board_lip', 'stone'),
  reading('bs_board_well', 'stone'),
  // A brazier let down on its chain, over one tile of the long sheet. Hauled up, the tile freezes.
  lever('bs_chain'),
  thaw('bs_thaw', 'bs_chain'),
  lever('bs_lever_a', { latch: true }),
  lever('bs_lever_b', { latch: true }),
  gate('bs_bar_a', 'bs_lever_a'),
  gate('bs_bar_b', 'bs_lever_b'),
  // The way to the window lifts once the bear is down or asleep.
  gate('bs_coal_bar', undefined, { flagGate: 'cleared:boss.shardback' }),
  // A cold brazier set against the ice at the back of that room: lit, it melts the way out to the
  // open that has been frozen shut (POW-M9-05 part B, the door in the glacier).
  hearth('bs_melt_fire'),
  {
    kind: k('melt_vigil'),
    type: 'vigil',
    secret: { radius: 48, flag: FS_ICE_DOOR_FLAG, lit: k('melt_fire') },
  },
  basket('bs_basket', `${ID}.b2`, 'bs_window'),
  crack('bs_window', ['ember'], '_ice'),
  ...FIRES.map((n) => hearth(`bs_fire_${n}`, 3)),
  ...LAMPS.map((n) => skilled(`bs_lamp_${n}`, 'survival', 50, { sprite: 'prop.fs_cold_lamp' })),
  chest(ID, 'bs_chest_beds', { items: [{ item: 'item.rime_ore', qty: 6 }], coin: 170 }),
  chest(ID, 'bs_chest_under', { items: [{ item: 'item.moonstone', qty: 4 }], coin: 360 }),
  chest(
    ID,
    'bs_chest_boss',
    {
      items: [
        { item: 'item.froststeel_ingot', qty: 3 },
        { item: 'item.essence_tide_high', qty: 2 },
      ],
      coin: 460,
    },
    { needsFlag: 'cleared:boss.shardback' },
  ),
];

/** The Blue Stair, its mouth the crack in the glacier's face. */
export function blueStairAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'bs',
    origin: BLUE_STAIR_ORIGIN,
    theme: 'bluestair',
    keys: { ':': 'slick@' },
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('b1', 'X'),
      kind: 'fixture.bs_mouth',
      exitKind: 'fixture.bs_exit',
    },
    def: {
      skills: ['skill.survival'],
      entrance: 'b1',
      boss: 'boss.shardback',
      region: 'frostspine',
      estMinutes: 35,
    },
    parts: PARTS,
  });
}
