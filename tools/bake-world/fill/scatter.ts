import type { RegionSpec } from '../../../src/content/world/regions/types';
import { FILL_BIOMES, scatterIds } from '../../../src/content/world/fill';
import { FIXTURES } from '../../../src/content/world/fixtures';
import { Grid, Protect } from '../grid';
import { Terrain, tilesetId } from '../../../src/content/world/tileset';
import { pickWeighted, roll } from '../rng';
import { biomeAt } from './terrain';

const SALT = { detail: 11, detailPick: 12, object: 21, objectPick: 22, canopy: 31 } as const;

/**
 * Trees, bushes, rocks and flowers by biome, on tiles nothing else claimed. A tile that is
 * protected (stamp, road, river, bank, cliff) or has an object already is left alone.
 */
export function fillScatter(spec: RegionSpec, g: Grid): void {
  // The step in front of a door stays clear, or whoever comes out of it is pushed straight back in.
  // Solid rock (a rate of 1) is not scatter: it is what the rooms below are cut from.
  const steps = new Set<number>();
  for (const o of g.objects)
    if (FIXTURES[o.kind]?.type === 'portal')
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = 1; dy <= 2; dy++)
          if (g.inside(o.x + dx, o.y + dy)) steps.add(g.at(o.x + dx, o.y + dy));
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const i = g.at(x, y);
      if (g.protect[i] !== 0 || g.object[i] !== 0) continue;
      const id = spec.biomeLegend[biomeAt(spec, x, y)];
      const biome = id ? FILL_BIOMES[id] : undefined;
      if (!biome) continue;
      // A biome's wading water has a table of its own, and so has other ground its pools lay over it, if
      // it asks for one: without it, such a pool grows nothing.
      const table =
        g.ground[i] === biome.ground
          ? biome
          : g.ground[i] === Terrain.Wade
            ? biome.wet
            : biome.pools?.some((p) => p.ground === g.ground[i])
              ? biome.dry
              : undefined;
      if (!table) continue;
      const rate = table.objectRate < 1 && steps.has(i) ? 0 : table.objectRate;
      if (roll(spec.seed, x, y, SALT.object) < rate) {
        const e = scatterIds(pickWeighted(table.objects, roll(spec.seed, x, y, SALT.objectPick)));
        g.object[i] = e.object;
        g.overhead[i] = e.overhead;
        if (e.detail) g.detail[i] = e.detail;
        continue;
      }
      if (g.detail[i] === 0 && roll(spec.seed, x, y, SALT.detail) < table.detailRate) {
        g.detail[i] = scatterIds(
          pickWeighted(table.details, roll(spec.seed, x, y, SALT.detailPick)),
        ).detail;
      }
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
      const pick = list[Math.floor(roll(spec.seed, x, y, SALT.canopy) * list.length)] as string;
      g.overhead[i] = tilesetId(pick);
    }
  }
}
