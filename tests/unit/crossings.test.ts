import { SHAFT_STAIR, UNDERCROFT_STAIRS } from '../../src/content/world/undercroftStairs';
import { stairTile } from '../../src/content/world/dungeons/cellars';
import { describe, expect, it } from 'vitest';
import { CROSSINGS } from '../../src/content/world/crossings';
import { FIXTURES } from '../../src/content/world/fixtures';
import { DOCK_BY_ID, SEA_CROSSING } from '../../src/content/boats';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps';
import {
  SALT_DRIFT_IRONVALE,
  SALT_DRIFT_LANDING,
  SR_MINIS,
} from '../../src/content/world/dungeons/saltreachMinis';
import { WAYS_WEST } from '../../src/content/world/dungeons/west';
import { NUMBER_NINE_BUILT } from '../../src/content/world/dungeons/ironvale';
import { DEEP_RAIL_LANDING } from '../../src/content/world/dungeons/numberNine';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { farChunk } from '../../src/sim/world/far';
import { bakeRegion } from '../../tools/bake-world/bake';

/** The ways between regions (POW-M8-10 part A): each stands on open ground, lands on open ground, and has a way back. */

const REGIONS = [
  'dawnmeadow',
  'whisperwood',
  'saltreach',
  'ironvale',
  'sunken_mire',
  'frostspine',
  'glass_desert',
  'crown',
  'undercroft',
] as const;
const baked = new Map<string, Map<string, Uint8Array>>();
const collision = (region: string, x: number, y: number): number => {
  if (region === 'unwritten') {
    const c = farChunk(Math.floor(x / CHUNK_TILES), Math.floor(y / CHUNK_TILES));
    return c.collision[(y - c.cy * CHUNK_TILES) * CHUNK_TILES + (x - c.cx * CHUNK_TILES)]!;
  }
  if (!baked.has(region))
    baked.set(region, bakeRegion(REGION_SPECS[region]!, STAMPS) as Map<string, Uint8Array>);
  const f = baked
    .get(region)!
    .get(`${region}/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`);
  if (!f) return -1;
  return decodeChunk(f).collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)]!;
};
const open = (region: string, x: number, y: number): boolean =>
  collision(region, x, y) === Solid.None;

/** Every crossing in the world: the table's, the salt mine drift's two ends and the deep rail line's. */
const ALL = [
  ...Object.values(WAYS_WEST).flatMap((w) => {
    const [out, home] = w.fixtures;
    const room = w === WAYS_WEST.sett ? { x: 275, y: 404 } : { x: 39, y: 483 };
    return [
      { kind: out!.kind, region: 'dawnmeadow', ...room, to: out!.cross! },
      { kind: home!.kind, region: 'whisperwood', x: w.wood.x, y: w.wood.y, to: home!.cross! },
    ];
  }),
  ...CROSSINGS.map((c) => ({ kind: c.kind, region: c.region, x: c.x, y: c.y, to: c.to })),
  // The Undercroft's ends of its eight stairs, and of the one to Hearthford's square (POW-M9-09).
  ...[
    ...UNDERCROFT_STAIRS.map((s) => ({ id: s.region, ...stairTile(s.room) })),
    { id: 'shaft', ...SHAFT_STAIR.at },
  ].map(({ id, x, y }) => {
    const kind = `fixture.cross_uc_${id}_undercroft`;
    return { kind, region: 'undercroft', x, y, to: FIXTURES[kind]!.cross! };
  }),
  // Dawnmeadow's end of its own stair stands in the third cellar, so the dungeon there places it.
  {
    kind: 'fixture.cross_uc_dawnmeadow_dawnmeadow',
    region: 'dawnmeadow',
    ...UNDERCROFT_STAIRS[0]!.at,
    to: FIXTURES['fixture.cross_uc_dawnmeadow_dawnmeadow']!.cross!,
  },
  {
    kind: 'fixture.sm3_drift',
    region: 'saltreach',
    ...SR_MINIS[2].regionTile('s3', { x: 3, y: 1 }),
    to: FIXTURES['fixture.sm3_drift']!.cross!,
  },
  {
    kind: 'fixture.cross_drift_ironvale',
    region: 'ironvale',
    ...SALT_DRIFT_IRONVALE,
    to: FIXTURES['fixture.cross_drift_ironvale']!.cross!,
  },
  {
    kind: 'fixture.nn_deep_rail',
    region: 'ironvale',
    ...NUMBER_NINE_BUILT.regionTile('n8', { x: 9, y: 1 }),
    to: FIXTURES['fixture.nn_deep_rail']!.cross!,
  },
  {
    kind: 'fixture.cross_deep_rail_frostspine',
    region: 'frostspine',
    x: 79,
    y: 356,
    to: FIXTURES['fixture.cross_deep_rail_frostspine']!.cross!,
  },
];

describe('crossings between regions (POW-M8-10A)', () => {
  it('are the ways of the M8 table, the wood road, the three each to Sunken Mire and Frostspine and those of the Glass Desert and the Crown, the four out into the Unwritten and the stairs to the Undercroft, each with its way back, minus the boat', () => {
    const between = new Set(ALL.map((c) => [c.region, c.to.region].sort().join('-')));
    expect([...between].sort()).toEqual([
      'crown-frostspine',
      'crown-glass_desert',
      'crown-ironvale',
      'crown-undercroft',
      'dawnmeadow-saltreach',
      'dawnmeadow-undercroft',
      'dawnmeadow-whisperwood',
      'frostspine-glass_desert',
      'frostspine-ironvale',
      'frostspine-undercroft',
      'frostspine-unwritten',
      'glass_desert-sunken_mire',
      'glass_desert-undercroft',
      'glass_desert-unwritten',
      'ironvale-saltreach',
      'ironvale-undercroft',
      'saltreach-undercroft',
      'sunken_mire-undercroft',
      'sunken_mire-unwritten',
      'sunken_mire-whisperwood',
      'undercroft-whisperwood',
    ]);
    expect(ALL).toHaveLength(147);
    for (const c of ALL) {
      expect(FIXTURES[c.kind]?.type, c.kind).toBe('portal');
      expect(FIXTURES[c.kind]?.cross, c.kind).toEqual(c.to);
    }
  });

  it("the Glass Desert's and the Crown's borders each have a road anybody can walk, both ways", () => {
    for (const [from, into] of [
      ['sunken_mire', 'glass_desert'],
      ['frostspine', 'glass_desert'],
      ['glass_desert', 'crown'],
      ['frostspine', 'crown'],
    ] as const)
      for (const [a, b] of [
        [from, into],
        [into, from],
      ])
        expect(
          CROSSINGS.some((c) => c.region === a && c.to.region === b && !c.needs),
          `${a} to ${b}`,
        ).toBe(true);
  });

  it('the drift lands on the floor of the Old Salt Mine’s last hall', () => {
    expect(SR_MINIS[2].regionTile('s3', { x: 4, y: 3 })).toEqual(SALT_DRIFT_LANDING);
  });

  it('the deep rail line lands on the floor of Number Nine’s sealed level', () => {
    expect(NUMBER_NINE_BUILT.regionTile('n8', { x: 9, y: 4 })).toEqual(DEEP_RAIL_LANDING);
  });

  it('stand in the regions that place them, on open ground', () => {
    for (const c of ALL) {
      expect.soft(open(c.region, c.x, c.y), `${c.kind} stands at ${c.x}, ${c.y}`).toBe(true);
      // Its ends are put down as its ground is made (`farLand`).
      if (c.region === 'unwritten') continue;
      const spec = REGION_SPECS[c.region]!;
      expect(
        spec.placements.some((p) => 'kind' in p && p.kind === c.kind && p.x === c.x && p.y === c.y),
        c.kind,
      ).toBe(
        ![
          'fixture.sm3_drift',
          'fixture.nn_deep_rail',
          'fixture.cross_thornwall_dawnmeadow',
          'fixture.cross_sett_dawnmeadow',
          'fixture.cross_uc_dawnmeadow_dawnmeadow',
        ].includes(c.kind) && c.region !== 'undercroft',
      );
    }
  });

  it('land on open ground, clear of every crossing there, and a way back stands close by', () => {
    for (const c of ALL) {
      expect
        .soft(open(c.to.region, c.to.x, c.to.y), `${c.kind} lands at ${c.to.x}, ${c.to.y}`)
        .toBe(true);
      const there = ALL.filter((o) => o.region === c.to.region);
      const nearest = Math.min(
        ...there.map((o) => Math.max(Math.abs(o.x - c.to.x), Math.abs(o.y - c.to.y))),
      );
      // Two tiles at least, so arriving never steps back out; four at most, so the way back is plain.
      // The old rope line lands under the ice wall it hangs over, a tile farther (POW-M9-08).
      expect(nearest, c.kind).toBeGreaterThanOrEqual(2);
      // Whoever jumps off the edge of the Crown has a lift to mend before there is a way back.
      if (c.kind === 'fixture.cross_uc_jump_crown') continue;
      expect(nearest, c.kind).toBeLessThanOrEqual(
        c.kind === 'fixture.cross_rope_line_crown' ? 5 : 4,
      );
      const back = there.find((o) => o.to.region === c.region);
      expect(back, c.kind).toBeDefined();
    }
  });

  it('none is ever shut: what guards a way stands before it (POW-M8-36)', () => {
    for (const c of CROSSINGS) expect(FIXTURES[c.kind]?.flagGate, c.kind).toBeUndefined();
    // Old Coil still guards the yard under the Wyrmstair's top, from Saltreach's side.
    for (const k of ['a', 'b'])
      expect(FIXTURES[`fixture.wy_yard_gate_${k}`]?.flagGate).toBe('cleared:boss.old_coil');
  });

  it('the boat lands at Driftwood Cove: open ground on the jetty with the sea within three tiles', () => {
    const cove = DOCK_BY_ID[SEA_CROSSING.to]!;
    expect(open('whisperwood', cove.x, cove.y)).toBe(true);
    let sea = false;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if (collision('whisperwood', cove.x + dx, cove.y + dy) === Solid.Water) sea = true;
    expect(sea).toBe(true);
    // Saltreach's west column is sea where the boat crosses.
    expect(collision('saltreach', 0, 300)).toBe(Solid.Water);
  });

  it.each(REGIONS)('%s bakes with its crossings', (r) => {
    expect(() => open(r, 0, 0)).not.toThrow();
  });
});
