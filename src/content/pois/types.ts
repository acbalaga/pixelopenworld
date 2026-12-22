/**
 * Points of interest (POW-M4-11, regions/01-dawnmeadow section 12). A POI is a small authored
 * thing worth walking to: a shrine, a vista, a wreck, a hermit, a puzzle or an oddity. It is data.
 * The region spec places what it holds, the pacing ledger counts it, and the bake check counts it
 * as a discoverable for the chunk it stands in.
 */
export type PoiKind = 'shrine' | 'vista' | 'wreck' | 'hermit' | 'puzzle' | 'oddity';

export interface PoiDef {
  /** `poi.<name>`. */
  id: string;
  kind: PoiKind;
  region: string;
  /** Region tiles. */
  x: number;
  y: number;
  /** Planning minutes for the pacing ledger (regions/01 section 14: about 4). */
  estMinutes: number;
  /**
   * A manual in a chest at this spot (M4-15). The chest is `fixture.chest_<manual>`, so the
   * manual is a second source of its technique that can be found without a teacher.
   */
  manual?: string;
  /** The manual's chest is in this dungeon's rooms, not out in the open (the region spec does not place one). */
  inDungeon?: string;
  /** A stamp that gives the place its shape, at its top left in region tiles. */
  stamp?: { id: string; x: number; y: number };
}

/** A secret (POW-M4-11): a chest that stays shut until a condition is met. */
export interface SecretDef {
  id: string;
  /** How it is found, for the doc and the tests. */
  /** `puzzle`: a puzzle in the open opens it (POW-M8-08 part C2, the rail turntable's pit). */
  how: 'patience' | 'noon' | 'skill' | 'vigil' | 'item' | 'puzzle';
  /** The non-combat skill that reaches it, if the route is a skill route. */
  skill?: string;
  /** Region tiles: the chest, and the vigil or door that wakes it. */
  chest: { x: number; y: number };
  trigger?: { x: number; y: number };
  /** The fixture kind of the vigil at the trigger. */
  vigil?: string;
  /** Journal flag the chest waits for. */
  flag?: string;
}

/** The chest fixture that holds a POI's manual. */
export const poiChest = (manual: string): string =>
  `fixture.chest_${manual.replace(/^item\./, '')}`;
