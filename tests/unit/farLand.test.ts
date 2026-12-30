import { describe, expect, it } from 'vitest';
import { FAR } from '../../src/content/balance/unwritten';
import { FAR_LAND_IDS } from '../../src/content/world/unwritten/lands';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { CROSSINGS, farRoads } from '../../src/content/world/crossings';
import { CHUNK_TILES as T, type Chunk } from '../../src/sim/world/chunk';
import { farChunk } from '../../src/sim/world/far';
import { farDistance, farTier, landAt, trackAt, wallAt } from '../../src/sim/world/far/place';
import { TileWorld } from '../../src/sim/world/world';
import { makeChunk } from '../../src/platform/world/makers';
import { collisionOfCell } from '../../tools/bake-assets/world';

const F = FAR.footprint;

/** A short hash of everything in a chunk. */
function print(c: Chunk): number {
  let h = 2166136261;
  const eat = (n: number): void => {
    h = Math.imul(h ^ n, 16777619);
  };
  for (const l of [c.ground, c.detail, c.object, c.overhead, c.collision, c.elevation, c.tide])
    for (let i = 0; i < l.length; i++) eat(l[i] as number);
  for (const o of c.objects) {
    eat(o.x * 32 + o.y);
    for (let i = 0; i < o.kind.length; i++) eat(o.kind.charCodeAt(i));
  }
  return h >>> 0;
}

/** Chunks all round the Continent, near and far, picked by a fixed stride. */
const around = (n: number): { cx: number; cy: number }[] =>
  Array.from({ length: n }, (_, i) => ({
    cx: F.x - 260 + ((i * 7919) % 568),
    cy: F.y - 260 + ((i * 104729) % 556),
  }));

describe('the land of the Unwritten (POW-M11-02)', () => {
  it('is the same land whatever order it is made in', async () => {
    const spots = around(1000);
    const first = spots.map((s) => print(farChunk(s.cx, s.cy)));
    const back = [...spots].reverse().map((s) => print(farChunk(s.cx, s.cy)));
    expect(back.reverse()).toEqual(first);
    // The chunk worker's own way in makes the very same.
    for (const s of spots.slice(0, 40))
      expect(print(await makeChunk('unwritten', s.cx, s.cy))).toBe(
        first[spots.indexOf(s)] as number,
      );
  });

  it('is exact a hundred thousand chunks out', () => {
    const OUT = 100_000;
    for (const [dx, dy] of [
      [-OUT, 0],
      [0, -OUT],
      [-OUT, OUT],
    ] as const) {
      const c = farChunk(F.x + dx, F.y + dy);
      const w = new TileWorld([c]);
      for (let i = 0; i < T * T; i += 37) {
        const [x, y] = [i % T, Math.floor(i / T)];
        expect(w.terrainAt(c.cx * T + x, c.cy * T + y)).toBe(c.ground[i]);
      }
      expect(print(farChunk(c.cx, c.cy))).toBe(print(c));
      // Neighbors meet: the land goes on over the seam.
      expect(new Set(c.ground).size).toBeGreaterThan(1);
      expect(w.chunk(c.cx + 1, c.cy)).toBeUndefined();
    }
    // Far ones are not copies of near ones.
    expect(print(farChunk(F.x - OUT, F.y))).not.toBe(print(farChunk(F.x - 20, F.y)));
  });

  it('shuts and opens every tile as the map maker would', () => {
    for (const s of around(260)) {
      const c = farChunk(s.cx, s.cy);
      for (let i = 0; i < T * T; i++)
        if (
          c.collision[i] !==
          collisionOfCell({ ground: c.ground[i] as number, object: c.object[i] as number })
        )
          throw new Error(`${s.cx},${s.cy} tile ${i}: ${c.ground[i]} under ${c.object[i]}`);
    }
  });

  it('has all six lands, and none runs on past twenty-seven chunks', () => {
    const met = new Set<string>();
    let longest = 0;
    for (const along of [true, false])
      for (let k = -200; k < 200; k += 2) {
        let last = '';
        let from = 0;
        for (let t = -200 * T; t < 250 * T; t += 8) {
          const x = F.x * T + (along ? t : k * T + 11);
          const y = F.y * T + (along ? k * T + 11 : t);
          // Behind the wall nobody walks, and past the shore there is only sea.
          const land = wallAt(x, y) ? '' : landAt(x, y);
          if (land !== last) [last, from] = [land, t];
          else if (land) longest = Math.max(longest, (t - from) / T);
          if (land) met.add(land);
        }
      }
    expect([...met].sort()).toEqual([...FAR_LAND_IDS].sort());
    expect(longest).toBeLessThanOrEqual(27);
  });

  it('can be walked: nearly all its open ground is one piece, with every landing and track in it', () => {
    // From the Mire's two ways round to the Desert's and up to Frostspine's.
    const at = { x: F.x - 26, y: F.y - 22, w: 60, h: 66 };
    const w = new TileWorld();
    for (let cy = at.y; cy < at.y + at.h; cy++)
      for (let cx = at.x; cx < at.x + at.w; cx++) w.set(farChunk(cx, cy));
    const [W, H] = [at.w * T, at.h * T];
    const open = (x: number, y: number): boolean => w.solidAt(at.x * T + x, at.y * T + y) === 0;
    const seen = new Uint8Array(W * H);
    const l0 = farLanding(FAR_WAYS[0]!);
    const start = (l0.y - at.y * T) * W + (l0.x - at.x * T);
    expect(open(start % W, Math.floor(start / W))).toBe(true);
    const q = [start];
    seen[start] = 1;
    for (let h = 0; h < q.length; h++) {
      const i = q[h] as number;
      const [x, y] = [i % W, Math.floor(i / W)];
      for (const [nx, ny] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ] as const) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny * W + nx] || !open(nx, ny)) continue;
        seen[ny * W + nx] = 1;
        q.push(ny * W + nx);
      }
    }
    let all = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (open(x, y) && !wallAt(at.x * T + x, at.y * T + y)) all++;
    expect(q.length / all).toBeGreaterThan(0.97);
    for (const way of FAR_WAYS) {
      const l = farLanding(way);
      const [x, y] = [l.x - at.x * T, l.y - at.y * T];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      expect(seen[y * W + x], way.id).toBe(1);
      expect(landAt(l.x, l.y), way.id).toBe(way.into);
    }
  });

  it('runs an old track two minutes out from every landing, open all the way', () => {
    for (const way of FAR_WAYS) {
      const l = farLanding(way);
      const chunks = new TileWorld();
      let laid = 0;
      for (let k = 8; k < FAR.track.length - 8; k++) {
        const across: number[] = [];
        for (let o = -2 * FAR.track.stray - 8; o <= 2 * FAR.track.stray + 8; o++) {
          const x = l.x + way.dir.x * k + way.dir.y * o;
          const y = l.y + way.dir.y * k + way.dir.x * o;
          const t = trackAt(x, y);
          if (!t || t.way !== way) continue;
          const [cx, cy] = [Math.floor(x / T), Math.floor(y / T)];
          if (!chunks.chunk(cx, cy)) chunks.set(farChunk(cx, cy));
          across.push(chunks.solidAt(x, y));
          if (chunks.terrainAt(x, y) === way.track) laid++;
        }
        expect(across.length, `${way.id} at ${k}`).toBeGreaterThan(0);
        expect(
          across.every((s) => s === 0),
          `${way.id} at ${k}`,
        ).toBe(true);
      }
      expect(laid, way.id).toBeGreaterThan(FAR.track.length);
    }
  });

  it('is as hard as the land beside it at first, 8 by the fifth minute and 10 from the twelfth', () => {
    for (const way of FAR_WAYS) {
      const l = farLanding(way);
      const at = (d: number): number =>
        farTier(Math.floor(l.x / T) + way.dir.x * d, Math.floor(l.y / T) + way.dir.y * d);
      expect(at(0), way.id).toBe(way.from.tier);
      expect(at(46), way.id).toBe(8);
      expect(at(72), way.id).toBe(9);
      expect(at(107), way.id).toBe(10);
      expect(at(5000), way.id).toBe(10);
      for (let d = 1; d < 130; d++) expect(at(d)).toBeGreaterThanOrEqual(at(d - 1));
    }
    expect(farDistance(F.x + 3, F.y + 3)).toBe(0);
  });

  it('has its four roads ready, each there and back, onto ground to stand on', () => {
    const roads = farRoads();
    // Five tiles wide, both ways.
    expect(roads).toHaveLength(FAR_WAYS.length * 10);
    const kinds = new Set(roads.map((r) => r.kind));
    expect(kinds.size).toBe(roads.length);
    for (const r of roads.filter((x) => x.to.region === 'unwritten')) {
      const c = farChunk(Math.floor(r.to.x / T), Math.floor(r.to.y / T));
      expect(new TileWorld([c]).solidAt(r.to.x, r.to.y), r.kind).toBe(0);
      const back = roads.find((x) => x.region === 'unwritten' && x.to.region === r.region);
      expect(back).toBeDefined();
      expect(CROSSINGS).toContainEqual(r);
      // And the ways back stand in the made land.
      const { kind, x, y } = back!;
      const at = farChunk(Math.floor(x / T), Math.floor(y / T));
      expect(at.objects).toContainEqual({ kind, x: x - at.cx * T, y: y - at.cy * T });
    }
  });
});
