import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { zoneSpawners } from '../../world/zoneSpawners';
import type { BossDef } from '../../creatures/bosses/types';
import { SALTREACH_BOSS_CREATURES, SALTREACH_BOSS_SPAWNERS, SALTREACH_BOSSES } from './bosses';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { SR_DUNGEON_SPAWNS } from '../../world/dungeons/saltreachSpawns';
import { SALTREACH_LAND_CREATURES, SALTREACH_THIEVES } from './creatures';
import { SALTREACH_ROAMER_SPAWNERS, SALTREACH_ROAMERS } from './roamers';
import { SEA_CREATURES, SEA_SPAWNERS } from './seaCreatures';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { SALTREACH_POIS } from './pois/pois';
import { SR_REGION_SECRETS } from './pois/secrets';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { srRequestDefs, srRequestStrings } from './requests/authored';
import { SR_THREADS } from './requests/threads';
import { SALTREACH_MAIN_DUNGEONS } from '../../world/dungeons/saltreach';
import { SR_MINIS } from '../../world/dungeons/saltreachMinis';

const DEFS = {
  ...SALTREACH_LAND_CREATURES,
  ...byId(SEA_CREATURES.map((c) => ({ ...c }))),
};

/**
 * Saltreach's pack (POW-M8-00), tier 3. The land is baked (POW-M8-04 part A) and the four creatures
 * of the sea are here (POW-M8-05 part C); its land creatures, bosses and dungeons are POW-M8-06
 * parts A and B, and its people (places, schedules, NPCs, shops, Trial doors and five hearts) are
 * part C1. Its requests and Threads are part C2 (the Singulars and the rest follow in later commits).
 */
export const PACK: RegionPack = {
  ...emptyPack('saltreach'),
  dungeons: [...SALTREACH_MAIN_DUNGEONS, ...SR_MINIS],
  creatures: {
    defs: { ...DEFS, ...SALTREACH_BOSS_CREATURES },
    bosses: byId<BossDef>(SALTREACH_BOSSES),
    roamers: SALTREACH_ROAMERS,
    feeds: {},
  },
  spawners: {
    ...Object.fromEntries(SEA_SPAWNERS.map((s) => [s.kind, s])),
    ...zoneSpawners('roster.sr_', DEFS, SALTREACH_THIEVES),
    ...SALTREACH_ROAMER_SPAWNERS,
    // A `sdw_` spawner stands in a room the tide floods, so it waits until the water is out.
    ...dungeonSpawners(SR_DUNGEON_SPAWNS, { ...DEFS, ...SALTREACH_BOSS_CREATURES }, (k) => ({
      ...(k.startsWith('sdw_') ? { tide: 'low' as const } : {}),
      ...(k.endsWith('_gull_raider') ? { steals: true as const } : {}),
    })),
    ...SALTREACH_BOSS_SPAWNERS,
  },
  requests: srRequestDefs(),
  threads: SR_THREADS,
  pois: { defs: byId(SALTREACH_POIS), secrets: SR_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: srRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
