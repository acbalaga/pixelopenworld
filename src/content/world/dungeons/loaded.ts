import { derived, packDungeons, registeredRegions } from '../../registry';
import type { BuiltDungeon } from './build';
import { BUILT_DUNGEONS } from './dawnmeadow';

/**
 * The dungeons this game has loaded (POW-M9-08). Dawnmeadow's are in the first download. Every other
 * region's rooms, fixtures and drawings come with its pack, and every pack is loaded before a player
 * who has left Dawnmeadow starts or crosses a border (`demo/world.ts`). `./registry` has them all,
 * for tools and tests.
 */
export function builtDungeonsOf(region: string): readonly BuiltDungeon[] {
  return region === 'dawnmeadow' ? BUILT_DUNGEONS : packDungeons(region);
}

/** Every loaded dungeon of every region. */
export const loadedDungeons = derived((): readonly BuiltDungeon[] => [
  ...BUILT_DUNGEONS,
  ...registeredRegions().flatMap((r) => packDungeons(r)),
]);
