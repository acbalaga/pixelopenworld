import type { DayPhase, Weather } from '../balance/time';
export type { PlaceDef, PlaceSpot } from './placeTypes';

/**
 * People types (POW-M4-12): where each lives and works, where they are at each hour and in bad
 * weather, and what they like. The people themselves are region content (POW-M8-00): Dawnmeadow's
 * are in `./dawnmeadow`, read through `content/registry`. The NPCs' looks and speech are in
 * `content/dialogue`.
 */

/** One entry of a schedule: during these phases (and, if named, in this weather), be here. */
export interface ScheduleSlot {
  phases: readonly DayPhase[];
  /** Absent: any weather. A slot with weather is listed before the plain one it overrides. */
  weather?: readonly Weather[];
  /** A place id from `PLACES`. */
  place: string;
}

export interface PersonDef {
  /** The NPC id, as in `content/dialogue` (`NPCS`). */
  npc: string;
  role: string;
  home: string;
  work: string;
  /** First slot that matches the phase and weather wins. Every phase is covered in every weather. */
  schedule: readonly ScheduleSlot[];
  /** Items this person is delighted to be given (POW-M6-09). Three. */
  loved: readonly string[];
  /** Items this person is glad to be given. Five. */
  liked: readonly string[];
  /** Items this person would rather not be given. Two. */
  disliked: readonly string[];
  /**
   * May become the player's partner (design/13 section 7). Only people no request, thread, delivery,
   * dungeon, boss or lore role names. A content test holds this against every authored name.
   */
  partner?: true;
}

/** Weather that keeps people who work outdoors under a roof. */
export const FOUL: readonly Weather[] = ['rain', 'storm', 'snow', 'fog', 'blizzard', 'sandstorm'];
