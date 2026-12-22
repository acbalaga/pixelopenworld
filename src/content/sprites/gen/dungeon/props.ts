import type { SpriteDef } from '../../types';
import { litterSprites } from './litter';
import { partSprites } from './parts';
import { setPieceSprites } from './setPieces';

/** Everything that stands or lies in a dungeon, in the `dungeon` atlas with the tile sets. */
export const dungeonPropSprites = (): SpriteDef[] => [
  ...litterSprites(),
  ...setPieceSprites(),
  ...partSprites(),
];
