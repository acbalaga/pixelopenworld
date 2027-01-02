import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import { zoneSpawners } from '../../world/zoneSpawners';
import type { BossDef } from '../../creatures/bosses/types';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { CROWN_MAIN_DUNGEONS } from '../../world/dungeons/crown';
import { CR_MINIS } from '../../world/dungeons/crownMinis';
import { CROWN_BOSS_CREATURES, CROWN_BOSS_SPAWNERS, CROWN_BOSSES } from './bosses';
import { CROWN_CREATURES } from './creatures';
import { DIALOGUES, NPCS, STRINGS } from './dialogue';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { CR_DUNGEON_SPAWNS } from '../../world/dungeons/crownSpawns';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { CROWN_POIS } from './pois/pois';
import { CR_REGION_SECRETS } from './pois/secrets';
import { crRequestDefs, crRequestStrings } from './requests/authored';
import { CR_THREADS } from './requests/threads';
import { CROWN_ROAMER_SPAWNERS, CROWN_ROAMERS } from './roamers';

/**
 * The Crown's content pack, tier 8 (POW-M9-08 part A): its creatures, zone spawners and Overcast, the
 * field boss, and its six hermits with their requests, quest lines and places; and its dungeons' rooms,
 * creatures and bosses (part B).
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
  dungeons: [...CROWN_MAIN_DUNGEONS, ...CR_MINIS],
  creatures: {
    defs: { ...CROWN_CREATURES, ...CROWN_BOSS_CREATURES },
    bosses: byId<BossDef>(CROWN_BOSSES),
    roamers: CROWN_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.cr_', CROWN_CREATURES, [
      'creature.cloudling',
      'creature.gilt_pheasant',
    ]),
    ...CROWN_ROAMER_SPAWNERS,
    ...dungeonSpawners(CR_DUNGEON_SPAWNS, CROWN_CREATURES),
    ...CROWN_BOSS_SPAWNERS,
  },
  requests: crRequestDefs(),
  threads: CR_THREADS,
  pois: { defs: byId(CROWN_POIS), secrets: CR_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  // Nobody keeps a counter up here.
  dialogue: { npcs: NPCS, shops: {}, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: crRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
