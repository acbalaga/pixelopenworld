import type { BossDef } from '../../creatures/bosses/types';
import { zoneSpawners } from '../../world/zoneSpawners';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { MIRE_BOSS_CREATURES, MIRE_BOSS_SPAWNERS, MIRE_BOSSES } from './bosses';
import { MIRE_CREATURES } from './creatures';
import { smDungeonSpawners } from './dungeonSpawners';
import { MIRE_ROAMER_SPAWNERS, MIRE_ROAMERS } from './roamers';

/**
 * Sunken Mire's content pack, tier 5 (POW-M9-02): its creatures, zone spawners and Gulper, the field
 * boss, and its dungeons' creatures and bosses (POW-M9-03 part A). Its people, requests, quest lines
 * and places are part B.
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
  creatures: {
    defs: { ...MIRE_CREATURES, ...MIRE_BOSS_CREATURES },
    bosses: byId<BossDef>(MIRE_BOSSES),
    roamers: MIRE_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.sm_', MIRE_CREATURES),
    ...MIRE_ROAMER_SPAWNERS,
    ...smDungeonSpawners(MIRE_CREATURES),
    ...MIRE_BOSS_SPAWNERS,
  },
};
