import { RUMORS as CHAT_RUMORS } from './chat/rumors';
import { OLD_BRAMBLEHIDE_BOSS } from './creatures/bosses/rootway';
import { FOREMANS_ENGINE_BOSS } from './creatures/bosses/deeps';
import { HEDGE_WARDEN_BOSS } from './creatures/bosses/thornwall';
import { MILLRACE_EEL_BOSS } from './creatures/bosses/undermill';
import { SAMPLE_BOSS } from './creatures/bosses/sample';
import type { BossDef } from './creatures/bosses/types';
import { DAWNMEADOW_CREATURES } from './creatures/dawnmeadow';
import { DEEPS_CREATURES } from './creatures/deeps';
import { dungeonSpawners } from './creatures/dungeonSpawners';
import { FEEDS } from './creatures/interactions';
import { MEADOW_CREATURES, MEADOW_SPAWNERS } from './creatures/meadow';
import { ROAMERS } from './creatures/roamers';
import { ROOTWAY_CREATURES } from './creatures/rootway';
import { THORNWALL_CREATURES } from './creatures/thornwall';
import { UNDERMILL_CREATURES } from './creatures/undermill';
import { WHISPERWOOD_CREATURES, WHISPERWOOD_SPAWNERS } from './creatures/whisperwood';
import { zoneSpawners } from './creatures/zoneSpawners';
import { DIALOGUES, NPCS, SHOPS } from './dialogue/dawnmeadow';
import { PEOPLE } from './people/dawnmeadow';
import { FRIEND_LIST, PARTNER_GIFTS } from './people/friendship';
import { PLACES } from './people/places';
import { PLACE_SPOTS } from './people/placeSpots';
import { DAWNMEADOW_POIS } from './pois/dawnmeadow';
import { REGION_SECRETS } from './pois/secrets';
import { authoredDefs } from './requests/dawnmeadow';
import { FIRST_MAP_REQUESTS } from './requests/firstMap';
import { THREADS } from './requests/threads';
import { registerPack, type RegionPack } from './registry';
import { ROOMS } from './world/rooms';
import { RUMORS as MAP_RUMORS } from './world/rumors';

/**
 * The region packs (POW-M8-00 part A). Every pack is imported here and registered at boot, so
 * nothing about loading changes yet: part B moves each into its own chunk, loaded with its region.
 */

const byId = <T extends { id: string }>(list: readonly T[]): Readonly<Record<string, T>> =>
  Object.fromEntries(list.map((x) => [x.id, x]));

const NONE = {} as const;

/** A pack with nothing in it yet, for a region whose content is only partly written. */
const empty = (region: string): RegionPack => ({
  region,
  creatures: { defs: NONE, bosses: NONE, roamers: NONE, feeds: NONE },
  spawners: NONE,
  requests: NONE,
  threads: [],
  people: { defs: NONE, friends: [], partnerGifts: NONE },
  places: { defs: NONE, spots: NONE },
  pois: { defs: NONE, secrets: [] },
  dialogue: { npcs: NONE, shops: NONE, dialogues: NONE },
  chat: { rumors: [], mapRumors: NONE },
});

/** Dawnmeadow, tier 1: the first region, its dungeons, its towns and its people. */
export const DAWNMEADOW_PACK: RegionPack = {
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
  spawners: { ...zoneSpawners(), ...dungeonSpawners(), ...MEADOW_SPAWNERS },
  requests: { ...FIRST_MAP_REQUESTS, ...authoredDefs() },
  threads: THREADS,
  people: { defs: PEOPLE, friends: FRIEND_LIST, partnerGifts: PARTNER_GIFTS },
  places: { defs: PLACES, spots: PLACE_SPOTS },
  pois: { defs: byId(DAWNMEADOW_POIS), secrets: REGION_SECRETS },
  dialogue: { npcs: NPCS, shops: SHOPS, dialogues: DIALOGUES },
  chat: { rumors: CHAT_RUMORS, mapRumors: MAP_RUMORS },
};

/** Whisperwood, tier 2: planned, no map yet. Its creatures and their spawners are written. */
export const WHISPERWOOD_PACK: RegionPack = {
  ...empty('whisperwood'),
  creatures: { defs: WHISPERWOOD_CREATURES, bosses: NONE, roamers: NONE, feeds: NONE },
  spawners: WHISPERWOOD_SPAWNERS,
};

/**
 * The slice: the first test map (`world/slice-map.ts`, baked by the tools), with its square and
 * cave rooms and the sample boss the boss tests fight. A developer and test region.
 */
export const SLICE_PACK: RegionPack = {
  ...empty('slice'),
  creatures: { defs: NONE, bosses: byId([SAMPLE_BOSS]), roamers: NONE, feeds: NONE },
  rooms: ROOMS,
};

/** Every pack this build has. */
export const PACKS: readonly RegionPack[] = [DAWNMEADOW_PACK, WHISPERWOOD_PACK, SLICE_PACK];

/** Registers every pack this build carries. Called once at boot, before the first tick. */
export function registerBootPacks(): void {
  for (const p of PACKS) registerPack(p);
}
