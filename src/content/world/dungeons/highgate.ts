/**
 * The Highgate (POW-M8-08 part B2b, regions/04-ironvale section 8, design in
 * `docs/design/regions/04-ironvale-dungeons-b2.md`): the fortified gate and tunnel through the
 * mountains north toward Frostspine. Idea: machines on a cycle. Gear doors slide in and out of the
 * way on their own beat, lifts ride a counterweight, and the Gatekeeper guards the gate.
 *
 * - The gatehouse (teach): two gear doors, each open for a while, then shut. Read the beat.
 * - The gear hall: three towers branch off it, and the way to the arena is barred three times.
 * - The three towers: a lift up a shaft; a platform pushed along and then up; a climb through two
 *   more gear doors. At the top of each, a lever lifts one bar, and a chest holds one of the
 *   Gatekeeper's control parts (cog, cam, spring).
 * - The Gatekeeper's hall (boss). Two ways past it:
 *   - The fight, in three phases: a sweeping arm on a fixed rhythm; pistons that raise the floor
 *     in bands; overdrive, faster, with vents that scald.
 *   - The Master Key: the three control parts, the blank forged at the hall's forge (Smithing 30),
 *     cut at the bench to the gate's pattern (Tinkering 30), and turned in the keyhole. It stands
 *     down. Either way `cleared:boss.gatekeeper` is set, the same chest opens, and the bars at the
 *     gate's back let the way through to the landing yard toward Frostspine.
 * - The engineers' room (return secret): reached only by the ice chimney; fragment slot IV-F09.
 *
 * Rooms sit in the rock under the rail yards, from chunk row 16, on 32 tile cells.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps } from './draw';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import { LOOKS } from './looks';

const ID = 'dungeon.highgate';
export const HIGHGATE_ORIGIN = { x: 128, y: 16 * 32 } as const;
/** The landing yard's door, on the yard's inside (stamp `frostspine_yard` at 168, 2). */
export const HIGHGATE_YARD_DOOR = { x: 175, y: 8 } as const;
/** The hatch at the top of the ice chimney (stamp `ice_chimney` at 184, 6), into the engineers' room. */
export const HIGHGATE_CHIMNEY_DOOR = { x: 188, y: 8 } as const;

const M = roomMaps({
  // The gatehouse: two gear doors on the way in, each in and out of its pocket on its own beat.
  h1: [
    '##############',
    '######A#######',
    '#####....#####',
    '####......####',
    '####......####',
    '#####.########',
    '#####g.#######',
    '#####.########',
    '###.......####',
    '###..O.O..####',
    '###........###',
    '#########.####',
    '########.q####',
    '#########.####',
    '####.......###',
    '####.......###',
    '#####..X..####',
    '##############',
  ],
  // The gear hall: the towers' ways, the three bars before the arena, and the key workshop.
  h2: [
    '######################',
    '##########E###########',
    '##########.###########',
    '##########a###########',
    '##########b###########',
    '##########c###########',
    '########.....#########',
    '######....e....#######',
    '####...O.....O...#####',
    '###B.............C####',
    '####..k...w...j..#####',
    '####.............#####',
    '#####...O...O...######',
    '######....r....D######',
    '#######.Z.....########',
    '##########A###########',
    '######################',
  ],
  // The counterweight tower: a lift rides the shaft to the top, where the first lever and part are.
  h3: [
    '################',
    '######hl########',
    '#####......#####',
    '#####......#####',
    '####________####',
    '####________####',
    '####________####',
    '####________####',
    '####________####',
    '#####....u.#####',
    '#####......#####',
    '#####..B...#####',
    '################',
  ],
  // The piston tower: one platform, pushed out along the shaft and then up it.
  h4: [
    '################',
    '##..hl##########',
    '##....##########',
    '##..############',
    '##__############',
    '##_________u.###',
    '##_________..###',
    '###########..###',
    '###########..###',
    '#########..C.###',
    '################',
  ],
  // The gear tower: a climb through two more gear doors, past a Gravel Golem at work.
  h5: [
    '################',
    '##hl############',
    '##....##########',
    '#####.##########',
    '#####g.#########',
    '#####.##########',
    '###.......######',
    '###..e....######',
    '###.......######',
    '#########.######',
    '########.q######',
    '#########.######',
    '#####.......####',
    '#####...D...####',
    '################',
  ],
  // The Gatekeeper's hall: the arena, its keyhole on the near side.
  h6: [
    '########################',
    '###########F############',
    '#########......#########',
    '#######..........#######',
    '#####..............#####',
    '####....O......O....####',
    '###..................###',
    '###..................###',
    '###.........w........###',
    '###..................###',
    '###..................###',
    '####....O......O....####',
    '#####..............#####',
    '#######...q..h.#########',
    '#########..E...#########',
    '########################',
  ],
  // The gate's back: the bars that the Gatekeeper's end lifts, and the door to the landing yard.
  h7: [
    '################',
    '#######Y########',
    '######...#######',
    '#######uv#######',
    '#####......#####',
    '####........####',
    '####..O..O..####',
    '####........####',
    '####.Z......####',
    '#######F########',
    '################',
  ],
  // The engineers' room above the gate: no door inside, only the hatch at the ice chimney's top.
  h8: [
    '############',
    '#####G######',
    '####....####',
    '###..d..t###',
    '###......###',
    '###.h..b.###',
    '############',
  ],
});

const GOLEM = 'spawner.ivd_gravel_golem';

const SPECS: readonly RoomSpec[] = [
  {
    id: 'h1',
    col: 0,
    row: 0,
    ...M.size('h1'),
    keys: { g: 'fixture.hg_gear_1', q: 'fixture.hg_gear_2' },
  },
  {
    id: 'h2',
    col: 1,
    row: 0,
    ...M.size('h2'),
    keys: {
      a: 'fixture.hg_bar_a',
      b: 'fixture.hg_bar_b',
      c: 'fixture.hg_bar_c',
      k: 'fixture.hg_blank_forge',
      j: 'fixture.hg_key_bench',
      w: 'fixture.hg_key_pattern',
      r: 'fixture.rest_point',
      e: GOLEM,
    },
  },
  {
    id: 'h3',
    col: 2,
    row: 0,
    ...M.size('h3'),
    keys: { u: 'fixture.hg_lift_a', h: 'fixture.hg_chest_cog', l: 'fixture.hg_lever_a' },
  },
  {
    id: 'h4',
    col: 3,
    row: 0,
    ...M.size('h4'),
    keys: { u: 'fixture.hg_lift_b', h: 'fixture.hg_chest_cam', l: 'fixture.hg_lever_b' },
  },
  {
    id: 'h5',
    col: 0,
    row: 1,
    ...M.size('h5'),
    keys: {
      g: 'fixture.hg_gear_3',
      q: 'fixture.hg_gear_4',
      h: 'fixture.hg_chest_spring',
      l: 'fixture.hg_lever_c',
      e: GOLEM,
    },
  },
  {
    id: 'h6',
    col: 1,
    row: 1,
    ...M.size('h6'),
    keys: {
      w: 'spawner.hg_gatekeeper',
      q: 'fixture.hg_keyhole',
      h: 'fixture.hg_chest_boss',
    },
  },
  {
    id: 'h7',
    col: 2,
    row: 1,
    ...M.size('h7'),
    keys: { u: 'fixture.hg_yard_gate_a', v: 'fixture.hg_yard_gate_b' },
  },
  {
    id: 'h8',
    col: 3,
    row: 1,
    ...M.size('h8'),
    keys: {
      h: 'fixture.hg_chest_engineers',
      // Old writing (IV-F09).
      t: 'fixture.lore_iv_f09',
      d: 'desk',
      b: 'bunk',
    },
    extra: { outsideOnly: true },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('h1', 'h2', 'A'), kind: 'open' },
  { ...M.join('h2', 'h3', 'B'), kind: 'open' },
  { ...M.join('h2', 'h4', 'C'), kind: 'open' },
  { ...M.join('h2', 'h5', 'D'), kind: 'open' },
  { ...M.join('h2', 'h6', 'E'), kind: 'open' },
  { ...M.join('h6', 'h7', 'F'), kind: 'open' },
  // From the gate's back down to the gear hall once the Gatekeeper is done: the old service stair.
  { ...M.join('h7', 'h2', 'Z'), kind: 'shortcut' },
];

/** A gear door: a wheel of iron that rolls out of its pocket across a doorway and back, on a beat. */
const gear = (name: string, dx: number, pauseTicks: number): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'mover',
  dungeon: ID,
  sprite: 'prop.gear_door',
  size: 16,
  mover: {
    w: 1,
    h: 1,
    path: [
      [0, 0],
      [dx, 0],
    ],
    ticksPerTile: 24,
    pauseTicks,
    wall: true,
  },
});

/** A lift: a two by two iron platform the counterweight carries along its path and back. */
const lift = (name: string, path: readonly (readonly [number, number])[]): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'mover',
  dungeon: ID,
  sprite: 'prop.mover_plank',
  mover: { w: 2, h: 2, path, ticksPerTile: 18, pauseTicks: 90 },
});

const latched = (name: string): FixtureDef => lever(name, { latch: true });

const PARTS: FixtureDef[] = [
  gear('hg_gear_1', 1, 75),
  gear('hg_gear_2', -1, 55),
  gear('hg_gear_3', 1, 60),
  gear('hg_gear_4', -1, 70),
  lift('hg_lift_a', [
    [0, 0],
    [0, -7],
  ]),
  lift('hg_lift_b', [
    [0, 0],
    [-9, 0],
    [-9, -3],
  ]),
  // A lever at the top of each tower lifts one of the three bars before the arena.
  latched('hg_lever_a'),
  latched('hg_lever_b'),
  latched('hg_lever_c'),
  gate('hg_bar_a', 'hg_lever_a'),
  gate('hg_bar_b', 'hg_lever_b'),
  gate('hg_bar_c', 'hg_lever_c'),
  // The Master Key: the blank forged, then cut, then turned in the keyhole by the arena's door.
  skilled('hg_blank_forge', 'smithing', 30),
  skilled('hg_key_bench', 'tinkering', 30),
  reading('hg_key_pattern', 'board'),
  latched('hg_keyhole'),
  chest(ID, 'hg_chest_cog', { items: [{ item: 'item.hg_cog', qty: 1 }], coin: 90 }),
  chest(ID, 'hg_chest_cam', { items: [{ item: 'item.hg_cam', qty: 1 }], coin: 90 }),
  chest(ID, 'hg_chest_spring', { items: [{ item: 'item.hg_spring', qty: 1 }], coin: 90 }),
  ...['a', 'b'].map((k) =>
    gate(`hg_yard_gate_${k}`, undefined, { flagGate: 'cleared:boss.gatekeeper' }),
  ),
  chest(
    ID,
    'hg_chest_boss',
    {
      items: [
        { item: 'item.deepiron_ingot', qty: 3 },
        { item: 'item.brass_fittings', qty: 3 },
      ],
      coin: 320,
    },
    { needsFlag: 'cleared:boss.gatekeeper' },
  ),
  chest(ID, 'hg_chest_engineers', {
    items: [
      { item: 'item.rivets', qty: 6 },
      { item: 'item.deepiron_ore', qty: 3 },
    ],
    coin: 200,
  }),
];

/** The Highgate, its mouth the gate across the pass. */
export function highgateAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'hg',
    origin: HIGHGATE_ORIGIN,
    theme: 'highgate',
    keys: {},
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('h1', 'X'),
      kind: 'fixture.hg_mouth',
      exitKind: 'fixture.hg_exit',
      more: LOOKS.opening,
    },
    def: {
      // The fight or the Master Key; the key asks Smithing and Tinkering.
      skills: ['skill.smithing', 'skill.tinkering'],
      entrance: 'h1',
      boss: 'boss.gatekeeper',
      region: 'ironvale',
      estMinutes: 40,
    },
    doors: [
      {
        room: 'h7',
        tile: M.at('h7', 'Y'),
        at: HIGHGATE_YARD_DOOR,
        kind: 'fixture.hg_yard',
        outKind: 'fixture.hg_yard_out',
        look: LOOKS.steps,
      },
      {
        room: 'h8',
        tile: M.at('h8', 'G'),
        at: HIGHGATE_CHIMNEY_DOOR,
        kind: 'fixture.hg_hatch',
        outKind: 'fixture.hg_hatch_out',
        look: LOOKS.opening,
      },
    ],
    parts: PARTS,
  });
}
