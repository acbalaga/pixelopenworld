/**
 * Automation against play by hand (POW-M7-17, `npm run automation-report`). Writes
 * `reports/automation-vs-manual.md` from the reports already kept:
 *
 * - Routines: `reports/manual-rates.json` (the M7-13 bot by hand), each loop at each tier. Online a
 *   Routine makes the tier's share of the manual units (Expert up to `expertMaxRate` with worker
 *   upgrades) and pays the tier's XP share on each unit; offline it runs at the worker's efficiency.
 *   Coin is net of inputs.
 * - Patrol: `reports/patrol-rates.json` for each Dawnmeadow zone. By hand is the scripted fight-sim
 *   policy at the zone's par rank with the same `walkSeconds`, every drop at the shop's sell price
 *   and the XP it was paid. Patrol rolls common drops only and pays no XP; offline it runs at
 *   `patrol.offlinePermille`.
 *
 *   --seeds N    fights per build and creature for the by-hand times (default 3)
 *   --check      exit 1 when any automation row is not below by hand
 *   --no-write   print only
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { AUTOMATION, WORKERS } from '../../src/content/balance/automation';
import { SHOP_BALANCE } from '../../src/content/balance/shop';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import {
  commonDrops,
  killMix,
  killsPerHour,
  PATROL_ZONES,
} from '../../src/content/automation/patrol';
import { CREATURES } from '../../tests/support/content';
import type { DropDef } from '../../src/content/creatures/types';
import { ITEMS } from '../../src/content/items';
import { BUILDS } from '../fight-sim/builds';
import { caravanRoutes } from './caravans';
import { fight, MAX_SECONDS, runScript } from '../fight-sim/harness';
import { STEP_OF } from '../fight-sim/targets';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const SEEDS = Number(arg('--seeds') ?? 3);
const OUT = 'reports/automation-vs-manual.md';
const COIN = 'item.coin';

interface Point {
  coinPerHour: number;
  inputCoinPerHour: number;
  xpPerHour: number;
}
interface ManualRates {
  loops: Record<string, { activity: string; skill: string; points: Record<string, Point> }>;
}
interface PatrolRates {
  walkSeconds: Record<string, number>;
}

const manual = JSON.parse(readFileSync('reports/manual-rates.json', 'utf8')) as ManualRates;
const patrolRates = JSON.parse(readFileSync('reports/patrol-rates.json', 'utf8')) as PatrolRates;

const r0 = (n: number): string => String(Math.round(n));
const pct = (a: number, b: number): string => (b <= 0 ? 'n/a' : `${Math.round((a / b) * 100)}%`);

/** One row: by hand against online and offline automation, coin and XP an hour. */
interface Row {
  name: string;
  tier: string;
  hand: { coin: number; xp: number };
  online: { coin: number; xp: number };
  offline: { coin: number; xp: number };
}
/** Automation is below by hand when it pays less coin, and less XP where the hand earns any. */
const below = (r: Row): boolean =>
  [r.online, r.offline].every((a) => a.coin < r.hand.coin || (a.coin === 0 && r.hand.coin === 0)) &&
  [r.online, r.offline].every((a) => a.xp < r.hand.xp || (a.xp === 0 && r.hand.xp === 0));

// Routines. The tiers, and Expert with both worker upgrades (the most a Routine can reach).
const EFF = WORKERS.upgrade.efficiency;
const tiers = [
  {
    name: 'Apprentice',
    points: '15',
    rate: AUTOMATION.tiers[0]!.rate,
    xp: AUTOMATION.tiers[0]!.xp,
    eff: EFF[0]!,
  },
  {
    name: 'Journeyman',
    points: '30',
    rate: AUTOMATION.tiers[1]!.rate,
    xp: AUTOMATION.tiers[1]!.xp,
    eff: EFF[0]!,
  },
  {
    name: 'Expert',
    points: '30',
    rate: AUTOMATION.tiers[2]!.rate,
    xp: AUTOMATION.tiers[2]!.xp,
    eff: EFF[0]!,
  },
  {
    name: 'Expert, upgraded',
    points: '30',
    rate: AUTOMATION.expertMaxRate,
    xp: AUTOMATION.tiers[2]!.xp,
    eff: EFF[EFF.length - 1]!,
  },
];
const routineRows: Row[] = [];
for (const [loop, def] of Object.entries(manual.loops)) {
  for (const t of tiers) {
    const p = def.points[t.points];
    if (!p) continue;
    const net = p.coinPerHour - p.inputCoinPerHour;
    const online = { coin: (net * t.rate) / 100, xp: (p.xpPerHour * t.rate * t.xp) / 10_000 };
    routineRows.push({
      name: loop,
      tier: t.name,
      hand: { coin: net, xp: p.xpPerHour },
      online,
      offline: { coin: (online.coin * t.eff) / 1000, xp: (online.xp * t.eff) / 1000 },
    });
  }
}

// Patrol. Expected coin of one kill, every listed drop or only the common ones.
const sell = SHOP_BALANCE.sellPct / 100;
const dropCoin = (drops: readonly DropDef[]): number =>
  drops.reduce((n, d) => {
    const qty = (d.chance / 100) * ((d.min + d.max) / 2);
    return n + qty * (d.item === COIN ? 1 : Math.floor((ITEMS[d.item]?.value ?? 0) * sell));
  }, 0);

/** The scripted policy's median time to kill and mean XP paid, over every build at par. */
const handCache: Record<string, { ttk: number; xp: number }> = {};
function byHand(creature: string, tier: 1 | 2): { ttk: number; xp: number } {
  const key = `${creature}:${tier}`;
  if (handCache[key]) return handCache[key];
  const rank = SKILLS_BALANCE.challenge.parRank[tier] as number;
  const ttks: number[] = [];
  let xp = 0;
  let n = 0;
  for (const b of BUILDS)
    for (let i = 1; i <= SEEDS; i++) {
      const step = STEP_OF[creature];
      const r = fight(b, tier, rank, creature, i, 1, 'engaged', step);
      ttks.push(r.ttk ?? MAX_SECONDS);
      // The same fight, then a second of the creature: the second's XP has no first-time bonus.
      const enc = { creature, count: 1, ...(step ? { step } : {}) };
      const two = runScript({
        build: b,
        tier,
        rank,
        seed: i,
        start: 'engaged',
        encounters: [enc, enc],
      });
      if (two.won === 2) {
        xp += two.xp - r.xp;
        n++;
      }
    }
  ttks.sort((a, b) => a - b);
  return (handCache[key] = {
    ttk: ttks[Math.floor(ttks.length / 2)] ?? MAX_SECONDS,
    xp: n === 0 ? 0 : xp / n,
  });
}

const patrolRows: Row[] = [];
const patrolDetail: string[] = [];
for (const [id, zone] of Object.entries(PATROL_ZONES)) {
  const rate = killsPerHour(id);
  if (rate <= 0) continue;
  const tier = (zone.tier >= 2 ? 2 : 1) as 1 | 2;
  const walk = patrolRates.walkSeconds[id] ?? AUTOMATION.patrol.walkSeconds;
  let ttk = 0;
  let xp = 0;
  let coin = 0;
  // The same creatures Patrol met: by hand fights whatever is near, as Patrol does.
  const mix = killMix(id);
  for (const [c, w] of Object.entries(mix)) {
    const h = byHand(c, tier);
    ttk += w * h.ttk;
    xp += w * h.xp;
    coin += w * dropCoin(CREATURES[c]?.drops ?? []);
  }
  const handKills = 3600 / (ttk + walk);
  let common = 0;
  for (const [c, w] of Object.entries(mix)) common += w * dropCoin(commonDrops(c));
  const online = { coin: rate * common, xp: 0 };
  const off = AUTOMATION.patrol.offlinePermille / 1000;
  patrolRows.push({
    name: id,
    tier: `region tier ${zone.tier}`,
    hand: { coin: handKills * coin, xp: handKills * xp },
    online,
    offline: { coin: online.coin * off, xp: 0 },
  });
  patrolDetail.push(
    `| ${id} | ${ttk.toFixed(1)} | ${walk} | ${r0(handKills)} | ${r0(rate)} | ${coin.toFixed(1)} | ${common.toFixed(1)} |`,
  );
}

const table = (rows: Row[]): string =>
  [
    '| Activity | Tier | By hand coin | By hand XP | Online coin | Online XP | Offline coin | Offline XP | Online coin of by hand | Below |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| ${r.name} | ${r.tier} | ${r0(r.hand.coin)} | ${r0(r.hand.xp)} | ${r0(r.online.coin)} | ${r0(r.online.xp)} | ${r0(r.offline.coin)} | ${r0(r.offline.xp)} | ${pct(r.online.coin, r.hand.coin)} | ${below(r) ? 'yes' : 'NO'} |`,
    ),
  ].join('\n');

// Caravans (POW-M11-09): the best and the middle road, against selling by hand at the stall. A caravan runs
// at the same pace whether anybody plays.
const roads = caravanRoutes().sort((a, b) => b.coin - a.coin);
const byStall = manual.loops.stall!.points['30']!.coinPerHour;
const caravanRows: Row[] = [
  ['the best road', roads[0]!] as const,
  ['the middle road', roads[Math.floor(roads.length / 2)]!] as const,
].map(([tier, r]) => ({
  name: `caravan, ${r.from} to ${r.to}`,
  tier,
  hand: { coin: byStall, xp: 0 },
  online: { coin: r.coin, xp: 0 },
  offline: { coin: r.coin, xp: 0 },
}));

const all = [...routineRows, ...patrolRows, ...caravanRows];
const failing = all.filter((r) => !below(r));
const md = `# Automation against play by hand (POW-M7-17)

Written by \`npm run automation-report\`. Do not edit by hand. Every figure is per real hour.

**Verdict:** ${failing.length === 0 ? `automation is below play by hand in all ${all.length} rows, Patrol included.` : `${failing.length} of ${all.length} rows are NOT below play by hand: ${failing.map((r) => `${r.name} (${r.tier})`).join(', ')}.`}

## Routines

From \`reports/manual-rates.json\` (the M7-13 bot by hand). Coin is net of inputs, at the shop's sell price. Online a Routine makes the tier's share of the manual units and pays its XP share on each unit; offline it runs at the worker's efficiency (${EFF[0]} per mille, ${EFF[EFF.length - 1]} with both upgrades). Expert rows use the 30 point manual rate. "Expert, upgraded" is the most a Routine can reach: ${AUTOMATION.expertMaxRate}% with both worker upgrades.

${table(routineRows)}

## Patrol

From \`reports/patrol-rates.json\`. By hand is the scripted fight-sim policy at the zone's par rank (${SEEDS} fights per build and creature), over the creatures Patrol met there (its kill mix: by hand fights whatever is near, as Patrol does), with the same walk seconds as Patrol, every drop at the shop's sell price (coin at face) and the skill XP a kill paid once the creature's first-time bonus is spent. Patrol kills at its measured rate, rolls only drops of ${AUTOMATION.patrol.commonChancePct}% or more over its kill mix, and pays no XP. Offline Patrol runs at ${AUTOMATION.patrol.offlinePermille} per mille.

${table(patrolRows)}

| Zone | By hand time to kill (s) | Walk (s) | By hand kills an hour | Patrol kills an hour | Coin a kill by hand | Coin a Patrol kill |
| --- | --- | --- | --- | --- | --- | --- |
${patrolDetail.join('\n')}

## Caravans

Every road between two towns, run for four seasons (28 in-game days) from a store that always holds what the town is short of, and net of the hand's wage. By hand is the stall, the best way to sell goods by hand. Both are the coin for goods already made or gathered, so neither counts the work of making them. A caravan keeps the same pace away as at play, within the offline limit, and pays no XP.

${table(caravanRows)}

The ${roads.length} roads pay from ${r0(roads[roads.length - 1]!.coin)} to ${r0(roads[0]!.coin)} coin an hour.
`;

if (!process.argv.includes('--no-write')) writeFileSync(OUT, md);
console.log(md);
if (process.argv.includes('--check') && failing.length > 0) process.exit(1);
