/**
 * Saltreach's first two dungeons (POW-M8-06 part B1, regions/03-saltreach section 8), on the M4-08
 * framework and built with `defineDungeon`. Their rooms sit in the rock under the region, in chunk
 * rows 12 to 15, on 32 tile cells, as Whisperwood's do.
 *
 * - The Tidewell: the tide clock. Its rooms flood and drain with the tide (the tide mask below
 *   gives each wet room a band, and the swim rules of POW-M8-05 do the rest). Some ways are shut
 *   while the water is up, one is open only while it is up, and the deepest grotto is open only
 *   while `isLowestTide` holds. The old keeper's sluice holds the water where it stands for one
 *   turn, once a visit. Boss: the Sea Hag's Crab, faster in water.
 * - The Wreck of the Merrow: weight and tilt. Decks are `tilt` fixtures: they tip toward the
 *   heavier side, and loose barrels and creatures slide to the low side. Boss: the Drowned Captain,
 *   who slides and is open at each tip. The captain's sea chest is reached by tilting the flagship
 *   with two barrels brought from Port Brine.
 *
 * Ideas the framework has no rule for yet (a deck drawn at an angle, the avatar sliding with the
 * loose cargo) are built as far as the rules reach. The PR lists them as follow-ups.
 */
import type { FixtureDef } from '../fixtures';
import { Terrain } from '../tileset';
import { defineDungeon, type RoomSpec } from './build';
import type { DungeonEdge } from './types';

/** Where each dungeon's grid starts: chunk rows 12 and 13 for the Tidewell, 14 and 15 for the Merrow. */
export const TIDEWELL_ORIGIN = { x: 0, y: 12 * 32 } as const;
export const MERROW_ORIGIN = { x: 0, y: 14 * 32 } as const;

/** The mouth of each dungeon in the open world: region tiles of the portal. */
export const SR_DUNGEON_MOUTHS = {
  // Lampwick's hatch (stamps/saltreach `LAMPWICK_HATCH`, lampwick at 200, 232).
  tidewell: { x: 206, y: 249 },
  // The planked hatch on Wreck Isle's flagship (wreck isle at 292, 196).
  merrow: { x: 304, y: 206 },
} as const;

/** The Tidewell's wet rooms and the tide band of each: a tile floods while the tide is at least band * 10. */
export const TIDEWELL_BANDS: Readonly<Record<string, number>> = {
  t2: 6,
  t4: 4,
  t5: 6,
  t6: 5,
};

const column = (x: number, y0: number, y1: number, gaps: readonly number[] = []) =>
  Array.from({ length: y1 - y0 + 1 }, (_v, i): [number, number] => [x, y0 + i]).filter(
    ([, y]) => !gaps.includes(y),
  );
const row = (y: number, x0: number, x1: number, gaps: readonly number[] = []) =>
  Array.from({ length: x1 - x0 + 1 }, (_v, i): [number, number] => [x0 + i, y]).filter(
    ([x]) => !gaps.includes(x),
  );

const open = (
  from: string,
  to: string,
  at: [number, number],
  arrive: [number, number],
): DungeonEdge => ({
  from,
  to,
  kind: 'open',
  at: { x: at[0], y: at[1] },
  arrive: { x: arrive[0], y: arrive[1] },
});

const chest = (
  dungeon: string,
  kind: string,
  loot: NonNullable<FixtureDef['loot']>,
  extra: Partial<FixtureDef> = {},
): FixtureDef => ({
  kind,
  type: 'chest',
  dungeon,
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...extra,
});

const gate = (kind: string, more: Partial<FixtureDef>): FixtureDef => ({
  kind,
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  ...more,
});

// ---------------------------------------------------------------------------------------------
// The Tidewell
// ---------------------------------------------------------------------------------------------

const TW = 'dungeon.tidewell';
const TW_ROWS: readonly [number, number] = [TIDEWELL_ORIGIN.y, TIDEWELL_ORIGIN.y + 2 * 32];

const SAND = { floor: Terrain.Sand } as const;

const TIDEWELL_ROOMS: readonly RoomSpec[] = [
  {
    // The shaft under the hatch: dry, with a rest point and the first crabs.
    id: 't1',
    col: 0,
    row: 0,
    w: 20,
    h: 14,
    ...SAND,
    objects: [
      { x: 5, y: 5, kind: 'spawner.sdg_saltcrab' },
      { x: 14, y: 5, kind: 'spawner.sdg_saltcrab' },
      { x: 4, y: 10, kind: 'fixture.rest_point' },
    ],
    extra: { start: { x: 10, y: 8 } },
  },
  {
    // The upper cave: floods at high water. The keeper's sluice stands on its far wall.
    id: 't2',
    col: 1,
    row: 0,
    w: 24,
    h: 14,
    ...SAND,
    walls: row(7, 5, 14, [9, 10]),
    objects: [
      { x: 11, y: 3, kind: 'fixture.tdw_sluice' },
      { x: 6, y: 9, kind: 'spawner.sdw_brine_slug' },
      { x: 17, y: 9, kind: 'spawner.sdw_coral_crawler' },
      { x: 20, y: 3, kind: 'spawner.sdw_saltcrab' },
    ],
  },
  {
    // The dry gallery. A wall across its south end has two ways through: an open one down into the
    // sump, and a gate that stands open only while the water is low, a dry road to the bell cave.
    // The way east to the grotto stands open only at the lowest tide.
    id: 't3',
    col: 2,
    row: 0,
    w: 22,
    h: 14,
    ...SAND,
    walls: [...row(9, 1, 20, [5, 16]), ...column(17, 1, 8, [4])],
    objects: [
      { x: 16, y: 9, kind: 'fixture.tdw_gate_low' },
      { x: 17, y: 4, kind: 'fixture.tdw_gate_lowest' },
      { x: 5, y: 4, kind: 'spawner.sdg_cave_shrieker' },
      { x: 12, y: 5, kind: 'spawner.sdg_barnacle_brute' },
      { x: 4, y: 7, kind: 'fixture.rest_point' },
    ],
  },
  {
    // The sump: wet most of the time. West is the bell cave, and east a gate that opens only while the water is up.
    id: 't4',
    col: 2,
    row: 1,
    w: 24,
    h: 16,
    ...SAND,
    walls: column(18, 1, 14, [7]),
    objects: [
      { x: 18, y: 7, kind: 'fixture.tdw_gate_high' },
      { x: 6, y: 12, kind: 'fixture.tdw_chest_sump' },
      { x: 9, y: 5, kind: 'spawner.sdw_drowned_sailor' },
      { x: 13, y: 10, kind: 'spawner.sdw_coral_crawler' },
    ],
  },
  {
    // The drowned vault, east of the sump, reached by swimming through at high water.
    id: 't5',
    col: 3,
    row: 1,
    w: 14,
    h: 10,
    ...SAND,
    objects: [
      { x: 7, y: 3, kind: 'fixture.tdw_chest_vault' },
      { x: 4, y: 6, kind: 'spawner.sdw_drowned_sailor' },
    ],
  },
  {
    // The bell cave: open sand at low tide, water at high. The Sea Hag's Crab keeps a wrecked bell.
    id: 't6',
    col: 1,
    row: 1,
    w: 26,
    h: 18,
    ...SAND,
    objects: [
      { x: 13, y: 8, kind: 'spawner.tdw_crab' },
      { x: 13, y: 15, kind: 'fixture.tdw_chest_boss' },
    ],
  },
  {
    // The deepest grotto: open only while the lowest tide of the week is on.
    id: 't7',
    col: 3,
    row: 0,
    w: 14,
    h: 10,
    ...SAND,
    objects: [
      { x: 7, y: 3, kind: 'fixture.tdw_chest_secret' },
      // A fragment slot, empty (SR-F06). Lore arrives in M10.
      { x: 11, y: 5, kind: 'marker.fragment.sr_f06' },
    ],
  },
];

const TIDEWELL_EDGES: readonly DungeonEdge[] = [
  open('t1', 't2', [18, 6], [1, 6]),
  open('t2', 't3', [22, 6], [1, 6]),
  // Down into the sump, swum at high water.
  open('t3', 't4', [5, 12], [5, 1]),
  // The dry road to the bell cave, through a gate that stands open only while the water is low.
  open('t3', 't6', [16, 12], [13, 1]),
  // West from the sump to the bell cave.
  open('t4', 't6', [1, 12], [24, 12]),
  // East from the sump, through a gate that is open only while the water is up.
  open('t4', 't5', [22, 7], [1, 4]),
  // East from the gallery to the deepest grotto, open only at the lowest tide.
  open('t3', 't7', [20, 4], [1, 4]),
];

const TIDEWELL_PARTS: FixtureDef[] = [
  {
    kind: 'fixture.tdw_sluice',
    type: 'switch',
    dungeon: TW,
    sprite: 'prop.sluice',
    size: 12,
    latch: true,
    sluice: { rows: TW_ROWS },
  },
  gate('fixture.tdw_gate_low', { dungeon: TW, tideGate: { band: 4, opensWhen: 'dry' } }),
  gate('fixture.tdw_gate_high', { dungeon: TW, tideGate: { band: 6, opensWhen: 'flooded' } }),
  gate('fixture.tdw_gate_lowest', { dungeon: TW, tideGate: { opensWhen: 'lowest' } }),
  chest(TW, 'fixture.tdw_chest_sump', { items: [{ item: 'item.salt', qty: 3 }], coin: 40 }),
  chest(TW, 'fixture.tdw_chest_vault', {
    items: [{ item: 'item.essence_tide', qty: 1 }],
    coin: 70,
  }),
  chest(
    TW,
    'fixture.tdw_chest_boss',
    {
      items: [
        { item: 'item.essence_tide', qty: 2 },
        { item: 'item.bone_shard', qty: 3 },
      ],
      coin: 160,
    },
    { needsFlag: 'cleared:boss.sea_hags_crab' },
  ),
  chest(TW, 'fixture.tdw_chest_secret', {
    items: [{ item: 'item.manual_undertow', qty: 1 }],
    coin: 90,
  }),
];

export const TIDEWELL_BUILT = defineDungeon({
  id: TW,
  prefix: 'tdw',
  origin: TIDEWELL_ORIGIN,
  rooms: TIDEWELL_ROOMS,
  edges: TIDEWELL_EDGES,
  mouth: {
    at: SR_DUNGEON_MOUTHS.tidewell,
    exit: { x: 10, y: 1 },
    kind: 'fixture.tdw_mouth',
    exitKind: 'fixture.tdw_exit',
  },
  def: {
    skills: [],
    entrance: 't1',
    boss: 'boss.sea_hags_crab',
    region: 'saltreach',
    estMinutes: 30,
  },
  parts: TIDEWELL_PARTS,
});

// ---------------------------------------------------------------------------------------------
// The Wreck of the Merrow
// ---------------------------------------------------------------------------------------------

const MR = 'dungeon.merrow';
const PLANKS = { floor: Terrain.Planks, wall: 'tile.wall_timber' } as const;

const MERROW_ROOMS: readonly RoomSpec[] = [
  {
    // The breach in the hull, where the isle's sand runs under the planks.
    id: 'm1',
    col: 0,
    row: 0,
    w: 20,
    h: 12,
    ...PLANKS,
    objects: [
      { x: 5, y: 4, kind: 'spawner.sdg_wreck_rat' },
      { x: 13, y: 4, kind: 'spawner.sdg_wreck_rat' },
      { x: 4, y: 8, kind: 'fixture.rest_point' },
    ],
    extra: { start: { x: 9, y: 8 } },
  },
  {
    // The dinghy: the smallest deck. A barrel stands on the starboard half and a line holds the
    // port. Anyone's own weight tips it. The plate at the east end opens the gate.
    id: 'm2',
    col: 1,
    row: 0,
    w: 16,
    h: 9,
    ...PLANKS,
    walls: column(13, 1, 7, [1]),
    objects: [
      { x: 1, y: 1, kind: 'fixture.mr_deck_a' },
      { x: 8, y: 4, kind: 'fixture.mr_barrel_a' },
      { x: 12, y: 4, kind: 'fixture.mr_plate_a' },
      { x: 3, y: 6, kind: 'fixture.reset_post' },
      { x: 3, y: 1, kind: 'fixture.mr_line_a' },
      { x: 13, y: 1, kind: 'fixture.mr_gate_a' },
    ],
    extra: { reset: true },
  },
  {
    // The lashed hulls: a bigger deck with a line on each side and one barrel. Cut one line,
    // shift your weight, and the barrel goes where the deck tips.
    id: 'm3',
    col: 2,
    row: 0,
    w: 22,
    h: 12,
    ...PLANKS,
    walls: [...column(17, 1, 10, [2]), ...column(19, 1, 10, [2])],
    objects: [
      { x: 1, y: 1, kind: 'fixture.mr_deck_b' },
      { x: 4, y: 5, kind: 'fixture.mr_barrel_b' },
      { x: 1, y: 5, kind: 'fixture.mr_plate_b1' },
      { x: 3, y: 9, kind: 'fixture.reset_post' },
      { x: 16, y: 5, kind: 'fixture.mr_plate_b2' },
      { x: 3, y: 1, kind: 'fixture.mr_line_b1' },
      { x: 14, y: 1, kind: 'fixture.mr_line_b2' },
      { x: 17, y: 2, kind: 'fixture.mr_gate_b1' },
      { x: 19, y: 2, kind: 'fixture.mr_gate_b2' },
      { x: 8, y: 8, kind: 'spawner.sdg_drowned_sailor' },
    ],
    extra: { reset: true },
  },
  {
    // The flagship's quarterdeck: the Drowned Captain's. Two lines a side. Each cut tips it, and
    // each tip leaves the captain open.
    id: 'm4',
    col: 2,
    row: 1,
    w: 26,
    h: 16,
    ...PLANKS,
    objects: [
      { x: 1, y: 1, kind: 'fixture.mr_deck_c' },
      { x: 4, y: 1, kind: 'fixture.mr_line_c1' },
      { x: 8, y: 1, kind: 'fixture.mr_line_c2' },
      { x: 16, y: 1, kind: 'fixture.mr_line_c3' },
      { x: 20, y: 1, kind: 'fixture.mr_line_c4' },
      { x: 12, y: 8, kind: 'spawner.mr_captain' },
      { x: 12, y: 13, kind: 'fixture.mr_chest_boss' },
    ],
  },
  {
    // The flagship's hold: a barrel on a deck, two hatches that take ballast, and a closet.
    id: 'm5',
    col: 0,
    row: 1,
    w: 20,
    h: 12,
    ...PLANKS,
    walls: column(15, 1, 10, [2]),
    objects: [
      { x: 1, y: 1, kind: 'fixture.mr_deck_d' },
      { x: 4, y: 5, kind: 'fixture.mr_barrel_c' },
      { x: 14, y: 5, kind: 'fixture.mr_plate_c' },
      { x: 3, y: 9, kind: 'fixture.reset_post' },
      { x: 4, y: 1, kind: 'fixture.mr_stow_a' },
      { x: 6, y: 1, kind: 'fixture.mr_stow_b' },
      { x: 15, y: 2, kind: 'fixture.mr_gate_c' },
      { x: 17, y: 2, kind: 'fixture.mr_chest_secret' },
      // A fragment slot, empty (SR-F07). Lore arrives in M10.
      { x: 17, y: 5, kind: 'marker.fragment.sr_f07' },
    ],
    extra: { reset: true },
  },
];

const MERROW_EDGES: readonly DungeonEdge[] = [
  open('m1', 'm2', [18, 5], [1, 4]),
  open('m2', 'm3', [14, 1], [1, 6]),
  open('m3', 'm4', [20, 2], [1, 6]),
  // Down into the hold from the breach.
  open('m1', 'm5', [10, 10], [10, 1]),
];

const line = (kind: string): FixtureDef => ({
  kind,
  type: 'switch',
  dungeon: MR,
  sprite: 'prop.ballast_line',
  size: 12,
});

/** A cargo barrel: a block that is solved when `gate` is open, and goes home when its room is left unsolved. */
const barrel = (kind: string, gateKind: string, room: string): FixtureDef => ({
  kind,
  type: 'block',
  dungeon: MR,
  sprite: 'prop.barrel',
  size: 14,
  gate: gateKind,
  room: `${MR}.${room}`,
});

const plate = (kind: string): FixtureDef => ({
  kind,
  type: 'plate',
  dungeon: MR,
  sprite: 'prop.plate',
  size: 12,
});

const MERROW_PARTS: FixtureDef[] = [
  // The dinghy. Its own port line is the only ballast, so a barrel's weight or anyone's own tips it.
  {
    kind: 'fixture.mr_deck_a',
    type: 'tilt',
    dungeon: MR,
    tilt: {
      w: 12,
      h: 7,
      ballast: [{ kind: 'fixture.mr_line_a', side: 'port', weight: 2, while: 'shut' }],
    },
  },
  line('fixture.mr_line_a'),
  barrel('fixture.mr_barrel_a', 'fixture.mr_gate_a', 'm2'),
  plate('fixture.mr_plate_a'),
  gate('fixture.mr_gate_a', { dungeon: MR, plate: 'fixture.mr_plate_a' }),
  // The lashed hulls: a line each side, and a deck that asks for more than anyone's weight.
  {
    kind: 'fixture.mr_deck_b',
    type: 'tilt',
    dungeon: MR,
    tilt: {
      w: 16,
      h: 10,
      margin: 3,
      ballast: [
        { kind: 'fixture.mr_line_b1', side: 'port', weight: 4, while: 'shut' },
        { kind: 'fixture.mr_line_b2', side: 'starboard', weight: 4, while: 'shut' },
      ],
    },
  },
  line('fixture.mr_line_b1'),
  line('fixture.mr_line_b2'),
  barrel('fixture.mr_barrel_b', 'fixture.mr_gate_b2', 'm3'),
  plate('fixture.mr_plate_b1'),
  plate('fixture.mr_plate_b2'),
  gate('fixture.mr_gate_b1', { dungeon: MR, plate: 'fixture.mr_plate_b1' }),
  gate('fixture.mr_gate_b2', { dungeon: MR, plate: 'fixture.mr_plate_b2' }),
  // The quarterdeck: four lines of 6 and a margin of 5, so one cut tips it and a body's weight alone cannot.
  {
    kind: 'fixture.mr_deck_c',
    type: 'tilt',
    dungeon: MR,
    tilt: {
      w: 24,
      h: 14,
      margin: 5,
      ballast: [
        { kind: 'fixture.mr_line_c1', side: 'port', weight: 6, while: 'shut' },
        { kind: 'fixture.mr_line_c2', side: 'port', weight: 6, while: 'shut' },
        { kind: 'fixture.mr_line_c3', side: 'starboard', weight: 6, while: 'shut' },
        { kind: 'fixture.mr_line_c4', side: 'starboard', weight: 6, while: 'shut' },
      ],
    },
  },
  line('fixture.mr_line_c1'),
  line('fixture.mr_line_c2'),
  line('fixture.mr_line_c3'),
  line('fixture.mr_line_c4'),
  chest(
    MR,
    'fixture.mr_chest_boss',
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
  {
    kind: 'fixture.mr_deck_d',
    type: 'tilt',
    dungeon: MR,
    tilt: {
      w: 14,
      h: 10,
      margin: 3,
      ballast: [
        { kind: 'fixture.mr_stow_a', side: 'starboard', weight: 4, while: 'open' },
        { kind: 'fixture.mr_stow_b', side: 'starboard', weight: 4, while: 'open' },
      ],
    },
  },
  barrel('fixture.mr_barrel_c', 'fixture.mr_gate_c', 'm5'),
  plate('fixture.mr_plate_c'),
  gate('fixture.mr_gate_c', { dungeon: MR, plate: 'fixture.mr_plate_c' }),
  ...['a', 'b'].map((k): FixtureDef => ({
    kind: `fixture.mr_stow_${k}`,
    type: 'door',
    dungeon: MR,
    sprite: 'prop.door_locked',
    size: 14,
    key: 'item.ballast_barrel',
  })),
  chest(MR, 'fixture.mr_chest_secret', {
    items: [
      { item: 'item.sail_canvas', qty: 3 },
      { item: 'item.pitch', qty: 2 },
    ],
    coin: 120,
  }),
];

export const MERROW_BUILT = defineDungeon({
  id: MR,
  prefix: 'mr',
  origin: MERROW_ORIGIN,
  rooms: MERROW_ROOMS,
  edges: MERROW_EDGES,
  mouth: {
    at: SR_DUNGEON_MOUTHS.merrow,
    exit: { x: 10, y: 1 },
    kind: 'fixture.mr_mouth',
    exitKind: 'fixture.mr_exit',
  },
  def: {
    skills: [],
    entrance: 'm1',
    boss: 'boss.drowned_captain',
    region: 'saltreach',
    estMinutes: 30,
  },
  parts: MERROW_PARTS,
});

/** Saltreach's dungeons so far (B2 adds the Shrieking Stacks, the Wyrmstair and the minis). */
export const SALTREACH_MAIN_DUNGEONS = [TIDEWELL_BUILT, MERROW_BUILT] as const;
