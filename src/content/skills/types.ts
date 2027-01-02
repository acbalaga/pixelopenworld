import type { DayPhase, Weather } from '../balance/time';
import type { ElementId } from '../combat/statuses';
import type { Quality } from '../items/types';

export type SkillFamily = 'arms' | 'magic' | 'gathering' | 'crafting' | 'social' | 'exploration';

/** The sim happenings that can pay skill XP. */
export type XpEvent =
  | 'damage'
  | 'dodge'
  | 'block'
  | 'parry'
  | 'heal'
  | 'statusApplied'
  | 'gather'
  /** A crop harvested from a plot (M6-02). The first-time subject is the crop. */
  | 'harvest'
  /** An animal tended: fed, watered, a pen cleaned, petted, brushed, goods collected (M6-03). The first-time subject is the kind. */
  | 'tend'
  /** A creature tamed (M6-06). The first-time subject is the creature kind. */
  | 'tame'
  | 'craft'
  | 'repair'
  /** Gear broken down at the tinker bench (POW-M9-23). */
  | 'breakdown'
  | 'haggle'
  | 'sale'
  | 'perform'
  | 'sneak'
  | 'sprint'
  | 'outdoorsNight'
  | 'camp'
  | 'sleepOutdoors'
  | 'eatRaw'
  | 'tabletRead'
  | 'manualRead'
  | 'delveRoom'
  | 'delveBlock'
  | 'delveClear'
  /** A creature brought down with a party at your side (POW-M9-08). */
  | 'lead'
  /** The first entry of a room of a claimable shaft (POW-M8-08). */
  | 'delveShaft'
  | 'reveal';

/** What an insight count can follow: any XP event, or a perfect dodge (which pays no XP of its own). */
export type InsightEvent = XpEvent | 'perfectDodge';

/**
 * One row of the XP mapping table: when `on` happens, and its `tag` matches, the skill earns
 * `base` XP, scaled by the challenge of the target unless `scaled` is false.
 */
export interface XpSource {
  on: XpEvent;
  /**
   * Narrows the event. For `damage` it is the weapon family or spell element that dealt it. For
   * `gather` and `craft` it is the tag the gathering or crafting system gave the event.
   */
  tag?: string;
  base: number;
  /** Default true. Sprint and other flat sources set false. */
  scaled?: boolean;
  /** The hardest tier this work comes in, where it stops short of the last (crops stop at 4). */
  topTier?: number;
  /** The first-time lump pays again once in each run of this many points of the skill. */
  againEvery?: number;
  /**
   * Lump of XP the first time. The subject per event: damage the creature kind at the kill,
   * gather the item, craft the recipe, tabletRead the tablet's kind, place and the reader's band (`kind@x,y#band`), manualRead the manual item, perform the technique, sneak
   * the creature kind, haggle the shop, delveRoom the room, delveShaft the shaft room, delveBlock the plate, delveClear the dungeon. `reveal` is one block of map uncovered for the first time. Other events have none. Fires once ever per subject.
   */
  firstTime?: number;
}

export interface SkillDef {
  id: string;
  name: string;
  family: SkillFamily;
  sources: XpSource[];
  /** Weapon family whose damage rank this skill supplies (Blades supplies `blades`). */
  weapon?: string;
}

/**
 * What a Trial asks for. Every kind counts manual play only (M3 rule 9): an event from an
 * automated source never advances one.
 */
export type TrialObjective =
  | {
      kind: 'defeat';
      /** A creature kind. Absent means any. */
      creature?: string;
      /** Only one with this twist of the Unwritten's (POW-M11-08). */
      twist?: string;
      count: number;
      /** The count resets when the avatar takes damage or dies. */
      inARow?: boolean;
      /**
       * Only kills where every hit on the creature was by this weapon family or element. A burn
       * counts as Ember's. Wounds and reactions with no school of their own spoil nothing.
       */
      only?: { weapon?: string; element?: ElementId };
      /** The count resets when the avatar takes damage. */
      untouched?: boolean;
      /** The whole count must fall inside this many ticks from the first kill. */
      withinTicks?: number;
      /** Only kills made in these phases of the day (a night watch). */
      phases?: DayPhase[];
    }
  | { kind: 'gather'; item?: string; tag?: string; count: number; phases?: DayPhase[] }
  | {
      kind: 'perform';
      /** `song` is any song played to its end, `haggle` a better price won at a counter, `sleepOutdoors` a night under the sky, `readManual` a technique read from a book. */
      action:
        | 'perfectDodge'
        | 'parry'
        | 'technique'
        | 'song'
        | 'haggle'
        | 'sleepOutdoors'
        | 'readManual'
        | 'fillOrder';
      technique?: string;
      count: number;
      /** All within one fight (see `src/sim/fight.ts`). */
      inOneFight?: boolean;
      /** Only counts while a market day is on (`fillOrder`). */
      onMarketDay?: boolean;
      /** Only counts in this region (`haggle`, POW-M9-31). */
      land?: string;
      /** Songs: only counts in hearing of this place, or in a room of this dungeon (POW-M8-26). */
      at?: string;
      /** Songs: only counts in these kinds of weather (POW-M9-03 part B). */
      weather?: Weather[];
      /** Songs: only counts in these phases of the day (POW-M9-05 part B). */
      phases?: DayPhase[];
    }
  /**
   * Make this. A request also takes one of the player's own make that they have still, or the flag
   * `into` of something it went into (POW-M9-31).
   */
  | { kind: 'craft'; recipe: string; minQuality: Quality; into?: string }
  /**
   * Uncover this many new 4 by 4 tile blocks of the map (Cartography), in any region. With `land`, a
   * request asks for that region's map, and only ground there counts (POW-M9-31). Once less than this
   * is left to find there, what is uncovered already makes up the rest, so a land walked whole is
   * enough (POW-M9-25).
   */
  | { kind: 'explore'; blocks: number; land?: string }
  /** Feed creatures by hand (M4-05 feeding). A creature kind, or any. */
  | { kind: 'feed'; creature?: string; count: number }
  | { kind: 'deliver'; item: string; qty: number; minQuality?: Quality; to: string }
  /** From a fixture to a room inside the time. With `anyDoor`, a visit: the room, whichever way in and however long. */
  | { kind: 'reach'; room: string; from: string; withinTicks: number; anyDoor?: true }
  /** Sell this many crafted goods (any item a recipe makes) to a shop, or to one in this region. */
  | { kind: 'sell'; count: number; land?: string }
  /** Stand at a named place holding the item, in these phases of the day: the item is handed over. */
  | {
      kind: 'carry';
      item: string;
      place: string;
      phases?: DayPhase[];
      /** Only while nobody near is looking (POW-M9-03 part B, `sim/watchers`). */
      unseen?: true;
    }
  /**
   * Use a fixture of this kind in `count` different spots (POW-M9-03 part B): a lamp to fill, a
   * stake to set, a gauge to read. With `takes`, each use spends one of the item, and nothing is
   * done without it.
   */
  | {
      kind: 'use';
      fixture: string;
      count: number;
      takes?: string;
      phases?: DayPhase[];
      /** Only in these kinds of weather. */
      weather?: Weather[];
      /** The whole count must fall inside this many ticks from the first. */
      withinTicks?: number;
      /** Requests: handed over when the step is done (a bowl of what the hole gave). */
      gives?: { item: string; qty: number };
    }
  /**
   * Win `count` duels (POW-M9-05 part B, the Ninth Bell's ladder), each kept to the rule: quick,
   * untouched, with one school of arms, or without rolling or techniques. `at` is where it is fought.
   */
  | { kind: 'duel'; count: number; at?: string; phases?: DayPhase[]; rule?: DuelRule }
  /** Reach the foot of a sled run from its top, `count` times (POW-M9-05 part B). */
  | { kind: 'sledRun'; count: number; run?: string; withinTicks?: number }
  /** Harvest `distinct` different crops, at least one of them at `minQuality` or better (M6-02). */
  | { kind: 'harvest'; distinct: number; minQuality: Quality }
  /** Collect goods from `kinds` different kinds of animal, each from a pen with an animal at `minHearts` or more (M6-03). */
  | { kind: 'tend'; kinds: number; minHearts: number }
  /** Tame creatures whose conditions differ: `conditions` different kinds of condition (M6-06). */
  | { kind: 'tame'; conditions: number }
  /**
   * Win `count` fights with a party at your side (POW-M9-08): at least `foes` creatures brought down
   * in the one fight, with at least `members` of the party in it. `noneDown` asks that none of them fell.
   */
  | { kind: 'lead'; count: number; foes?: number; members?: number; noneDown?: true }
  /** Read `count` different tablets from this list (copying what they say). */
  | { kind: 'read'; fixtures: string[]; count: number };

/** What a duel must keep to for its win to count. A broken rule is forgiven when the next duel starts. */
export interface DuelRule {
  withinTicks?: number;
  untouched?: true;
  noDodge?: true;
  noTechnique?: true;
  /** Every hit of the player's by this weapon family or element. */
  only?: { weapon?: string; element?: ElementId };
}

/** A Trial: a short authored test, given by a person or place, that opens the next rank of a skill. */
export interface TrialDef {
  /** `trial.<skill>.<threshold>`, for example `trial.blades.15`. */
  id: string;
  skill: string;
  /** The skill point it lets the player reach. */
  threshold: 15 | 30 | 50 | 75 | 100;
  /** Who gives it: an NPC id, or a fixture kind (offered on interact). */
  giver: { npc: string } | { fixture: string };
  /** String key: what the giver says when offering. */
  intro: string;
  /** String key: the Skills tab line. Names the giver and a clue. */
  hint: string;
  objective: TrialObjective;
  /** Minutes it takes, for the pacing ledger (M4-12). */
  estMinutes: number;
}
