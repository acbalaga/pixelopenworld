/**
 * Number Nine (POW-M8-08 part B1, regions/04-ironvale section 8, design in
 * `docs/design/regions/04-ironvale-dungeons-b1.md`): the old mine above Copperbottom, shut after
 * the fire. Idea: bad air. Five levels joined by ladders, top to bottom. It has no light of its own.
 *
 * - Level 1, the shift office: the lamp rule on the desk, a spare guarded lantern in the chest.
 * - Level 2, the low gallery: firedamp pooled in the dip of the seam, two stopes off it, and a rock
 *   fall over the second that only a blast clears.
 * - Level 3, the fall: the way down is behind a rock fall with a pocket beside it. Push the lamp
 *   trolley down its runners into the pocket and stand clear, or cast Ember into it. A ventilation
 *   door goes back up to the gallery head, one way.
 * - Level 4, the flooded level: water between the coal pillars, a dry spine of tram plates. The
 *   Firedamp cannot catch over water. The canary by the last door sings while the air is good. The
 *   cage goes up to the shift office, one way.
 * - Level 5, the sealed level: reached only along the lost line from the Switchyard's terminus. The
 *   fire's cause, the last shift board, fragment slot IV-F06, and the surveyor's arrow north. For a
 *   Delving 30 hand the crawl it points up opens, and goes on under the pass to Frostspine (POW-M9-04).
 *
 * Rooms sit in the rock under Copperbottom, from chunk row 14, on 32 tile cells.
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { basket, chest, gate, reading, skilled, torch } from './parts';
import type { DungeonEdge } from './types';
import type { FixtureDef } from '../fixtures';
import { LOOKS } from './looks';

const ID = 'dungeon.number_nine';
export const NUMBER_NINE_ORIGIN = { x: 0, y: 14 * 32 } as const;

/** Where the lost line's way back from Frostspine lands: the sealed level's floor (n8, 9, 4). */
export const DEEP_RAIL_LANDING = { x: 43, y: 550 } as const;

const M = roomMaps({
  // Level 1. The adit narrows to a timbered passage and opens into the office round the lamp desk.
  n1: [
    '################',
    '##########A#####',
    '#######.....####',
    '#####....k..Y###',
    '####...d...g..##',
    '###.....#######',
    '###....#########',
    '####...#########',
    '####..##########',
    '###...##########',
    '####X###########',
    '################',
  ].map((r) => r.padEnd(16, '#')),
  // The gallery head: a tall slot, the ladder at its foot. The vent door from the fall comes in here.
  n2: [
    '##########',
    '####A#####',
    '###....###',
    '##......##',
    '##..s...##',
    '#V......##',
    '##......##',
    '###....###',
    '###....###',
    '##......##',
    '##..O...##',
    '##......##',
    '###....###',
    '###....###',
    '##......##',
    '##...L..##',
    '##########',
  ],
  // The low gallery, down the seam. The gas pools under the fall over the second stope (`p`).
  n3: [
    '############################',
    '#L...######S#######T########',
    '#....######.#######r########',
    '##....####...#####...#######',
    '###....##.....###..p..######',
    '####......................##',
    '#####...OO.........OO....M##',
    '######..b...............####',
    '########..............######',
    '############################',
  ],
  // The first stope: a tall slot. Its wall torch is far from the dip.
  n4: [
    '########',
    '##....##',
    '#..c...#',
    '#......#',
    '##....t#',
    '#......#',
    '#..O...#',
    '#......#',
    '##.....#',
    '#......#',
    '##....##',
    '###S####',
    '########',
  ],
  // The second stope, past the fall: the night shift's stash.
  n5: [
    '########',
    '##.h..##',
    '#......#',
    '#..c...#',
    '##.....#',
    '#......#',
    '#......#',
    '##....##',
    '###T####',
    '########',
  ],
  // The fall. The lamp trolley `f` runs on its own track down the east side to the pocket `p`,
  // which sits beside the fall `r` over the way down `D`. The vent door `V` goes back up.
  n6: [
    '############',
    '####M#######',
    '###........#',
    '##.........#',
    '##......#f##',
    '##......#.##',
    '#.......#.##',
    '#..O....#.##',
    '#.......#.##',
    '##......#.##',
    '##.....z#.##',
    '#V......#.##',
    '#.......#.##',
    '##......#.##',
    '##......#.##',
    '##......#.##',
    '###.....#.##',
    '###.....#p##',
    '####....####',
    '#######r..D#',
    '############',
    '############',
  ],
  // The flooded level: water between the coal pillars, the dry spine down the middle.
  n7: [
    '##########################',
    '############D#############',
    '##########.....###########',
    '#####~~~~~~.....~~~~~#####',
    '###~~~~O~~~.....~~O~~~~###',
    '##~~~~~~~~~.....~~~~~~~~##',
    '#~~~O~~~~~~.....~~~~~O~~~#',
    '#~~~~~~~~~~.....~~~~~~~~~#',
    '#~~~~~~~~~~..w..~~~~~~~~~#',
    '#~~~~~~O~~~.....~~~O~~~~~#',
    '#~~~~~~~~~~.....~~~~~~~~~#',
    '##~~~~~~~~~.....~~~~~~~~##',
    '###~~O~~~~~.....~~~~~O~###',
    '####~~~~~~~.....~~~~~####',
    '#####....h.......k..#####',
    '#####.............Y.#####',
    '##########################',
  ].map((r) => r.padEnd(26, '#')),
  // The sealed level: where the fire began. Reached only along the lost line.
  n8: [
    '##############',
    '#####Z###D####',
    '####....#g####',
    '###.....l.####',
    '##..b..x...###',
    '##.......q..##',
    '###......t..##',
    '####.......a##',
    '##############',
  ],
});

const KEYS: RoomKeys = {
  O: 'cart',
  s: 'shelf',
};
const CRAWLER = 'spawner.ivd_tunnel_crawler';

const SPECS: readonly RoomSpec[] = [
  {
    id: 'n1',
    col: 0,
    row: 0,
    ...M.size('n1'),
    keys: { k: 'fixture.nn_lamp_rule', d: 'desk', g: 'fixture.nn_chest_lamp' },
  },
  { id: 'n2', col: 1, row: 0, ...M.size('n2'), extra: { dark: true } },
  {
    id: 'n3',
    col: 0,
    row: 1,
    ...M.size('n3'),
    keys: {
      p: 'fixture.nn_damp_gallery',
      r: 'fixture.nn_fall_stope',
      b: 'spawner.ivd_soot_bat',
    },
    extra: { dark: true },
  },
  {
    id: 'n4',
    col: 1,
    row: 1,
    ...M.size('n4'),
    keys: { t: 'fixture.nn_torch_stope', c: CRAWLER },
    extra: { dark: true },
  },
  {
    id: 'n5',
    col: 2,
    row: 1,
    ...M.size('n5'),
    keys: { h: 'fixture.nn_chest_stope', c: CRAWLER },
    extra: { dark: true },
  },
  {
    id: 'n6',
    col: 0,
    row: 2,
    ...M.size('n6'),
    keys: {
      f: 'fixture.nn_trolley',
      p: 'fixture.nn_damp_fall',
      r: 'fixture.nn_fall_way',
      z: 'fixture.reset_post',
    },
    extra: { dark: true, reset: true },
  },
  {
    id: 'n7',
    col: 0,
    row: 3,
    ...M.size('n7'),
    pool: 'water',
    keys: {
      w: 'spawner.nn_firedamp',
      h: 'fixture.nn_chest_flood',
      k: 'fixture.nn_canary',
    },
    extra: { dark: true },
  },
  {
    id: 'n8',
    col: 1,
    row: 3,
    ...M.size('n8'),
    keys: {
      x: 'fixture.nn_lamp_broken',
      b: 'spawner.ivd_deep_shrieker',
      q: 'fixture.nn_last_board',
      a: 'fixture.nn_arrow',
      l: 'fixture.nn_deep_lever',
      g: 'fixture.nn_deep_gate',
      D: 'fixture.nn_deep_rail',
      // Old writing (IV-F06).
      t: 'fixture.lore_iv_f06',
    },
    extra: { dark: true, outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('n1', 'n2', 'A'), kind: 'open' },
  { ...M.join('n2', 'n3', 'L'), kind: 'open', via: 'ladder' },
  { ...M.join('n3', 'n4', 'S'), kind: 'open' },
  // Behind the fall in the gallery: a blast clears it.
  { ...M.join('n3', 'n5', 'T'), kind: 'open' },
  { ...M.join('n3', 'n6', 'M'), kind: 'open', via: 'ladder' },
  // The vent door: back up to the gallery head, from the fall's side only.
  { ...M.join('n6', 'n2', 'V'), kind: 'shortcut' },
  { ...M.join('n6', 'n7', 'D'), kind: 'open', via: 'ladder' },
  // The cage: up from the flooded level to the shift office, one way.
  { ...M.join('n7', 'n1', 'Y'), kind: 'shortcut' },
];

/** A fall of rock that a firedamp blast clears. */
const fall = (name: string): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'breakable',
  sprite: 'prop.stone_gap',
  size: 16,
  breaksBy: ['blast'],
});
const pocket = (name: string): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'firedamp',
  sprite: 'prop.firedamp',
  size: 16,
  flat: true,
});

const PARTS: FixtureDef[] = [
  reading('nn_lamp_rule', 'board'),
  reading('nn_last_board', 'ledger'),
  reading('nn_arrow', 'stone'),
  { kind: 'fixture.nn_lamp_broken', type: 'decor', sprite: 'prop.broken_lamp', size: 10 },
  { kind: 'fixture.nn_canary', type: 'decor', sprite: 'prop.canary_cage', size: 10 },
  pocket('nn_damp_gallery'),
  pocket('nn_damp_fall'),
  fall('nn_fall_stope'),
  fall('nn_fall_way'),
  torch('nn_torch_stope'),
  // The lamp trolley: a lamp burning on a cart on its own runners. Pushed into the pocket, it sets
  // the gas off, and the blast clears the fall.
  { ...basket('nn_trolley', `${ID}.n6`, 'nn_fall_way'), sprite: 'prop.dg_block_brazier' },
  // The crawl past the arrow (POW-M9-04): the old points lever, stiff enough to need Delving 30, the
  // shutter it lifts, and the lost line north, which comes out at Frostspine's A3.
  skilled('nn_deep_lever', 'delving', 30),
  gate('nn_deep_gate', 'nn_deep_lever'),
  {
    kind: 'fixture.nn_deep_rail',
    type: 'portal',
    cross: { region: 'frostspine', x: 79, y: 359 },
  },
  // Its other end, which stands in Frostspine's rail mouth: back down to the sealed level's floor.
  {
    kind: 'fixture.cross_deep_rail_frostspine',
    type: 'portal',
    cross: { region: 'ironvale', ...DEEP_RAIL_LANDING },
  },
  chest(ID, 'nn_chest_lamp', { items: [{ item: 'item.lantern_guarded', qty: 1 }] }),
  chest(ID, 'nn_chest_stope', {
    items: [
      { item: 'item.deepiron_ore', qty: 3 },
      { item: 'item.coal', qty: 6 },
    ],
    coin: 90,
  }),
  chest(ID, 'nn_chest_flood', {
    items: [
      { item: 'item.deepiron_ingot', qty: 2 },
      { item: 'item.fire_opal', qty: 1 },
    ],
    coin: 160,
  }),
];

/**
 * Number Nine, its mouth at the old adit above the camp. `lostLine` is the door of the sealed level:
 * its tile there, and the region tile at the other end, in the Switchyard's terminus.
 */
export function numberNineAt(
  mouth: { x: number; y: number },
  lostLine: { room: string; tile: { x: number; y: number }; at: { x: number; y: number } },
) {
  return defineDungeon({
    id: ID,
    prefix: 'nn',
    origin: NUMBER_NINE_ORIGIN,
    theme: 'nine',
    keys: KEYS,
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('n1', 'X'),
      kind: 'fixture.nn_mouth',
      exitKind: 'fixture.nn_exit',
      more: LOOKS.opening,
    },
    def: {
      // A guarded lantern lies in the office; Delving and Ember help, and are not needed.
      skills: [],
      entrance: 'n1',
      boss: 'boss.firedamp',
      region: 'ironvale',
      estMinutes: 40,
    },
    doors: [
      {
        room: lostLine.room,
        tile: lostLine.tile,
        at: lostLine.at,
        kind: 'fixture.nn_lost_line',
        outKind: 'fixture.sy_lost_line',
      },
    ],
    parts: PARTS,
  });
}

/** The tile of the sealed level the lost line comes in at. */
export const NUMBER_NINE_SEALED = M.at('n8', 'Z');
