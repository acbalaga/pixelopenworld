/**
 * Whisperwood's mini-dungeons (POW-M8-03 part B, regions/02-whisperwood section 8): five to ten
 * minutes each, two or three small rooms, one idea. Rooms are 16 tile cells packed four to a chunk
 * in the rock under the region (chunk rows 14 and 15, columns 7 to 11). Each has a mouth in the open
 * world, an exit back to it and a chest. Built with `defineDungeon`, as Dawnmeadow's are.
 *
 * Each is its idea as far as the rules reach. A tamed creature that sniffs out the Burrow Maze, and
 * spores that confuse, have no rule yet: the PR lists them as follow-ups.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import type { DungeonEdge } from './types';

export const WW_MINI_CELL = 16;
export const WW_MINI_ORIGIN = { x: 7 * 32, y: 14 * 32 } as const;

/**
 * Where each mini-dungeon opens in the world: the stamp that marks it and its top left. The portal
 * is the stamp's bottom middle. Found once on the baked map (open ground with a free ring) and kept
 * as data. The cellar's hatch has no stamp: it is in the inn yard, inside Mossgate's own stamp.
 */
export const WW_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  wm1: { x: 178, y: 218 },
  wm2: { stamp: 'dg_mouth_arch', x: 78, y: 189 },
  wm3: { stamp: 'dg_mouth_tower', x: 49, y: 48 },
  wm4: { stamp: 'dg_mouth_arch', x: 128, y: 117 },
  wm5: { stamp: 'dg_mouth_hatch', x: 228, y: 276 },
  wm6: { stamp: 'dg_mouth_arch', x: 47, y: 214 },
  wm7: { stamp: 'dg_mouth_arch', x: 340, y: 181 },
  wm8: { stamp: 'dg_mouth_arch', x: 150, y: 330 },
  wm9: { stamp: 'dg_mouth_hatch', x: 300, y: 57 },
  wm10: { stamp: 'dg_mouth_tomb', x: 110, y: 300 },
  wm11: { stamp: 'dg_mouth_arch', x: 245, y: 41 },
  wm12: { stamp: 'dg_mouth_tower', x: 141, y: 52 },
};

/** The portal of a mouth: the open middle of the stamp's bottom row. */
export const wwMouthPortal = (n: string): { x: number; y: number } => {
  const m = WW_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  return { x: m.x + 1, y: m.y + 1 };
};

const column = (x: number, y0: number, y1: number): [number, number][] =>
  Array.from({ length: y1 - y0 + 1 }, (_v, i) => [x, y0 + i]);
const row = (y: number, x0: number, x1: number): [number, number][] =>
  Array.from({ length: x1 - x0 + 1 }, (_v, i) => [x0 + i, y]);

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

const open = (
  from: string,
  to: string,
  at: [number, number],
  arrive: [number, number],
  extra: Partial<DungeonEdge> = {},
): DungeonEdge => ({
  from,
  to,
  kind: 'open',
  at: { x: at[0], y: at[1] },
  arrive: { x: arrive[0], y: arrive[1] },
  ...extra,
});

interface MiniDef {
  /** `wm1`. */
  n: string;
  rooms: readonly RoomSpec[];
  edges: readonly DungeonEdge[];
  parts?: readonly FixtureDef[];
  skills?: readonly string[];
  minutes?: number;
  exit: { x: number; y: number };
}

function mini(d: MiniDef) {
  return defineDungeon({
    id: `dungeon.${d.n}`,
    prefix: d.n,
    origin: WW_MINI_ORIGIN,
    cell: WW_MINI_CELL,
    rooms: d.rooms,
    edges: d.edges,
    mouth: {
      at: wwMouthPortal(d.n),
      exit: d.exit,
      kind: `fixture.${d.n}_mouth`,
      exitKind: `fixture.${d.n}_exit`,
    },
    def: {
      skills: d.skills ?? [],
      entrance: (d.rooms[0] as RoomSpec).id,
      region: 'whisperwood',
      estMinutes: d.minutes ?? 8,
      mini: true,
    },
    parts: d.parts ?? [],
  });
}

const room = (
  id: string,
  col: number,
  rowN: number,
  w: number,
  h: number,
  more: Partial<RoomSpec> = {},
): RoomSpec => ({ id, col, row: rowN, w, h, ...more });

const vent = (kind: string, damage = 45): FixtureDef => ({
  kind,
  type: 'vent',
  sprite: 'prop.plate',
  vent: { radius: 32, telegraph: 45, active: 12, period: 150, damage },
});

// ---- wm1 Lantern Hollow Cellar: Nutcache Squirrels have the inn's stores. Chase them down. ----
const WM1 = 'dungeon.wm1';
const wm1 = mini({
  n: 'wm1',
  exit: { x: 7, y: 8 },
  rooms: [
    room('c1', 0, 0, 14, 10, {
      walls: [...column(5, 1, 3), ...column(9, 5, 8)],
      objects: [
        { x: 3, y: 3, kind: 'spawner.wdg_nutcache_squirrel' },
        { x: 11, y: 6, kind: 'spawner.wdg_nutcache_squirrel' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('c2', 1, 0, 12, 8, {
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_nutcache_squirrel' },
        { x: 8, y: 3, kind: 'fixture.wm1_chest' },
      ],
    }),
  ],
  edges: [open('c1', 'c2', [12, 4], [1, 4])],
  parts: [
    chest(WM1, 'fixture.wm1_chest', { items: [{ item: 'item.honey_cake', qty: 2 }], coin: 40 }),
  ],
});

// ---- wm2 Sawpit Tunnels: props that give way. Prop the roof (Woodworking) or run under it. ----
const WM2 = 'dungeon.wm2';
const wm2 = mini({
  n: 'wm2',
  exit: { x: 7, y: 8 },
  rooms: [
    room('p1', 2, 0, 14, 10, {
      objects: [
        { x: 4, y: 4, kind: 'fixture.wm2_rubble' },
        { x: 9, y: 3, kind: 'fixture.wm2_rubble' },
        { x: 2, y: 7, kind: 'fixture.wm2_prop' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('p2', 3, 0, 14, 10, {
      // A side gallery the props keep up: open once the roof is propped.
      walls: [...row(5, 1, 8), ...column(8, 1, 2), [8, 4]],
      objects: [
        { x: 6, y: 7, kind: 'fixture.wm2_rubble' },
        { x: 8, y: 3, kind: 'fixture.wm2_gate' },
        { x: 4, y: 2, kind: 'fixture.wm2_chest_side' },
        { x: 11, y: 3, kind: 'spawner.wdg_root_weasel' },
        { x: 11, y: 7, kind: 'fixture.wm2_chest' },
      ],
    }),
  ],
  edges: [open('p1', 'p2', [12, 5], [1, 7])],
  parts: [
    vent('fixture.wm2_rubble'),
    {
      kind: 'fixture.wm2_prop',
      type: 'switch',
      sprite: 'prop.plate',
      size: 12,
      latch: true,
      needs: { skill: 'skill.woodworking', points: 15 },
    },
    {
      kind: 'fixture.wm2_gate',
      type: 'gate',
      sprite: 'prop.gate',
      size: 16,
      plate: 'fixture.wm2_prop',
    },
    chest(WM2, 'fixture.wm2_chest', { items: [{ item: 'item.ash_plank', qty: 3 }], coin: 35 }),
    chest(WM2, 'fixture.wm2_chest_side', {
      items: [{ item: 'item.ash_plank', qty: 4 }],
      coin: 30,
    }),
  ],
});

// ---- wm3 Owl Tower: a ruined watchtower full of nests, a floor at a time. ----
const WM3 = 'dungeon.wm3';
const wm3 = mini({
  n: 'wm3',
  exit: { x: 5, y: 8 },
  rooms: [
    room('f1', 4, 0, 12, 10, {
      objects: [{ x: 4, y: 3, kind: 'spawner.wdg_hollow_owl' }],
      extra: { start: { x: 5, y: 7 } },
    }),
    room('f2', 5, 0, 12, 10, {
      walls: row(5, 1, 7),
      objects: [
        { x: 3, y: 3, kind: 'spawner.wdg_hollow_owl' },
        { x: 9, y: 7, kind: 'spawner.wdg_hollow_owl' },
      ],
    }),
    room('f3', 6, 0, 12, 8, {
      objects: [
        { x: 5, y: 3, kind: 'fixture.wm3_chest' },
        { x: 8, y: 5, kind: 'fixture.rest_point' },
      ],
    }),
  ],
  edges: [open('f1', 'f2', [10, 1], [10, 8]), open('f2', 'f3', [1, 1], [1, 6])],
  parts: [
    chest(WM3, 'fixture.wm3_chest', { items: [{ item: 'item.crow_feather', qty: 4 }], coin: 45 }),
  ],
});

// ---- wm4 Sunken Boathouse: the inner slip is dry only while the lake is down. ----
const WM4 = 'dungeon.wm4';
const wm4 = mini({
  n: 'wm4',
  exit: { x: 7, y: 8 },
  rooms: [
    room('b1', 7, 0, 14, 10, {
      walls: [...column(10, 1, 3), ...column(10, 5, 8)],
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_pale_crayfish' },
        { x: 10, y: 4, kind: 'fixture.wm4_water' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('b2', 8, 0, 12, 10, {
      objects: [
        { x: 4, y: 4, kind: 'spawner.wdg_mire_toad' },
        { x: 6, y: 3, kind: 'fixture.wm4_chest' },
      ],
    }),
  ],
  edges: [open('b1', 'b2', [12, 4], [1, 4])],
  parts: [
    { kind: 'fixture.wm4_water', type: 'gate', sprite: 'prop.gate', size: 16, tide: 'low' },
    chest(WM4, 'fixture.wm4_chest', { items: [{ item: 'item.fish_river', qty: 3 }], coin: 45 }),
  ],
});

// ---- wm5 Fungus Gallery: dark, spore clouds that burst, and glowcaps that light the way. ----
const WM5 = 'dungeon.wm5';
const wm5 = mini({
  n: 'wm5',
  exit: { x: 7, y: 8 },
  rooms: [
    room('g1', 9, 0, 14, 10, {
      objects: [
        { x: 7, y: 2, kind: 'fixture.torch' },
        { x: 4, y: 5, kind: 'fixture.wm5_spores' },
        { x: 10, y: 4, kind: 'spawner.wdg_sporeling' },
        { x: 12, y: 5, kind: 'spawner.wdg_sporeling' },
      ],
      extra: { dark: true, start: { x: 7, y: 7 } },
    }),
    room('g2', 0, 1, 12, 10, {
      objects: [
        { x: 3, y: 2, kind: 'fixture.torch' },
        { x: 7, y: 5, kind: 'fixture.wm5_spores' },
        { x: 9, y: 3, kind: 'spawner.wdg_fogcap' },
        { x: 6, y: 7, kind: 'fixture.wm5_chest' },
      ],
      extra: { dark: true },
    }),
  ],
  edges: [open('g1', 'g2', [11, 8], [10, 1])],
  parts: [
    vent('fixture.wm5_spores', 35),
    chest(WM5, 'fixture.wm5_chest', {
      items: [{ item: 'item.potion_focus', qty: 1 }],
      coin: 45,
    }),
  ],
});

// ---- wm6 Beetle Mound: Barkback Beetles guard the mound. Lure them off with something sweet. ----
const WM6 = 'dungeon.wm6';
const wm6 = mini({
  n: 'wm6',
  exit: { x: 7, y: 8 },
  rooms: [
    room('m1', 1, 1, 14, 10, {
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_barkback_beetle' },
        { x: 10, y: 5, kind: 'spawner.wdg_barkback_beetle' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('m2', 2, 1, 12, 10, {
      objects: [
        { x: 4, y: 4, kind: 'spawner.wdg_barkback_beetle' },
        { x: 8, y: 6, kind: 'fixture.wm6_chest' },
      ],
    }),
  ],
  edges: [open('m1', 'm2', [12, 4], [1, 4])],
  parts: [
    chest(WM6, 'fixture.wm6_chest', { items: [{ item: 'item.bone_shard', qty: 3 }], coin: 40 }),
  ],
});

// ---- wm7 The Burrow Maze: a Moss Deer warren under a hill, all turns. ----
const WM7 = 'dungeon.wm7';
const wm7 = mini({
  n: 'wm7',
  exit: { x: 7, y: 8 },
  minutes: 10,
  rooms: [
    room('r1', 3, 1, 14, 10, {
      walls: [...row(4, 1, 9), ...row(6, 4, 12)],
      objects: [{ x: 11, y: 2, kind: 'spawner.wdg_moss_deer' }],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('r2', 4, 1, 14, 10, {
      walls: [...column(4, 1, 6), ...column(8, 3, 8), ...column(11, 1, 5)],
      objects: [{ x: 6, y: 4, kind: 'spawner.wdg_moss_deer' }],
    }),
    room('r3', 5, 1, 12, 8, {
      objects: [
        { x: 6, y: 3, kind: 'fixture.wm7_chest' },
        { x: 3, y: 5, kind: 'spawner.wdg_root_weasel' },
      ],
    }),
  ],
  edges: [open('r1', 'r2', [2, 1], [2, 8]), open('r2', 'r3', [12, 1], [10, 6])],
  parts: [
    chest(WM7, 'fixture.wm7_chest', { items: [{ item: 'item.hide_rough', qty: 2 }], coin: 40 }),
  ],
});

// ---- wm8 Smugglers' Stair: a cliff stair cave. The stair floods at high tide. ----
const WM8 = 'dungeon.wm8';
const wm8 = mini({
  n: 'wm8',
  exit: { x: 7, y: 8 },
  rooms: [
    room('t1', 6, 1, 14, 10, {
      walls: [...column(10, 1, 3), ...column(10, 5, 8)],
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_driftgull' },
        { x: 6, y: 4, kind: 'spawner.wdg_driftgull' },
        { x: 10, y: 4, kind: 'fixture.wm8_tide' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('t2', 7, 1, 12, 10, {
      objects: [
        { x: 4, y: 4, kind: 'spawner.wdg_pale_crayfish' },
        { x: 8, y: 6, kind: 'fixture.wm8_chest' },
      ],
    }),
  ],
  edges: [open('t1', 't2', [12, 4], [1, 4])],
  parts: [
    { kind: 'fixture.wm8_tide', type: 'gate', sprite: 'prop.gate', size: 16, tide: 'low' },
    chest(WM8, 'fixture.wm8_chest', {
      items: [{ item: 'item.potion_health_s', qty: 2 }],
      coin: 60,
    }),
  ],
});

// ---- wm9 Hermit's Stump: Mother Agaric's cellar. Potions, and notes in a hand to puzzle out. ----
const WM9 = 'dungeon.wm9';
const wm9 = mini({
  n: 'wm9',
  exit: { x: 7, y: 8 },
  minutes: 10,
  rooms: [
    room('a1', 8, 1, 14, 10, {
      objects: [
        { x: 3, y: 3, kind: 'fixture.wm9_note_a' },
        { x: 10, y: 5, kind: 'spawner.wdg_fogcap' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('a2', 9, 1, 12, 10, {
      objects: [
        { x: 3, y: 3, kind: 'fixture.wm9_note_b' },
        { x: 9, y: 3, kind: 'fixture.wm9_note_c' },
        { x: 8, y: 6, kind: 'spawner.wdg_sporeling' },
        { x: 10, y: 7, kind: 'spawner.wdg_sporeling' },
      ],
    }),
    room('a3', 0, 2, 10, 8, {
      objects: [
        { x: 5, y: 3, kind: 'fixture.wm9_chest' },
        // The locked book: read it (Deciphering).
        { x: 3, y: 3, kind: 'fixture.wm9_book' },
      ],
    }),
  ],
  edges: [open('a1', 'a2', [12, 4], [1, 4]), open('a2', 'a3', [10, 6], [1, 4])],
  parts: [
    ...['a', 'b', 'c'].map((k): FixtureDef => ({
      kind: `fixture.wm9_note_${k}`,
      type: 'tablet',
      sprite: 'prop.tablet',
      size: 12,
    })),
    { kind: 'fixture.wm9_book', type: 'tablet', sprite: 'prop.tablet', size: 12 },
    chest(WM9, 'fixture.wm9_chest', {
      items: [
        { item: 'item.potion_health_s', qty: 2 },
        { item: 'item.potion_stamina', qty: 1 },
      ],
      coin: 50,
    }),
  ],
});

// ---- wm10 The Weeping Barrow: a grave mound sinking into the fen. Mending lays the dead. ----
const WM10 = 'dungeon.wm10';
const wm10 = mini({
  n: 'wm10',
  exit: { x: 7, y: 8 },
  rooms: [
    room('d1', 1, 2, 14, 10, {
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_rootling' },
        { x: 10, y: 4, kind: 'spawner.wdg_rootling' },
      ],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('d2', 2, 2, 12, 10, {
      // The inner grave, shut by the restless dead's roots until Mending lays them.
      walls: [...row(5, 1, 5), ...row(5, 7, 10)],
      objects: [
        { x: 6, y: 5, kind: 'fixture.wm10_grave' },
        { x: 6, y: 2, kind: 'fixture.wm10_chest' },
        { x: 3, y: 7, kind: 'spawner.wdg_rootling' },
      ],
    }),
  ],
  edges: [open('d1', 'd2', [12, 4], [1, 7])],
  parts: [
    {
      kind: 'fixture.wm10_grave',
      type: 'element',
      sprite: 'prop.withered_vine',
      size: 16,
      onElement: { mending: 'open' },
    },
    chest(WM10, 'fixture.wm10_chest', {
      items: [{ item: 'item.essence_gale', qty: 1 }],
      coin: 55,
    }),
  ],
});

// ---- wm11 Wolf Den: a Fog Wolf den. Feed them and they let you be, or fight. ----
const WM11 = 'dungeon.wm11';
const wm11 = mini({
  n: 'wm11',
  exit: { x: 7, y: 8 },
  rooms: [
    room('n1', 3, 2, 14, 10, {
      objects: [{ x: 10, y: 3, kind: 'spawner.wdg_fog_wolf' }],
      extra: { start: { x: 7, y: 7 } },
    }),
    room('n2', 4, 2, 12, 10, {
      objects: [
        { x: 4, y: 3, kind: 'spawner.wdg_fog_wolf' },
        { x: 8, y: 3, kind: 'spawner.wdg_fog_wolf' },
        { x: 6, y: 7, kind: 'fixture.wm11_chest' },
      ],
    }),
  ],
  edges: [open('n1', 'n2', [12, 4], [1, 4])],
  parts: [
    chest(WM11, 'fixture.wm11_chest', { items: [{ item: 'item.hide_rough', qty: 3 }], coin: 45 }),
  ],
});

// ---- wm12 Lookout Pine: up the pine's inside ladder. At the top, the way to the Fog Ring. ----
const WM12 = 'dungeon.wm12';
/** Set by the chest at the top of the Lookout Pine: the key to the Fog Ring's hidden approach. */
export const FOG_RING_KEY_FLAG = 'whisperwood.fog_ring_key';
const wm12 = mini({
  n: 'wm12',
  exit: { x: 5, y: 8 },
  skills: ['skill.athletics'],
  rooms: [
    room('l1', 5, 2, 12, 10, {
      objects: [{ x: 4, y: 3, kind: 'spawner.wdg_hollow_owl' }],
      extra: { start: { x: 5, y: 7 } },
    }),
    room('l2', 6, 2, 12, 10, {
      // A climb: two rows of rungs (Athletics 15).
      objects: [
        ...Array.from({ length: 10 }, (_v, i) => ({ x: i + 1, y: 6, kind: 'fixture.wm12_rung' })),
        ...Array.from({ length: 10 }, (_v, i) => ({ x: i + 1, y: 3, kind: 'fixture.wm12_rung' })),
      ],
    }),
    room('l3', 7, 2, 12, 8, {
      objects: [
        { x: 6, y: 3, kind: 'fixture.wm12_chest' },
        { x: 9, y: 5, kind: 'fixture.rest_point' },
      ],
    }),
  ],
  edges: [
    open('l1', 'l2', [10, 1], [5, 8]),
    open('l2', 'l3', [5, 1], [6, 6], { skill: 'skill.athletics' }),
  ],
  parts: [
    {
      kind: 'fixture.wm12_rung',
      type: 'ledge',
      sprite: 'prop.block',
      size: 12,
      climb: { skill: 'skill.athletics', points: 15, stamina: 25 },
    },
    chest(
      WM12,
      'fixture.wm12_chest',
      { items: [{ item: 'item.lantern_oil', qty: 2 }], coin: 50 },
      { setsFlag: FOG_RING_KEY_FLAG },
    ),
  ],
});

/** Whisperwood's twelve mini-dungeons. */
export const WW_MINIS = [wm1, wm2, wm3, wm4, wm5, wm6, wm7, wm8, wm9, wm10, wm11, wm12] as const;
