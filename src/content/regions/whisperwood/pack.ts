import { LANTERN_BALANCE as L } from '../../balance/lanterns';
import type { BossDef } from '../../creatures/bosses/types';
import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { SPOKEN } from './people/spoken';
import { byId, emptyPack, type RegionPack } from '../../registry';
import {
  WHISPERWOOD_BOSS_CREATURES,
  WHISPERWOOD_BOSSES,
  WHISPERWOOD_BOSS_SPAWNERS,
} from './bosses';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { WW_DUNGEON_SPAWNS } from '../../world/dungeons/whisperwoodSpawns';
import { zoneSpawners } from '../../world/zoneSpawners';
import { WHISPERWOOD_CREATURES, WHISPERWOOD_SPAWNERS } from './creatures';
import { WHISPERWOOD_NEW_CREATURES, WHISPERWOOD_THIEVES } from './creaturesNew';
import { WHISPERWOOD_ROAMERS, WHISPERWOOD_ROAMER_SPAWNERS } from './roamers';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { wwRequestDefs, wwRequestStrings } from './requests/authored';
import { WW_THREADS } from './requests/threads';
import { RUMORS as CHAT_RUMORS } from './chat/rumors';
import { RUMORS as MAP_RUMORS } from './mapRumors';
import { WHISPERWOOD_POIS } from './pois/pois';
import { WW_REGION_SECRETS } from './pois/secrets';
import { WHISPERWOOD_MAIN_DUNGEONS } from '../../world/dungeons/whisperwood';
import { WW_MINIS } from '../../world/dungeons/whisperwoodMinis';

const DEFS = { ...WHISPERWOOD_CREATURES, ...WHISPERWOOD_NEW_CREATURES };

/**
 * What the region's creatures take from a hand (POW-M4-05 rules): the Barkback Beetles of the
 * Beetle Mound are lured off with something sweet, and Fog Wolves let a feeder be (wm6, wm11).
 */
const FEEDS = {
  'creature.barkback_beetle': { items: ['item.honeygrape', 'item.honey_cake'] },
  'creature.fog_wolf': { items: ['item.raw_meat', 'item.roast_meat'] },
  // Squirrels sit for berries instead of stealing, and a Moss Deer takes them from a slow hand
  // (requests r2 and r6, POW-M8-03C2).
  'creature.nutcache_squirrel': { items: ['item.berry_red', 'item.berry_blue', 'item.seed_pod'] },
  'creature.moss_deer': { items: ['item.berry_red', 'item.berry_blue', 'item.moss_cake'] },
} as const;

/**
 * Whisperwood's pack (POW-M8-00), tier 2. Its creatures, zone spawners and Greymaw (POW-M8-03
 * part A), its dungeons' bosses and room spawners (part B), and its people: their places,
 * schedules, NPCs, shops, Trial doors and five hearts (part C1), and their requests and Threads
 * (part C2).
 */
export const PACK: RegionPack = {
  ...emptyPack('whisperwood'),
  dungeons: [...WHISPERWOOD_MAIN_DUNGEONS, ...WW_MINIS],
  creatures: {
    defs: { ...DEFS, ...WHISPERWOOD_BOSS_CREATURES },
    bosses: byId<BossDef>(WHISPERWOOD_BOSSES),
    roamers: WHISPERWOOD_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...WHISPERWOOD_SPAWNERS,
    ...zoneSpawners('roster.ww_', DEFS, WHISPERWOOD_THIEVES),
    ...dungeonSpawners(WW_DUNGEON_SPAWNS, DEFS, (k) =>
      k === 'wdg_nutcache_squirrel' ? { steals: true } : {},
    ),
    ...WHISPERWOOD_BOSS_SPAWNERS,
    ...WHISPERWOOD_ROAMER_SPAWNERS,
    // Lantern Moths come to hung lanterns at night. The sim places one of these at each lantern.
    'spawner.lantern_moth': {
      kind: 'spawner.lantern_moth',
      creature: 'creature.lantern_moth',
      cap: L.mothCap,
      respawn: L.mothRespawn,
      radius: L.mothRadius,
      when: 'night',
    },
  },
  requests: wwRequestDefs(),
  threads: WW_THREADS,
  pois: { defs: byId(WHISPERWOOD_POIS), secrets: WW_REGION_SECRETS },
  chat: { rumors: CHAT_RUMORS, mapRumors: MAP_RUMORS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  strings: {
    requests: wwRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
