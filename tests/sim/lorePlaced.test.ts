import { describe, expect, it } from 'vitest';
import { FRAGMENTS } from '../../src/content/lore/fragments';
import { FIXTURES } from '../../src/content/world/fixtures';
import { CHUNK_TILES } from '../../src/sim/world/chunk';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { MAPPED_REGIONS, ground } from '../support/doorWalk';
import { walk, type Tile } from '../support/onFoot';

/** Rooms that a walk cannot enter, and how a player does. */
const APART: Readonly<Record<string, string>> = {
  ww_f08: "the Hollow Oak's heart: down the trunk's middle, with Athletics",
  fs_f11: 'the Thousand Steps: a fall from the stair above, and a way back up',
};

/** Every piece the maps hold, by region. */
function placed(region: string): [string, Tile][] {
  const out: [string, Tile][] = [];
  const { chunks } = REGION_SPECS[region]!;
  for (let cy = 0; cy < chunks.h; cy++)
    for (let cx = 0; cx < chunks.w; cx++)
      for (const o of ground(region).grid.chunk(cx, cy)?.objects ?? []) {
        const piece = FIXTURES[o.kind]?.piece;
        if (piece) out.push([piece, [cx * CHUNK_TILES + o.x, cy * CHUNK_TILES + o.y]]);
      }
  return out;
}

describe('old writing in the world (POW-M10-04)', () => {
  it('stands once each, all 144', () => {
    const all = Object.keys(REGION_SPECS).flatMap((r) => placed(r).map(([id]) => id));
    expect(all.sort()).toEqual(FRAGMENTS.map((f) => f.id).sort());
  });

  it.each(MAPPED_REGIONS)('%s: every one can be come to', (region) => {
    const near = walk(region, true);
    const here = placed(region);
    expect(here.length).toBeGreaterThan(0);
    const far = here.filter(([, t]) => !near(t)).map(([id]) => id);
    expect(far).toEqual(here.map(([id]) => id).filter((id) => APART[id]));
  });
});
