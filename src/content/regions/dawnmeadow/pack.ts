import type { BossDef } from '../../creatures/bosses/types';
import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { SPOKEN } from './people/spoken';
import { byId, type RegionPack } from '../../registry';
import { RUMORS as CHAT_RUMORS } from './chat/rumors';
import { OLD_BRAMBLEHIDE_BOSS } from './creatures/bosses/rootway';
import { FOREMANS_ENGINE_BOSS } from './creatures/bosses/deeps';
import { HEDGE_WARDEN_BOSS } from './creatures/bosses/thornwall';
import { MILLRACE_EEL_BOSS } from './creatures/bosses/undermill';
import { DAWNMEADOW_CREATURES } from './creatures/dawnmeadow';
import { DEEPS_CREATURES } from './creatures/deeps';
import { dungeonSpawners } from './creatures/dungeonSpawners';
import { FEEDS } from './creatures/interactions';
import { MEADOW_CREATURES, MEADOW_SPAWNERS } from './creatures/meadow';
import { ROAMERS } from './creatures/roamers';
import { ROOTWAY_CREATURES } from './creatures/rootway';
import { THORNWALL_CREATURES } from './creatures/thornwall';
import { UNDERMILL_CREATURES } from './creatures/undermill';
import { zoneSpawners } from '../../world/zoneSpawners';
import { DIALOGUES, NPCS, SHOPS } from './dialogue';
import { RUMORS as MAP_RUMORS } from './mapRumors';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { DAWNMEADOW_POIS } from './pois/pois';
import { REGION_SECRETS } from './pois/secrets';
import { authoredDefs, authoredStrings } from './requests/authored';
import { FIRST_MAP_REQUESTS } from './requests/firstMap';
import { THREADS } from './requests/threads';

/**
 * Dawnmeadow's pack (POW-M8-00), tier 1: the first region, its dungeons (the Rootway, the
 * Undermill, the Deeps and Thornwall), its towns and its people. Loaded with the region by
 * `platform/world/packs.ts`, in a chunk of its own, and always at boot: it is the crowd's home.
 */
export const PACK: RegionPack = {
  region: 'dawnmeadow',
  creatures: {
    defs: {
      ...DAWNMEADOW_CREATURES,
      ...ROOTWAY_CREATURES,
      ...UNDERMILL_CREATURES,
      ...DEEPS_CREATURES,
      ...THORNWALL_CREATURES,
      ...MEADOW_CREATURES,
    },
    bosses: byId<BossDef>([
      OLD_BRAMBLEHIDE_BOSS,
      MILLRACE_EEL_BOSS,
      FOREMANS_ENGINE_BOSS,
      HEDGE_WARDEN_BOSS,
    ]),
    roamers: ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.dm_', DAWNMEADOW_CREATURES),
    ...dungeonSpawners(),
    ...MEADOW_SPAWNERS,
  },
  requests: { ...FIRST_MAP_REQUESTS, ...authoredDefs() },
  threads: THREADS,
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  pois: { defs: byId(DAWNMEADOW_POIS), secrets: REGION_SECRETS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: CHAT_RUMORS, mapRumors: MAP_RUMORS },
  strings: {
    requests: authoredStrings(),
    dialogue: { ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
