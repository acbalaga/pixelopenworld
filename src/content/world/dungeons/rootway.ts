/**
 * The Rootway (POW-M4-21, regions/01-dawnmeadow section 8): Dawnmeadow's first cave. Light and
 * roots. Ten rooms on a grid of 32 tile cells under the region (chunk columns 4 to 6, rows 12 to
 * 15), each a walled stamp with its own portals. Two routes fork at R2: the Root Hall (fight, R3a)
 * and the Narrow Crawl (sneak, R3b). The dark gallery, the snare chamber, the stump puzzle with the
 * Root Key, a shortcut back to the mouth, the den and a secret behind a root wall follow.
 *
 * The data is the room graph the validator reads. `rootwayFixtures` and `rootwayRooms` turn it into
 * the portals, arrival markers and camera rooms the game needs, and `ROOTWAY_STAMPS` into the
 * stamps the region places.
 */
import type { FixtureDef, RoomDef } from '../fixtures';
import type { StampV2 } from '../../../sim/world/stamp';
import { CELL, defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import type { DungeonDef, DungeonEdge } from './types';

/** Where the Rootway's grid starts in the region (tiles). */
export const ROOTWAY_ORIGIN = { x: 4 * CELL, y: 12 * CELL } as const;
const ID = 'dungeon.rootway';

/**
 * The rooms as they lie (POW-M8-12). Capitals are the two ends of a way between rooms. What the
 * small letters are is in `KEYS`.
 */
const M = roomMaps({
  // The mouth: daylight, two Mosslings, and landings from the shortcut (I) and the den's drop (K).
  r1: [
    '################',
    '####..######..##',
    '###....##.....##',
    '##..m......m..##',
    '#.............A#',
    '#..............#',
    '##.g........r.##',
    '##...........###',
    '###I....X..K####',
    '################',
  ],
  // The fork: one great root parts the way. Left and up to the hall, right to the crawl.
  r2: [
    '#############',
    '###B...######',
    '##.....##C.##',
    '#..u..###..##',
    '#....####..##',
    '#...##r##...#',
    '#..###..##..#',
    '#..##....#..#',
    '#...........#',
    '#A..........#',
    '##...g.....##',
    '###.......###',
    '#############',
  ],
  // The Root Hall: a Spitbloom above, Mosslings below, and knots of root to break its line.
  r3a: [
    '##############',
    '######D..#####',
    '####......####',
    '##....b.....##',
    '#....####....#',
    '#....#####...#',
    '#..m.......m.#',
    '#............#',
    '###...OO...###',
    '##....OO....##',
    '#............#',
    '#..O......O..#',
    '#.....m......#',
    '##..........##',
    '####..g.B.####',
    '##############',
  ],
  // The Narrow Crawl: a boar asleep where the passage is tightest, and a pocket past it.
  r3b: [
    '#############',
    '##E...#######',
    '##....##..h##',
    '###..###...##',
    '###..#####.##',
    '###...###..##',
    '####...##.s##',
    '####.o......#',
    '####...######',
    '###...#######',
    '###..########',
    '###....C.####',
    '####....#####',
    '#############',
  ],
  // The Dark Gallery: three Glowcaps in the black, a cold torch in the middle.
  r4: [
    '##############',
    '#####F...#####',
    '###........###',
    '##..g....c..##',
    '#....####....#',
    '#...######...#',
    '#.c..####....#',
    '#............#',
    '###........###',
    '##..#...#...##',
    '#...#...#....#',
    '#......t..c..#',
    '#..#......#..#',
    '##.#..##..#.##',
    '##....##....##',
    '#D....##....E#',
    '#....####....#',
    '##############',
  ],
  // The Snare Chamber: past the roots the floor is round, and the roots close behind.
  r5: [
    '##############',
    '#####...G#####',
    '###........###',
    '##..........##',
    '#............#',
    '#.....x......#',
    '#............#',
    '#............#',
    '##..........##',
    '###........###',
    '####ddddd#####',
    '####.....#####',
    '###..k....####',
    '###.F.....####',
    '##############',
  ],
  // The stumps and the light: two shafts of day, each to wake a knot that holds a root gate shut.
  // Stump `s` stands where both must pass, `y` in the way of the second, and the glass faces wrong.
  r6: [
    '#############',
    '#..Hw...#c..#',
    '#.......##..#',
    '#L..s....v#p#',
    '##......###q#',
    '#...........#',
    '#...........#',
    '#..........##',
    '#......r....#',
    '#...........#',
    '#...n...y..W#',
    '##.........##',
    '##.z.......##',
    '###....G..###',
    '#############',
  ],
  // The way back (I), the den's door (J), the root wall of the heart (L), and a place to rest.
  r7: [
    '###############',
    '#####J#####L###',
    '#####.#####.###',
    '#####d#####w###',
    '###.........###',
    '##..q.......v##',
    '#I....z.......#',
    '#.......O.....#',
    '##..i........##',
    '###....g..H####',
    '###############',
  ],
  // The Den: in at the foot, out at the head for anyone who would rather run.
  r8: [
    '#################',
    '######..K..######',
    '####.........####',
    '###...........###',
    '##.O.........O.##',
    '##.............##',
    '#...............#',
    '#.......b.......#',
    '#...............#',
    '#...............#',
    '##.............##',
    '##.O.........O.##',
    '###...........###',
    '####..k....h.####',
    '######.....######',
    '#######.J.#######',
    '#################',
  ],
  // The Root Heart.
  r9: [
    '###########',
    '####...####',
    '###..e..###',
    '##.p...c.##',
    '##...g...##',
    '##.g...g.##',
    '###.....###',
    '####.L.####',
    '###########',
  ],
});

/** What the small letters are, in every room. */
const KEYS: RoomKeys = {
  g: 'glowtree',
  r: 'rootcoil',
  u: 'stump',
  k: 'bones',
  m: 'spawner.mossling',
};

const SPECS: readonly RoomSpec[] = [
  { id: 'r1', col: 0, row: 0, ...M.size('r1'), extra: { start: { x: 8, y: 6 } } },
  { id: 'r2', col: 1, row: 0, ...M.size('r2') },
  { id: 'r3a', col: 2, row: 0, ...M.size('r3a'), keys: { b: 'spawner.spitbloom' } },
  {
    id: 'r3b',
    col: 1,
    row: 1,
    ...M.size('r3b'),
    // The patrol's satchel is the guard's request. The chest holds the manual for Hide.
    keys: {
      o: 'spawner.bramble_boar',
      s: 'fixture.satchel',
      h: 'fixture.chest_manual_hide',
    },
  },
  {
    id: 'r4',
    col: 2,
    row: 1,
    ...M.size('r4'),
    keys: { c: 'spawner.rw_glowcap', t: 'fixture.torch' },
    extra: { dark: true },
  },
  {
    id: 'r5',
    col: 2,
    row: 2,
    ...M.size('r5'),
    keys: { d: 'fixture.rw_arena_door', x: 'fixture.rw_arena' },
  },
  {
    id: 'r6',
    col: 1,
    row: 2,
    ...M.size('r6'),
    keys: {
      L: 'fixture.rw_shaft_a',
      W: 'fixture.rw_shaft_b',
      n: 'fixture.rw_glass',
      s: 'fixture.rw_stump_a',
      y: 'fixture.rw_stump_b',
      v: 'fixture.rw_knot_a',
      w: 'fixture.rw_knot_b',
      p: 'fixture.rw_gate_a',
      q: 'fixture.rw_gate_b',
      z: 'fixture.reset_post',
      c: 'fixture.rw_chest_key',
    },
    extra: { reset: true, keys: ['item.root_key'] },
  },
  {
    id: 'r7',
    col: 0,
    row: 1,
    ...M.size('r7'),
    keys: {
      d: 'fixture.rw_door_den',
      w: 'fixture.wall_heavy',
      z: 'fixture.rest_point',
      v: 'node.copper_vein',
      i: 'node.iron_vein',
      q: 'stump',
    },
  },
  {
    id: 'r8',
    col: 0,
    row: 2,
    ...M.size('r8'),
    keys: { b: 'spawner.rw_bramblehide', h: 'fixture.rw_chest_den' },
  },
  {
    id: 'r9',
    col: 0,
    row: 3,
    ...M.size('r9'),
    keys: {
      p: 'fixture.chest_manual_palm',
      c: 'fixture.rw_chest_heart',
      // A fragment slot, empty (DM-F07). Lore arrives in M10.
      e: 'marker.fragment.dm_f07',
    },
  },
];

/** The edges, with the portal tile on each side. See the file comment for the routes. */
const EDGES: readonly DungeonEdge[] = [
  { ...M.join('r1', 'r2', 'A'), kind: 'open' },
  { ...M.join('r2', 'r3a', 'B'), kind: 'open' },
  { ...M.join('r2', 'r3b', 'C'), kind: 'open' },
  { ...M.join('r3a', 'r4', 'D'), kind: 'open' },
  { ...M.join('r3b', 'r4', 'E'), kind: 'open', skill: 'skill.stealth' },
  { ...M.join('r4', 'r5', 'F'), kind: 'open' },
  { ...M.join('r5', 'r6', 'G'), kind: 'open' },
  { ...M.join('r6', 'r7', 'H'), kind: 'open' },
  { ...M.join('r7', 'r1', 'I'), kind: 'shortcut' },
  { ...M.join('r7', 'r8', 'J'), kind: 'locked', key: 'item.root_key' },
  { ...M.join('r8', 'r1', 'K'), kind: 'oneWay' },
  { ...M.join('r7', 'r9', 'L'), kind: 'open', skill: 'skill.heavy_arms' },
];

/** The region tile the outside mouth stands on, at the great oak on Hollow Downs. */
export const ROOTWAY_MOUTH = { x: 119, y: 250 } as const;

/** The fixture kinds of the rooms' own puzzles, doors, gates and chests. */
function partsList(): FixtureDef[] {
  const stump = (k: 'a' | 'b'): FixtureDef => ({
    kind: `fixture.rw_stump_${k}`,
    type: 'block',
    sprite: 'prop.block',
    size: 14,
    gate: `fixture.rw_gate_${k}`,
    room: `${ID}.r6`,
  });
  return [
    stump('a'),
    stump('b'),
    // Two shafts of daylight, a pane of old glass that turns the second, and the root knots they wake.
    {
      kind: 'fixture.rw_shaft_a',
      type: 'beam',
      sprite: 'prop.dg_beam',
      size: 14,
      beam: { dir: 2 },
    },
    {
      kind: 'fixture.rw_shaft_b',
      type: 'beam',
      sprite: 'prop.dg_beam',
      size: 14,
      beam: { dir: 6 },
    },
    { kind: 'fixture.rw_glass', type: 'switch', sprite: 'prop.dg_prism', size: 12, prism: true },
    { kind: 'fixture.rw_knot_a', type: 'lens', sprite: 'prop.dg_lens', size: 14 },
    { kind: 'fixture.rw_knot_b', type: 'lens', sprite: 'prop.dg_lens', size: 14 },
    {
      kind: 'fixture.rw_gate_a',
      type: 'gate',
      sprite: 'prop.gate',
      size: 16,
      plate: 'fixture.rw_knot_a',
    },
    {
      kind: 'fixture.rw_gate_b',
      type: 'gate',
      sprite: 'prop.gate',
      size: 16,
      plate: 'fixture.rw_knot_b',
    },
    {
      kind: 'fixture.rw_chest_key',
      type: 'chest',
      dungeon: ID,
      sprite: 'prop.chest',
      size: 12,
      loot: { items: [{ item: 'item.root_key', qty: 1 }] },
    },
    {
      kind: 'fixture.rw_door_den',
      type: 'door',
      sprite: 'prop.door_locked',
      size: 16,
      key: 'item.root_key',
    },
    // The snare chamber: a gate behind the avatar, and what comes from the floor.
    {
      kind: 'fixture.rw_arena_door',
      type: 'gate',
      sprite: 'prop.gate',
      size: 16,
      arenaDoor: true,
    },
    {
      kind: 'fixture.rw_arena',
      type: 'arena',
      arena: {
        radius: 40,
        doors: ['fixture.rw_arena_door'],
        waves: [
          { creature: 'creature.root_grub', count: 3 },
          { creature: 'creature.bramble_boar', count: 1 },
        ],
      },
    },
    {
      kind: 'fixture.rw_chest_den',
      type: 'chest',
      dungeon: ID,
      sprite: 'prop.chest',
      size: 12,
      loot: { items: [{ item: 'item.herbed_skewer', qty: 2 }], coin: 60 },
      // Shut for anyone who fled past the boss to the drop.
      needsFlag: 'cleared:boss.old_bramblehide',
    },
    {
      kind: 'fixture.rw_chest_heart',
      type: 'chest',
      dungeon: ID,
      sprite: 'prop.chest',
      size: 12,
      loot: { items: [{ item: 'item.copper_ingot', qty: 3 }], coin: 40 },
    },
  ];
}

const D = defineDungeon({
  id: ID,
  prefix: 'rw',
  origin: ROOTWAY_ORIGIN,
  theme: 'rootway',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: ROOTWAY_MOUTH,
    exit: M.at('r1', 'X'),
    kind: 'fixture.rootway_mouth',
    exitKind: 'fixture.rootway_exit',
  },
  def: {
    // Skills a character at this cave's tier has. Heavy Arms is for the secret only.
    skills: ['skill.stealth', 'skill.athletics', 'skill.heavy_arms'],
    entrance: 'r1',
    boss: 'boss.old_bramblehide',
    // The design's first-clear target for the target loadout is 12 to 18 minutes (regions/01).
    region: 'dawnmeadow',
    estMinutes: 15,
  },
  parts: partsList(),
});

export const ROOTWAY_BUILT = D;
export const ROOTWAY: DungeonDef = D.def;

/** Tile of a room's top left in the region. */
export const roomOrigin = D.roomOrigin;

/** Where a tile of a room is in the region. */
export const regionTile = D.regionTile;

/** The portal fixture that takes the avatar from room `from` into room `to`, as a Trial can name it. */
export const rootwayPortal = D.portal;

/** The id the avatar's room has while it stands in a Rootway room. */
export const rootwayRoomId = D.roomId;

/** Portals and arrival markers for every edge, the mouth and the exit, as fixtures. */
export const rootwayFixtures = D.fixtures;

/** The fixture kinds of the rooms' own puzzles, doors, gates and chests. */
export const rootwayParts = D.parts;

/** The camera rooms, in region tiles. */
export const rootwayRooms = (): RoomDef[] => D.rooms();

/** The room stamps, with each room's portals and markers added, by stamp id. */
export const ROOTWAY_STAMPS: readonly StampV2[] = D.stamps;

/** Where each room stamp goes, for the region spec. */
export const rootwayPlacements = D.placements;
