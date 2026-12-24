import { zoneSpawners } from '../../world/zoneSpawners';
import { emptyPack, type RegionPack } from '../../registry';
import { MIRE_CREATURES } from './creatures';
import { MIRE_ROAMER_SPAWNERS, MIRE_ROAMERS } from './roamers';

/**
 * Sunken Mire's content pack, tier 5 (POW-M9-02): its creatures, zone spawners and Gulper, the field
 * boss. Its dungeons and their bosses are POW-M9-03 part A; its people, requests, quest lines and
 * places are part B.
 */

/**
 * What the region's creatures take from a hand: Gulper, out in the bog after dark, lets a Taming 50
 * hand with a jar of Candleflies calm it until it is back in its wallow at dawn (regions/05
 * section 8).
 */
const FEEDS = {
  'creature.gulper': {
    items: ['item.candlefly_jar'],
    skill: { skill: 'skill.taming', points: 50 },
    phases: ['dusk', 'night'],
    calmUntilMinute: 4,
  },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('sunken_mire'),
  creatures: { defs: MIRE_CREATURES, bosses: {}, roamers: MIRE_ROAMERS, feeds: FEEDS },
  spawners: { ...zoneSpawners('roster.sm_', MIRE_CREATURES), ...MIRE_ROAMER_SPAWNERS },
};
