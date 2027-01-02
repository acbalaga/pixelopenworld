import {
  creatureTable,
  derived,
  findCreature,
  requestTable,
  shopTable,
} from '../../content/registry';
import { ANIMALS } from '../../content/husbandry/animals';
import { AUTOMATION } from '../../content/balance/automation';
import { CREATURE_IDS } from '../../content/regionIndex';
import { TAMING } from '../../content/balance/taming';
import { FAR_FINDS } from '../../content/balance/unwritten';
import { FARMING } from '../../content/balance/farming';
import { HOMESTEAD } from '../../content/balance/housing';
import { HUSBANDRY } from '../../content/balance/husbandry';
import { CROP_LIST } from '../../content/farming/crops';
import { cropUnits, giantQty } from '../../sim/farming';
import { TOTAL_PLOTS } from '../../sim/farmState';
import { TOTAL_PENS } from '../../sim/penState';

/**
 * Every bound the validator uses, as a named constant with its derivation. Bounds come from
 * `content/` and `content/balance/` wherever they can, so a balance change moves the bound with
 * it and an honest player cannot be tripped by a retune. Where a number is a judgement call it
 * says so, and it is generous: a legitimate player must never reach one.
 */
import { SKILLS_BALANCE } from '../../content/balance/skills';
import { PLAYER_SHOP as SHOP } from '../../content/balance/shop';
import { TIME } from '../../content/balance/time';
import { COMBAT } from '../../content/balance/combat';
import { scaledTiming } from '../../sim/combat/timing';
import { ITEMS_BALANCE } from '../../content/balance/items';
import { MAP_BALANCE, MAX_REVEAL_BLOCKS } from '../../content/balance/map';
import { MOVEMENT } from '../../content/balance/movement';
import { FRIENDSHIP } from '../../content/balance/people';
import { QUAY } from '../../content/balance/quay';
import { SHOP_BALANCE } from '../../content/balance/shop';
import { ATTACKS } from '../../content/combat/attacks';
import { NODES, RECIPES } from '../../content/items/recipes';
import { ITEMS } from '../../content/items';
import { FIXTURES } from '../../content/world/fixtures';
import { SKILLS } from '../../content/skills';
import { MANUALS } from '../../content/items/manuals';
import { QUAY_STALL_DATA } from '../../content/quay/stalls';
import { STATUS_BALANCE } from '../../content/balance/status';
import { buyPrice, lowestBuy, purseRefill, purseStart } from '../../sim/economy';
import { xpToNext } from '../../sim/skills';
import { LESSON_COIN_MIN } from '../../sim/trainers';
import type { XpSource } from '../../content/skills/types';

/** Sim ticks per second. */
export const TPS = 30;

/**
 * Slack, in seconds, between play time and the wall clock between first and latest save.
 * Judgement: a device clock corrected by up to ten minutes (network time, a manual fix) is not
 * tampering. Large jumps are the trusted-time layer's job (M2-04).
 */
export const PLAY_SLACK_SECONDS = 600;

/** The summary's tick and the recorded play seconds are written together; they may differ by this. */
export const TICK_SLACK_SECONDS = 10;

/** Hard caps. Judgement: far above anything the game can reach, below anything that breaks it. */
export const COIN_HARD_CAP = 1_000_000_000;
export const MAX_BAG_SLOTS = 60;
export const MAX_ENTITY_CAPACITY = 100_000;

/** The fastest player swing, in ticks: windup, active and recover of the quickest attack. */
export const SWING_TICKS_MIN = Math.min(
  ...Object.values(ATTACKS)
    .filter((a) => a.family !== 'creature')
    .map((a) => {
      // The quickest weapon speed shortens windup and recover (POW-M6-31).
      const t = scaledTiming(a, COMBAT.weaponSpeed.max);
      return t.windup + t.active + t.recover;
    }),
);

/**
 * Most creatures one swing can hit. Judgement: the engagement cap is six, but wide arcs hit what
 * is in front of them, so three is generous for the shapes in the game.
 */
export const MAX_TARGETS_PER_SWING = 3;

/** Damage events per second: fastest swing rate times targets per swing. */
export const DAMAGE_EVENTS_PER_SECOND = (TPS / SWING_TICKS_MIN) * MAX_TARGETS_PER_SWING;

/** Dodges per second: one dodge takes `dodge.ticks`, and Stamina would run out first. */
export const DODGE_EVENTS_PER_SECOND = TPS / COMBAT.dodge.ticks;

/** The fastest creature attack cycle, in ticks. Blocks and parries are paid by creature attacks. */
export const CREATURE_SWING_TICKS_MIN = Math.min(
  ...Object.values(ATTACKS)
    .filter((a) => a.family === 'creature')
    .map((a) => a.windup + a.active + a.recover),
);

/** Blocked or parried hits per second: six attackers (the engagement cap, design/04) at the fastest creature cycle. */
export const BLOCK_EVENTS_PER_SECOND = (TPS / CREATURE_SWING_TICKS_MIN) * 6;

/**
 * The shortest time to work one node, in ticks. A sweep takes its `ticks` (the default or the
 * node's own), a tree takes `swings` of them, and a fishing spot waits at least `fishWaitMin`
 * for a bite. Read from content, so a new node or a retune moves the bound with it.
 */
export const GATHER_CYCLE_TICKS_MIN = Math.min(
  ...Object.values(NODES).map((n) =>
    n.fishing
      ? ITEMS_BALANCE.gather.fishWaitMin
      : (n.sweep?.ticks ?? ITEMS_BALANCE.gather.sweepTicks) *
        (n.sweep?.swings ?? ITEMS_BALANCE.gather.swings),
  ),
);

/** Gathers per second: one node takes at least `GATHER_CYCLE_TICKS_MIN`. */
export const GATHER_EVENTS_PER_SECOND = TPS / GATHER_CYCLE_TICKS_MIN;

/** The most items one gather can pay: the largest base plus every sweep sweet. */
export const GATHER_YIELD_MAX = Math.max(
  ...Object.values(NODES).map(
    (n) =>
      (n.sweep?.baseMax ?? ITEMS_BALANCE.gather.baseMax) +
      (n.sweep?.swings ?? ITEMS_BALANCE.gather.swings) *
        (n.sweep?.sweetBonus ?? ITEMS_BALANCE.gather.sweetBonus),
  ),
);

/** Items from `gather` per second at the fastest rate and the largest yield (rule GATHER_RATE). */
export const GATHER_ITEMS_PER_SECOND = GATHER_EVENTS_PER_SECOND * GATHER_YIELD_MAX;

/** Cooks per second. Judgement: cooking has no timer in the sim, so two a second is far past a hand. */
export const COOK_EVENTS_PER_SECOND = 2;

/** Sprint pays once per `sprintPx` run, at sprint speed (walk speed times the sprint factor). */
export const SPRINT_EVENTS_PER_SECOND =
  (((MOVEMENT.walkSpeed * MOVEMENT.sprintFactor256) / 256 / 256) * TPS) / SKILLS_BALANCE.sprintPx;

/**
 * Blocks of map revealed for the first time per second (M4-06). Crossing a block edge at sprint
 * speed uncovers one new row of the widest disc. A jump (Waystone travel) uncovers a whole disc
 * at once, which the first seconds of any save cover with room to spare.
 */
export const REVEAL_EVENTS_PER_SECOND =
  Math.ceil(
    (((MOVEMENT.walkSpeed * MOVEMENT.sprintFactor256) / 256 / 256) * TPS) /
      (MAP_BALANCE.blockTiles * 16),
  ) *
  (2 * MAX_REVEAL_BLOCKS + 1);

/** Creatures killed per second. Judgement: design/04 puts a common kill at 4 to 8 s; this allows area kills. */
export const KILLS_PER_SECOND_MAX = 2;

/** One-off allowance for counts and lumps that do not scale with time. */
/** Hard cap on storage chest slots, as for the bag. */
export const MAX_STORAGE_SLOTS =
  ITEMS_BALANCE.storage.slots + Math.max(...HOMESTEAD.tierStoreSlots);

export const COUNT_SLACK = 20;
export const XP_SLACK = 300;

/** Hours of night per second: one in-game hour is `hourTicks` of sim time. */
export const NIGHT_HOURS_PER_SECOND = TPS / TIME.hourTicks;

/**
 * The fastest each XP event can fire, per second. Events whose system does not exist yet
 * (heal, statusApplied, repair, haggle, sale, perform, sneak) get a judgement of
 * two a second until their ticket measures it. Each such ticket replaces its entry.
 */
const RATES: Record<XpSource['on'], number> = {
  damage: DAMAGE_EVENTS_PER_SECOND,
  dodge: DODGE_EVENTS_PER_SECOND,
  gather: GATHER_EVENTS_PER_SECOND,
  /** A harvest is one command a plot. */
  harvest: FARMING.harvestsPerSecond,
  /** A tend is one command an animal or a pen. */
  tend: HUSBANDRY.tendsPerSecond,
  craft: COOK_EVENTS_PER_SECOND,
  sprint: SPRINT_EVENTS_PER_SECOND,
  outdoorsNight: NIGHT_HOURS_PER_SECOND,
  /** Camping pays once a full minute of standing still. */
  camp: 1 / 60,
  /** Sleeping outdoors pays once an in-game hour. */
  sleepOutdoors: NIGHT_HOURS_PER_SECOND,
  /** Eating takes a command each, so the cooking bound is far past a hand. */
  eatRaw: COOK_EVENTS_PER_SECOND,
  /** A tablet pays only first-time lumps, counted below. */
  tabletRead: 0,
  /** A manual pays only its first-time lump, counted below. */
  manualRead: 0,
  /** Delving pays only first-time lumps (room, plate, dungeon), counted below. */
  delveRoom: 0,
  delveShaft: 0,
  delveBlock: 0,
  delveClear: 0,
  reveal: REVEAL_EVENTS_PER_SECOND,
  block: BLOCK_EVENTS_PER_SECOND,
  parry: BLOCK_EVENTS_PER_SECOND,
  heal: 2,
  statusApplied: 2,
  repair: 2,
  /** One command a piece, and each needs a piece of gear. */
  breakdown: 2,
  haggle: 2,
  sale: 2,
  perform: 2,
  sneak: 2,
  /** A kill with a party beside you: four of you bring down two a second at the very most. */
  lead: 2,
  /** A try needs food and a sweep: far under one a second. */
  tame: 1,
};

const rateOf = (on: XpSource['on']): number => RATES[on];

/** The longest any crop stands, times the plants of a giant: a harvest pays for each day. */
const HARVEST_DAYS_MAX = Math.max(...CROP_LIST.map((c) => c.days)) * FARMING.giant.plants;

/** Most XP one event of a source can pay: base, scaled up to the challenge ceiling. */
const perEvent = (s: XpSource): number =>
  Math.floor(
    (s.base *
      (s.on === 'harvest' ? HARVEST_DAYS_MAX : 1) *
      (s.scaled === false ? 100 : SKILLS_BALANCE.challenge.ceilPct)) /
      100,
  );

/** Things a first-time lump can key on: creatures, items, recipes and fixture kinds. */
const firstTimeSubjects = (): number =>
  CREATURE_IDS.length +
  Object.keys(ITEMS).length +
  Object.keys(RECIPES).length +
  Object.keys(FIXTURES).length;

/**
 * The most tablets the first region places (a test holds the baked count to it), times the bands
 * a reader meets up to the first Trial rank and one more. A tablet pays once for each of those,
 * so they add to the subjects a first-time lump can key on (POW-M4-23E).
 */
export const MAX_TABLET_PLACEMENTS = 12;
const TABLET_SUBJECTS =
  MAX_TABLET_PLACEMENTS *
  (Math.floor(SKILLS_BALANCE.thresholds[0]! / SKILLS_BALANCE.deciphering.bandSize) + 2);

/**
 * Copies of one manual a player can come by. Judgement: each manual's chest gives one, and a few
 * are placed twice (a POI and a mini-dungeon) or also given by a Singular (POW-M8-11).
 */
export const MANUAL_COPIES_MAX = 2;

/**
 * The most XP a known manual's study can pay its skill (POW-M8-11): its points' worth at the top
 * of the curve, with Rested on, for every copy of every manual of that skill.
 */
function studyAllowance(skill: string): number {
  const top = SKILLS_BALANCE.maxPoints - 1;
  let one = 0;
  for (let i = 0; i < SKILLS_BALANCE.knownManual.points; i++) one += xpToNext(top);
  one = Math.ceil((one * (100 + STATUS_BALANCE.restedXpPct)) / 100);
  return MANUALS.filter((m) => m.skill === skill).length * MANUAL_COPIES_MAX * one;
}

/**
 * The most XP a skill can have earned in `seconds` of play: every source firing at its fastest
 * rate for the whole time at the top challenge pay, plus every first-time lump, plus a known
 * manual's study for each copy, plus what the coin paid to trainers could have bought at their
 * lowest rate (POW-M8-30), plus slack.
 */
export function xpCeiling(skill: string, seconds: number, lessonCoin = 0): number {
  const def = SKILLS[skill];
  if (!def) return 0;
  let total = XP_SLACK + studyAllowance(skill) + (lessonCoin * 100) / LESSON_COIN_MIN;
  for (const s of def.sources) {
    total += perEvent(s) * rateOf(s.on) * seconds;
    total +=
      (s.firstTime ?? 0) * (firstTimeSubjects() + (s.on === 'tabletRead' ? TABLET_SUBJECTS : 0));
  }
  return Math.ceil(total);
}

/** The most coin one kill of a creature can drop: the top of every coin entry in its table. */
export function maxCoinPerKill(creature: string): number {
  return (findCreature(creature)?.drops ?? [])
    .filter((d) => d.item === 'item.coin')
    .reduce((n, d) => n + d.max, 0);
}

/** The most of an item one kill of a creature can drop. */
export function maxItemPerKill(creature: string, item: string): number {
  return (findCreature(creature)?.drops ?? [])
    .filter((d) => d.item === item)
    .reduce((n, d) => n + d.max, 0);
}

/** Coin in every loaded chest, each opened once. */
export const chestCoinTotal = derived((): number =>
  Object.values(FIXTURES).reduce((n, f) => n + (f.find ? 0 : (f.loot?.coin ?? 0)), 0),
);

/**
 * The Unwritten (POW-M11-07): how fast anybody can go further out, in chunks a second (at the fastest a
 * mount goes, and a half again for whatever helps it), how long the quickest find takes, and the most coin
 * and goods one can hold.
 */
export const FAR_BOUND = {
  chunksPerSecond: (TAMING.mountMaxSpeed * TPS * 1.5) / (256 * 16 * 32),
  secondsPerFind: 4,
  coin: FAR_FINDS.coin.hoard * 8,
  items: FAR_FINDS.hoard.reduce((n, q) => n + q, 0),
} as const;

/** Coin paid by every loaded request, each once. */
const requestCoinTotal = (): number =>
  Object.values(requestTable()).reduce((n, r) => n + r.reward.coin, 0);

/**
 * The most coin shops can pay out in `seconds`: what they start with, what they earn back on
 * their regen timer, and what the player has paid them (their purse refills from purchases).
 */
export function saleCeiling(seconds: number, spentOnPurchases: number): number {
  // One purse per shopkeeper: a keeper with two counters (Marta's shop and the assay office,
  // POW-M8-08 C2) holds the purse of the first one listed, so count each keeper once.
  const shops = [...new Map(Object.values(shopTable()).map((s) => [s.npc, s])).values()];
  const start = shops.reduce((n, s) => n + purseStart(s), 0);
  const refill = shops.reduce((n, s) => n + purseRefill(s), 0);
  const regens = Math.floor(seconds / (SHOP_BALANCE.purseRegenEvery / TPS)) + 1;
  // The Fair Dealer Path (M3-08) doubles the top up. That ticket changes the factor here.
  return start + regens * refill + spentOnPurchases;
}

/**
 * The most coin the avatar can have earned from anything in `seconds`, with `kills` made: loot
 * per kill, every chest, every request, and shop sales. Used for the `seed` source of a save
 * migrated from before the ledger, which has no history to break down.
 */
export function coinCeiling(seconds: number, kills: number, spentOnPurchases: number): number {
  const perKill = Math.max(0, ...Object.keys(creatureTable()).map(maxCoinPerKill));
  return (
    Math.max(kills, KILLS_PER_SECOND_MAX * seconds + COUNT_SLACK) * perKill +
    chestCoinTotal() +
    requestCoinTotal() +
    saleCeiling(seconds, spentOnPurchases)
  );
}

/**
 * The shop bound (M6-11): the most units the player's venues can sell in one in-game hour. One line
 * takes all the traffic, at the top demand, a fair price, a mark and the best quality, on a market
 * day. Foot traffic and elapsed world time bound the units, so no edit can lift the income past it.
 */
export const SHOP_BOUND = {
  realSecondsPerHour: TIME.hourTicks / TPS,
  perHour:
    (SHOP.traffic.stall +
      SHOP.perOnline.stall * SHOP.onlineAvg +
      SHOP.traffic.counter +
      SHOP.perOnline.counter * SHOP.onlineAvg) *
    SHOP.marketDayTraffic *
    SHOP.demandRange[1] *
    SHOP.markBoost *
    Math.max(...SHOP.qualityBoost),
};

/**
 * The harvest bound (M6-02): real seconds in an in-game day, the shortest crop cycle in in-game
 * days (the fastest crop or regrowth, sped by fertilizer), and the most one harvest gives.
 */
export const HARVEST_BOUND = {
  realSecondsPerDay: (TIME.phases.reduce((n, p) => n + p.minutes, 0) * TIME.ticksPerMinute) / TPS,
  fastestDays:
    Math.min(...CROP_LIST.map((c) => Math.min(c.days, c.regrowDays ?? c.days))) /
    ((100 + FARMING.fertBoost) / 100),
  perHarvest: Math.max(
    ...CROP_LIST.filter((c) => c.giant).map(giantQty),
    ...CROP_LIST.map((c) =>
      Math.ceil((cropUnits(c) * (100 + Math.max(...FARMING.soilYieldPct))) / 100),
    ),
  ),
};

/** Real seconds in the window a pace by hand is measured over. */
const WINDOW_SECONDS = AUTOMATION.rate.windowTicks / TPS;
/**
 * Full rounds of every plot, or of every pen, in one window. Judgement: one sitting has time for one,
 * but the world clock runs on while the game is closed, so a player who looks in for a minute a day
 * puts several days into a window.
 */
const ROUNDS_PER_WINDOW = 3;

/**
 * The most units of each family of work a hand can do in one 5 minute window (rule
 * ROUTINE_RATE_CEILING, POW-M9-32), in the units `recordManual` counts. Gathers and crafts go as fast
 * as the rules on a whole save let them. This was twice a bot's pace once, and a good round of the
 * herb patches passed that.
 */
export const HAND_UNITS_MAX: Readonly<Record<string, number>> = {
  gather: GATHER_ITEMS_PER_SECOND * WINDOW_SECONDS,
  craft: COOK_EVENTS_PER_SECOND * WINDOW_SECONDS,
  farm: TOTAL_PLOTS * HARVEST_BOUND.perHarvest * ROUNDS_PER_WINDOW,
  /** A pen gives everything that waits in it at once: up to `readyDays` of two batches an animal. */
  pens:
    TOTAL_PENS *
    HUSBANDRY.perPen *
    HUSBANDRY.readyDays *
    2 *
    Math.max(...ANIMALS.map((a) => a.batch)) *
    ROUNDS_PER_WINDOW,
  /** Sales come as an in-game hour turns. Those of a looker-in count too: an hour each minute. */
  sell: (SHOP_BOUND.perHour * WINDOW_SECONDS) / 60,
};

/** The lands where coin buys an item: every shop's shelf, and the quay stalls' tables. */
const landsSelling = derived((): ReadonlyMap<string, ReadonlySet<string>> => {
  const out = new Map<string, Set<string>>();
  const add = (item: string, region: string): void => {
    const lands = out.get(item);
    if (lands) lands.add(region);
    else out.set(item, new Set([region]));
  };
  for (const s of Object.values(shopTable())) for (const i of s.stock) add(i.item, s.region);
  for (const s of QUAY_STALL_DATA) for (const i of s.pool) add(i, QUAY.region);
  return out;
});

/**
 * The least and the most coin one of an item can have cost (rule PURCHASE_MISMATCH). Each land has
 * its own prices, so the range covers every land that sells it. The most is the opening price. The
 * least is a full haggle with the Haggler Path, from a shopkeeper who is a friend.
 */
export function purchaseRange(item: string): [least: number, most: number] {
  const lands = [...(landsSelling().get(item) ?? ['dawnmeadow'])];
  const friend = 100 - FRIENDSHIP.discountPct;
  return [
    Math.min(...lands.map((r) => Math.max(1, Math.ceil((lowestBuy(item, 0, r) * friend) / 100)))),
    Math.max(...lands.map((r) => buyPrice(item, 0, r))),
  ];
}

/**
 * The most a recipe bought from a person can have cost: the dearest in the table. Not the recipe's
 * own price, so a retune of one never flags a save that paid the old one. If the top of the table is
 * ever lowered, keep the old top here.
 */
export const RECIPE_COIN_MAX = Math.max(...SHOP_BALANCE.recipePrice.byTier);
