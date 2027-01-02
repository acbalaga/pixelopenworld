import type { SpawnerDef } from '../../creatures/types';
import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import type { BossDef } from '../../creatures/bosses/types';
import { zoneSpawners } from '../../world/zoneSpawners';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { MIRE_BOSS_CREATURES, MIRE_BOSS_SPAWNERS, MIRE_BOSSES } from './bosses';
import { MIRE_CREATURES } from './creatures';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { SM_DUNGEON_SPAWNS, SM_ROUND_SPAWNS } from '../../world/dungeons/sunkenMireSpawns';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { SUNKEN_MIRE_POIS } from './pois/pois';
import { SM_REGION_SECRETS } from './pois/secrets';
import { smRequestDefs, smRequestStrings } from './requests/authored';
import { SM_THREADS } from './requests/threads';
import { MIRE_ROAMER_SPAWNERS, MIRE_ROAMERS } from './roamers';
import { SUNKEN_MIRE_MAIN_DUNGEONS } from '../../world/dungeons/sunkenMire';
import { SM_MINIS } from '../../world/dungeons/sunkenMireMinis';

/**
 * Sunken Mire's content pack, tier 5 (POW-M9-02): its creatures, zone spawners and Gulper, the field
 * boss, and its dungeons' creatures and bosses (POW-M9-03 part A). Its people, requests, quest lines
 * and places are POW-M9-03 part B.
 */

/**
 * What the region's creatures take from a hand. Gulper, out in the bog after dark, lets a Taming 50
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
  // An ox takes what grows out here, and hay, from anyone.
  'creature.fen_ox': { items: ['item.hay', 'item.cattail_root', 'item.cloudberry'] },
} as const;

/** The Row Sentries, each on a round of its own. */
const ROUND_SPAWNERS: Record<string, SpawnerDef> = Object.fromEntries(
  SM_ROUND_SPAWNS.map(({ kind, round }) => [
    kind,
    { kind, creature: 'creature.row_sentry', cap: 1, respawn: 600, radius: 0, daily: true, round },
  ]),
);

export const PACK: RegionPack = {
  ...emptyPack('sunken_mire'),
  dungeons: [...SUNKEN_MIRE_MAIN_DUNGEONS, ...SM_MINIS],
  creatures: {
    defs: { ...MIRE_CREATURES, ...MIRE_BOSS_CREATURES },
    bosses: byId<BossDef>(MIRE_BOSSES),
    roamers: MIRE_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.sm_', MIRE_CREATURES),
    ...MIRE_ROAMER_SPAWNERS,
    ...dungeonSpawners(SM_DUNGEON_SPAWNS, MIRE_CREATURES),
    ...ROUND_SPAWNERS,
    ...MIRE_BOSS_SPAWNERS,
  },
  requests: smRequestDefs(),
  threads: SM_THREADS,
  pois: { defs: byId(SUNKEN_MIRE_POIS), secrets: SM_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: smRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
