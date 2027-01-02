import { friendStrings } from '../../people/friendship';
import { spokenStrings } from '../../people/spoken';
import { RUMORS } from './chat/rumors';
import { SPOKEN } from './people/spoken';
import { zoneSpawners } from '../../world/zoneSpawners';
import type { BossDef } from '../../creatures/bosses/types';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { DESERT_BOSS_CREATURES, DESERT_BOSS_SPAWNERS, DESERT_BOSSES } from './bosses';
import { DESERT_CREATURES } from './creatures';
import { DIALOGUES, NPCS, SHOPS, STRINGS } from './dialogue';
import { dungeonSpawners } from '../../creatures/dungeonSpawners';
import { GD_DUNGEON_SPAWNS } from '../../world/dungeons/glassDesertSpawns';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PEOPLE } from './people/people';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { WAYS, WAYSIDE_SPOTS } from './people/ways';
import { GLASS_DESERT_POIS } from './pois/pois';
import { GD_REGION_SECRETS } from './pois/secrets';
import { gdRequestDefs, gdRequestStrings } from './requests/authored';
import { GD_THREADS } from './requests/threads';
import { DESERT_ROAMER_SPAWNERS, DESERT_ROAMERS } from './roamers';
import { GLASS_DESERT_MAIN_DUNGEONS } from '../../world/dungeons/glassDesert';
import { GD_MINIS } from '../../world/dungeons/glassDesertMinis';

/**
 * The Glass Desert's content pack, tier 7 (POW-M9-06): its creatures, zone spawners and Manyfold, the
 * field boss, and its dungeons' creatures and bosses (POW-M9-07 part A). Its people, requests, quest
 * lines and places are POW-M9-07 part B.
 */

/**
 * What the region's creatures take from a hand. Manyfold, out on the glass after dark, lets a Taming 60
 * hand with a bowl of water calm it until it is folded up again at dawn (regions/07). A camel takes hay
 * or dates from anyone, and a fennec takes anything sweet.
 */
const FEEDS = {
  'creature.manyfold': {
    items: ['item.water_bowl'],
    skill: { skill: 'skill.taming', points: 60 },
    phases: ['dusk', 'night'],
    calmUntilMinute: 4,
  },
  'creature.saltback_camel': { items: ['item.hay', 'item.dune_date'] },
  'creature.fennec': { items: ['item.dune_date', 'item.cactus_fig', 'item.flatbread'] },
} as const;

export const PACK: RegionPack = {
  ...emptyPack('glass_desert'),
  dungeons: [...GLASS_DESERT_MAIN_DUNGEONS, ...GD_MINIS],
  creatures: {
    defs: { ...DESERT_CREATURES, ...DESERT_BOSS_CREATURES },
    bosses: byId<BossDef>(DESERT_BOSSES),
    roamers: DESERT_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...zoneSpawners('roster.gd_', DESERT_CREATURES, ['creature.fennec']),
    ...DESERT_ROAMER_SPAWNERS,
    ...dungeonSpawners(GD_DUNGEON_SPAWNS, DESERT_CREATURES),
    ...DESERT_BOSS_SPAWNERS,
  },
  requests: gdRequestDefs(),
  threads: GD_THREADS,
  pois: { defs: byId(GLASS_DESERT_POIS), secrets: GD_REGION_SECRETS },
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: { ...PLACE_SPOTS, ...WAYSIDE_SPOTS }, ways: WAYS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: RUMORS, mapRumors: {} },
  strings: {
    requests: gdRequestStrings(),
    dialogue: { ...STRINGS, ...friendStrings(FRIEND_LIST), ...spokenStrings(SPOKEN) },
  },
};
