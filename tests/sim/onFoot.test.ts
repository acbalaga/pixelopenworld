import { describe, expect, it } from 'vitest';
import { indexedRegion } from '../../src/content/regionIndex';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { WAYSTONES } from '../../src/content/world/waystones';
import { slotFor, visitorsOf } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, Solid } from '../../src/sim/world/chunk';
import { PLACES } from '../support/content';
import { MAPPED_REGIONS, ground } from '../support/doorWalk';
import { walk, type Tile } from '../support/onFoot';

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
  it.each(MAPPED_REGIONS)('%s: every named person and every Waystone', (region) => {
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
