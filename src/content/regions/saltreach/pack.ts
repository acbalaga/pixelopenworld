import { byId, emptyPack, type RegionPack } from '../../registry';
import { zoneSpawners } from '../../world/zoneSpawners';
import { SALTREACH_LAND_CREATURES, SALTREACH_THIEVES } from './creatures';
import { SALTREACH_ROAMER_SPAWNERS, SALTREACH_ROAMERS } from './roamers';
import { SEA_CREATURES, SEA_SPAWNERS } from './seaCreatures';

const DEFS = {
  ...SALTREACH_LAND_CREATURES,
  ...byId(SEA_CREATURES.map((c) => ({ ...c }))),
};

/**
 * Saltreach's pack (POW-M8-00), tier 3. The land is baked (POW-M8-04 part A) and the four creatures
 * of the sea are here (POW-M8-05 part C); its land creatures, people, requests and dungeons come
 * with POW-M8-06.
 */
export const PACK: RegionPack = {
  ...emptyPack('saltreach'),
  creatures: {
    defs: DEFS,
    bosses: {},
    roamers: SALTREACH_ROAMERS,
    feeds: {},
  },
  spawners: {
    ...Object.fromEntries(SEA_SPAWNERS.map((s) => [s.kind, s])),
    ...zoneSpawners('roster.sr_', DEFS, SALTREACH_THIEVES),
    ...SALTREACH_ROAMER_SPAWNERS,
  },
};
