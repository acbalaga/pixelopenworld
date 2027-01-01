import type { Cond } from '../dialogue/types';
import type { TrialObjective } from '../skills/types';

/** One thing a solution asks for. The Trial objectives are reused as they are (M3-03). */
export type RequestObjective =
  TrialObjective | { kind: 'talk'; npc: string } | { kind: 'flag'; flag: string };

/** One way to finish a request. Its steps run in order. Any one solution completes the request. */
export interface RequestSolution {
  id: string;
  /** String key: the way, in plain words, for the log. */
  labelKey: string;
  steps: RequestObjective[];
  /**
   * This many of the first steps can be done in any order (POW-M9-31). Only `talk` steps and
   * deliveries, which count nothing on the way.
   */
  anyOrder?: number;
}

/**
 * A job. Authored ones are written by hand. Standing ones are made by the generator (M3-11), and so are
 * bounties on the creatures of the Unwritten (POW-M11-08).
 */
export interface RequestDef {
  id: string;
  /** Who gives it: a person (taken by talking) or a board (taken at the board). */
  giver: { npc: string } | { board: string };
  kind: 'authored' | 'standing' | 'bounty';
  /** The region whose Renown it raises. */
  region: string;
  /** String key of the title, at most 24 characters once filled. */
  titleKey: string;
  /** String key of the asker's own words, shown in the log. */
  askKey: string;
  /** Fills `{slots}` in the two keys. Standing requests use it. */
  vars?: Record<string, string | number>;
  solutions: RequestSolution[];
  reward: {
    coin: number;
    /** What it paid before the reward was raised, so a save paid the older sum still adds up. */
    coinBefore?: number;
    items: { item: string; qty: number }[];
    /** Techniques taught on turn-in. */
    techniques?: string[];
    renown: number;
  };
  requires?: Cond[];
  /** Items handed over when the request is taken (a letter to carry). */
  give?: { item: string; qty: number }[];
  /** The Thread this request is a stage of (M4-12). A stage is not counted as a request by the ledger. */
  thread?: string;
  /**
   * Map places the request's own words name (`content/world/mapPlaces`), or a dungeon by its id.
   * While it is accepted and not done, each gets a mark on the map and the minimap (POW-M6-28).
   * Absent: nothing is marked.
   */
  marks?: string[];
  /** A bounty's own: the tile out in the Unwritten where what it asks for is, and how hard it is there. */
  hunt?: { x: number; y: number; tier: number };
  /** A finished request can be taken again after this many in-game days. */
  repeat?: { cooldownDays: number };
  /** Minutes it takes, for the pacing ledger (M4-12). */
  estMinutes: number;
}

/** A Thread: a longer job told in stages (POW-M4-12). */
export interface ThreadDef {
  id: string;
  title: string;
  /** What the Thread is about, one line, for the log. */
  blurb: string;
  giver: string;
  /** The stage keys, in order. */
  stages: readonly string[];
  /** Minutes the whole Thread takes, for the pacing ledger. */
  estMinutes: number;
}
