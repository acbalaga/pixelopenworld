/**
 * Boss data (M4-08, design/04 Bosses): up to three phases, each adding one mechanic, scripted
 * attack patterns, marked-tile hazards with telegraphs, health gates, and an alternate objective
 * graph that ends the encounter without a fight.
 */

/** What starts a phase: Health falling to a percent, or a named event (a fixture kind switching on). */
export type PhaseTrigger = { hpPct: number } | { event: string };

/** One step of an attack pattern: start `attack`, then wait `wait` ticks before the next step. */
export interface PatternStep {
  attack: string;
  wait: number;
}

/**
 * Marked tiles (offsets in tiles from the boss's home) that the arena threatens. They show a
 * telegraph for `telegraph` ticks, hurt for `active` ticks, and repeat every `period` ticks.
 */
export interface Hazard {
  tiles: readonly (readonly [number, number])[];
  telegraph: number;
  active: number;
  period: number;
  /** Health lost by the avatar standing on one while it is active. */
  damage: number;
  /** After each burst the boss lies open for this many ticks: it is digging itself out too. */
  opens?: number;
}

/** Holds Health at this percent until `until` happens, so a boss cannot be burst past its mechanic. */
export interface HealthGate {
  holdHpPct: number;
  until: string;
}

/** Creatures a phase calls when it begins: `count` of `creature`, in a ring `radius` tiles from the boss. */
export interface Summon {
  creature: string;
  count: number;
  radius: number;
}

/**
 * The Shardback breaks (POW-M9-05): `count` pieces, each a `creature`, `radius` tiles out. After `ticks`
 * those still about go home and each gives back `healPct`. With none left it comes together dazed.
 */
export interface Shatter extends Summon {
  ticks: number;
  healPct: number;
  /** A piece this near a lit fire (`fires.kinds`) melts, px, in about this many ticks. */
  meltPx: number;
  meltTicks: number;
  /** Ticks it lies open when it comes back to nothing. */
  dazeTicks: number;
}

export interface BossPhase {
  enter: PhaseTrigger;
  /** It breaks apart on entering the phase. */
  shatter?: Shatter;
  /** Called once, on entering the phase. */
  summon?: Summon;
  /** The pattern of this phase, repeated. Empty leaves the creature's own attacks in charge. */
  pattern: readonly PatternStep[];
  hazards?: readonly Hazard[];
  gate?: HealthGate;
}

/** What shows a step of an objective graph is done: a world fact the player made happen. */
export type ObjectiveDone =
  | { fixtureOpen: string }
  | { flag: string }
  /** Holding `qty` of an item, of quality `q` or better when it is given (1 is Fine). */
  | { item: string; qty: number; q?: number };

export interface ObjectiveStep {
  id: string;
  /** Steps that must be done first. */
  requires: readonly string[];
  done: ObjectiveDone;
}

/**
 * A second way to end the encounter, made of world actions. When every step is done the boss
 * resolves with the same reward table, and the title line is `title` instead of the fight's.
 */
export interface ObjectiveGraph {
  steps: readonly ObjectiveStep[];
  /** String key of the title line shown on a resolution this way. */
  title: string;
}

export interface BossDef {
  id: string;
  /** The creature the fight uses (stats, drops, sprite). */
  creature: string;
  /** String key of the title line shown when the boss is defeated. */
  title: string;
  /** One to three phases. The first enters at the start (`hpPct` 100). */
  phases: readonly BossPhase[];
  objective?: ObjectiveGraph;
  /**
   * Old Proof (POW-M9-03 part A) drinks what stands open before it strikes: the first of these taps
   * found open is drunk dry, changes that strike to `attack`, and costs it `hurtPct` of its Health.
   */
  drinks?: readonly { tap: string; attack: string; hurtPct: number }[];
  /**
   * The Grey Heron strikes where the ripples are: its pattern aims only at someone moving in water,
   * within `px` of it by phase, or right beside it.
   */
  hears?: { px: readonly number[] };
  /**
   * The fires of its arena (POW-M9-05). A blow lands for `nearPct` within `px` of one that burns and
   * `awayPct` anywhere else. In the phases of `douses` it goes to the nearest every `every` ticks and
   * puts it out with `snuff`. With `calm`, unhurt, it leaves alone whoever has them all burning.
   */
  fires?: {
    kinds: readonly string[];
    px: number;
    nearPct: number;
    awayPct: number;
    douses?: readonly number[];
    every?: number;
    snuff?: string;
    calm?: true;
  };
  /** A charge that ends in something solid costs it this much of its Health, and it lies open. */
  crash?: { attack: string; hurtPct: number; opens: number };
  /** The Whitemane's vigil: every fire kept burning a whole night by someone with the skill sets `flag`. */
  vigil?: { skill: string; points: number; flag: string };
  /** The dungeon this boss clears, if any. */
  dungeon?: string;
  /**
   * Signature moves shouted over the boss as they start: attack id to a key in
   * `CALLOUT_STRINGS`. Plain attacks are left out, so a shout always means a big move.
   */
  callouts?: Readonly<Record<string, string>>;
}
