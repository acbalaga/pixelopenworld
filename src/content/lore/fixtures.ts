import type { FixtureDef } from '../world/fixtures';
import { FRAGMENTS, fragmentFixture, type FragmentSource } from './fragments';

/** What each kind of writing looks like out in the world (`sprites/gen/lore.ts`). None of it is solid. */
export const LORE_SPRITE: Readonly<Record<Exclude<FragmentSource, 'seen'>, string>> = {
  stone: 'prop.lore_stone',
  machine: 'prop.lore_machine',
  note: 'prop.lore_note',
  wall: 'prop.lore_wall',
  heard: 'prop.lore_shell',
  thing: 'prop.lore_thing',
};

/** One fixture for each piece of old writing (POW-M10-04). */
export const LORE_FIXTURES: readonly FixtureDef[] = FRAGMENTS.map((f) => ({
  kind: fragmentFixture(f.id),
  type: 'lore',
  sprite: LORE_SPRITE[f.on as keyof typeof LORE_SPRITE],
  size: 0,
  piece: f.id,
}));
