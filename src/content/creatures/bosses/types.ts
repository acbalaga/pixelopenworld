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
  /**
   * How it shows (the Noon Lion, POW-M9-07): as `five`, of which one has a shadow, or only in the
   * `glass` at the back of the room, with its shadow left on this side. Drawn, and nothing more.
   */
  shows?: 'five' | 'glass';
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

/** What the Recorder can forbid. */
export type DecreeRule = 'roll' | 'run' | 'cast';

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
  /**
   * The Lens (POW-M9-07): its beam comes back at it off a mirror turned to face it (a switch that is
   * on), when whoever it aims at stands behind that mirror. It costs `hurtPct` of its Health, it lies
   * open for `opens` ticks, and the mirror swings away again.
   */
  turnback?: {
    attack: string;
    mirrors: readonly string[];
    px: number;
    hurtPct: number;
    opens: number;
  };
  /**
   * The Recorder (POW-M9-07) writes a rule up on one of its `boards` every `every` ticks, in the phases
   * named: no rolling, no running, no techniques. Breaking it costs `finePct` of maximum Health.
   * Taking that board down ends it, and costs the Recorder.
   */
  decrees?: {
    boards: readonly string[];
    rules: readonly DecreeRule[];
    phases: readonly number[];
    every: number;
    finePct: number;
    hurtPct: number;
    opens: number;
  };
  /** The Grinder (POW-M9-07) drags the floor toward it: `pull` sub-pixels a tick, `on` of every `period`. */
  drags?: { px: number; pull: number; on: number; period: number; phases: readonly number[] };
  /**
   * Sand let down on a boss (POW-M9-07): each lever drops its fall on a spot, in tiles from the boss's
   * place, and a boss within `px` of it pays.
   */
  falls?: {
    spots: readonly { lever: string; at: readonly [number, number] }[];
    px: number;
    hurtPct: number;
    opens: number;
  };
  /**
   * The Noon Lion lies in the light and mends itself in the phases named (POW-M9-07), `healPct` every
   * `every` ticks, until each of these lenses is cracked. Then it lies open, and hunts again.
   */
  basks?: {
    lenses: readonly string[];
    phases: readonly number[];
    healPct: number;
    every: number;
    opens: number;
  };
  /**
   * It stops to do something slow (POW-M9-08): mend itself with the floor (the Gatekeeper's Stone), or
   * begin the evening again (the Chamberlain). In the phases named, once under `belowPct`, every `every`
   * ticks, it stands for `ticks` and then has `healPct` of its Health back. A lever of `taps` thrown while
   * it stands stops it: that costs it `hurtPct`, and it lies open. With `spots`, only the lever of the
   * nearest will do. After `stops` of those, or `most` times done, it does it no more.
   */
  channel?: {
    phases: readonly number[];
    belowPct: number;
    every: number;
    ticks: number;
    healPct: number;
    taps: readonly string[];
    spots?: readonly { lever: string; at: readonly [number, number] }[];
    hurtPct: number;
    opens: number;
    stops?: number;
    most?: number;
    /**
     * Its light is the only one (Old Lanternjaw, POW-M9-09): it shuts every one of `taps` as it begins, and
     * while it stands it draws whoever is within `px`, at `pct` of a walk. `then` is what it does at the end.
     */
    draws?: {
      px: number;
      pct: number;
      /** What it draws is iron: `pct` for cloth, and more the more iron is worn (the Lodestone). */
      iron?: true;
    };
    then?: string;
  };
  /**
   * The Taproot (POW-M9-09): every `every` ticks it goes under for `under`, and comes up with `attack` by the
   * hole nearest whoever is there, out of those whose bowl is out. `at` is in tiles from its place. With
   * every bowl lit it comes up in the light: that costs it `hurtPct`, it lies open, and the bowls go out.
   */
  rises?: {
    holes: readonly { lamp: string; at: readonly [number, number] }[];
    every: number;
    under: number;
    attack: string;
    hurtPct: number;
    opens: number;
  };
  /** The Weigher (POW-M9-09): its blows land for this many percent for each of its target's weight. */
  weighs?: number;
  /**
   * The Sleeper (POW-M9-09): each of `lamps` that burns wakes the part of it that goes with it. Every `every`
   * ticks it does one of the woken `attacks`, and `snuffs` puts out the lamp nearest whoever it is after.
   */
  wakes?: { lamps: readonly string[]; attacks: readonly string[]; every: number; snuffs: string };
  /**
   * The Drillmaster (POW-M9-08) gives your statues orders: every `every` ticks the next of these boards
   * goes from its first setting to its second, and that statue stands by it. Each one there takes
   * `guardPct` off every blow. With all of them called back it pays, and lies open.
   */
  drills?: {
    boards: readonly string[];
    phases: readonly number[];
    every: number;
    guardPct: number;
    hurtPct: number;
    opens: number;
  };
  /**
   * The Regent's watch, taken over (POW-M9-08). Once `lever` is thrown it leaves whoever did alone, and they
   * stand at `post`, in tiles from its place, for `ticks`. Every `every` ticks something draws them off for
   * `pull` ticks: with one of `skills` at `points` they can lean against it.
   */
  relieve?: {
    lever: string;
    post: readonly [number, number];
    px: number;
    /** Ticks to get to the post. */
    grace: number;
    ticks: number;
    every: number;
    pull: number;
    /** How hard it draws, percent of a walk: with the skill, and without. */
    draws: readonly [number, number];
    skills: readonly string[];
    points: number;
    flag: string;
  };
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
