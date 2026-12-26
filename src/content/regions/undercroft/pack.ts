import type { BossDef } from '../../creatures/bosses/types';
import { byId, emptyPack, type RegionPack } from '../../registry';
import { UNDERCROFT_BUILT } from '../../world/dungeons/undercroft';
import { UNDERCROFT_BOSS_CREATURES, UNDERCROFT_BOSS_SPAWNERS, UNDERCROFT_BOSSES } from './bosses';
import { UNDERCROFT_CREATURES } from './creatures';
import { ucDungeonSpawners } from './dungeonSpawners';
import { PLACE_SPOTS, PLACES } from './people/places';

/**
 * The Undercroft's content pack (POW-M9-09, regions/09-the-undercroft): five depths of rooms, what lives in
 * them, and two bosses. Nobody has a home down here: the only places are where Travelers camp.
 */
const DEFS = { ...UNDERCROFT_CREATURES, ...UNDERCROFT_BOSS_CREATURES };

export const PACK: RegionPack = {
  ...emptyPack('undercroft'),
  dungeons: [...UNDERCROFT_BUILT],
  creatures: {
    defs: DEFS,
    bosses: byId<BossDef>(UNDERCROFT_BOSSES),
    roamers: {},
    feeds: {
      'creature.cellar_cat': { items: ['item.fish_carp', 'item.raw_meat'] },
      'creature.rootlet': { items: ['item.moonwort', 'item.dew_vial'] },
    },
  },
  spawners: { ...ucDungeonSpawners(UNDERCROFT_CREATURES), ...UNDERCROFT_BOSS_SPAWNERS },
  places: { defs: PLACES, spots: PLACE_SPOTS },
};
