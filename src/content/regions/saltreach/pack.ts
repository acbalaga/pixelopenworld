import { byId, emptyPack, type RegionPack } from '../../registry';
import { SEA_CREATURES, SEA_SPAWNERS } from './seaCreatures';

/**
 * Saltreach's pack (POW-M8-00), tier 3. The land is baked (POW-M8-04 part A) and the four creatures
 * of the sea are here (POW-M8-05 part C); its land creatures, people, requests and dungeons come
 * with POW-M8-06.
 */
export const PACK: RegionPack = {
  ...emptyPack('saltreach'),
  creatures: {
    defs: byId(SEA_CREATURES.map((c) => ({ ...c }))),
    bosses: {},
    roamers: {},
    feeds: {},
  },
  spawners: Object.fromEntries(SEA_SPAWNERS.map((s) => [s.kind, s])),
};
