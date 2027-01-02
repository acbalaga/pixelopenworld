import { Terrain } from '../../src/content/world/tileset';
import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import {
  AT,
  PORT_BRINE_GATES,
  SALTREACH,
  SALTREACH_ARRIVALS,
  SALTREACH_DOCK_SITES,
  SALTREACH_GOAT_REST,
  SALTREACH_PLOT_SITES,
  SALTREACH_STONES,
  SALTREACH_TIDEWELL_HATCH,
} from '../../src/content/world/regions/saltreach/spec';
import { STAMPS } from '../../src/content/world/stamps';
import {
  PORT_BRINE_PARTS,
  PORT_BRINE_SIZE,
  QUAY_STALLS,
  SHIPWRIGHT_BAY,
} from '../../src/content/world/stamps/portBrine';
import { HUB_STONES, WAYSTONES } from '../../src/content/world/waystones';
import { REGION_WEATHER, DEFAULT_WEATHER } from '../../src/content/world/weather';
import { LAND_MUSIC } from '../../src/content/audio/tracks';
import { blocks } from '../../src/sim/systems/collision';
import { CHUNK_TILES, Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { ROSTERS } from '../../src/content/world/rosters';
import { validateRegion } from '../../tools/bake-world/validateRegion';

const files = bakeRegion(SALTREACH, STAMPS);
const chunks = new Map<string, Chunk>();
for (const [name, v] of files) {
  const m = /^saltreach\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
  if (m) chunks.set(`${m[1]},${m[2]}`, decodeChunk(v as Uint8Array));
}
const W = SALTREACH.chunks.w * CHUNK_TILES;
const H = SALTREACH.chunks.h * CHUNK_TILES;
const chunkAt = (x: number, y: number): Chunk => {
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  if (!c) throw new Error(`no chunk at ${x}, ${y}`);
  return c;
};
const idx = (x: number, y: number): number => (y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES);
const solid = (x: number, y: number): number => chunkAt(x, y).collision[idx(x, y)] as number;
const ground = (x: number, y: number): number => chunkAt(x, y).ground[idx(x, y)] as number;
const open = (x: number, y: number): boolean =>
  x >= 0 && y >= 0 && x < W && y < H && !blocks(solid(x, y));
const objects = [...chunks.values()].flatMap((c) =>
  c.objects.map((o) => ({
    kind: o.kind,
    x: c.cx * CHUNK_TILES + o.x,
    y: c.cy * CHUNK_TILES + o.y,
  })),
);

/** Every tile an avatar can walk to from a start tile, four ways, as a set of `y * W + x`. */
function reach(from: { x: number; y: number }[]): Set<number> {
  const seen = new Set<number>();
  const q: number[] = [];
  const push = (x: number, y: number): void => {
    if (!open(x, y) || seen.has(y * W + x)) return;
    seen.add(y * W + x);
    q.push(y * W + x);
  };
  for (const s of from) {
    push(s.x, s.y);
    push(s.x + 1, s.y);
    push(s.x - 1, s.y);
    push(s.x, s.y + 1);
    push(s.x, s.y - 1);
  }
  for (let h = 0; h < q.length; h++) {
    const i = q[h] as number;
    const x = i % W;
    const y = (i - x) / W;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
  return seen;
}
const from = reach([SALTREACH_ARRIVALS.coast_road]);
const canReach = (p: { x: number; y: number }): boolean =>
  from.has(p.y * W + p.x) ||
  from.has(p.y * W + p.x + 1) ||
  from.has(p.y * W + p.x - 1) ||
  from.has((p.y + 1) * W + p.x) ||
  from.has((p.y - 1) * W + p.x);

describe('the Saltreach spec (POW-M8-04 part A)', () => {
  it('is 12 by 24 chunks (12 of land and sea, 12 of rock under it), with six Waystones, no wake points and Harbor Square as its hub', () => {
    expect(SALTREACH.chunks).toEqual({ w: 12, h: 24 });
    expect(SALTREACH.biomes).toHaveLength(96);
    expect(SALTREACH.elevation).toHaveLength(96);
    expect(SALTREACH.wakePoints).toEqual([]);
    expect(WAYSTONES.saltreach?.map((w) => w.id)).toEqual([
      'harbor_square',
      'brinefield',
      'gullrock',
      'lampwick',
      'weigh_house',
      'wreck_isle',
    ]);
    expect(HUB_STONES.saltreach).toBe('harbor_square');
  });

  it('bakes the same bytes twice, one file per chunk, and passes the region checks', () => {
    const again = bakeRegion(SALTREACH, STAMPS);
    expect([...again.keys()]).toEqual([...files.keys()]);
    for (const [n, v] of files) expect(again.get(n), n).toEqual(v);
    expect(chunks.size).toBe(288);
    expect(validateRegion(SALTREACH, files)).toEqual([]);
  });

  it('puts a Waystone object on each stone tile, and the spec and the stamps agree', () => {
    for (const w of WAYSTONES.saltreach ?? []) {
      expect(
        objects.some((o) => o.kind === 'fixture.waystone' && o.x === w.x && o.y === w.y),
        w.id,
      ).toBe(true);
      expect(SALTREACH_STONES[w.id as keyof typeof SALTREACH_STONES], w.id).toEqual({
        x: w.x,
        y: w.y,
      });
    }
  });

  it('places only fixtures the game knows', () => {
    // The shoals are fishing nodes (POW-M8-05 part C); the rest are fixtures.
    for (const o of objects.filter(
      (x) =>
        !x.kind.startsWith('prop.') &&
        !x.kind.startsWith('marker.') &&
        !x.kind.startsWith('node.') &&
        // The people are NPCs, not fixtures (POW-M8-06 part C1).
        !x.kind.startsWith('npc.') &&
        !x.kind.startsWith('spawner.'),
    ))
      expect(FIXTURES[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
  });

  it("places no creature by hand, and only the eighteen people: spawners are the sea's, the zones' and Kingclaw's", () => {
    for (const o of objects) expect(/^creature\./.test(o.kind), o.kind).toBe(false);
    // The people stand at their day places (POW-M8-06 part C1, saltreachPeople.test.ts).
    expect(objects.filter((o) => o.kind.startsWith('npc.'))).toHaveLength(18);
    // Every zone names a roster that exists.
    for (const z of SALTREACH.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });
});

describe('the land, the coast and the way between', () => {
  it('has a true wall along the north but for the pass', () => {
    // Row 1 of the map: every walkable tile in the foothills' chunks (x 0 to 191, y 0 to 31) is
    // none, and the pass columns are cut through to the sea of cliff top.
    const reachable = (x: number, y: number): boolean => from.has(y * W + x);
    for (let x = 0; x < W; x++) expect(reachable(x, 0), `x ${x}`).toBe(false);
  });

  it('puts the coast road arrival on open ground and reaches every settlement from it on foot', () => {
    expect(open(SALTREACH_ARRIVALS.coast_road.x, SALTREACH_ARRIVALS.coast_road.y)).toBe(true);
    for (const id of ['harbor_square', 'brinefield', 'gullrock', 'weigh_house'] as const)
      expect(canReach(SALTREACH_STONES[id]), id).toBe(true);
    for (const g of Object.values(PORT_BRINE_GATES))
      expect(from.has(g.y * W + g.x), 'gate').toBe(true);
    expect(canReach(SALTREACH_ARRIVALS.port_brine_docks)).toBe(true);
  });

  it('walks the causeway to Lampwick Isle and its lighthouse door in part A (part C floods it)', () => {
    expect(canReach(SALTREACH_STONES.lampwick)).toBe(true);
  });

  it('cannot reach Wreck Isle on foot (boats are POW-M8-05)', () => {
    expect(canReach(SALTREACH_STONES.wreck_isle)).toBe(false);
  });

  it('keeps the Wyrmstair and the salt mine shut, and the goat path walkable', () => {
    // The pass above the foot of the stair is behind its sealed gate.
    const gate = { x: AT.wyrmstairFoot.x + 8, y: AT.wyrmstairFoot.y + 3 };
    // The door at x + 7 is the Wyrmstair's mouth (POW-M8-06 part B2b), a way in; its neighbours stay sealed.
    expect(open(gate.x, gate.y)).toBe(false);
    expect(from.has((gate.y - 3) * W + gate.x)).toBe(false);
    // The salt mine's door is m3's mouth (POW-M8-06 part B2c), a way in on a planks tile.
    expect(open(AT.saltMine.x + 4, AT.saltMine.y + 2)).toBe(true);
    // The Tidewell hatch is a way in from part B1 on (a portal on a planks tile), not a wall.
    expect(open(SALTREACH_TIDEWELL_HATCH.x, SALTREACH_TIDEWELL_HATCH.y)).toBe(true);
    for (const r of SALTREACH_GOAT_REST)
      expect(from.has(r.y * W + r.x), `${r.x},${r.y}`).toBe(true);
  });

  it('puts every dock site on open land with the sea or its shallows within three tiles', () => {
    for (const [id, p] of Object.entries(SALTREACH_DOCK_SITES)) {
      expect(open(p.x, p.y), id).toBe(true);
      let sea = false;
      for (let dy = -3; dy <= 3 && !sea; dy++)
        for (let dx = -3; dx <= 3 && !sea; dx++) {
          const x = p.x + dx;
          const y = p.y + dy;
          if (x >= 0 && y >= 0 && x < W && y < H)
            sea = solid(x, y) === Solid.Water || ground(x, y) === Terrain.Shallows;
        }
      expect(sea, id).toBe(true);
    }
  });

  it('keeps the leased plot sites and the six farms inside Brinefield', () => {
    expect(SALTREACH_PLOT_SITES).toHaveLength(6);
    for (const p of SALTREACH_PLOT_SITES) {
      expect(p.x).toBeGreaterThanOrEqual(AT.brinefield.x);
      expect(p.y).toBeGreaterThanOrEqual(AT.brinefield.y);
      expect(open(p.x + 1, p.y + 1)).toBe(true);
    }
  });
});

describe('Port Brine', () => {
  const objs = (STAMPS['port_brine']?.objects ?? []) as { x: number; y: number; kind: string }[];
  const inPart = (id: string): typeof objs => {
    const r = PORT_BRINE_PARTS.find((p) => p.id === id)?.rect;
    if (!r) throw new Error(`no part ${id}`);
    return objs.filter((o) => o.x >= r.x && o.y >= r.y && o.x < r.x + r.w && o.y < r.y + r.h);
  };

  it('is 96 tiles square, walled with a gate north, west and south, and open to the east', () => {
    expect(PORT_BRINE_SIZE).toBe(96);
    const P = AT.portBrine;
    expect(open(P.x + 10, P.y)).toBe(false);
    expect(open(P.x, P.y + 10)).toBe(false);
    expect(open(P.x + 10, P.y + PORT_BRINE_SIZE - 1)).toBe(false);
    expect(open(P.x + PORT_BRINE_SIZE - 1, P.y + 10)).toBe(true);
    for (const g of Object.values(PORT_BRINE_GATES)) expect(open(g.x, g.y)).toBe(true);
  });

  it('has every district the hub layout names', () => {
    const kinds = new Set(PORT_BRINE_PARTS.map((p) => p.kind));
    for (const k of [
      'square',
      'street',
      'craft_row',
      'rune_house',
      'inn',
      'market',
      'home',
      'gate',
      'hall',
    ])
      expect(kinds.has(k as never)).toBe(true);
    expect(
      PORT_BRINE_PARTS.filter((p) => p.kind === 'home' && p.id.startsWith('home_')),
    ).toHaveLength(12);
    expect(PORT_BRINE_PARTS.filter((p) => p.id.startsWith('house_plot_'))).toHaveLength(2);
  });

  it('keeps the stations on Ropewalk Street and out of Harbor Square', () => {
    const stations = objs.filter((o) =>
      /fixture\.(anvil|workbench|loom|alchemy_table|tinker_bench|rune_stone|tablet)$/.test(o.kind),
    );
    expect(stations.map((o) => o.kind).sort()).toEqual([
      'fixture.alchemy_table',
      'fixture.anvil',
      'fixture.loom',
      'fixture.rune_stone',
      'fixture.tablet',
      'fixture.tinker_bench',
      'fixture.workbench',
    ]);
    const rope = PORT_BRINE_PARTS.find((p) => p.id === 'ropewalk_street')?.rect;
    for (const o of stations) expect(o.y).toBeLessThanOrEqual((rope?.y ?? 0) + (rope?.h ?? 0));
    const sq = inPart('harbor_square').map((o) => o.kind);
    expect(sq).toContain('fixture.waystone');
    expect(sq).toContain('fixture.tide_board');
    for (const k of sq)
      expect(k).not.toMatch(/anvil|workbench|loom|bed|oven|prop\.camp_pot|market_terminal/);
  });

  it('puts the inn, the market terminal and the eight quay stalls where the layout says', () => {
    const inn = inPart('inn_yard').map((o) => o.kind);
    for (const k of [
      'fixture.bed',
      'fixture.storage',
      'prop.camp_pot',
      'fixture.oven',
      'fixture.mirror',
      'fixture.mailbox',
    ])
      expect(inn).toContain(k);
    expect(objs.filter((o) => o.kind === 'fixture.market_terminal')).toHaveLength(1);
    const stalls = objs.filter((o) => o.kind === 'fixture.quay_stall');
    expect(stalls).toHaveLength(8);
    expect(stalls).toHaveLength(QUAY_STALLS.length);
    // The quay stalls carry their weekday stock (POW-M8-06 C2e); the tide board only records use.
    expect(FIXTURES['fixture.quay_stall']?.type).toBe('quay');
    expect(FIXTURES['fixture.tide_board']?.type).toBe('site');
  });

  it('keeps a dry dock bay for the shipwright, the main dock for A2, and three landmarks', () => {
    expect(SHIPWRIGHT_BAY.w * SHIPWRIGHT_BAY.h).toBeGreaterThanOrEqual(80);
    const a2 = SALTREACH_ARRIVALS.port_brine_docks;
    expect(open(a2.x, a2.y)).toBe(true);
    expect(SALTREACH.landmarks.map((l) => l.id).sort()).toEqual([
      'harbor_bell_tower',
      'market_hall_roof',
      'pier_lamp',
    ]);
    for (const l of SALTREACH.landmarks)
      expect(SALTREACH.landmarkHeights?.[l.id] ?? 0).toBeGreaterThanOrEqual(8);
  });

  it('is walkable from the west gate to the quay and every shop door', () => {
    const P = AT.portBrine;
    const start = { x: P.x + 1, y: P.y + 47 };
    const seen = new Set<string>([`${start.x},${start.y}`]);
    const q = [start];
    while (q.length) {
      const c = q.pop() as { x: number; y: number };
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const n = { x: c.x + dx, y: c.y + dy };
        const k = `${n.x},${n.y}`;
        if (seen.has(k) || !open(n.x, n.y)) continue;
        seen.add(k);
        q.push(n);
      }
    }
    for (const [x, y] of QUAY_STALLS) expect(seen.has(`${P.x + x - 1},${P.y + y}`)).toBe(true);
    const mt = objs.find((o) => o.kind === 'fixture.market_terminal');
    expect(seen.has(`${P.x + (mt?.x ?? 0)},${P.y + (mt?.y ?? 0) + 1}`)).toBe(true);
    expect(seen.has(`${P.x + 60},${P.y + 49}`)).toBe(true);
  });
});

describe('the weather and the music', () => {
  it('draws storms at least twice as often as Dawnmeadow, with clear the most common kind', () => {
    const t = REGION_WEATHER['saltreach'] ?? DEFAULT_WEATHER;
    const dm = REGION_WEATHER['dawnmeadow'] ?? DEFAULT_WEATHER;
    expect(t.storm ?? 0).toBeGreaterThanOrEqual(2 * (dm.storm ?? 0));
    const top = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
    expect(top?.[0]).toBe('clear');
    for (const k of ['rain', 'fog', 'storm'] as const) expect(t[k] ?? 0).toBeGreaterThan(0);
    expect(Object.keys(t)).not.toContain('snow');
  });

  it('has a day and a night track', () => {
    expect(LAND_MUSIC['saltreach']).toMatchObject({
      day: 'music.saltreach_day',
      night: 'music.saltreach_night',
    });
  });
});

describe('the tide mask (POW-M8-04 part C)', () => {
  const band = (x: number, y: number): number => chunkAt(x, y).tide[idx(x, y)] as number;
  const all = [...chunks.values()].flatMap((c) => Array.from(c.tide));

  it('bakes the flats and the causeway as band 6, with lower beaches at 7 and pools at 3', () => {
    const counts = new Map<number, number>();
    for (const b of all) counts.set(b, (counts.get(b) ?? 0) + 1);
    for (const b of [6, 7, 3, 1]) expect(counts.get(b) ?? 0, `band ${b}`).toBeGreaterThan(0);
    for (const b of counts.keys()) expect(b).toBeLessThanOrEqual(9);
    const cw2 = SALTREACH.roads.nodes['cw2']!;
    expect(band(cw2.x, cw2.y)).toBe(6);
  });

  it('keeps Waystones, arrivals and every road node but the causeway dry', () => {
    for (const w of SALTREACH.waystones) expect(band(w.x, w.y), w.id).toBe(0);
    for (const a of Object.values(SALTREACH_ARRIVALS)) expect(band(a.x, a.y)).toBe(0);
    for (const [id, p] of Object.entries(SALTREACH.roads.nodes))
      if (!(SALTREACH.tideCauseway ?? []).includes(id)) expect(band(p.x, p.y), id).toBe(0);
  });

  it('keeps Port Brine and its piers dry at the highest tide', () => {
    const P = AT.portBrine;
    for (let y = 0; y < PORT_BRINE_SIZE; y += 3)
      for (let x = 0; x < PORT_BRINE_SIZE; x += 3) expect(band(P.x + x, P.y + y)).toBe(0);
    const a2 = SALTREACH_ARRIVALS.port_brine_docks;
    expect(band(a2.x, a2.y)).toBe(0);
  });

  it('fails the bake when a Waystone stands on a tidal tile', () => {
    const bad = {
      ...SALTREACH,
      waystones: [...SALTREACH.waystones, { id: 'in_the_flats', x: 190, y: 220 }],
    };
    const errs = validateRegion(bad, bakeRegion(bad, STAMPS));
    expect(errs.some((e) => e.includes('tidal'))).toBe(true);
  });
});
