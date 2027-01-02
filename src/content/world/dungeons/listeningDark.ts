/**
 * The Listening Dark (POW-M9-09, regions/09-the-undercroft): the seventh depth, tier 7. No lamp will light
 * here. Idea: sound. A step, a blow or a note draws the walls for a moment, and whatever else is down
 * there hears it too. A Listener has no eyes at all: it goes to the last thing it heard.
 *
 * - The first passage (teach): walk, and see by walking.
 * - The windings: two Listeners, and two things to send them after.
 * - The shell: a quiet place with something in it.
 * - The gravel: glass underfoot, and a way round it that is only cloth.
 * - The choir: six of them, all facing the way out.
 * - The foot of the shaft, where a lamp burns as it should.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { LODESTONE_STAIR } from './lodestoneHalls';
import { chest, gate, reading } from './parts';
import type { DungeonEdge } from './types';
import {
  chime,
  fill,
  hangingLamp,
  left,
  liftDoor,
  liftParts,
  stairDown,
  strongbox,
  tucked,
} from './undercroftParts';

const ID = 'dungeon.uc_listening';
export const LISTENING_ORIGIN = { x: 3 * 32, y: 6 * 32 } as const;

const M = roomMaps({
  // The first passage (teach).
  e1: fill([
    '############################',
    '####....########......######',
    '###......######........#####',
    '#X...n....####....##....####',
    '###.......###....####....###',
    '####..1..###....######...###',
    '#####....##....#######...###',
    '######........########..####',
    '#######......#########...A##',
    '########...############..###',
    '############################',
  ]),
  // The windings.
  e2: fill([
    '############################',
    '#####.....####....##########',
    '####..###......##......#####',
    '###..#####.######.####..####',
    '#A...#####.##....######..###',
    '####..###..##.##.######...##',
    '#####.....###.##...####..1##',
    '######.#####..####......####',
    '######...k...####..###..####',
    '#######.####.#####.####..###',
    '####....####......k####..###',
    '###..2..#########.....#...##',
    '####....##########.##.....##',
    '######.###########.####.B###',
    '######.....C######..########',
    '############################',
  ]),
  // The shell.
  e3: fill([
    '##################',
    '######......######',
    '####..........####',
    '###....####....###',
    '###...##..##...###',
    '#C....#..m.....###',
    '###...##..##...###',
    '###....####....###',
    '####..........####',
    '######......######',
    '##################',
  ]),
  // The gravel.
  e4: fill([
    '##########################',
    '######B###################',
    '######.###################',
    '####......################',
    '###..xxxxx..##############',
    '###.xxxxxxxxxx...#########',
    '###.xxxxkxxxxxxxxx..######',
    '###..xxxxxxxxxxxxxxx.#####',
    '####..xxxx##xxxxxkxx..####',
    '#####..xxx###xxxxxxxx..###',
    '#####..xxxx##xxxxxxxx..###',
    '######..xxxxxxxxkxxxx..###',
    '#######...xxxxxxxxxx..####',
    '#########.....xxxx....####',
    '############........######',
    '################D#########',
    '##########################',
  ]),
  // The choir.
  e5: fill([
    '############################',
    '#############E##############',
    '#############.##############',
    '#############g##############',
    '#######..............#######',
    '#####....h..h..h..h....#####',
    '####....................####',
    '###......h........h......###',
    '###......................###',
    '##1.......................##',
    '##........................##',
    '###......................2##',
    '###......................###',
    '####....................####',
    '######.....n..........######',
    '#############D##############',
    '############################',
  ]),
  // The foot of the shaft.
  e6: fill([
    '######################',
    '########Y#############',
    '########.#############',
    '########g#############',
    '####..v....###########',
    '#E...........w...#####',
    '####....l.......p..###',
    '#####......Z......####',
    '######..........######',
    '######################',
  ]),
});

const k = (n: string): string => `fixture.uc7_${n}`;
const LISTENER = 'spawner.ucd_listener';
const room = (id: string, col: number, row: number, keys: RoomKeys, deaf = true): RoomSpec => ({
  id,
  col,
  row,
  ...M.size(id as 'e1'),
  keys,
  extra: { dark: true, ...(deaf ? { deaf: true as const } : {}) },
});

const SPECS: readonly RoomSpec[] = [
  room('e1', 0, 0, { '1': k('chime_first'), n: k('board_first') }),
  room('e2', 1, 0, { '1': k('chime_east'), '2': k('chime_west'), k: LISTENER }),
  {
    ...room('e3', 0, 1, { m: 'fixture.uc_secret_shell' }),
    objects: [{ ...left(M.at('e3', 'm')), kind: 'fixture.uc_secret_shell_vigil' }],
  },
  room('e4', 1, 1, { x: 'glass@', k: `glass@${LISTENER}` }),
  room('e5', 1, 2, {
    '1': k('chime_choir'),
    '2': k('chime_great'),
    g: k('gate_choir'),
    h: 'spawner.ucd_chorister',
    n: k('board_choir'),
  }),
  {
    ...room(
      'e6',
      0,
      2,
      {
        l: k('lamp_e6'),
        w: 'fixture.waystone',
        g: k('lift_gate'),
        v: k('lift_wheel'),
        p: k('chest_choir'),
      },
      false,
    ),
    objects: [{ x: 6, y: 7, kind: k('strongbox') }],
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('e1', 'e2', 'A'), kind: 'open' },
  { ...M.join('e2', 'e3', 'C'), kind: 'open' },
  { ...M.join('e2', 'e4', 'B'), kind: 'open' },
  { ...M.join('e4', 'e5', 'D'), kind: 'open' },
  { ...M.join('e5', 'e6', 'E'), kind: 'open' },
];

const PARTS: FixtureDef[] = [
  hangingLamp('uc7_lamp_e6'),
  reading('uc7_board_first', 'stone'),
  chime('uc7_chime_first', 9, 30 * 3),
  chime('uc7_chime_east', 16, 30 * 8),
  chime('uc7_chime_west', 16, 30 * 8),
  chime('uc7_chime_choir', 14, 30 * 6),
  // The one the whole choir knows. While it sounds they have no ears for anything else.
  chime('uc7_chime_great', 30, 30 * 14, { sprite: 'prop.uc_great_chime', size: 14 }),
  gate('uc7_gate_choir', 'uc7_chime_great'),
  reading('uc7_board_choir', 'stone'),
  ...tucked(
    ID,
    'shell',
    { items: [{ item: 'item.essence_gale_old', qty: 2 }], coin: 620 },
    { skill: 'skill.performance', points: 50 },
  ),
  strongbox(ID, 7, 60, { items: [{ item: 'item.star_iron_ingot', qty: 2 }], coin: 480 }),
  ...liftParts(7),
  chest(ID, 'uc7_chest_choir', {
    items: [{ item: 'item.listeners_bell', qty: 1 }],
    coin: 560,
  }),
];

/** The Listening Dark. Its mouth is the stair past the Lodestone. */
export const LISTENING_DARK = defineDungeon({
  id: ID,
  prefix: 'uc7',
  origin: LISTENING_ORIGIN,
  theme: 'uc7',
  keys: {},
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: LODESTONE_STAIR,
    exit: M.at('e1', 'X'),
    kind: 'fixture.uc7_mouth',
    exitKind: 'fixture.uc7_exit',
    more: stairDown(7),
  },
  doors: [liftDoor(7, 'e6', M.at('e6', 'Y'))],
  def: { skills: [], entrance: 'e1', region: 'undercroft', estMinutes: 60 },
  parts: PARTS,
});

export const LISTENING_STAIR = LISTENING_DARK.regionTile('e6', M.at('e6', 'Z'));
export const LISTENING_STONE = LISTENING_DARK.regionTile('e6', M.at('e6', 'w'));
