import { zoneSpawners } from '../../world/zoneSpawners';
import { emptyPack, type RegionPack } from '../../registry';
import { DESERT_CREATURES } from './creatures';
import { DESERT_ROAMER_SPAWNERS, DESERT_ROAMERS } from './roamers';

/**
 * The Glass Desert's content pack, tier 7 (POW-M9-06): its creatures, zone spawners and Manyfold, the
 * field boss. Its dungeons, people, requests, quest lines and places are POW-M9-07.
 */

/**
 * What the region's creatures take from a hand. Manyfold, out on the glass after dark, lets a Taming 60
 * hand with a bowl of water calm it until it is folded up again at dawn (regions/07). A camel takes hay
 * or dates from anyone.
 */
const FEEDS = {
  'creature.manyfold': {
    items: ['item.water_bowl'],
    skill: { skill: 'skill.taming', points: 60 },
    phases: ['dusk', 'night'],
    calmUntilMinute: 4,
  },
  'creature.saltback_camel': { items: ['item.hay', 'item.dune_date'] },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('glass_desert'),
  creatures: {
    defs: DESERT_CREATURES,
    bosses: {},
    roamers: DESERT_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.gd_', DESERT_CREATURES, ['creature.fennec']),
    ...DESERT_ROAMER_SPAWNERS,
  },
};
