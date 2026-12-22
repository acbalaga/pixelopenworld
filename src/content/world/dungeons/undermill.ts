/**
 * The Undermill (POW-M4-11, regions/01-dawnmeadow section 8): the old works under Millbrook's mill.
 * Idea: water level. Each sluice wheel sets the level of the rooms it serves. Low water (a wheel
 * thrown) drains the race so it can be crossed on foot, high water floats the rafts level with the
 * banks, and gates follow the same two levels. Every wheel can be turned from both sides of what it
 * moves, so nobody is left on the wrong bank. A Tide hit fills a basin, which holds a high gate
 * open whatever the wheel says. Rooms: the entry, the wheel hall with a sunken alcove, the sluice
 * gallery, the key room, the channel where the Millrace Eel lives, and a drained cistern behind a
 * seeping wall that a Tide hit bursts (return visit). 25 to 35 minutes.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import type { DungeonEdge } from './types';

const ID = 'dungeon.undermill';
export const UNDERMILL_ORIGIN = { x: 9 * 32, y: 12 * 32 } as const;
/** Where it opens: the old sluice door below Millbrook's mill, on the path to the south. */
export const UNDERMILL_MOUTH = { stamp: 'dg_mouth_arch', x: 284, y: 129 } as const;

/** The rooms as they lie. Capitals are the two ends of a way between rooms. */
const M = roomMaps({
  // The cellar: the race runs through it, and a plank floor crosses.
  u1: [
    '###############',
    '###...###...###',
    '##.s........s##',
    '#....c...c....#',
    '#............A#',
    '#~~~~~...~~~~~#',
    '#~~~~~...~~~~~#',
    '#.............#',
    '##.m.......b.##',
    '###.........###',
    '####..X..E.####',
    '###############',
  ],
  // The wheel hall. High water floats the raft `r` over, low water drains the race `f`. The wheel
  // stands in the wall between, so it can be turned from either side.
  u2: [
    '#############',
    '####B...#####',
    '###.....#####',
    '##........###',
    '#f..........#',
    '#...........#',
    '#...........#',
    '#....l......#',
    '#.........###',
    '#.........qa#',
    '#r..####w####',
    '#...###...n.#',
    '#...........#',
    '#A..........#',
    '##.b......m##',
    '###......####',
    '#############',
  ],
  // The sluice gallery: down to cross the race, up again to ride the raft. The seeping wall is `v`.
  u3: [
    '#############',
    '###C..###F###',
    '##....###v###',
    '##.........##',
    '##.........##',
    '#####r..#####',
    '#####...#####',
    '#...........#',
    '#.....k.....#',
    '##.........##',
    '######w#f..##',
    '####...#...##',
    '##.........##',
    '#...........#',
    '#B.........o#',
    '##..m....s.##',
    '#############',
  ],
  // The store room: the key among the cogs, and a dry place to sit.
  u4: [
    '#############',
    '#C...###....#',
    '#....###.y..#',
    '#..o.......##',
    '##.....k...##',
    '###..#####.##',
    '##...#~~~#..#',
    '#....#~~~#..#',
    '#..z.#####..#',
    '##.........##',
    '###..s..o.###',
    '######d######',
    '######.######',
    '######D######',
    '#############',
  ],
  // The channel: the eel's water stands either side until the wheels are thrown.
  u5: [
    '#################',
    '######..D..######',
    '###...........###',
    '##..c.......d..##',
    '#...............#',
    '#...............#',
    '#f............g.#',
    '#...............#',
    '#.......e.......#',
    '#...............#',
    '#...............#',
    '#...............#',
    '#...............#',
    '##.............##',
    '###..........h###',
    '#####..E...######',
    '#################',
  ],
  // The drained cistern.
  u6: [
    '###########',
    '####.F.####',
    '###.....###',
    '##..~~~..##',
    '#..~~~~~..#',
    '#.h~~~~~t.#',
    '#..~~~~~..#',
    '##..~~~..##',
    '###..b..###',
    '###########',
  ],
});

const KEYS: RoomKeys = { s: 'sacks', m: 'millwheel', o: 'cog', b: 'barrel' };

const SPECS: readonly RoomSpec[] = [
  {
    id: 'u1',
    col: 0,
    row: 0,
    ...M.size('u1'),
    keys: { c: 'spawner.dg_reed_crab' },
    extra: { start: { x: 6, y: 8 } },
  },
  {
    id: 'u2',
    col: 1,
    row: 0,
    ...M.size('u2'),
    keys: {
      f: 'fixture.um_race_a',
      r: 'fixture.um_raft_a',
      w: 'fixture.um_sluice_a',
      l: 'spawner.dg_marsh_leech',
      n: 'fixture.um_basin',
      q: 'fixture.um_gate_high_a',
      a: 'fixture.um_chest_a',
    },
  },
  {
    id: 'u3',
    col: 2,
    row: 0,
    ...M.size('u3'),
    keys: {
      f: 'fixture.um_race_b',
      r: 'fixture.um_raft_b',
      w: 'fixture.um_sluice_b',
      v: 'fixture.um_seep_wall',
      k: 'spawner.dgp_reed_crab',
    },
  },
  {
    id: 'u4',
    col: 0,
    row: 1,
    ...M.size('u4'),
    keys: {
      y: 'fixture.um_chest_key',
      k: 'spawner.dg_reed_crab',
      z: 'fixture.rest_point',
      d: 'fixture.um_door',
    },
    extra: { keys: ['item.mill_key'] },
  },
  {
    id: 'u5',
    col: 1,
    row: 1,
    ...M.size('u5'),
    keys: {
      e: 'spawner.um_eel',
      c: 'fixture.um_sluice_c',
      d: 'fixture.um_sluice_d',
      f: 'fixture.um_side_c',
      g: 'fixture.um_side_d',
      h: 'fixture.um_chest_den',
    },
  },
  {
    id: 'u6',
    col: 2,
    row: 1,
    ...M.size('u6'),
    keys: {
      h: 'fixture.um_chest_cistern',
      // A fragment slot, empty (DM-F08). Lore arrives in M10.
      t: 'marker.fragment.dm_f08',
      // The firebricks the baker left (the Cold Oven, M4-20).
      b: 'fixture.chest_firebrick',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('u1', 'u2', 'A'), kind: 'open' },
  { ...M.join('u2', 'u3', 'B'), kind: 'open' },
  { ...M.join('u3', 'u4', 'C'), kind: 'open' },
  { ...M.join('u4', 'u5', 'D'), kind: 'locked', key: 'item.mill_key' },
  { ...M.join('u5', 'u1', 'E'), kind: 'oneWay' },
  // The return visit: a Tide hit on the seeping wall.
  { ...M.join('u3', 'u6', 'F'), kind: 'open', skill: 'skill.tide' },
];

const switchPart = (kind: string): FixtureDef => ({
  kind,
  type: 'switch',
  sprite: 'prop.plate',
  size: 12,
});
const gate = (kind: string, sluice: string, when: 'low' | 'high', basin?: string): FixtureDef => ({
  kind,
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  water: { sluice, when, ...(basin ? { basin } : {}) },
});
/** Water that comes and goes with a wheel: `low` drains a race dry, `high` floats a raft across. */
const flood = (
  kind: string,
  sluice: string,
  when: 'low' | 'high',
  w: number,
  h: number,
): FixtureDef => ({ kind, type: 'flood', water: { sluice, when }, flood: { w, h } });
const chest = (
  kind: string,
  loot: NonNullable<FixtureDef['loot']>,
  extra: Partial<FixtureDef> = {},
): FixtureDef => ({
  kind,
  type: 'chest',
  dungeon: ID,
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...extra,
});

const PARTS: FixtureDef[] = [
  switchPart('fixture.um_sluice_a'),
  switchPart('fixture.um_sluice_b'),
  switchPart('fixture.um_sluice_c'),
  switchPart('fixture.um_sluice_d'),
  gate('fixture.um_gate_low_a', 'fixture.um_sluice_a', 'low'),
  gate('fixture.um_gate_high_a', 'fixture.um_sluice_a', 'high', 'fixture.um_basin'),
  gate('fixture.um_gate_low_b', 'fixture.um_sluice_b', 'low'),
  flood('fixture.um_race_a', 'fixture.um_sluice_a', 'low', 11, 2),
  flood('fixture.um_raft_a', 'fixture.um_sluice_a', 'high', 3, 2),
  flood('fixture.um_race_b', 'fixture.um_sluice_b', 'low', 3, 2),
  flood('fixture.um_raft_b', 'fixture.um_sluice_b', 'high', 3, 2),
  flood('fixture.um_side_c', 'fixture.um_sluice_c', 'low', 2, 6),
  flood('fixture.um_side_d', 'fixture.um_sluice_d', 'low', 2, 6),
  {
    kind: 'fixture.um_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.mill_key',
  },
  // A basin: a Tide hit fills it and it stays full.
  {
    kind: 'fixture.um_basin',
    type: 'element',
    sprite: 'prop.dg_basin',
    size: 16,
    onElement: { tide: 'open' },
  },
  {
    kind: 'fixture.um_seep_wall',
    type: 'breakable',
    sprite: 'prop.dg_crack',
    size: 16,
    breaksBy: ['tide'],
  },
  chest('fixture.um_chest_a', { items: [{ item: 'item.clay', qty: 3 }], coin: 30 }),
  chest('fixture.um_chest_key', { items: [{ item: 'item.mill_key', qty: 1 }] }),
  chest(
    'fixture.um_chest_den',
    { items: [{ item: 'item.fish_river', qty: 3 }], coin: 90 },
    {
      needsFlag: 'cleared:boss.millrace_eel',
    },
  ),
  chest('fixture.um_chest_cistern', { items: [{ item: 'item.copper_ingot', qty: 3 }], coin: 60 }),
];

export const UNDERMILL_BUILT = defineDungeon({
  id: ID,
  prefix: 'um',
  origin: UNDERMILL_ORIGIN,
  theme: 'undermill',
  keys: KEYS,
  rooms: SPECS,
  edges: EDGES,
  mouth: {
    at: { x: UNDERMILL_MOUTH.x + 1, y: UNDERMILL_MOUTH.y + 1 },
    exit: M.at('u1', 'X'),
    kind: 'fixture.um_mouth',
    exitKind: 'fixture.um_exit',
  },
  def: {
    // Tide is for the return visit only.
    skills: ['skill.tide'],
    entrance: 'u1',
    boss: 'boss.millrace_eel',
    region: 'dawnmeadow',
    estMinutes: 35,
  },
  parts: PARTS,
});
