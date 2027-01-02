import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import { zoneSpawners } from '../../world/zoneSpawners';
import { byId, emptyPack, type RegionPack } from '../../registry';
import type { BossDef } from '../../creatures/bosses/types';
import { IRONVALE_BOSS_CREATURES, IRONVALE_BOSS_SPAWNERS, IRONVALE_BOSSES } from './bosses';
import { IRONVALE_CREATURES } from './creatures';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { IV_DUNGEON_SPAWNS } from '../../world/dungeons/ironvaleSpawns';
import { IRONVALE_ROAMER_SPAWNERS, IRONVALE_ROAMERS, ROOST_LEAVES } from './roamers';
import { IRONVALE_PASS_SPAWNERS, IRONVALE_SHED_SPAWNERS } from './spawners';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { ivRequestDefs, ivRequestStrings } from './requests/authored';
import { IV_THREADS } from './requests/threads';
import { IRONVALE_POIS } from './pois/pois';
import { IV_REGION_SECRETS } from './pois/secrets';
import { IRONVALE_MAIN_DUNGEONS } from '../../world/dungeons/ironvale';
import { IV_MINIS } from '../../world/dungeons/ironvaleMinis';

/**
 * Ironvale's content pack, tier 4. Its creatures, zone spawners, the depot's Tunnel Rats and
 * Cinderwing are POW-M8-08 part A; its people (places, schedules, NPCs, shops, Trial doors and five
 * hearts) are part C1; its requests, Threads and the assay office are part C2. Its dungeons come
 * with parts B1 and B2. The
 * Slagback of the mine heads is Saltreach's creature, so Ironvale loads Saltreach's pack too
 * (`PACK_USES` in the region index).
 */
/**
 * What the region's creatures take from a hand: Cinderwing, on its roost (dusk to dawn), lets a
 * Taming 30 hand with a whole roast calm it until it leaves the roost at the end of dawn (regions/04 section 8).
 */
const FEEDS = {
  'creature.cinderwing': {
    items: ['item.whole_roast'],
    skill: { skill: 'skill.taming', points: 30 },
    phases: ['dusk', 'night', 'dawn'],
    calmUntilMinute: ROOST_LEAVES,
  },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('ironvale'),
  dungeons: [...IRONVALE_MAIN_DUNGEONS, ...IV_MINIS],
  creatures: {
    defs: { ...IRONVALE_CREATURES, ...IRONVALE_BOSS_CREATURES },
    bosses: byId<BossDef>(IRONVALE_BOSSES),
    roamers: IRONVALE_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.iv_', IRONVALE_CREATURES),
    ...IRONVALE_SHED_SPAWNERS,
    ...IRONVALE_PASS_SPAWNERS,
    ...IRONVALE_ROAMER_SPAWNERS,
    // An `ivr_` spawner's creature rides the cart on its track, an `ivu_` one is a watching statue.
    ...dungeonSpawners(
      IV_DUNGEON_SPAWNS,
      { ...IRONVALE_CREATURES, ...IRONVALE_BOSS_CREATURES },
      (k) => ({
        ...(k.startsWith('ivr_') ? { rides: true as const } : {}),
        ...(k.startsWith('ivu_') ? { unseen: true as const } : {}),
      }),
    ),
    ...IRONVALE_BOSS_SPAWNERS,
  },
  requests: ivRequestDefs(),
  threads: IV_THREADS,
  pois: { defs: byId(IRONVALE_POIS), secrets: IV_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: ivRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
