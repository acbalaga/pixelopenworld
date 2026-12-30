import { describe, expect, it } from 'vitest';
import { FAR } from '../../src/content/balance/unwritten';
import { MOVEMENT } from '../../src/content/balance/movement';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import type { ChunkObject } from '../../src/sim/world/chunk';
import { farChunk } from '../../src/sim/world/far';
import { ashore, farDistance, trackAt, wallAt } from '../../src/sim/world/far/place';
import { nextSite, pathOf, siteOf } from '../../src/sim/world/far/places';

/** The four rules of design/17, Never empty. */
const T = 32;
const F = FAR.footprint;
const blockAt = (x: number, y: number): [number, number] => [
  Math.floor((Math.floor(x / T) - F.x) / 3),
  Math.floor((Math.floor(y / T) - F.y) / 3),
];
/** Chunks of open land: no part of the wall, the sea or its shore. */
const inland = (cx: number, cy: number): boolean =>
  farDistance(cx, cy) > 0 &&
  [0, 31].every((i) => [0, 31].every((j) => ashore(cx * T + i, cy * T + j) > 10));
/** The wind is drawn when it blows, and is not a thing to walk to. */
const seen = (o: ChunkObject): boolean => !o.kind.startsWith('fixture.far_wind');

describe('the Unwritten is never empty (design/17)', () => {
  const near = FAR_WAYS.map(farLanding).map((l) => blockAt(l.x, l.y));

  it('holds a place in every block of three chunks by three', () => {
    for (const [bx, by] of near)
      for (let j = -14; j <= 14; j++)
        for (let i = -14; i <= 14; i++) {
          const mid = { cx: F.x + (bx + i) * 3 + 1, cy: F.y + (by + j) * 3 + 1 };
          if (inland(mid.cx, mid.cy))
            expect(siteOf(bx + i, by + j), `${bx + i},${by + j}`).not.toBeNull();
        }
  });

  it('has something alive or something to gather in every chunk', () => {
    const bare: string[] = [];
    for (const l of FAR_WAYS.map(farLanding))
      for (let j = -14; j <= 14; j++)
        for (let i = -14; i <= 14; i++) {
          const [cx, cy] = [Math.floor(l.x / T) + i * 3, Math.floor(l.y / T) + j * 3];
          if (!inland(cx, cy)) continue;
          const c = farChunk(cx, cy);
          if (!c.objects.some((o) => /^(node|spawner)\./.test(o.kind))) bare.push(`${cx},${cy}`);
        }
    expect(bare).toEqual([]);
  });

  it('has a sign from every place toward another', () => {
    for (const [bx, by] of near)
      for (let j = -14; j <= 14; j++)
        for (let i = -14; i <= 14; i++) {
          const s = siteOf(bx + i, by + j);
          if (!s || !inland(s.cx, s.cy)) continue;
          expect(nextSite(s), `${s.cx},${s.cy}`).not.toBeNull();
          expect(pathOf(s).length).toBeGreaterThan(8);
        }
  });

  it('never leaves a walker 30 seconds with nothing in view, on a hundred walks of ten minutes', () => {
    // What a phone held upright shows round the player, tiles.
    const [w, h] = [6, 10];
    const perSecond = (MOVEMENT.walkSpeed * 30) / 256 / 16;
    const chunks = new Map<string, { x: number; y: number }[]>();
    const things = (cx: number, cy: number): { x: number; y: number }[] => {
      const key = `${cx},${cy}`;
      const have = chunks.get(key);
      if (have) return have;
      const all = farChunk(cx, cy)
        .objects.filter(seen)
        .map((o) => ({ x: cx * T + o.x, y: cy * T + o.y }));
      chunks.set(key, all);
      return all;
    };
    let longest = { seconds: 0, at: '' };
    let walks = 0;
    for (const way of FAR_WAYS) {
      const from = farLanding(way);
      const at = (a: number, sec: number): [number, number] => [
        Math.round(from.x + Math.cos(a) * perSecond * sec),
        Math.round(from.y + Math.sin(a) * perSecond * sec),
      ];
      // Every heading, from hard left to hard right of the road, that the sea does not cut short.
      const ahead = Math.atan2(way.dir.y, way.dir.x);
      const open = Array.from({ length: 120 }, (_, k) => ahead + ((k - 59.5) / 60) * 1.5).filter(
        (a) =>
          Array.from({ length: 121 }, (_, i) => at(a, i * 5)).every(
            ([x, y]) => ashore(x, y) > 2 && !wallAt(x, y),
          ),
      );
      expect(open.length, way.id).toBeGreaterThanOrEqual(25);
      for (let k = 0; k < 25; k++) {
        const a = open[Math.floor((k * open.length) / 25)] as number;
        chunks.clear();
        walks++;
        let bare = 0;
        for (let s = 0; s < 600; s++) {
          const [x, y] = at(a, s);
          // The old track is something to walk along.
          let any = trackAt(x, y, w) !== null;
          for (let cy = Math.floor((y - h) / T); cy <= Math.floor((y + h) / T) && !any; cy++)
            for (let cx = Math.floor((x - w) / T); cx <= Math.floor((x + w) / T) && !any; cx++)
              any = things(cx, cy).some((o) => Math.abs(o.x - x) <= w && Math.abs(o.y - y) <= h);
          bare = any ? 0 : bare + 1;
          if (bare > longest.seconds) longest = { seconds: bare, at: `${way.id} ${x},${y}` };
        }
      }
    }
    expect(walks).toBe(100);
    // 21 seconds when it was written.
    expect(longest.seconds, longest.at).toBeLessThanOrEqual(30);
  }, 240_000);
});
