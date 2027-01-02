import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import type { BossDef } from '../../creatures/bosses/types';
import { zoneSpawners } from '../../world/zoneSpawners';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { FROST_BOSS_CREATURES, FROST_BOSS_SPAWNERS, FROST_BOSSES } from './bosses';
import { FROST_CREATURES } from './creatures';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { FS_DUNGEON_SPAWNS } from '../../world/dungeons/frostspineSpawns';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { FROSTSPINE_POIS } from './pois/pois';
import { FS_REGION_SECRETS } from './pois/secrets';
import { fsRequestDefs, fsRequestStrings } from './requests/authored';
import { FS_THREADS } from './requests/threads';
import { FROST_ROAMER_SPAWNERS, FROST_ROAMERS } from './roamers';
import { FROSTSPINE_MAIN_DUNGEONS } from '../../world/dungeons/frostspine';
import { FS_MINIS } from '../../world/dungeons/frostspineMinis';

/**
 * Frostspine's content pack, tier 6 (POW-M9-04): its creatures, zone spawners and Underwhite, the field
 * boss, and its dungeons' creatures and bosses (POW-M9-05 part A). Its people, requests, quest lines
 * and places are POW-M9-05 part B.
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
  dungeons: [...FROSTSPINE_MAIN_DUNGEONS, ...FS_MINIS],
  creatures: {
    defs: { ...FROST_CREATURES, ...FROST_BOSS_CREATURES },
    bosses: byId<BossDef>(FROST_BOSSES),
    roamers: FROST_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.fs_', FROST_CREATURES, ['creature.pine_marten']),
    ...FROST_ROAMER_SPAWNERS,
    ...dungeonSpawners(FS_DUNGEON_SPAWNS, FROST_CREATURES),
    ...FROST_BOSS_SPAWNERS,
  },
  requests: fsRequestDefs(),
  threads: FS_THREADS,
  pois: { defs: byId(FROSTSPINE_POIS), secrets: FS_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: fsRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
