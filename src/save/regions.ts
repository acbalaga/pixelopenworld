import type { SavePlain } from './types';

/**
 * Whether a stored save belongs to a player who has left Dawnmeadow, so its goods and requests may
 * come from any region. Reads the save as it was stored, whatever its schema: `visited` is written
 * from the first crossing on, and a save without it has only ever been home.
 */
export function needsEveryRegion(raw: Pick<SavePlain, 'sim'>): boolean {
  try {
    return (JSON.parse(raw.sim) as { visited?: unknown }).visited !== undefined;
  } catch {
    return false;
  }
}
