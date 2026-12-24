import { zoneSpawners } from '../../world/zoneSpawners';
import { emptyPack, type RegionPack } from '../../registry';
import { FROST_CREATURES } from './creatures';
import { FROST_ROAMER_SPAWNERS, FROST_ROAMERS } from './roamers';

/**
 * Frostspine's content pack, tier 6 (POW-M9-04): its creatures, zone spawners and Underwhite, the field
 * boss. Its dungeons, people, requests, quest lines and places are POW-M9-05.
 */

/**
 * What the region's creatures take from a hand. Underwhite, out under the snow after dark, lets a
 * Taming 50 hand with a frozen fish calm it until it is back in its drift at dawn (regions/06
 * section 8). A Woolback takes hay or berries from anyone.
 */
const FEEDS = {
  'creature.underwhite': {
    items: ['item.frozen_fish'],
    skill: { skill: 'skill.taming', points: 50 },
    phases: ['dusk', 'night'],
    calmUntilMinute: 4,
  },
  'creature.woolback': { items: ['item.hay', 'item.frostberry'] },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('frostspine'),
  creatures: { defs: FROST_CREATURES, bosses: {}, roamers: FROST_ROAMERS, feeds: FEEDS },
  spawners: {
    ...zoneSpawners('roster.fs_', FROST_CREATURES, ['creature.pine_marten']),
    ...FROST_ROAMER_SPAWNERS,
  },
};
