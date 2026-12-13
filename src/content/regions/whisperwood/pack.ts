import { LANTERN_BALANCE as L } from '../../balance/lanterns';
import { emptyPack, type RegionPack } from '../../registry';
import { zoneSpawners } from '../../world/zoneSpawners';
import { WHISPERWOOD_CREATURES, WHISPERWOOD_SPAWNERS } from './creatures';
import { WHISPERWOOD_NEW_CREATURES, WHISPERWOOD_THIEVES } from './creaturesNew';
import { WHISPERWOOD_ROAMERS, WHISPERWOOD_ROAMER_SPAWNERS } from './roamers';

const DEFS = { ...WHISPERWOOD_CREATURES, ...WHISPERWOOD_NEW_CREATURES };

/** Whisperwood's pack (POW-M8-00), tier 2. Its creatures, zone spawners and Greymaw (POW-M8-03). */
export const PACK: RegionPack = {
  ...emptyPack('whisperwood'),
  creatures: { defs: DEFS, bosses: {}, roamers: WHISPERWOOD_ROAMERS, feeds: {} },
  spawners: {
    ...WHISPERWOOD_SPAWNERS,
    ...zoneSpawners('roster.ww_', DEFS, WHISPERWOOD_THIEVES),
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
