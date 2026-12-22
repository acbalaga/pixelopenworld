/**
 * Sim bot (POW-M3-12, `npm run sim-bot`). Plays the real sim headless with four v1 policies
 * (gather, fight, craft, request) and reports XP per hour per skill, coin per hour per activity,
 * and the time each of the three loops takes to bring its skill to rank 15. It autosaves every
 * sim minute, loads every snapshot back through the integrity validator, and writes the sequence
 * of save summaries. Any flagged snapshot fails the run.
 *
 *   --minutes N   sim minutes of the reporting window (default 60)
 *   --cap N       the most sim minutes a loop may run to reach rank 15 (default 600)
 *   --check       exit 1 when a number is past `tools/balance-thresholds.json`
 *   --out PATH    where to write the report (default reports/sim-bot.md)
 *   --no-write    print only
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Run, TPS } from '../../tests/support/bots';
import { SKILLS } from '../../src/content/skills';
import { pendingTrial, xpToNext } from '../../src/sim/skills';
import { POLICIES, type Policy } from './policies';
import { ALL_LOOPS, POINTS, measureLoop, type Measure } from './rates';
import { AUTOMATION_SHARES } from './rateShares';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const MINUTES = Number(arg('--minutes') ?? 60);
const CAP = Number(arg('--cap') ?? 600);
const OUT = arg('--out') ?? 'reports/sim-bot.md';

interface Thresholds {
  simBot: {
    timeTo15: [number, number];
    /** The band for the gathering and crafting loops, which are meant to be slower than combat. */
    timeTo15Slow: [number, number];
    /** Per policy: the XP per hour of its skill, and coin per hour, as [min, max]. */
    xpPerHour: Record<string, [number, number]>;
    coinPerHour: Record<string, [number, number]>;
    maxFlags: number;
    maxDeaths: Record<string, number>;
  };
}
const thresholds = JSON.parse(readFileSync('tools/balance-thresholds.json', 'utf8')) as Thresholds;

/** The skill is at 14 points with a full bar: the next point waits on a Trial (design/03). */
function atThreshold(run: Run, skill: string): boolean {
  const sk = run.s.entities.comps.skills[run.me]!;
  return (
    (sk.points[skill] ?? 0) === 14 &&
    pendingTrial(sk, skill) === 15 &&
    (sk.xp[skill] ?? 0) >= xpToNext(14)
  );
}

interface Result {
  policy: Policy;
  minutes: number;
  xpPerHour: Record<string, number>;
  coinPerHour: number;
  coinBySource: Record<string, number>;
  deaths: number;
  requestsDone: number;
  to15: number | null;
  snapshots: number;
  flags: string[];
  summaries: { minute: number; summary: unknown }[];
}

async function play(policy: Policy): Promise<Result> {
  const run = new Run(policy.seed);
  policy.setup?.(run);
  let n = 0;
  let snapped = false;
  let xp: Record<string, number> = {};
  let coin: Record<string, number> = {};
  let deaths = 0;
  let wasDead = false;
  /** Coin held plus coin spent when the window closes, less coin dropped on a death and picked up. */
  let made = 0;
  const madeSoFar = (): number => {
    const { coinSpent, coinEarned } = run.s.ledger;
    const spent = Object.values(coinSpent).reduce((a, b) => a + b, 0);
    return run.s.entities.comps.avatar[run.me]!.coin + spent - (coinEarned.echo ?? 0);
  };
  let reached: number | null = null;
  const summaries: Result['summaries'] = [];
  const flags: string[] = [];
  let seen = 0;
  while (run.ticks < CAP * 60 * TPS) {
    policy.step(run, n++);
    if (run.dead && !wasDead) deaths++;
    wasDead = run.dead;
    await run.autosave();
    for (; seen < run.snapshots.length; seen++) {
      const snap = run.snapshots[seen]!;
      const t = snap.loaded.plain.trust;
      if (t.state !== 'intact')
        flags.push(`minute ${(snap.tick / TPS / 60).toFixed(0)}: ${t.reasons.join(', ')}`);
      summaries.push({
        minute: Math.round(snap.tick / TPS / 60),
        summary: snap.loaded.plain.summary,
      });
    }
    const minutes = run.ticks / (60 * TPS);
    if (!snapped && minutes >= MINUTES) {
      xp = { ...run.s.ledger.xpEarned };
      coin = { ...run.s.ledger.coinEarned };
      made = madeSoFar();
      snapped = true;
    }
    if (policy.skill && reached === null && atThreshold(run, policy.skill)) reached = minutes;
    if (snapped && (!policy.skill || reached !== null)) break;
  }
  if (!snapped) {
    xp = { ...run.s.ledger.xpEarned };
    coin = { ...run.s.ledger.coinEarned };
    made = madeSoFar();
  }
  const hours = Math.min(MINUTES, run.ticks / (60 * TPS)) / 60;
  const per = (v: number): number => Math.round(v / hours);
  const j = run.s.entities.comps.journal[run.me]!;
  return {
    policy,
    minutes: MINUTES,
    xpPerHour: Object.fromEntries(Object.entries(xp).map(([k, v]) => [k, per(v)])),
    coinPerHour: per(made),
    coinBySource: Object.fromEntries(Object.entries(coin).map(([k, v]) => [k, per(v)])),
    deaths,
    requestsDone: Object.values(j.requests).filter((r) => r.state === 'done').length,
    to15: reached,
    snapshots: run.snapshots.length,
    flags,
    summaries,
  };
}

const only = arg('--policy');
const results: Result[] = [];
for (const p of POLICIES) if (!only || p.id === only) results.push(await play(p));

// ---- Manual rates (POW-M7-13) ----
const rates: Measure[] = [];
if (!only || only === 'rates')
  for (const loop of ALL_LOOPS) for (const pts of POINTS) rates.push(await measureLoop(loop, pts));
const rateFlags = rates.flatMap((r) => r.failures);
const rateBreaches: string[] = [];
for (const loop of ALL_LOOPS) {
  const a = rates.find((r) => r.loop === loop.id && r.points === 15);
  const b = rates.find((r) => r.loop === loop.id && r.points === 30);
  if (a && b && b.unitsPerHour + 1e-9 < a.unitsPerHour)
    rateBreaches.push(
      `${loop.id}: ${b.unitsPerHour.toFixed(1)} units per hour at 30 points is below ${a.unitsPerHour.toFixed(1)} at 15`,
    );
}
const f1 = (v: number): string => (Math.round(v * 10) / 10).toString();
const share = AUTOMATION_SHARES;
const rateRows = rates.map((r) => {
  const d = share.map(
    (p) => `${f1((r.unitsPerHour * p) / 100)} / ${Math.round((r.coinPerHour * p) / 100)}`,
  );
  return `| ${r.loop} | ${r.points} | ${f1(r.unitsPerHour)} | ${Math.round(r.activeShare * 100)}% | ${Math.round(r.coinPerHour)} | ${Math.round(r.spentPerHour)} | ${d.join(' | ')} |`;
});
const DAY_HOURS = 0.8;
const WAGE = 20;
const wageRows = ALL_LOOPS.flatMap((l) => {
  const r = rates.find((x) => x.loop === l.id && x.points === 15);
  if (!r) return [];
  const perDay = (r.coinPerHour * share[0]! * DAY_HOURS) / 100;
  const net = ((r.coinPerHour - r.spentPerHour) * share[0]! * DAY_HOURS) / 100;
  return [
    `| ${l.id} | ${Math.round(perDay)} | ${Math.round(net)} | ${WAGE} | ${perDay >= WAGE ? 'yes' : 'NO'} |`,
  ];
});
const ratesMd = rates.length
  ? `
## Manual rates (POW-M7-13)

Made by the rate runner in \`tools/sim-bot/rates.ts\`. Each loop runs for one real hour (the farm and the pens for three in-game days, the stall for one) at 15 and at 30 skill points, with the Trial flags set up to that rank so XP never carries it past. The bot never misses and takes every sweet spot. Walking is a fixed ${45} active ticks per action. Coin is the output at Brin's sell price (50% of value); his purse caps what he pays in one visit, so the bot values the stack and drops it. For the stall, coin is what the stall paid. Input cost is what the inputs would have sold for (or what they cost to buy). Routine values are units per hour / coin per hour at ${share.join('%, ')}%.

| Loop | Points | Units per hour | Active share | Coin per hour | Input cost per hour | Routine ${share[0]}% | Routine ${share[1]}% | Routine ${share[2]}% |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rateRows.join('\n')}

### Wage check

Coin per in-game day (0.8 real hours) of an Apprentice Routine (${share[0]}%, online, from the 15 point rate) against the starting hand's wage of ${WAGE}. "Net" takes off the input cost. A NO is a Design Query for the planning agent, not tuning.

| Loop | Routine coin per day | Net of inputs | Wage | Covers the wage |
| --- | --- | --- | --- | --- |
${wageRows.join('\n')}
`
  : '';

const name = (id: string): string => SKILLS[id]?.name ?? id;
const th = thresholds.simBot;
const bandOf = (p: Policy): [number, number] => (p.pace === 'slow' ? th.timeTo15Slow : th.timeTo15);
const xpRows = results.flatMap((r) =>
  Object.entries(r.xpPerHour)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([skill, v]) => `| ${r.policy.id} | ${name(skill)} | ${v} |`),
);
const coinRows = results.map(
  (r) =>
    `| ${r.policy.id} | ${r.coinPerHour} | ${
      Object.entries(r.coinBySource)
        .map(([k, v]) => `${k} ${v}`)
        .join(', ') || 'none'
    } | ${r.deaths} | ${r.requestsDone} |`,
);
const timeRows = results
  .filter((r) => r.policy.skill)
  .map((r) => {
    const [lo, hi] = bandOf(r.policy);
    const t = r.to15;
    return `| ${r.policy.label} | ${name(r.policy.skill as string)} | ${
      t === null ? `not in ${CAP}` : t.toFixed(1)
    } | ${lo} to ${hi} | ${t !== null && t >= lo && t <= hi ? 'yes' : 'NO'} |`;
  });
const flagged = [
  ...results.flatMap((r) => r.flags.map((f) => `${r.policy.id} ${f}`)),
  ...rateFlags,
];

const md = `# Sim bot report

Made by \`npm run sim-bot\` (POW-M3-12). Do not edit by hand. Four v1 policies drive the real sim in the slice's own supply (three herb patches, two berry bushes, a camp pot, a shopkeeper, the guard). Each reports over ${MINUTES} sim minutes. The bots take every sweet spot and never miss, so these are a fast player's numbers. Every minute the bot saves, and every snapshot is loaded back through the integrity validator.

- Policies: ${results.map((r) => `**${r.policy.id}** (${r.policy.label})`).join('; ')}.
- Snapshots validated: ${results.reduce((n, r) => n + r.snapshots, 0)}. Flagged: **${flagged.length}**.${flagged.length ? '\n' + flagged.map((f) => `  - ${f}`).join('\n') : ''}

## Time to rank 15

"Time to 15" is when the skill has 14 points and a full bar: the next point waits on a Trial (design/03). The target is derived from the curve: \`4 h * xpTo(15) / xpTo(50)\`, about 27 minutes. The band is ${th.timeTo15[0]} to ${th.timeTo15[1]} minutes (M3-02) for combat. Foraging and Cooking are slower on purpose, ${th.timeTo15Slow[0]} to ${th.timeTo15Slow[1]} minutes: on the first map they are paced by how fast the nodes come back, and the slow pace pays in kind (a large first-time bonus for every new herb and dish, and a sale price for what is made).

| Loop | Skill | Minutes to 15 | Band | In band |
| --- | --- | --- | --- | --- |
${timeRows.join('\n')}

## XP per hour, top four skills of each policy

| Policy | Skill | XP per hour |
| --- | --- | --- |
${xpRows.join('\n')}

## Coin per hour, by activity

Coin per hour is the coin held at the end plus the coin spent, over the window. By source is coin earned.

| Policy | Coin per hour | By source | Deaths | Requests done |
| --- | --- | --- | --- | --- |
${coinRows.join('\n')}

${ratesMd}
## Save summaries

The summary of every snapshot is in \`reports/sim-bot-summaries.json\` (one per sim minute, per policy).
`;

if (!process.argv.includes('--no-write')) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, md);
  writeFileSync(
    OUT.replace(/sim-bot\.md$/, 'sim-bot-summaries.json'),
    JSON.stringify(Object.fromEntries(results.map((r) => [r.policy.id, r.summaries])), null, 1) +
      '\n',
  );
}
if (rates.length && !process.argv.includes('--no-write')) {
  const loops: Record<string, unknown> = {};
  for (const l of ALL_LOOPS) {
    const at = (pts: number): Measure | undefined =>
      rates.find((r) => r.loop === l.id && r.points === pts);
    loops[l.id] = {
      activity: l.activity,
      skill: l.skill,
      points: Object.fromEntries(
        POINTS.map((p) => {
          const r = at(p)!;
          return [
            p,
            {
              unitsPerHour: +r.unitsPerHour.toFixed(2),
              activeShare: +r.activeShare.toFixed(3),
              coinPerHour: +r.coinPerHour.toFixed(1),
              inputCoinPerHour: +r.spentPerHour.toFixed(1),
              xpPerHour: +r.xpPerHour.toFixed(1),
              routineUnitsPerHour: Object.fromEntries(
                share.map((s) => [s, +((r.unitsPerHour * s) / 100).toFixed(2)]),
              ),
              routineCoinPerHour: Object.fromEntries(
                share.map((s) => [s, +((r.coinPerHour * s) / 100).toFixed(1)]),
              ),
            },
          ];
        }),
      ),
    };
  }
  writeFileSync(
    OUT.replace(/sim-bot\.md$/, 'manual-rates.json'),
    JSON.stringify({ shares: share, wage: WAGE, dayHours: DAY_HOURS, loops }, null, 1) + '\n',
  );
}
console.log(md);

const bad: string[] = [...rateBreaches];
if (flagged.length > th.maxFlags)
  bad.push(`${flagged.length} snapshots were flagged by the validator`);
if (process.argv.includes('--check')) {
  for (const r of results) {
    const [blo, bhi] = bandOf(r.policy);
    if (r.policy.skill && (r.to15 === null || r.to15 < blo || r.to15 > bhi))
      bad.push(
        `${r.policy.id}: time to 15 is ${r.to15?.toFixed(1) ?? 'never'}, outside ${blo} to ${bhi}`,
      );
    const [cl, ch] = th.coinPerHour[r.policy.id] ?? [0, Infinity];
    if (r.coinPerHour < cl || r.coinPerHour > ch)
      bad.push(`${r.policy.id}: coin per hour ${r.coinPerHour} outside ${cl} to ${ch}`);
    const xr = th.xpPerHour[r.policy.id];
    const top = Math.max(0, ...Object.values(r.xpPerHour));
    if (xr && (top < xr[0] || top > xr[1]))
      bad.push(`${r.policy.id}: top XP per hour ${top} outside ${xr.join(' to ')}`);
    if (r.deaths > (th.maxDeaths[r.policy.id] ?? 0))
      bad.push(`${r.policy.id}: ${r.deaths} deaths, limit ${th.maxDeaths[r.policy.id] ?? 0}`);
  }
}
if (bad.length > 0) {
  console.error(`sim-bot: FAILED\n- ${bad.join('\n- ')}`);
  process.exit(1);
}
if (process.argv.includes('--check')) console.log('sim-bot: within thresholds');
