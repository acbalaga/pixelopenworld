import type { Tally } from './ledger';
import type { ItemStack } from './state';

/**
 * The saved shape of automation (POW-M7-02, design/06). Kept apart from the rules in
 * `sim/automation/` so the state module can build and load it without pulling them in. Saved.
 */

/** Why a Routine is not making anything, or `running`. */
export type RoutineStop =
  'running' | 'waitingInputs' | 'storageFull' | 'unpaid' | 'idleAtCap' | 'noFuel' | 'refused';

/** One window of manual play: units made, the XP the skill earned meanwhile, and its index. */
export interface RateWindow {
  u: number;
  x: number;
  w: number;
}

/** What the sim has seen the player do by hand for one activity. */
export interface RateRec {
  /** The windows kept: at most `AUTOMATION.rate.keep`. */
  windows: RateWindow[];
  /** The window being filled: its index, units and XP so far. */
  cw: number;
  cu: number;
  cx: number;
  /** The skill's lifetime XP when the last result was recorded. */
  xpMark: number;
  /** Units per 1000 hours, the mean of the best windows. Whole number. */
  rate: number;
  /** XP per 1000 units over the best windows. Whole number. */
  xpPerKilo: number;
  /** The quality of the last manual results, newest last. */
  q: number[];
}

/** A hired hand, a companion or a golem that can be assigned. */
export interface Worker {
  id: number;
  kind: 'hand' | 'companion' | 'golem';
  name: string;
  /** Upgrade level 0 to 2. */
  level: number;
  /** Hands: the last in-game day paid. Others: unused. */
  paidDay: number;
  /** A companion's creature kind, its id in the stable, and the last in-game day it was fed. */
  species?: string;
  companion?: number;
  fedDay?: number;
  /** The clerk at the stall: a hand with its own wage. */
  role?: 'clerk';
  /** A golem's fuel: ticks of work left. */
  fuel?: number;
}

/** A worker repeating an activity at a place. */
export interface Routine {
  id: number;
  worker: number;
  activity: string;
  place: string;
  /** Tick the Routine was last advanced to, and the tick it began. */
  at: number;
  since: number;
  /** The fraction of a unit carried between spans, as a numerator over `KILO_DEN`. */
  banked: number;
  /** Units made in all: the index of the next unit, which makes the dice repeatable. */
  made: number;
  /** XP carried between spans, in thousandths. */
  xpAcc: number;
  /** Wear carried between spans, in thousandths of a use. */
  wearAcc: number;
  state: RoutineStop;
  /** Why it is refused, or what it is waiting on. */
  reason?: string;
  /** The tick it stopped, when it is not running. */
  stoppedAt?: number;
  /** A caravan's road, and what is on it (POW-M11-09). */
  trip?: Trip;
}

/** A caravan's route and where it is on it. An end is `town:<region>`, or the id of a claimed outpost. */
export interface Trip {
  from: string;
  to: string;
  /** What it takes along each time, and how many. To a town `qty` is 0: as many as it is short of. */
  load: { item: string; qty: number }[];
  /** What is in the cart. */
  cart: ItemStack[];
  /** On the way out, on the way back, or at home and about to load. */
  leg: 'home' | 'out' | 'back';
  /** Ticks of the leg left. */
  left: number;
  /** Trips made there and back, and coin earned, since it was started. */
  trips: number;
  earned: number;
}

/**
 * One Tactics rule (POW-M7-05): IF `when` (with `value` where the condition takes one) THEN `act`
 * (with `slot` for a technique). The fixed ELSE `attack` is not stored.
 */
export interface TacticRule {
  when: string;
  value?: number;
  act: string;
  slot?: number;
}

/** Patrol (POW-M7-06): the avatar fighting a cleared zone for coin and materials. */
export interface PatrolState {
  /** The zone it runs in, or null when it is off. Saved, so it runs on while the game is closed. */
  zone: string | null;
  /** Kills made while Patrol drove the avatar, online and offline, by creature id. */
  autoKills: Tally;
  /** Ticks of Patrol on record, online and offline: what the integrity ceiling is built on. */
  ticks: number;
  /** Why it last stopped, or null. */
  stop: string | null;
  /** Ticks in a row with Health under `stopHpPct`. */
  low: number;
  /** A part kill carried between settlements, per mille, and kills settled offline (the dice index). */
  banked: number;
  rolled: number;
  /**
   * After a blow stopped Patrol at 1 Health, the tick until which blows still leave 1: a second
   * for the player to take over, so the avatar does not fall the instant Patrol lets go.
   */
  guard: number;
}

export function newPatrol(): PatrolState {
  return {
    zone: null,
    autoKills: {},
    ticks: 0,
    stop: null,
    low: 0,
    banked: 0,
    rolled: 0,
    guard: 0,
  };
}

/** A claimed gathering site (M7-04). */
export interface Claim {
  id: string;
  /** Its crate: the store of every Routine at the claim. */
  crate: ({ item: string; qty: number; q?: 1 | 2 | 3 } | null)[];
}

export interface AutomationState {
  /** What the player has done by hand, by activity key. Only manual results count. */
  proof: Tally;
  rates: Record<string, RateRec>;
  routines: Routine[];
  workers: Worker[];
  claims: Record<string, Claim>;
  /** The next id for a worker or a Routine. */
  next: number;
  /** Trusted ms the last settlement ran to (M7-07). 0 for never. */
  settledAt: number;
  /** Worker ticks the Routines have worked in all (M7-08): what the integrity ceiling is built on. */
  active: number;
  /** A chosen sleep (M7-14): trusted ms it began and the wake time. Null when awake. */
  sleep: { from: number; until: number; bed: number } | null;
  /** The one Tactics set (POW-M7-05). */
  tactics: { rules: TacticRule[] };
  /** Patrol (POW-M7-06). */
  patrol: PatrolState;
  /**
   * What towns still want of what they are short of, by `region|item` (POW-M11-09): units, as of an in-game
   * day. Only what a caravan sold some of, and only this season's.
   */
  wants: Record<string, { n: number; day: number }>;
}

export function newAutomation(): AutomationState {
  return {
    proof: {},
    rates: {},
    routines: [],
    workers: [],
    claims: {},
    next: 1,
    settledAt: 0,
    active: 0,
    sleep: null,
    tactics: { rules: [] },
    patrol: newPatrol(),
    wants: {},
  };
}

export function newRateRec(): RateRec {
  return { windows: [], cw: -1, cu: 0, cx: 0, xpMark: 0, rate: 0, xpPerKilo: 0, q: [] };
}

const whole = (n: unknown, d = 0): number =>
  Number.isFinite(n) ? Math.max(0, Math.floor(n as number)) : d;

/** A loaded automation section, or an empty one. Anything it cannot read is dropped, never invented. */
export function normalAutomation(raw: AutomationState | undefined): AutomationState {
  if (!raw || typeof raw !== 'object') return newAutomation();
  const a = newAutomation();
  if (raw.proof && typeof raw.proof === 'object')
    for (const [k, v] of Object.entries(raw.proof)) a.proof[k] = whole(v);
  if (raw.rates && typeof raw.rates === 'object')
    for (const [k, r] of Object.entries(raw.rates))
      a.rates[k] = {
        ...newRateRec(),
        ...r,
        windows: Array.isArray(r.windows) ? r.windows : [],
        q: Array.isArray(r.q) ? r.q : [],
      };
  a.routines = Array.isArray(raw.routines) ? raw.routines : [];
  a.workers = Array.isArray(raw.workers) ? raw.workers : [];
  a.claims = raw.claims && typeof raw.claims === 'object' ? raw.claims : {};
  a.next = Math.max(
    whole(raw.next, 1),
    1,
    ...a.workers.map((w) => w.id + 1),
    ...a.routines.map((r) => r.id + 1),
  );
  a.settledAt = whole(raw.settledAt);
  a.active = whole(raw.active);
  const sl = raw.sleep;
  a.sleep =
    sl && typeof sl === 'object' && Number.isFinite(sl.from) && Number.isFinite(sl.until)
      ? { from: whole(sl.from), until: whole(sl.until), bed: whole(sl.bed) }
      : null;
  const rules = raw.tactics && Array.isArray(raw.tactics.rules) ? raw.tactics.rules : [];
  a.tactics = {
    rules: rules
      .filter((r) => r && typeof r.when === 'string' && typeof r.act === 'string')
      .map((r) => ({
        when: r.when,
        act: r.act,
        ...(Number.isFinite(r.value) ? { value: r.value as number } : {}),
        ...(Number.isFinite(r.slot) ? { slot: r.slot as number } : {}),
      })),
  };
  const pt = raw.patrol;
  if (pt && typeof pt === 'object') {
    a.patrol.zone = typeof pt.zone === 'string' ? pt.zone : null;
    if (pt.autoKills && typeof pt.autoKills === 'object')
      for (const [k, v] of Object.entries(pt.autoKills)) a.patrol.autoKills[k] = whole(v);
    a.patrol.ticks = whole(pt.ticks);
    a.patrol.stop = typeof pt.stop === 'string' ? pt.stop : null;
    a.patrol.low = whole(pt.low);
    a.patrol.banked = whole(pt.banked);
    a.patrol.rolled = whole(pt.rolled);
    a.patrol.guard = whole(pt.guard);
  }
  if (raw.wants && typeof raw.wants === 'object')
    for (const [k, v] of Object.entries(raw.wants))
      if (v && typeof v === 'object') a.wants[k] = { n: whole(v.n), day: whole(v.day) };
  return a;
}
