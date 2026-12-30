import { CROWD_HOME } from '../content/regionIndex';
import { UNWRITTEN } from '../content/world/unwritten/region';

/**
 * Which atlas images a start waits for (POW-M12-11). Each land past the first has an atlas of its own,
 * so a first visit gets the first land's art and plays, and the others come in behind.
 */

/** The title's art, and what every screen draws from: tiles, people, icons, fonts. */
export const ART_FIRST: readonly string[] = ['core', 'ui'];

/** The rest, in the order they are fetched: the way under the ground, then land by land. */
export const ART_LATER: readonly string[] = [
  'dungeon',
  'region-2',
  'region-3',
  'region-4',
  'region-5',
  'region-6',
  'region-7',
  'region-8',
  'region-9',
];

/** The endless land's own (POW-M11-02). Only its own ground and creatures are in it, so only it waits for it. */
export const ART_FAR: readonly string[] = ['region-10'];

/**
 * What a game needs in before its world is drawn. At home, for a character who has never left, that is
 * the shared art and the dungeons' (`tests/unit/artGroups.test.ts` holds the home to it). Anywhere
 * else, and for anyone who has been anywhere else, it is all of it, as their content is.
 */
export function artFor(region: string, travelled: boolean): readonly string[] {
  if (region === CROWD_HOME && !travelled) return [...ART_FIRST, 'dungeon'];
  return [...ART_FIRST, ...ART_LATER, ...(region === UNWRITTEN ? ART_FAR : [])];
}
