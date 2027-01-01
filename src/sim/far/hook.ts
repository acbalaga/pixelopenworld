/**
 * The Unwritten's own rules come with its region (POW-M11-02), as the Undercroft's do (`under/hook`):
 * `platform/far` brings them with the region's pack, so the first download does not carry them. The region
 * is never entered before its pack is here, and nothing outside it needs them.
 */
import type { CreatureDef, SpawnerDef } from '../../content/creatures/types';
import type { FarLand } from '../../content/world/unwritten/lands';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import type { EntityId } from '../kernel/entities';
import type { Vec } from '../kernel/fixed';
import type { Ai, SimState } from '../state';
import type { Chunk } from '../world/chunk';
import type { Outpost } from '../world/far/outposts';

export interface FarSim {
  /** The rules of the land, once a tick. */
  system(state: SimState): void;
  /** The land the player stands in. */
  landNow(state: SimState): FarLand | null;
  /** How cold a step of the White Fells is here, and how hot one of the Red Waste. */
  exposure(state: SimState, tx: number, ty: number): 'a' | 'b' | 'c' | null;
  /** Makes a creature as hard as the land it stands in, and gives it its twists. */
  dress(state: SimState, id: EntityId, far: NonNullable<SpawnerDef['far']>): void;
  /** Its turn, before its own brain's. True when that was all of it. */
  turn(state: SimState, id: EntityId, ai: Ai, def: CreatureDef): boolean;
  /** The territory of a creature that warns before it attacks, or null for one that doesn't wait. */
  holds(state: SimState, id: EntityId, ai: Ai): { radius: number; warnTicks: number } | null;
  /** It has noticed somebody. */
  noticed(state: SimState, id: EntityId, target: EntityId): void;
  /** How far off somebody is noticed by it, percent of its own reach. */
  notices(state: SimState, by: EntityId, who: EntityId): number;
  /** What a blow from a point does to it, percent. */
  takes(state: SimState, dst: EntityId, from: Vec, staggered: boolean): number;
  /** Where a stair on this tile leads: the tile to stand on, or null for one that leads nowhere. */
  through(tx: number, ty: number, way: 'down' | 'up'): { x: number; y: number } | null;
  /** A chunk of this land has come in: it is cleared if the player has claimed it (POW-M11-06B), and has what
   * today puts in it (POW-M11-08). */
  clears(state: SimState, chunk: Chunk): void;
  /** Whether what a spawner keeps is not there today. */
  absent(state: SimState, def: SpawnerDef, at: Vec): boolean;
  /** Somebody has played a song to its end. */
  heard(state: SimState, who: EntityId): void;
  /** Who has stopped by somewhere near the player today, where they stand and what they say. */
  passer(state: SimState): { slot: number; x: number; y: number; line: string } | null;
  /** Claiming an outpost, and giving one up. */
  claims: {
    here(state: SimState, who: EntityId): Outpost | null;
    coin(state: SimState): number | null;
    whyNotClaim(state: SimState, who: EntityId): string | null;
    claim(state: SimState, who: EntityId): boolean;
    whyNotGiveUp(state: SimState, who: EntityId): string | null;
    giveUp(state: SimState, who: EntityId): boolean;
  };
  /** Tells whoever touches a Waystone how hard the land is, against what they wear. */
  tells(state: SimState, who: EntityId): void;
}

let sim: FarSim | null = null;
export const bringFarSim = (s: FarSim): void => {
  sim = s;
};

/** The land's rules while the player is out there, or null. */
export const farSim = (state: SimState): FarSim | null => (state.region === UNWRITTEN ? sim : null);

/** The land the player stands in out there, or null anywhere else. */
export const farLandNow = (state: SimState): FarLand | null =>
  farSim(state)?.landNow(state) ?? null;

/** Runs after the fixtures, with the other lands' rules. */
export const farSystem = (state: SimState): void => farSim(state)?.system(state);
