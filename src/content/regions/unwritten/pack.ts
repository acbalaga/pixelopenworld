import { emptyPack, type RegionPack } from '../../registry';
import { FAR_FIXTURES } from '../../world/unwritten/fixtures';
import { farSpawner } from '../../world/unwritten/spawners';
import { UNWRITTEN_CREATURES } from './creatures';

/** The Unwritten's content (POW-M11-03): its twelve creatures. Its spawners are read from their kinds. */
export const PACK: RegionPack = {
  ...emptyPack('unwritten'),
  creatures: { defs: UNWRITTEN_CREATURES, bosses: {}, roamers: {}, feeds: {} },
  fixtures: FAR_FIXTURES,
  madeSpawner: farSpawner,
};
