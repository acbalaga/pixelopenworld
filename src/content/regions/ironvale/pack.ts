import { friendStrings } from '../../people/friendship';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { zoneSpawners } from '../../world/zoneSpawners';
import { IRONVALE_CREATURES } from './creatures';
import { IRONVALE_ROAMER_SPAWNERS, IRONVALE_ROAMERS, ROOST_LEAVES } from './roamers';
import { IRONVALE_SHED_SPAWNERS } from './spawners';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { ivRequestDefs, ivRequestStrings } from './requests/authored';
import { IV_THREADS } from './requests/threads';
import { IRONVALE_POIS } from './pois/pois';
import { IV_REGION_SECRETS } from './pois/secrets';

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
  creatures: {
    defs: IRONVALE_CREATURES,
    bosses: {},
    roamers: IRONVALE_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.iv_', IRONVALE_CREATURES),
    ...IRONVALE_SHED_SPAWNERS,
    ...IRONVALE_ROAMER_SPAWNERS,
  },
  requests: ivRequestDefs(),
  threads: IV_THREADS,
  pois: { defs: byId(IRONVALE_POIS), secrets: IV_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: PLACE_SPOTS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  strings: {
    requests: ivRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST) },
  },
};
