import type { BossDef } from '../../creatures/bosses/types';
import { zoneSpawners } from '../../world/zoneSpawners';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { FROST_BOSS_CREATURES, FROST_BOSS_SPAWNERS, FROST_BOSSES } from './bosses';
import { FROST_CREATURES } from './creatures';
import { fsDungeonSpawners } from './dungeonSpawners';
import { FROST_ROAMER_SPAWNERS, FROST_ROAMERS } from './roamers';

/**
 * Frostspine's content pack, tier 6 (POW-M9-04): its creatures, zone spawners and Underwhite, the field
 * boss, and its dungeons' creatures and bosses (POW-M9-05 part A). Its people, requests, quest lines
 * and places are part B.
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
  creatures: {
    defs: { ...FROST_CREATURES, ...FROST_BOSS_CREATURES },
    bosses: byId<BossDef>(FROST_BOSSES),
    roamers: FROST_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.fs_', FROST_CREATURES, ['creature.pine_marten']),
    ...FROST_ROAMER_SPAWNERS,
    ...fsDungeonSpawners(FROST_CREATURES),
    ...FROST_BOSS_SPAWNERS,
  },
};
