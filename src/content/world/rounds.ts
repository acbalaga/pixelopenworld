/**
 * Rounds (POW-M9-03 part A, regions/05-sunken-mire section 8, the Quiet Rows): closed walks that a
 * creature repeats step for step. With its `lamp` out it takes the other walk from the next time it
 * passes the first point, which both share. Points are region tiles, each in line with the next.
 */
export type RoundPoint = readonly [x: number, y: number];

export interface RoundDef {
  id: string;
  path: readonly RoundPoint[];
  /** The walk it takes while this switch is off. It starts at the same point. */
  alt?: { lamp: string; path: readonly RoundPoint[] };
}

const ROUNDS = new Map<string, RoundDef>();

/** A dungeon's module adds its rounds as it is built, since only it knows where its rooms lie. */
export function addRounds(defs: readonly RoundDef[]): void {
  for (const d of defs) ROUNDS.set(d.id, d);
}
export const findRound = (id: string): RoundDef | undefined => ROUNDS.get(id);
export const allRounds = (): readonly RoundDef[] => [...ROUNDS.values()];
