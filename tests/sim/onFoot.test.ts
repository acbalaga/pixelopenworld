import { describe, expect, it } from 'vitest';
import { indexedRegion } from '../../src/content/regionIndex';
import { CROSSINGS } from '../../src/content/world/crossings';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { WAYSTONES } from '../../src/content/world/waystones';
import { slotFor, visitorsOf } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, Solid } from '../../src/sim/world/chunk';
import { PLACES } from '../support/content';
import { DOOR_REGIONS, ground } from '../support/doorWalk';

/**
 * Everyone with a name, and every Waystone, can be walked up to (POW-M9-24, owner playtest
 * 2026-12-27: "how am I suppose to get to him?"). A fence stood across the whole of Reedmouth's
 * jetty, with Nessa and the Waystone behind it.
 */

/** What is out of reach on foot on purpose, and why. A thing that can be walked to must come off it. */
const APART: Readonly<Record<string, string>> = {
  'waystone palace_steps': 'the palace hangs in the drift: a drifting stone goes there',
  'waystone high_stone': 'an isle of its own in the drift, a leap from the nearest stone',
};

type Tile = readonly [number, number];
/** A tile and the four beside it: where someone stands to talk, or to touch a stone. */
const beside = ([x, y]: Tile): Tile[] => [
  [x, y],
  [x + 1, y],
  [x - 1, y],
  [x, y + 1],
  [x, y - 1],
];

/**
 * Whether a tile can be stood beside after a plain walk from where a region is come into: its wake
 * points and the landings of its crossings. Doors and stairs lead on. No swim, boat, climb or stone,
 * and the tide is out. Anything a player opens (a gate, a boss's slab) counts as open.
 */
function walk(region: string): (t: Tile) => boolean {
  const { grid, ways } = ground(region);
  const { x1: w, y1: h } = grid.bounds()!;
  const seen = new Uint8Array(w * h);
  const queue: Tile[] = [];
  const visit = ([x, y]: Tile): void => {
    if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) return;
    if (grid.solidAt(x, y) !== Solid.None) return;
    seen[y * w + x] = 1;
    queue.push([x, y]);
  };
  for (const p of REGION_SPECS[region]!.wakePoints) visit([p.x, p.y]);
  for (const c of CROSSINGS) if (c.to.region === region) visit([c.to.x, c.to.y]);
  const doors = new Map(ways.map((v) => [v.y * w + v.x, v]));
  for (let i = 0; i < queue.length; i++)
    for (const t of beside(queue[i]!)) {
      visit(t);
      const door = doors.get(t[1] * w + t[0]);
      const to = door && ways.find((o) => o.kind === FIXTURES[door.kind]!.to);
      if (to) beside([to.x, to.y]).forEach(visit);
    }
  return (t) => beside(t).some(([x, y]) => seen[y * w + x] === 1);
}

/** Every Waystone the map stands, and every tile a named person is put on, by the map or by the hour. */
function marks(region: string): Map<string, Tile> {
  const out = new Map<string, Tile>();
  for (const s of WAYSTONES[region] ?? []) if (!s.built) out.set(`waystone ${s.id}`, [s.x, s.y]);
  const { chunks } = REGION_SPECS[region]!;
  for (let cy = 0; cy < chunks.h; cy++)
    for (let cx = 0; cx < chunks.w; cx++)
      for (const o of ground(region).grid.chunk(cx, cy)?.objects ?? [])
        if (o.kind.startsWith('npc.'))
          out.set(o.kind, [cx * CHUNK_TILES + o.x, cy * CHUNK_TILES + o.y]);
  for (const p of Object.values(PLACES))
    if (indexedRegion('place', p.id) === region)
      for (const npc of visitorsOf(p.id)) {
        const slot = slotFor(npc, p.id);
        if (slot) out.set(`${npc} at ${p.id}`, slot);
      }
  return out;
}

describe('on foot, from where a region is come into (POW-M9-24)', () => {
  it.each(DOOR_REGIONS)('%s: every named person and every Waystone', (region) => {
    const near = walk(region);
    const all = marks(region);
    expect(all.size).toBeGreaterThan(5);
    const far = [...all].filter(([, t]) => !near(t)).map(([id]) => id);
    expect(far.sort()).toEqual([...all.keys()].filter((id) => APART[id]).sort());
  });

  it('Reedmouth: the whole width of the jetty is open, down to the stone', () => {
    const { grid } = ground('dawnmeadow');
    const near = walk('dawnmeadow');
    for (const x of [307, 308, 309])
      for (let y = 243; y <= 252; y++) {
        // The Waystone itself stands at 308, 251.
        expect(grid.solidAt(x, y), `${x}, ${y}`).toBe(Solid.None);
        expect(near([x, y]), `${x}, ${y}`).toBe(true);
      }
  });
});
