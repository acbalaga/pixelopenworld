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
import { PORT_BRINE_PARTS, PORT_BRINE_SIZE } from '../../src/content/world/stamps/saltreach';
import { HUB_STONES, WAYSTONES } from '../../src/content/world/waystones';
import { REGION_WEATHER, DEFAULT_WEATHER } from '../../src/content/world/weather';
import { REGION_MUSIC } from '../../src/content/audio/music';
import { blocks } from '../../src/sim/systems/collision';
import { CHUNK_TILES, Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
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
  it('is 12 by 12 chunks, with six Waystones, no wake points and Harbor Square as its hub', () => {
    expect(SALTREACH.chunks).toEqual({ w: 12, h: 12 });
    expect(SALTREACH.biomes).toHaveLength(48);
    expect(SALTREACH.elevation).toHaveLength(48);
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
    expect(chunks.size).toBe(144);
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
    for (const o of objects) expect(FIXTURES[o.kind], `${o.kind} at ${o.x}, ${o.y}`).toBeDefined();
  });

  it('places no spawner, creature or person: spawn zones come with POW-M8-06', () => {
    expect(SALTREACH.zones).toEqual([]);
    for (const o of objects) expect(/^(spawner|creature|npc)\./.test(o.kind), o.kind).toBe(false);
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

  it('keeps the Wyrmstair, the salt mine and the Tidewell hatch shut, and the goat path walkable', () => {
    // The pass above the foot of the stair is behind its sealed gate.
    const gate = { x: AT.wyrmstairFoot.x + 8, y: AT.wyrmstairFoot.y + 3 };
    expect(open(gate.x, gate.y)).toBe(false);
    expect(from.has((gate.y - 3) * W + gate.x)).toBe(false);
    expect(open(AT.saltMine.x + 4, AT.saltMine.y + 2)).toBe(false);
    expect(open(SALTREACH_TIDEWELL_HATCH.x, SALTREACH_TIDEWELL_HATCH.y)).toBe(false);
    for (const r of SALTREACH_GOAT_REST)
      expect(from.has(r.y * W + r.x), `${r.x},${r.y}`).toBe(true);
  });

  it('puts every dock site on open land with the sea within three tiles', () => {
    for (const [id, p] of Object.entries(SALTREACH_DOCK_SITES)) {
      expect(open(p.x, p.y), id).toBe(true);
      let sea = false;
      for (let dy = -3; dy <= 3 && !sea; dy++)
        for (let dx = -3; dx <= 3 && !sea; dx++) {
          const x = p.x + dx;
          const y = p.y + dy;
          if (x >= 0 && y >= 0 && x < W && y < H) sea = solid(x, y) === Solid.Water;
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

describe('Port Brine placeholder', () => {
  it('is 96 tiles square, walled with a gate north, west and south, and open to the east', () => {
    expect(PORT_BRINE_SIZE).toBe(96);
    expect(PORT_BRINE_PARTS.map((p) => p.id).sort()).toEqual(['gate_n', 'gate_s', 'gate_w']);
    const P = AT.portBrine;
    // A tile of wall between the gates is solid; the east edge is open.
    expect(open(P.x + 10, P.y)).toBe(false);
    expect(open(P.x, P.y + 10)).toBe(false);
    expect(open(P.x + 10, P.y + PORT_BRINE_SIZE - 1)).toBe(false);
    expect(open(P.x + PORT_BRINE_SIZE - 1, P.y + 10)).toBe(true);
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
    expect(REGION_MUSIC['saltreach']).toEqual({
      day: 'music.saltreach_day',
      night: 'music.saltreach_night',
    });
  });
});
