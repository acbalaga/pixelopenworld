import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import { MOVED_OBJECTS } from '../../src/content/world/movedObjects';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { isPresent } from '../../src/sim/fixturePresent';
import { footing } from '../../src/sim/floors';
import { Dir, SUBPX, type Direction } from '../../src/sim/kernel/fixed';
import { createDemoState } from '../../src/sim/state';
import { contextTarget } from '../../src/sim/systems/interact';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { moverSystem } from '../../src/sim/systems/mover';
import { newStream, streamSystem } from '../../src/sim/world/stream';
import { MAPPED_REGIONS, ground } from '../support/doorWalk';

/**
 * Two things on one tile take the same press, and one of them always wins (POW-M9-30: a Waystone
 * under a water gauge could never be woken). So everything in the open that is there to be pressed
 * has to be reached from somewhere.
 */
const NOT_PRESSED: ReadonlySet<string> = new Set([
  'vigil',
  'decor',
  'arrival',
  'light',
  'portal',
  'cross',
  'gate',
  'plate',
  'mover',
  'block',
]);
const FACINGS: readonly Direction[] = [Dir.N, Dir.S, Dir.E, Dir.W];

function stand(region: string, hour = 10) {
  const { grid } = ground(region);
  const s = createDemoState(3, 0, 'slice');
  s.region = region;
  s.tick = s.worldTick = hour * 1800;
  s.world = grid;
  s.stream = newStream(grid, false);
  const at = feetAt(5, 5);
  return { grid, s, me: createAvatar(s, at.x, at.y) };
}

/** What cannot be pressed from anywhere in a region at an hour, by kind and tile. */
function buried(region: string, hour: number): string[] {
  const { grid, s, me } = stand(region, hour);
  const c = s.entities.comps;
  const { chunks } = REGION_SPECS[region]!;
  const face = (d: Direction): void => {
    c.avatar[me]!.facing = d;
  };
  const free = (px: number, py: number): boolean =>
    [
      [-5, -7],
      [5, -7],
      [-5, -1],
      [5, -1],
    ].every(
      // Some of a drop is under a floor that hangs there, with what is on it.
      ([dx, dy]) => footing(s, grid, (px + dx!) * SUBPX, (py + dy!) * SUBPX),
    );
  const out: string[] = [];
  for (let cy = 0; cy < chunks.h; cy++)
    for (let cx = 0; cx < chunks.w; cx++) {
      const objs = (grid.chunk(cx, cy)?.objects ?? []).filter(
        (o) => FIXTURES[o.kind] && !NOT_PRESSED.has(FIXTURES[o.kind]!.type),
      );
      if (objs.length === 0) continue;
      c.pos[me] = feetAt(cx * 32 + 16, cy * 32 + 16);
      streamSystem(s);
      moverSystem(s);
      for (const o of objs) {
        const x = cx * 32 + o.x;
        const y = cy * 32 + o.y;
        const id = c.fixture.findIndex(
          (f, i) =>
            f?.kind === o.kind &&
            Math.floor(c.pos[i]!.x / 4096) === x &&
            Math.floor((c.pos[i]!.y - SUBPX) / 4096) === y,
        );
        const def = FIXTURES[o.kind]!;
        if (id < 0 || !c.interactable[id] || !isPresent(s, me, def)) continue;
        const pressedAt = (px: number, py: number, d: Direction): boolean => {
          c.pos[me] = { x: px * SUBPX, y: py * SUBPX };
          face(d);
          return contextTarget(s, me) === id;
        };
        let ok = false;
        let sides = 0;
        // From the four tiles beside it, and only if none will do, from every standing spot round it.
        for (const [dx, dy, d] of [
          [0, -1, Dir.S],
          [0, 1, Dir.N],
          [-1, 0, Dir.E],
          [1, 0, Dir.W],
        ] as const) {
          if (ok || grid.solidAt(x + dx, y + dy) !== 0) continue;
          sides++;
          ok = pressedAt((x + dx) * 16 + 8, (y + dy) * 16 + 14, d);
        }
        for (let px = x * 16 - 30; !ok && px <= x * 16 + 46; px += 2)
          for (let py = y * 16 - 30; !ok && py <= y * 16 + 46; py += 2) {
            if (!free(px, py)) continue;
            sides++;
            ok = FACINGS.some((d) => pressedAt(px, py, d));
          }
        if (!ok) out.push(`${o.kind} ${x},${y}${sides === 0 ? ' (walled in)' : ''}`);
      }
    }
  return out;
}

describe('everything there is to press (POW-M9-30)', () => {
  it.each(MAPPED_REGIONS.map((r) => [r]))('can be pressed from somewhere in %s', (region) => {
    let left = buried(region, 10);
    // What the tide covers is reached when it is out.
    for (let hour = 0; left.length > 0 && hour < 48; hour += 4) {
      const now = new Set(buried(region, hour));
      left = left.filter((o) => now.has(o));
    }
    expect(left).toEqual([]);
  });

  it('is not hidden by what an older save still holds in the old place', () => {
    for (const m of MOVED_OBJECTS) {
      const { s, me } = stand(m.region);
      s.entities.comps.pos[me] = feetAt(m.x, m.y + 1);
      // As a save made there held it, before the stream has looked at the map.
      spawnFixture(s, m.kind, m.x, m.y);
      const there = (): boolean =>
        s.entities.comps.fixture.some(
          (f, i) =>
            f?.kind === m.kind &&
            Math.floor(s.entities.comps.pos[i]!.x / SUBPX / 16) === m.x &&
            Math.floor((s.entities.comps.pos[i]!.y / SUBPX - 1) / 16) === m.y,
        );
      expect(there()).toBe(true);
      streamSystem(s);
      expect(there(), m.kind).toBe(false);
    }
  });
});
