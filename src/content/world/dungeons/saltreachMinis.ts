/**
 * Saltreach's twelve mini-dungeons (POW-M8-06 part B2c, regions/03-saltreach section 8): five to ten
 * minutes each, two or three small rooms, one idea. Rooms are 16 tile cells in the rock under the
 * region (chunk rows 21 to 23): each mini has its own three cells, two minis to a cell row. Each has
 * a mouth in the open world, an exit back to it and a chest. Built with `defineDungeon`, as the
 * other regions' minis are.
 *
 * Each is its idea as far as the rules reach. Where the rule is not there yet (swimming between air
 * pockets, a ledger read for a code, a hermit's notes, brine that heals and hurts) a rule that is
 * there stands in, and the PR lists them as follow-ups.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import type { DungeonEdge } from './types';

export const SR_MINI_CELL = 16;
/** The first chunk row of the minis' rock. */
export const SR_MINI_ROW = 21;

/**
 * Where each mini-dungeon opens in the world: the stamp that marks it and its top left (the portal
 * is the stamp's bottom middle). Found once on the baked map (open ground with a free ring) and kept
 * as data. sm3 is Old Salt Mine's own stamp; sm10 is the Bell Buoy's islet, reached by boat.
 */
export const SR_MINI_MOUTHS: Readonly<Record<string, { stamp?: string; x: number; y: number }>> = {
  sm1: { stamp: 'dg_mouth_hatch', x: 135, y: 204 },
  sm2: { stamp: 'dg_mouth_tower', x: 160, y: 204 },
  sm3: { x: 59, y: 173 },
  sm4: { stamp: 'dg_mouth_arch', x: 85, y: 259 },
  sm5: { stamp: 'dg_mouth_tower', x: 220, y: 44 },
  sm6: { stamp: 'dg_mouth_arch', x: 205, y: 215 },
  sm7: { stamp: 'dg_mouth_tomb', x: 210, y: 220 },
  sm8: { x: 264, y: 264 },
  sm9: { stamp: 'dg_mouth_tower', x: 185, y: 204 },
  sm10: { x: 0, y: 0 },
  sm11: { stamp: 'dg_mouth_arch', x: 220, y: 53 },
  sm12: { stamp: 'dg_mouth_tower', x: 232, y: 80 },
};

/** The Bell Buoy's islet: its stamp's top left, the hatch tile and the beach landing, in region tiles. */
export const BELL_BUOY = {
  x: 290,
  y: 160,
  size: 7,
  hatch: { x: 3, y: 2 },
  landing: { x: 3, y: 5 },
} as const;

/** The portal of a mouth, in region tiles. */
export function srMouthPortal(n: string): { x: number; y: number } {
  if (n === 'sm10')
    return { x: BELL_BUOY.x + BELL_BUOY.hatch.x, y: BELL_BUOY.y + BELL_BUOY.hatch.y };
  const m = SR_MINI_MOUTHS[n];
  if (!m) throw new Error(`no mouth for ${n}`);
  // Old Salt Mine's door is a tile of its own stamp (stamps/saltreach `SALT_MINE_DOOR`, mine at 56, 172).
  if (n === 'sm3') return { x: 60, y: 174 };
  // Gannet Rock's hatch is a tile of its own stamp (`GANNET_HATCH`, the rock at 264, 264).
  if (n === 'sm8') return { x: 271, y: 270 };
  return { x: m.x + 1, y: m.y + 1 };
}

const column = (x: number, y0: number, y1: number): [number, number][] =>
  Array.from({ length: y1 - y0 + 1 }, (_v, i) => [x, y0 + i]);

const chest = (n: string, loot: NonNullable<FixtureDef['loot']>, extra: Partial<FixtureDef> = {}) =>
  ({
    kind: `fixture.${n}_chest`,
    type: 'chest',
    dungeon: `dungeon.${n}`,
    sprite: 'prop.chest',
    size: 12,
    loot,
    ...extra,
  }) satisfies FixtureDef;

const gate = (kind: string, more: Partial<FixtureDef>): FixtureDef => ({
  kind,
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  ...more,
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
  /** `sm1` to `sm12`: its place in the rock follows its number. */
  n: string;
  rooms: readonly RoomSpec[];
  edges: readonly DungeonEdge[];
  parts?: readonly FixtureDef[];
  skills?: readonly string[];
  minutes?: number;
  exit?: { x: number; y: number };
}

function mini(d: MiniDef) {
  const k = Number(d.n.slice(2)) - 1;
  return defineDungeon({
    id: `dungeon.${d.n}`,
    prefix: d.n,
    origin: {
      x: (k % 2) * 3 * SR_MINI_CELL,
      y: SR_MINI_ROW * 32 + Math.floor(k / 2) * SR_MINI_CELL,
    },
    cell: SR_MINI_CELL,
    rooms: d.rooms,
    edges: d.edges,
    mouth: {
      at: srMouthPortal(d.n),
      exit: d.exit ?? { x: 7, y: 8 },
      kind: `fixture.${d.n}_mouth`,
      exitKind: `fixture.${d.n}_exit`,
    },
    def: {
      skills: d.skills ?? [],
      entrance: (d.rooms[0] as RoomSpec).id,
      region: 'saltreach',
      estMinutes: d.minutes ?? 8,
      mini: true,
    },
    parts: d.parts ?? [],
  });
}

/** A 14 by 10 room in cell `col` of the mini's row, with its start on the exit tile's row. */
const room = (id: string, col: number, more: Partial<RoomSpec> = {}, w = 14, h = 10): RoomSpec => ({
  id,
  col,
  row: 0,
  w,
  h,
  ...more,
});
const start = { start: { x: 7, y: 7 } };
const raider = (x: number, y: number) => ({ x, y, kind: 'spawner.sdg_gull_raider' });
const crab = (x: number, y: number) => ({ x, y, kind: 'spawner.sdg_saltcrab' });
const brute = (x: number, y: number) => ({ x, y, kind: 'spawner.sdg_barnacle_brute' });
const rat = (x: number, y: number) => ({ x, y, kind: 'spawner.sdg_wreck_rat' });
const shrieker = (x: number, y: number) => ({ x, y, kind: 'spawner.sdg_cave_shrieker' });
const fx = (n: string, name: string, x: number, y: number) => ({
  x,
  y,
  kind: `fixture.${n}_${name}`,
});
const vent = (kind: string, damage = 40): FixtureDef => ({
  kind,
  type: 'vent',
  sprite: 'prop.plate',
  vent: { radius: 32, telegraph: 45, active: 12, period: 150, damage },
});
const ledge = (kind: string): FixtureDef => ({
  kind,
  type: 'ledge',
  sprite: 'prop.block',
  size: 12,
  climb: { skill: 'skill.athletics', points: 15, stamina: 25 },
});

// ---- sm1 Harbor Cellar: Wreck Rats in the fish stores; ice blocks to push into a choke. ----
const sm1 = mini({
  n: 'sm1',
  rooms: [
    room('c1', 0, {
      walls: [...column(11, 1, 3), ...column(11, 6, 8)],
      objects: [
        rat(4, 2),
        rat(7, 5),
        fx('sm1', 'blk_a', 3, 3),
        fx('sm1', 'blk_b', 3, 6),
        fx('sm1', 'plate_a', 8, 3),
        fx('sm1', 'plate_b', 8, 6),
        fx('sm1', 'gate_a', 11, 4),
        fx('sm1', 'gate_b', 11, 5),
        { x: 2, y: 8, kind: 'fixture.reset_post' },
      ],
      extra: { ...start, reset: true },
    }),
    room('c2', 1, { objects: [rat(4, 3), fx('sm1', 'chest', 9, 3)] }),
  ],
  edges: [open('c1', 'c2', [12, 5], [1, 5])],
  parts: [
    ...(['a', 'b'] as const).flatMap((k): FixtureDef[] => [
      {
        kind: `fixture.sm1_blk_${k}`,
        type: 'block',
        sprite: 'prop.block',
        size: 14,
        gate: `fixture.sm1_gate_${k}`,
        room: 'dungeon.sm1.c1',
      },
      { kind: `fixture.sm1_plate_${k}`, type: 'plate', sprite: 'prop.plate' },
      gate(`fixture.sm1_gate_${k}`, { plate: `fixture.sm1_plate_${k}` }),
    ]),
    chest('sm1', { items: [{ item: 'item.salt', qty: 3 }], coin: 40 }),
  ],
});

// ---- sm2 Rope Loft: up the rigging of a ship in dry dock; loose ropes swing. ----
const sm2 = mini({
  n: 'sm2',
  skills: ['skill.athletics'],
  rooms: [
    room('r1', 0, {
      objects: [
        fx('sm2', 'rope_a', 5, 4),
        fx('sm2', 'rope_b', 9, 4),
        fx('sm2', 'rung', 7, 2),
        shrieker(11, 5),
      ],
      extra: start,
    }),
    room('r2', 1, { objects: [fx('sm2', 'rope_a', 4, 4), fx('sm2', 'chest', 11, 3)] }),
  ],
  edges: [open('r1', 'r2', [7, 1], [7, 8], { skill: 'skill.athletics' })],
  parts: [
    vent('fixture.sm2_rope_a'),
    vent('fixture.sm2_rope_b'),
    ledge('fixture.sm2_rung'),
    chest('sm2', { items: [{ item: 'item.rope', qty: 4 }], coin: 45 }),
  ],
});

// ---- sm3 Old Salt Mine: brine pools that hurt, and a rest point that heals. ----
const sm3 = mini({
  n: 'sm3',
  rooms: [
    room('s1', 0, {
      objects: [
        fx('sm3', 'pool_a', 4, 4),
        fx('sm3', 'pool_b', 10, 5),
        { x: 3, y: 7, kind: 'fixture.rest_point' },
        crab(7, 3),
      ],
      extra: start,
    }),
    room('s2', 1, {
      objects: [fx('sm3', 'pool_a', 5, 5), brute(10, 4), shrieker(4, 3)],
    }),
    room('s3', 2, { objects: [fx('sm3', 'chest', 7, 4)] }),
  ],
  edges: [open('s1', 's2', [12, 5], [1, 5]), open('s2', 's3', [12, 5], [1, 5])],
  parts: [
    vent('fixture.sm3_pool_a', 30),
    vent('fixture.sm3_pool_b', 30),
    chest('sm3', { items: [{ item: 'item.salt', qty: 8 }], coin: 50 }),
  ],
});

// ---- sm4 Smugglers' Run: a tunnel open only at low tide, with a cart on rails. ----
const sm4 = mini({
  n: 'sm4',
  rooms: [
    room('t1', 0, {
      walls: [...column(11, 1, 4), ...column(11, 6, 8)],
      objects: [fx('sm4', 'tide_gate', 11, 5), crab(4, 3)],
      extra: start,
    }),
    room('t2', 1, {
      objects: [fx('sm4', 'cart', 2, 5), crab(10, 3), fx('sm4', 'chest', 12, 7)],
    }),
  ],
  edges: [open('t1', 't2', [12, 5], [1, 5])],
  parts: [
    gate('fixture.sm4_tide_gate', { tideGate: { band: 4, opensWhen: 'dry' } }),
    {
      kind: 'fixture.sm4_cart',
      type: 'mover',
      sprite: 'prop.mover_plank',
      mover: {
        w: 2,
        h: 2,
        path: [
          [0, 0],
          [8, 0],
        ],
        ticksPerTile: 30,
        pauseTicks: 60,
      },
    },
    chest('sm4', {
      items: [
        { item: 'item.rope', qty: 3 },
        { item: 'item.salt', qty: 2 },
      ],
      coin: 70,
    }),
  ],
});

// ---- sm5 Gull Tower: gull raiders take an item and fly to the top; climb after it. ----
const sm5 = mini({
  n: 'sm5',
  skills: ['skill.athletics'],
  rooms: [
    room('g1', 0, {
      objects: [raider(4, 3), raider(10, 4), fx('sm5', 'rung', 7, 2)],
      extra: start,
    }),
    room('g2', 1, { objects: [raider(5, 4), fx('sm5', 'rung', 7, 2)] }),
    room('g3', 2, { objects: [fx('sm5', 'chest', 7, 4)] }),
  ],
  edges: [
    open('g1', 'g2', [7, 1], [7, 8], { skill: 'skill.athletics' }),
    open('g2', 'g3', [7, 1], [7, 8], { skill: 'skill.athletics' }),
  ],
  parts: [
    ledge('fixture.sm5_rung'),
    chest('sm5', { items: [{ item: 'item.crow_feather', qty: 4 }], coin: 55 }),
  ],
});

// ---- sm6 Kelp Forest Grotto: swim between air pockets at high tide. ----
const sm6 = mini({
  n: 'sm6',
  rooms: [
    room('k1', 0, {
      walls: [...column(11, 1, 4), ...column(11, 6, 8)],
      objects: [fx('sm6', 'tide_gate', 11, 5), crab(4, 4)],
      extra: start,
    }),
    room('k2', 1, { objects: [fx('sm6', 'chest', 7, 4), shrieker(10, 6)] }),
  ],
  edges: [open('k1', 'k2', [12, 5], [1, 5])],
  parts: [
    gate('fixture.sm6_tide_gate', { tideGate: { band: 4, opensWhen: 'flooded' } }),
    chest('sm6', { items: [{ item: 'item.essence_tide', qty: 1 }], coin: 60 }),
  ],
});

// ---- sm7 Sunken Chapel: open at low tide only; Barnacle Brutes asleep in the pews. ----
const sm7 = mini({
  n: 'sm7',
  rooms: [
    room('h1', 0, {
      walls: [...column(11, 1, 4), ...column(11, 6, 8)],
      objects: [fx('sm7', 'tide_gate', 11, 5)],
      extra: start,
    }),
    room('h2', 1, {
      walls: [...column(4, 2, 7), ...column(7, 2, 7), ...column(10, 2, 7)],
      objects: [brute(5, 4), brute(8, 4), brute(11, 4), fx('sm7', 'chest', 12, 8)],
    }),
  ],
  edges: [open('h1', 'h2', [12, 5], [1, 5])],
  parts: [
    gate('fixture.sm7_tide_gate', { tideGate: { band: 6, opensWhen: 'dry' } }),
    chest('sm7', { items: [{ item: 'item.bone_shard', qty: 3 }], coin: 65 }),
  ],
});

// ---- sm8 Crab Warren: Saltcrab tunnels; one guard crab for each door. ----
const sm8 = mini({
  n: 'sm8',
  rooms: [
    room('w1', 0, { objects: [crab(11, 5), crab(4, 3)], extra: start }),
    room('w2', 1, { objects: [crab(11, 5), crab(5, 6)] }),
    room('w3', 2, { objects: [crab(8, 4), fx('sm8', 'chest', 11, 7)] }),
  ],
  edges: [open('w1', 'w2', [12, 5], [1, 5]), open('w2', 'w3', [12, 5], [1, 5])],
  parts: [
    chest('sm8', {
      items: [
        { item: 'item.salt', qty: 4 },
        { item: 'item.bone_shard', qty: 2 },
      ],
      coin: 60,
    }),
  ],
});

// ---- sm9 Customs House Vault: a locked vault, three bells rung in the order the ledgers give. ----
const sm9 = mini({
  n: 'sm9',
  rooms: [
    room('v1', 0, {
      objects: [
        fx('sm9', 'bell_1', 3, 3),
        fx('sm9', 'bell_2', 7, 3),
        fx('sm9', 'bell_3', 11, 3),
        fx('sm9', 'ledger', 3, 6),
        fx('sm9', 'ledger', 7, 6),
      ],
      extra: start,
    }),
    room('v2', 1, {
      walls: [...column(6, 1, 4), ...column(6, 6, 8)],
      objects: [fx('sm9', 'vault_gate', 6, 5), fx('sm9', 'chest', 8, 4)],
    }),
  ],
  edges: [open('v1', 'v2', [12, 5], [3, 5])],
  parts: [
    ...[1, 2, 3].map((n): FixtureDef => ({
      kind: `fixture.sm9_bell_${n}`,
      type: 'switch',
      sprite: 'prop.plate',
      size: 12,
      bell: { group: 'customs', order: [2, 3, 1].indexOf(n) + 1 },
    })),
    { kind: 'fixture.sm9_ledger', type: 'tablet', sprite: 'prop.tablet', size: 12 },
    gate('fixture.sm9_vault_gate', { plate: 'fixture.sm9_bell_1' }),
    chest('sm9', { items: [{ item: 'item.sail_canvas', qty: 3 }], coin: 120 }),
  ],
});

// ---- sm10 The Bell Buoy: a buoy with a hatch, boat only; a ladder down into a sunken room. ----
const sm10 = mini({
  n: 'sm10',
  rooms: [
    room('b1', 0, { objects: [fx('sm10', 'bell', 7, 3), crab(4, 4)], extra: start }),
    room('b2', 1, { objects: [shrieker(5, 4), fx('sm10', 'chest', 10, 5)] }),
  ],
  edges: [open('b1', 'b2', [12, 5], [1, 5])],
  parts: [
    {
      kind: 'fixture.sm10_bell',
      type: 'sign',
      sprite: 'prop.tablet',
      size: 12,
    },
    chest('sm10', {
      items: [
        { item: 'item.essence_tide', qty: 1 },
        { item: 'item.rope', qty: 2 },
      ],
      coin: 90,
    }),
  ],
});

// ---- sm11 Hermit's Sea Cave: a hermit's notes on the tides; climb out at low tide or swim at high. ----
const sm11 = mini({
  n: 'sm11',
  rooms: [
    room('e1', 0, {
      walls: [...column(11, 1, 4), ...column(11, 6, 8)],
      objects: [fx('sm11', 'notes', 5, 3), fx('sm11', 'tide_gate', 11, 5), crab(4, 6)],
      extra: start,
    }),
    room('e2', 1, { objects: [fx('sm11', 'chest', 8, 4), shrieker(10, 6)] }),
  ],
  edges: [open('e1', 'e2', [12, 5], [1, 5])],
  parts: [
    { kind: 'fixture.sm11_notes', type: 'tablet', sprite: 'prop.tablet', size: 12 },
    gate('fixture.sm11_tide_gate', { tideGate: { band: 5, opensWhen: 'dry' } }),
    chest('sm11', { items: [{ item: 'item.essence_tide', qty: 1 }], coin: 60 }),
  ],
});

// ---- sm12 Goat Path Lookout: a watch hut; the key to the goat path's last rest point. ----
/** Set by the lookout's chest: the keepers' door at the goat path's top (the Wyrmstair's keepers' room). */
export const GOAT_LOOKOUT_FLAG = 'saltreach.goat_lookout_key';
const sm12 = mini({
  n: 'sm12',
  skills: ['skill.athletics'],
  rooms: [
    room('l1', 0, { objects: [raider(5, 4), fx('sm12', 'rung', 7, 2)], extra: start }),
    room('l2', 1, { objects: [fx('sm12', 'chest', 7, 4), raider(10, 6)] }),
  ],
  edges: [open('l1', 'l2', [7, 1], [7, 8], { skill: 'skill.athletics' })],
  parts: [
    ledge('fixture.sm12_rung'),
    chest(
      'sm12',
      { items: [{ item: 'item.rope', qty: 2 }], coin: 50 },
      { setsFlag: GOAT_LOOKOUT_FLAG },
    ),
  ],
});

/** Saltreach's twelve mini-dungeons. */
export const SR_MINIS = [sm1, sm2, sm3, sm4, sm5, sm6, sm7, sm8, sm9, sm10, sm11, sm12] as const;
