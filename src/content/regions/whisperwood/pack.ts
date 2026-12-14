import { LANTERN_BALANCE as L } from '../../balance/lanterns';
import type { BossDef } from '../../creatures/bosses/types';
import { byId, emptyPack, type RegionPack } from '../../registry';
import {
  WHISPERWOOD_BOSS_CREATURES,
  WHISPERWOOD_BOSSES,
  WHISPERWOOD_BOSS_SPAWNERS,
} from './bosses';
import { wwDungeonSpawners } from './dungeonSpawners';
import { zoneSpawners } from '../../world/zoneSpawners';
import { WHISPERWOOD_CREATURES, WHISPERWOOD_SPAWNERS } from './creatures';
import { WHISPERWOOD_NEW_CREATURES, WHISPERWOOD_THIEVES } from './creaturesNew';
import { WHISPERWOOD_ROAMERS, WHISPERWOOD_ROAMER_SPAWNERS } from './roamers';

const DEFS = { ...WHISPERWOOD_CREATURES, ...WHISPERWOOD_NEW_CREATURES };

/**
 * What the region's creatures take from a hand (POW-M4-05 rules): the Barkback Beetles of the
 * Beetle Mound are lured off with something sweet, and Fog Wolves let a feeder be (wm6, wm11).
 */
const FEEDS = {
  'creature.barkback_beetle': { items: ['item.honeygrape', 'item.honey_cake'] },
  'creature.fog_wolf': { items: ['item.raw_meat', 'item.roast_meat'] },
} as const;

/**
 * Whisperwood's pack (POW-M8-00), tier 2. Its creatures, zone spawners and Greymaw (POW-M8-03
 * part A), and its dungeons' bosses and room spawners (part B).
 */
export const PACK: RegionPack = {
  ...emptyPack('whisperwood'),
  creatures: {
    defs: { ...DEFS, ...WHISPERWOOD_BOSS_CREATURES },
    bosses: byId<BossDef>(WHISPERWOOD_BOSSES),
    roamers: WHISPERWOOD_ROAMERS,
    feeds: FEEDS,
  },
  spawners: {
    ...WHISPERWOOD_SPAWNERS,
    ...zoneSpawners('roster.ww_', DEFS, WHISPERWOOD_THIEVES),
    ...wwDungeonSpawners(DEFS),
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
};
