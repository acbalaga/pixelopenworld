import { zoneSpawners } from '../../world/zoneSpawners';
import { emptyPack, type RegionPack } from '../../registry';
import { CROWN_CREATURES } from './creatures';
import { CROWN_ROAMER_SPAWNERS, CROWN_ROAMERS } from './roamers';

/**
 * The Crown's content pack, tier 8 (POW-M9-08 part A): its creatures, zone spawners and Overcast, the
 * field boss. Its dungeons are part B.
 */

/**
 * What the region's creatures take from a hand. Overcast comes down for a crate of fish held out by a
 * Taming 65 hand after dark, and is calm until dawn (regions/08). The shy ones take fruit from anyone.
 */
const FEEDS = {
  'creature.overcast': {
    items: ['item.fish_crate'],
    skill: { skill: 'skill.taming', points: 65 },
    phases: ['dusk', 'night'],
    calmUntilMinute: 4,
  },
  'creature.gilt_pheasant': { items: ['item.sky_pear', 'item.barley'] },
  'creature.cloudling': { items: ['item.cloudcress'] },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('crown'),
  creatures: {
    defs: CROWN_CREATURES,
    bosses: {},
    roamers: CROWN_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.cr_', CROWN_CREATURES, [
      'creature.cloudling',
      'creature.gilt_pheasant',
    ]),
    ...CROWN_ROAMER_SPAWNERS,
  },
};
