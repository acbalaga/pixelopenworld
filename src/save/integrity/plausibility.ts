import { AUTOMATION } from '../../content/balance/automation';
import { MAX_KILLS_PER_HOUR, goodsPerKill } from '../../content/automation/patrol';
import { perKilohour } from '../../sim/automation/rate';
import { workerSlots } from '../../sim/automation/workers';
import { RAID, SCHEDULES } from '../../content/balance/events';
import { CONTESTS, FAIR, PERFORM } from '../../content/balance/festivals';
import { fairsThrough } from '../../sim/fairDay';
import { dayIndex, worldTickAt } from '../../sim/time';
import { FAR_FOE } from '../../content/balance/unwritten';
import { FAR_FOES } from '../../content/world/unwritten/foes';
import { HOUSING } from '../../content/balance/housing';
import { FOE_ITEMS, TRAIL_ITEMS } from '../../content/items/unwritten';
import { CARAVANS, CARAVAN_TOWNS } from '../../content/balance/caravans';
import { payMost } from '../../sim/automation/caravan';
import { TOTAL_PLOTS } from '../../sim/farmState';
import { TOTAL_PENS } from '../../sim/penState';
import { HUSBANDRY } from '../../content/balance/husbandry';
import { ANIMALS } from '../../content/husbandry/animals';
import { MAIL } from '../../content/balance/mail';
import { GUILD_PAY_CEILING } from '../../content/balance/guilds';
import { RECIPES } from '../../content/items/recipes';
import { SKILLS } from '../../content/skills';
import {
  chestCoinTotal,
  COOK_EVENTS_PER_SECOND,
  COUNT_SLACK,
  GATHER_ITEMS_PER_SECOND,
  HAND_UNITS_MAX,
  HARVEST_BOUND,
  SHOP_BOUND,
  KILLS_PER_SECOND_MAX,
  FAR_BOUND,
  PLAY_SLACK_SECONDS,
  TPS,
  coinCeiling,
  maxCoinPerKill,
  saleCeiling,
  xpCeiling,
} from './bounds';
import { doneCount, liveFinds } from '../../sim/world/far/keep';
import { identitiesOf } from '../../sim/travelers/generate';
import { SKILL_LIST } from '../../sim/travelers/lists';
import { buildCeiling, expectedPoints, playHoursOf } from '../../sim/travelers/progress';
import type { Reason } from './reasons';
import type { View } from './view';

/** Real days of slack on a Traveler's expected build: the trusted epoch and the wall clock differ. */
const TRAVELER_DAY_SLACK = 2;

/** Patrol kills and goods allowed past the formula: a few kills' worth for a short patrol. */
const PATROL_SLACK = 10;

const sum = (t: Record<string, number>): number => Object.values(t).reduce((a, b) => a + b, 0);

/**
 * The furthest the world clock can have reached. It is not saved (a load restarts it at the play
 * tick), so the bound is the wall time since the epoch, or since the first save.
 */
export function worldBound(v: View): number {
  const { plain } = v;
  return Math.max(
    v.sim.worldTick,
    worldTickAt(plain.createdAt, Math.min(plain.time.epoch, plain.startedAt)),
  );
}

/** Layer 3. The totals are possible in the recorded play time. */
export function plausibility(v: View): Reason[] {
  const out: Reason[] = [];
  const fail = (code: Reason['code'], detail: string): void => {
    out.push({ code, layer: 'plausibility', detail });
  };
  const { plain, ledger } = v;
  const seconds = plain.playSeconds;

  // Play time against the wall clock between the first save and this one.
  const elapsed = (plain.createdAt - plain.startedAt) / 1000;
  if (seconds > elapsed + PLAY_SLACK_SECONDS)
    fail('PLAYTIME_EXCEEDS_ELAPSED', `${seconds} s played in ${Math.round(elapsed)} s`);

  // Travelers (M5-03): no build runs past the formula for this save's play time and real days, plus
  // the band. A Traveler's build is never a source of player value, so this guards consistency only.
  const hours = Math.max(playHoursOf(v.sim.tick), seconds / 3600);
  const days = Math.max(0, elapsed / 86400) + TRAVELER_DAY_SLACK;
  for (const t of identitiesOf(v.sim.seed)) {
    const life = v.sim.travelers[t.slot];
    if (!life) continue;
    for (const [skill, pts] of life.build) {
      const id = SKILL_LIST[skill] as string;
      const k = t.focus.indexOf(id);
      const ceiling = k < 0 ? 0 : buildCeiling(expectedPoints(t, k, hours, days));
      if (pts > ceiling) {
        fail('TRAVELER_BUILD', `${t.handle} has ${pts} in ${id}, ceiling ${ceiling}`);
        break;
      }
    }
  }

  // XP per skill against the fastest every source can pay.
  for (const [id, earned] of Object.entries(ledger.xpEarned)) {
    const most = SKILLS[id] ? xpCeiling(id, seconds, ledger.coinSpent.lesson) : Infinity;
    if (earned > most) fail('XP_IMPLAUSIBLE', `${id} earned ${earned}, ceiling ${most}`);
  }

  // Kills and crafts per second. Patrol's kills (M7-06), made offline too, have their own rule below.
  const kills = Math.max(0, sum(ledger.kills) - sum(v.sim.automation.patrol.autoKills));
  if (kills > KILLS_PER_SECOND_MAX * seconds + COUNT_SLACK)
    fail('KILLS_IMPLAUSIBLE', `${kills} kills in ${seconds} s`);
  if (sum(ledger.crafts) > COOK_EVENTS_PER_SECOND * seconds + COUNT_SLACK)
    fail('CRAFTS_IMPLAUSIBLE', `${sum(ledger.crafts)} crafts in ${seconds} s`);

  // Items from gathering against the fastest a hand can work the nodes.
  const gathered = sum(ledger.itemsMade.gather ?? {});
  if (gathered > GATHER_ITEMS_PER_SECOND * seconds + COUNT_SLACK)
    fail('GATHER_RATE', `${gathered} items gathered in ${seconds} s`);

  // Deeds that mirror the ledger never run past it: nothing is counted that was not also recorded.
  const deeds = v.sim.entities.comps.deeds[v.who];
  if (deeds) {
    const crafted = (craft: string): number =>
      Object.entries(ledger.crafts).reduce(
        (n, [rid, c]) => n + (RECIPES[rid]?.craft === craft ? c : 0),
        0,
      );
    const cap: [string, number][] = [
      ['deed.mossling_kills', ledger.kills['creature.mossling'] ?? 0],
      ['deed.kills_onehand', sum(ledger.kills)],
      ['deed.metal_crafted', crafted('smithing')],
      ['deed.cloth_crafted', crafted('tailoring')],
      ['deed.dishes', crafted('cooking')],
    ];
    const gathered = sum(ledger.itemsMade.gather ?? {});
    cap.push(['deed.forage', gathered], ['deed.ore', gathered], ['deed.hand_ore', gathered]);
    // The M8 Paths' time counts (POW-M8-09 part D) are ticks of play: never more than were played.
    const ticks = Math.ceil(seconds * 30) + COUNT_SLACK;
    cap.push(
      ['deed.sail_ticks', ticks],
      ['deed.storm_ticks', ticks],
      ['deed.storm_sea_ticks', ticks],
    );
    if ((deeds.counts['deed.forage'] ?? 0) + (deeds.counts['deed.ore'] ?? 0) > gathered)
      fail('DEED_EXCEEDS_LEDGER', `forage and ore past ${gathered} gathered`);
    for (const [id, max] of cap)
      if ((deeds.counts[id] ?? 0) > max)
        fail('DEED_EXCEEDS_LEDGER', `${id} ${deeds.counts[id]} past ${max}`);
  }

  // Coin, source by source.
  // Coin the player paid shopkeepers refills their purses, so it raises what they can pay out.
  const c = ledger.coinSpent;
  const spent = (c.purchase ?? 0) + (c.recipe ?? 0) + (c.buyback ?? 0) + (c.repair ?? 0);
  let loot = 0;
  for (const [c, n] of Object.entries(ledger.kills)) loot += n * maxCoinPerKill(c);
  const e = ledger.coinEarned;
  if ((e.loot ?? 0) > loot)
    fail('COIN_IMPLAUSIBLE', `loot ${e.loot} from kills worth at most ${loot}`);
  // Pickpocket (POW-M8-09B): each pick rolls a creature's drop table once, as a kill does.
  let picked = 0;
  for (const [c, n] of Object.entries(ledger.picks ?? {})) picked += n * maxCoinPerKill(c);
  if ((e.pickpocket ?? 0) > picked)
    fail('COIN_IMPLAUSIBLE', `pickpocket ${e.pickpocket} from picks worth at most ${picked}`);
  if ((e.chest ?? 0) > chestCoinTotal())
    fail('COIN_IMPLAUSIBLE', `chests ${e.chest}, all chests hold ${chestCoinTotal()}`);
  // THE UNWRITTEN (POW-M11-07). Its chests have no end, so what came out of them is held to how many were
  // opened, that to the time it takes to open one, and how far out anybody has been to how fast they go.
  const opened = v.sim.far ? doneCount(v.sim.far) : 0;
  const finds = opened + liveFinds(v.sim);
  if (finds > seconds / FAR_BOUND.secondsPerFind + COUNT_SLACK)
    fail('FAR_IMPLAUSIBLE', `${finds} finds in ${seconds} s`);
  const found = sum(ledger.itemsMade.find ?? {});
  // A great foe leaves no more than one of them (POW-M11-08), and each is met at most once a week.
  const settled = Object.values(v.sim.far?.foes ?? {}).reduce((n, f) => n + f.n, 0);
  const foeMost = Math.floor(dayIndex(worldBound(v)) / FAR_FOE.days) + 2;
  for (const [land, f] of Object.entries(v.sim.far?.foes ?? {}))
    if (f.n > foeMost) fail('FAR_IMPLAUSIBLE', `${land}'s foe settled ${f.n} times`);
  const given = finds + settled;
  if ((e.find ?? 0) > given * FAR_BOUND.coin || found > given * FAR_BOUND.items + settled)
    fail('FAR_IMPLAUSIBLE', `${e.find ?? 0} coin and ${found} goods from ${finds} finds`);
  // There is one of each piece a trail ends in, and of each that a great foe leaves.
  const twice = [...TRAIL_ITEMS, ...FOE_ITEMS].find(
    (i) => (ledger.itemsMade.find?.[i.id] ?? 0) > 1,
  );
  if (twice) fail('FAR_IMPLAUSIBLE', `${twice.id} was found more than once`);
  for (const [land, f] of Object.entries(FAR_FOES))
    if ((ledger.itemsMade.find?.[f.piece] ?? 0) > 0 && !v.sim.far?.foes?.[land]?.n)
      fail('FAR_IMPLAUSIBLE', `${f.piece} from a foe never settled`);
  const furthest = v.sim.far?.furthest ?? 0;
  if (furthest > seconds * FAR_BOUND.chunksPerSecond + COUNT_SLACK)
    fail('FAR_IMPLAUSIBLE', `${furthest} chunks out in ${seconds} s`);
  // SALE_RATE. Every shopkeeper holds a purse, so lifetime sale coin cannot pass what the purses
  // can pay: the coin they start with, the top up they earn on a timer (twice as fast for a Fair
  // Dealer once M3-08 lands), and every coin the player has paid them. Prices and
  // haggling change how much one sale pays, never how much the purses hold.
  // The assay office pays from Marta's purse, so its coin counts with shop sales (POW-M8-08 C2).
  const sales = (e.sale ?? 0) + (e.assay ?? 0);
  if (sales > saleCeiling(seconds, spent))
    fail('SALE_RATE', `sales ${sales}, shops can pay ${saleCeiling(seconds, spent)}`);
  // MAIL. Gifts are capped per real day, and each carries at most `giftCoin[1]` coin or
  // `giftQty[1]` of an item, so the lifetime totals cannot pass what the days played allow.
  const mailDays = Math.ceil(days) + 1;
  if ((e.mailGift ?? 0) > mailDays * MAIL.giftCapPerDay * MAIL.giftCoin[1])
    fail('MAIL_IMPLAUSIBLE', `mail gifts ${e.mailGift} in ${mailDays} days`);
  if (sum(ledger.itemsMade.mailGift ?? {}) > mailDays * MAIL.giftCapPerDay * MAIL.giftQty[1])
    fail(
      'MAIL_IMPLAUSIBLE',
      `mail gift items ${sum(ledger.itemsMade.mailGift ?? {})} in ${mailDays} days`,
    );
  // WORLD EVENTS (M5-11). Raid pay is at most the most one raid pays, per raid fired, and raids
  // fire no more often than their schedule allows in the days the save has lived.
  const raids = ledger.eventsFired?.raid ?? 0;
  const raidSlots = Math.ceil(((days + 1) * 1440) / (SCHEDULES.raid?.period ?? 360)) + 1;
  if (raids > raidSlots) fail('EVENT_IMPLAUSIBLE', `${raids} raids in ${Math.ceil(days)} days`);
  if ((e.eventReward ?? 0) > raids * RAID.coin[1])
    fail('EVENT_IMPLAUSIBLE', `raid pay ${e.eventReward} for ${raids} raids`);
  // The Iron Oath's muster share (POW-M8-08 part C1): at most once per raid fired.
  if ((e.musterShare ?? 0) > raids * RAID.musterShare)
    fail('EVENT_IMPLAUSIBLE', `muster pay ${e.musterShare} for ${raids} raids`);
  // THE FAIR (M6-10). Tokens come only from the fair's contests, at most `perFair` for each fair the
  // world clock has seen, and tips are at most the day's cap for each in-game day it has lived.
  const worldNow = worldBound(v);
  const fairs = fairsThrough(worldNow);
  if ((ledger.tokensEarned ?? 0) > fairs * FAIR.tokens.perFair)
    fail('FAIR_IMPLAUSIBLE', `${ledger.tokensEarned} tokens in ${fairs} fairs`);
  // A contest is won at most once a fair (POW-M8-10 part B).
  if ((ledger.festivalWins ?? 0) > fairs * CONTESTS.length)
    fail('FAIR_IMPLAUSIBLE', `${ledger.festivalWins} contests won in ${fairs} fairs`);
  const tipDays = dayIndex(worldNow) + 1;
  if ((e.tip ?? 0) > tipDays * PERFORM.tipsPerDayMax)
    fail('FAIR_IMPLAUSIBLE', `tips ${e.tip} in ${tipDays} in-game days`);
  // GUILD REQUESTS (M5-08). A guild posts its goals once a real week, so the pay cannot pass the
  // weeks the save has lived times the most one week of goals can pay.
  const weeks = Math.ceil(days / 7) + 1;
  if ((e.guildRequest ?? 0) > weeks * GUILD_PAY_CEILING)
    fail('GUILD_IMPLAUSIBLE', `guild pay ${e.guildRequest} in ${weeks} weeks`);
  if ((e.seed ?? 0) > coinCeiling(seconds, kills, spent))
    fail('COIN_IMPLAUSIBLE', `seeded coin ${e.seed} in ${seconds} s`);
  // HARVESTS (M6-02). A plot gives one harvest per crop cycle, and no cycle is shorter than the
  // fastest crop at full rate with fertilizer, so harvests cannot pass the plots times the cycles in
  // the world time the save has lived. No harvest gives more than a giant.
  const harvests = ledger.harvests ?? 0;
  const worldDays = Math.max(elapsed, seconds) / HARVEST_BOUND.realSecondsPerDay;
  const most = TOTAL_PLOTS * (Math.ceil(worldDays / HARVEST_BOUND.fastestDays) + 1);
  if (harvests > most) fail('HARVEST_IMPLAUSIBLE', `${harvests} harvests in ${worldDays} days`);
  const units = sum(ledger.itemsMade.harvest ?? {});
  if (units > harvests * HARVEST_BOUND.perHarvest)
    fail('HARVEST_IMPLAUSIBLE', `${units} crops from ${harvests} harvests`);
  // SHOP SALES (M6-11). Units sold cannot pass what the foot traffic allows in the world hours the
  // save has lived, at the busiest venue mix, and each unit fetches at most the price ceiling.
  const shopUnits = sum(ledger.stallSoldQty ?? {});
  const shopHours = Math.ceil(Math.max(elapsed, seconds) / SHOP_BOUND.realSecondsPerHour) + 1;
  if (shopUnits > shopHours * SHOP_BOUND.perHour)
    fail('SHOP_INCOME', `${shopUnits} units sold in ${shopHours} hours`);
  // CARAVANS (M11-09). Each thing sold fetched at most the best price a town ever gives for it, and what the
  // towns buy in all is held to so much a day for each thing they are short of. An animal that went back with
  // a claim fetches no more than animals cost.
  // Half as much again leaves room for prices to be retuned under a save that sold at the old ones.
  const carted = Object.entries(ledger.carted ?? {}).reduce(
    (n, [i, q]) => n + (q * payMost(i) * 3) / 2,
    0,
  );
  const roads = CARAVAN_TOWNS.length * (CARAVANS.short.material + CARAVANS.short.consumable);
  const bought = roads * CARAVANS.price[1] * (Math.ceil(worldDays) + 1 + CARAVANS.waits);
  if ((e.caravan ?? 0) > Math.min(carted, bought))
    fail('COIN_IMPLAUSIBLE', `caravans ${e.caravan}, goods worth ${carted}, towns buy ${bought}`);
  if ((e.animal ?? 0) > (c.animal ?? 0))
    fail('COIN_IMPLAUSIBLE', `animals back for ${e.animal}, bought for ${c.animal ?? 0}`);
  // POTTED HERBS (M6-13). A pot gives one herb every `potHerbDays` of world time, and a room holds
  // at most `interior.w * interior.h` of them, so no save can have more than that many pots growing.
  const pots = sum(ledger.itemsMade.pot ?? {});
  const potCycles = Math.ceil(worldDays / HOUSING.potHerbDays) + 1;
  if (pots > HOUSING.interior.w * HOUSING.interior.h * potCycles)
    fail('HARVEST_IMPLAUSIBLE', `${pots} potted herbs in ${worldDays} days`);
  // ANIMAL GOODS (M6-03). An animal eats once an in-game day and gives at most one batch and one
  // bond bonus that day, and a pen is cleaned at most once a day. So goods cannot pass two batches a day for
  // every animal the pens hold over the world time the save has lived, the items made by `animal`
  // cannot pass the goods collected, and manure cannot pass the cleanings.
  const penDays = Math.ceil(worldDays) + 1;
  const goods = ledger.animalGoods ?? 0;
  const cleans = ledger.penCleans ?? 0;
  const allPens = TOTAL_PENS;
  if (goods > allPens * HUSBANDRY.perPen * 2 * Math.max(...ANIMALS.map((a) => a.batch)) * penDays)
    fail('ANIMAL_IMPLAUSIBLE', `${goods} animal goods in ${worldDays} days`);
  if (cleans > allPens * penDays)
    fail('ANIMAL_IMPLAUSIBLE', `${cleans} pen cleanings in ${worldDays} days`);
  const made = ledger.itemsMade.animal ?? {};
  const manure = made['item.manure'] ?? 0;
  if (manure > cleans * HUSBANDRY.manurePerClean)
    fail('ANIMAL_IMPLAUSIBLE', `${manure} manure from ${cleans} cleanings`);
  if (sum(made) - manure > goods)
    fail('ANIMAL_IMPLAUSIBLE', `${sum(made) - manure} animal items from ${goods} goods`);
  // ROUTINES (M7-08). The measured rate of an activity cannot pass what a hand can do in a window, nor
  // what the ledger says was done by hand in all; the output cannot pass what the worker time on record
  // could make at the 80% ceiling plus the margin, and no more Routines run than the slots the save has
  // earned.
  const au = v.sim.automation;
  const byHand: Record<string, (subject: string) => number> = {
    gather: () => gathered,
    craft: (id) => ledger.crafts[id] ?? 0,
    farm: () => units,
    pens: () => goods,
    sell: () => shopUnits,
  };
  let best = 0;
  for (const [key, rec] of Object.entries(au.rates)) {
    const family = key.split(':')[0] as string;
    const subject = key.slice(family.length + 1);
    const most = HAND_UNITS_MAX[family];
    if (most === undefined) continue;
    const cap = perKilohour(Math.min(most, byHand[family]?.(subject) ?? most));
    if (rec.rate > cap) fail('ROUTINE_RATE_CEILING', `${key} measured ${rec.rate}, ceiling ${cap}`);
    // A Routine makes `qty` a craft. Before schema 78 a craft also counted as `qty` units of pace, so
    // what one made then is that many times more again.
    const qty = family === 'craft' ? (RECIPES[subject]?.qty ?? 1) : 1;
    best = Math.max(best, perKilohour(most) * qty * qty);
  }
  const routineItems = sum(ledger.itemsMade.routine ?? {});
  const workerHours = au.active / AUTOMATION.hourTicks;
  const allowed =
    (1 + AUTOMATION.integrity.margin) *
      workerHours *
      (best / 1000) *
      (AUTOMATION.expertMaxRate / 100) +
    COUNT_SLACK;
  if (routineItems > allowed)
    fail('ROUTINE_OUTPUT_EXCEEDS', `${routineItems} routine items in ${workerHours} worker hours`);
  // PATROL (M7-06). Its hours on record cannot pass the time the save has lived, its kills cannot
  // pass the fastest zone's rate over those hours, nor any creature's kills on record, and the goods
  // it took cannot pass what those kills drop on average, plus the margin and a few kills' worth.
  const pt = au.patrol;
  const patrolHours = pt.ticks / AUTOMATION.hourTicks;
  const autoKills = sum(pt.autoKills);
  if (pt.ticks / TPS > Math.max(elapsed, seconds) + PLAY_SLACK_SECONDS)
    fail(
      'PATROL_KILLS_EXCEED',
      `${patrolHours.toFixed(1)} Patrol hours in ${Math.round(elapsed)} s`,
    );
  if (
    autoKills >
    (1 + AUTOMATION.integrity.margin) * MAX_KILLS_PER_HOUR * patrolHours + PATROL_SLACK
  )
    fail('PATROL_KILLS_EXCEED', `${autoKills} Patrol kills in ${patrolHours.toFixed(1)} hours`);
  for (const [c, n] of Object.entries(pt.autoKills))
    if (n > (ledger.kills[c] ?? 0))
      fail('PATROL_KILLS_EXCEED', `${c}: ${n} Patrol kills of ${ledger.kills[c] ?? 0}`);
  const patrolGoods = sum(ledger.itemsMade.patrol ?? {});
  const expected = Object.entries(pt.autoKills).reduce((n, [c, k]) => n + k * goodsPerKill(c), 0);
  if (patrolGoods > (1 + AUTOMATION.integrity.margin) * expected + PATROL_SLACK)
    fail('PATROL_LOOT_EXCEEDS', `${patrolGoods} Patrol goods from ${autoKills} kills`);
  const running = au.routines.filter((r) => r.activity !== 'sell').length;
  if (running > workerSlots(v.sim, v.who))
    fail('ROUTINE_WORKERS', `${running} Routines on ${workerSlots(v.sim, v.who)} slots`);
  return out;
}
