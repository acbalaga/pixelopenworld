/**
 * The house pricing report (POW-M6-13). How long does it take to reach Renown 20 in Dawnmeadow, how
 * much coin is held by then, and when can a player pay `HOUSING.price`? Three play mixes.
 *
 * Renown comes from the real request table: the best Renown per minute first (the ledger's own
 * `estMinutes`), then Rank 15 Trials at `perTrial` Renown each. Coin comes from the measured loops in
 * `reports/sim-bot.md` (coin per hour by activity, made by `npm run sim-bot`), and from the coin the
 * requests pay. The mixes share a day among the activities. Spending is modeled as a share of every
 * coin earned (gear, food, leases, furniture) because nobody keeps a purse for 20 hours.
 *
 * Run: `tsx tools/endurance-bot/housing.ts` writes `reports/housing-pricing.md`.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { HOUSING } from '../../src/content/balance/housing';
import { REQUEST_BALANCE as RB } from '../../src/content/balance/requests';
import { REQUESTS } from '../../tests/support/content';

/** Coin per hour by activity, measured by the sim bot (`reports/sim-bot.md`, Coin per hour). */
const COIN_PER_HOUR = { fight: 801, gather: 224, craft: 225, fish: 220 } as const;
/** Minutes a Rank 15 Trial takes, from the pacing ledger (195 minutes over 32 Trials). */
const TRIAL_MINUTES = 195 / 32;

export interface Mix {
  id: string;
  label: string;
  /** Share of play time spent on requests and Trials (the Renown work). The rest earns coin. */
  renownShare: number;
  /** How the rest is split among the coin activities. Shares sum to 1. */
  coin: Readonly<Record<keyof typeof COIN_PER_HOUR, number>>;
}

export const MIXES: readonly Mix[] = [
  {
    id: 'quest-first',
    label: 'Quest-first: requests and Trials whenever one is open, fights for the rest',
    renownShare: 0.7,
    coin: { fight: 0.8, gather: 0.1, craft: 0.05, fish: 0.05 },
  },
  {
    id: 'mixed',
    label: 'Mixed: a bit of everything, the way most players spend a week',
    renownShare: 0.35,
    coin: { fight: 0.4, gather: 0.25, craft: 0.2, fish: 0.15 },
  },
  {
    id: 'trader',
    label: 'Trader: gather, craft and sell, a request only now and then',
    renownShare: 0.1,
    coin: { fight: 0.1, gather: 0.35, craft: 0.35, fish: 0.2 },
  },
];

/** Renown work as a list of (minutes, renown, coin), best Renown per minute first. */
function renownWork(): { minutes: number; renown: number; coin: number }[] {
  const out = Object.values(REQUESTS)
    .filter((q) => q.region === RB.homeRegion && q.reward.renown > 0)
    .map((q) => ({ minutes: q.estMinutes, renown: q.reward.renown, coin: q.reward.coin }));
  out.sort((a, b) => b.renown / b.minutes - a.renown / a.minutes);
  // Trials add Renown too, at their own pace. They come after the best requests.
  for (let i = 0; i < 32; i++)
    out.push({ minutes: TRIAL_MINUTES, renown: RB.renown.perTrial, coin: 0 });
  return out;
}

export interface Row {
  mix: Mix;
  hoursRenown: number;
  coinAtRenown: number;
  hoursPay: number;
  hoursPaySpent: number;
}

/** Spending is this share of coin earned in the "spends" column. */
export const SPEND = 0.4;

export function run(mix: Mix): Row {
  const work = renownWork();
  const perHourCoin = Object.entries(mix.coin).reduce(
    (n, [k, share]) => n + share * COIN_PER_HOUR[k as keyof typeof COIN_PER_HOUR],
    0,
  );
  // Renown work takes `renownShare` of each hour, so each hour of play does renownShare hours of it.
  let renown = 0;
  let workMin = 0;
  let workCoin = 0;
  for (const w of work) {
    if (renown >= HOUSING.renown) break;
    renown += w.renown;
    workMin += w.minutes;
    workCoin += w.coin;
  }
  const hoursRenown = workMin / 60 / mix.renownShare;
  // Until Renown 20 the player spends `renownShare` of each hour on Renown work and earns coin the
  // rest of the time. After it, every hour earns coin at the full rate of the mix.
  const rate = perHourCoin * (1 - mix.renownShare);
  const coinAtRenown = workCoin + rate * hoursRenown;
  const find = (spend: number): number => {
    const need = HOUSING.price / (1 - spend);
    if (coinAtRenown >= need) return (need - workCoin) / rate;
    return hoursRenown + (need - coinAtRenown) / perHourCoin;
  };
  return { mix, hoursRenown, coinAtRenown, hoursPay: find(0), hoursPaySpent: find(SPEND) };
}

/**
 * The hour a player can pay for the house when their coin rate and spend share are measured, not
 * modeled (POW-M6-39). Coin is gated by `HOUSING.price / (1 - spend) / coinPerHour`; Renown by the
 * mixed play style's hour at Renown 20 (the report cannot see Renown work in a coin ledger).
 */
export function measuredPayHour(
  coinPerHour: number,
  spend: number,
): { coinHour: number; renownHour: number; payHour: number } {
  const mixed = run(MIXES.find((m) => m.id === 'mixed')!);
  const coinHour = HOUSING.price / (1 - spend) / coinPerHour;
  return {
    coinHour,
    renownHour: mixed.hoursRenown,
    payHour: Math.max(coinHour, mixed.hoursRenown),
  };
}

function main(): void {
  const f = (n: number, d = 1): string => n.toFixed(d);
  const rows = MIXES.map(run);
  const lines: string[] = [
    '# House pricing report',
    '',
    'Made by `tsx tools/endurance-bot/housing.ts` (POW-M6-13). Do not edit by hand. It is a model, not a playtest: Renown comes from the real request table, coin from the loops the sim bot measured (`reports/sim-bot.md`), and the three mixes are stated play styles.',
    '',
    `The house costs **${HOUSING.price.toLocaleString('en')} coin** and **Renown ${HOUSING.renown}** in ${HOUSING.region}. \`HOUSING.price\` is pinned by a test.`,
    '',
    '## Inputs',
    '',
    `- Coin per hour, measured: fight ${COIN_PER_HOUR.fight}, gather ${COIN_PER_HOUR.gather}, craft ${COIN_PER_HOUR.craft}, fish ${COIN_PER_HOUR.fish}.`,
    `- Renown work: the ${renownWork().length - 32} requests of Dawnmeadow that pay Renown, best Renown per minute first, then Rank 15 Trials at ${RB.renown.perTrial} each (${f(TRIAL_MINUTES)} min each).`,
    `- "With spending" assumes ${SPEND * 100}% of all coin earned goes on gear, food, leases and furniture before the player saves for the house.`,
    '',
    '## Results',
    '',
    '| Mix | Hour at Renown 20 | Coin held then | Hour the player can pay (no spending) | Hour the player can pay (with spending) |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| ${r.mix.id} | ${f(r.hoursRenown)} | ${Math.round(r.coinAtRenown).toLocaleString('en')} | ${f(r.hoursPay)} | ${f(r.hoursPaySpent)} |`,
    ),
    '',
    ...MIXES.map(
      (m) =>
        `- **${m.id}**: ${m.label}. ${Math.round(m.renownShare * 100)}% of time on Renown work.`,
    ),
    '',
  ];
  const mixed = rows.find((r) => r.mix.id === 'mixed')!;
  // The price at which the mixed player, with spending, pays on hour 30.
  const mixedRate = Object.entries(mixed.mix.coin).reduce(
    (n, [k, share]) => n + share * COIN_PER_HOUR[k as keyof typeof COIN_PER_HOUR],
    0,
  );
  const priceAt30 =
    Math.round(((mixed.coinAtRenown + (30 - mixed.hoursRenown) * mixedRate) * (1 - SPEND)) / 100) *
    100;
  lines.push('## Verdict', '');
  if (mixed.hoursPay > 30 || mixed.hoursPaySpent > 30)
    lines.push(
      `**Design Query.** The mixed player can pay on hour ${f(mixed.hoursPay)} if they spend nothing, but on hour ${f(mixed.hoursPaySpent)} if ${SPEND * 100}% of their coin goes on gear, food and leases, which is past the 30 hour line in the ticket. Renown is not the gate: it comes by hour ${f(mixed.hoursRenown)}. Coin is.`,
      '',
      `Options: keep ${HOUSING.price.toLocaleString('en')} and accept a goal of about ${f(mixed.hoursPaySpent, 0)} hours for a mixed player (the house is a late purchase and the price is a statement of that); lower the price to about ${priceAt30.toLocaleString('en')} to land the mixed player on hour 30 with spending; or keep the price and add a coin source. Recommendation: keep ${HOUSING.price.toLocaleString('en')} until an owner playtest says the goal feels far, because the model is generous (it counts every hour as earning at the sim bot's rate, with no travel or waiting) and the test pins the price so a change is a planning decision.`,
    );
  else
    lines.push(
      `The mixed player can pay by hour ${f(mixed.hoursPay)} (hour ${f(mixed.hoursPaySpent)} with spending), inside the 30 hour line in the ticket. No Design Query is needed.`,
    );
  lines.push('');
  const text = lines.join('\n');
  if (process.argv.includes('--no-write')) console.log(text);
  else writeFileSync(join('reports', 'housing-pricing.md'), text);
  console.log(
    rows
      .map(
        (r) =>
          `${r.mix.id}: renown ${f(r.hoursRenown)}h, coin ${Math.round(r.coinAtRenown)}, pay ${f(r.hoursPay)}h / ${f(r.hoursPaySpent)}h`,
      )
      .join('\n'),
  );
}

// Run the report only when this file is the entry point, so the spend report can import the model.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href)
  main();
