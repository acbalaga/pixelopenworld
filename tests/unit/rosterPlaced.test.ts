import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { ROSTERS } from '../../src/content/world/rosters';
import { decodeChunk } from '../../src/sim/world/chunk';
import { SPAWNERS } from '../support/content';

/**
 * Every creature a land's zones list stands somewhere out in that land, in the map the game ships
 * (POW-M9-27). Eight of them stood nowhere: four of the Crown's, so its terraces, its drift and its palace
 * were short of the creatures they were built round, and one or two each in three other lands.
 */
const LANDS = Object.values(REGION_SPECS).filter(
  (s) => s.zones.length > 0 && !['sample', 'dev_stress', 'undercroft'].includes(s.id),
);

/** The creatures with a zone's kind of spawner, above ground, by hours. */
function standing(id: string, rows: number): Set<string> {
  const out = new Set<string>();
  const dir = `baked/world/${id}`;
  for (const f of readdirSync(dir).filter((n) => /^chunk-\d+-\d+\.bin$/.test(n))) {
    const c = decodeChunk(new Uint8Array(readFileSync(`${dir}/${f}`)));
    if (c.cy >= rows) continue;
    for (const o of c.objects) {
      const s = SPAWNERS[o.kind];
      if (s && o.kind.startsWith('spawner.z')) out.add(s.creature);
    }
  }
  return out;
}

describe('every creature of a land lives in it', () => {
  it('covers the eight lands', () => {
    expect(LANDS.map((s) => s.id)).toHaveLength(8);
  });

  for (const spec of LANDS)
    it(spec.id, () => {
      const here = standing(spec.id, spec.surfaceRows ?? spec.chunks.h);
      const listed = new Set(
        spec.zones.flatMap((z) => {
          const r = ROSTERS[z.roster]!;
          return r.step ? [...r.creatures, ...(r.night ?? [])] : [];
        }),
      );
      expect([...listed].filter((c) => !here.has(c))).toEqual([]);
    });
});
