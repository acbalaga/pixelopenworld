import { TEMPERAMENT } from '../../balance/temperament';
import { emptyPack, type RegionPack } from '../../registry';
import { zoneSpawners } from '../../world/zoneSpawners';
import { IRONVALE_CREATURES } from './creatures';
import { IRONVALE_ROAMER_SPAWNERS, IRONVALE_ROAMERS } from './roamers';
import { IRONVALE_SHED_SPAWNERS } from './spawners';

/**
 * Ironvale's content pack, tier 4. Its creatures, zone spawners, the depot's Tunnel Rats and
 * Cinderwing are POW-M8-08 part A; its dungeons, people and requests come with the later parts. The
 * Slagback of the mine heads is Saltreach's creature, so Ironvale loads Saltreach's pack too
 * (`PACK_USES` in the region index).
 */
/**
 * What the region's creatures take from a hand: Cinderwing, on its roost (dusk to dawn), lets a
 * Taming 30 hand with a whole roast calm it for the rest of the night (regions/04 section 8).
 */
const FEEDS = {
  'creature.cinderwing': {
    items: ['item.whole_roast'],
    skill: { skill: 'skill.taming', points: 30 },
    phases: ['dusk', 'night', 'dawn'],
    calmTicks: TEMPERAMENT.roostCalmTicks,
  },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('ironvale'),
  creatures: {
    defs: IRONVALE_CREATURES,
    bosses: {},
    roamers: IRONVALE_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.iv_', IRONVALE_CREATURES),
    ...IRONVALE_SHED_SPAWNERS,
    ...IRONVALE_ROAMER_SPAWNERS,
  },
};
