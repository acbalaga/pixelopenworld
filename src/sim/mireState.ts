/** The saved shape of Sunken Mire's cleared pools (POW-M9-02). Kept apart so the state module can load it. */

/** A pool cleared by a cleanser: a round of tiles in a region, until a world tick. */
export interface ClearedPool {
  region: string;
  x: number;
  y: number;
  until: number;
}
export interface MireState {
  cleared: ClearedPool[];
}

export const newMire = (): MireState => ({ cleared: [] });

export function normalMire(raw: MireState | undefined): MireState {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.cleared)) return newMire();
  return {
    cleared: raw.cleared
      .filter(
        (c) =>
          typeof c?.region === 'string' &&
          Number.isInteger(c.x) &&
          Number.isInteger(c.y) &&
          Number.isFinite(c.until),
      )
      .map((c) => ({ region: c.region, x: c.x, y: c.y, until: c.until })),
  };
}
