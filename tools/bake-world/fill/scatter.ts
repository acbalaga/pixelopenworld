import type { RegionSpec } from '../../../src/content/world/regions/types';
import { FILL_BIOMES } from '../../../src/content/world/fill';
import { Grid, Protect } from '../grid';
import { canopyAt, scatterAt } from '../../../src/sim/world/fill/scatter';
import { biomeAt } from './terrain';

/**
 * Trees, bushes, rocks and flowers by biome, on tiles nothing else claimed. A tile that is
 * protected (stamp, road, river, bank, cliff) or has an object already is left alone.
 */
export function fillScatter(spec: RegionSpec, g: Grid): void {
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const i = g.at(x, y);
      if (g.protect[i] !== 0 || g.object[i] !== 0) continue;
      const id = spec.biomeLegend[biomeAt(spec, x, y)];
      const biome = id ? FILL_BIOMES[id] : undefined;
      if (!biome) continue;
      const got = scatterAt(spec.seed, x, y, biome, g.ground[i] as number, g.detail[i] !== 0);
      if (got.object || got.overhead) {
        g.object[i] = got.object;
        g.overhead[i] = got.overhead;
      }
      if (got.detail) g.detail[i] = got.detail;
    }
  }
}

/**
 * The forest canopy (POW-M8-02 part B): an overhead tile on every open tile of a biome that has
 * one. A tile that is protected, has a crown overhead already, or is next to a road stays open,
 * so the Root Walk and its verges always show.
 */
export function fillCanopy(spec: RegionSpec, g: Grid): void {
  const nearRoad = (x: number, y: number): boolean => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (g.inside(x + dx, y + dy) && g.has(g.at(x + dx, y + dy), Protect.Road)) return true;
    return false;
  };
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const i = g.at(x, y);
      if (g.protect[i] !== 0 || g.overhead[i] !== 0) continue;
      const id = spec.biomeLegend[biomeAt(spec, x, y)];
      const biome = id ? FILL_BIOMES[id] : undefined;
      const list = biome?.canopy;
      if (!biome || !list || list.length === 0 || g.ground[i] !== biome.ground) continue;
      if (nearRoad(x, y)) continue;
      g.overhead[i] = canopyAt(spec.seed, x, y, list);
    }
  }
}
