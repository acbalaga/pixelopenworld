/**
 * The M6 spend report (POW-M6-39). Reads an exported `.powsave` through the game's own import and
 * verify path (`planImport`), takes the coin ledger, and answers the house question (D33): with the
 * spend share this player actually showed, when could they pay `HOUSING.price`?
 *
 * Read only. No decode code lives here, and nothing from the seal reaches the output: the report is
 * built from ledger numbers and integrity reason codes alone.
 */
import { HOUSING } from '../../src/content/balance/housing';
import { ImportError, planImport } from '../../src/save/exportImport';
import type { SealSource } from '../../src/save/seal/source';
import type { Ledger } from '../../src/sim/ledger';
import { measuredPayHour, SPEND } from '../endurance-bot/housing';

export type SpendResult =
  | {
      status: 'ok';
      playSeconds: number;
      earned: Record<string, number>;
      spent: Record<string, number>;
      earnedTotal: number;
      spentTotal: number;
      /** Spent over earned, 0 to 1. */
      share: number;
      coinPerHour: number;
      pay: { coinHour: number; renownHour: number; payHour: number };
    }
  /** The file did not open: edited, truncated, wrong key, or too new. */
  | { status: 'refused'; code: string }
  /** The file opened but failed the integrity checks. Its ledger is not used. */
  | { status: 'flagged'; reasons: string[] }
  /** Too little play to measure a rate. */
  | { status: 'no_play'; playSeconds: number };

const sum = (t: Record<string, number>): number => Object.values(t).reduce((n, v) => n + v, 0);

export async function analyzeSave(bytes: Uint8Array, source?: SealSource): Promise<SpendResult> {
  let plan;
  try {
    plan = await planImport(bytes, source);
  } catch (e) {
    if (e instanceof ImportError) return { status: 'refused', code: e.code };
    throw e;
  }
  if (plan.trust.state !== 'intact') return { status: 'flagged', reasons: [...plan.trust.reasons] };
  const ledger: Ledger = plan.plain.ledger;
  const earnedTotal = sum(ledger.coinEarned);
  const spentTotal = sum(ledger.coinSpent);
  if (plan.playSeconds < 60 || earnedTotal <= 0)
    return { status: 'no_play', playSeconds: plan.playSeconds };
  const share = Math.min(1, spentTotal / earnedTotal);
  const coinPerHour = earnedTotal / (plan.playSeconds / 3600);
  return {
    status: 'ok',
    playSeconds: plan.playSeconds,
    earned: { ...ledger.coinEarned },
    spent: { ...ledger.coinSpent },
    earnedTotal,
    spentTotal,
    share,
    coinPerHour,
    pay: measuredPayHour(coinPerHour, share),
  };
}

const n0 = (n: number): string => Math.round(n).toLocaleString('en');
const f1 = (n: number): string => n.toFixed(1);
const pct = (n: number): string => `${(n * 100).toFixed(1)}%`;

function table(title: string, t: Record<string, number>, total: number): string[] {
  const rows = Object.entries(t)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  return [
    `## ${title}`,
    '',
    '| Name | Coin | Share |',
    '| --- | --- | --- |',
    ...rows.map(([k, v]) => `| ${k} | ${n0(v)} | ${pct(v / total)} |`),
    '',
  ];
}

/** The report text. `fixture` marks a run on the test fixture, not a real playthrough. */
export function renderReport(r: SpendResult, opts: { fixture: boolean }): string {
  const out = [
    '# M6 spend report',
    '',
    'Made by `npm run spend-report` (POW-M6-39). Do not edit by hand.',
    '',
  ];
  if (opts.fixture)
    out.push(
      '> **Fixture run.** This is the report on the test fixture (a scripted 100 second game), not a real playthrough. It shows the shape. Run it on your own export for the real figures.',
      '',
    );
  if (r.status === 'refused') {
    out.push(
      `**The file was refused (${r.code}).** It did not open as a game export: it was edited, cut short, or sealed by another build. Nothing in it was used.`,
      '',
    );
    return out.join('\n');
  }
  if (r.status === 'flagged') {
    out.push(
      `**The save failed integrity checks (${r.reasons.join(', ')}).** Its ledger is not used for the house question.`,
      '',
    );
    return out.join('\n');
  }
  if (r.status === 'no_play') {
    out.push(
      `**Not enough play to measure (${f1(r.playSeconds / 60)} minutes, or no coin earned).** Play more and export again.`,
      '',
    );
    return out.join('\n');
  }
  const p = r.pay;
  out.push(
    `Play time: **${f1(r.playSeconds / 3600)} h**. Coin earned: **${n0(r.earnedTotal)}**. Coin spent: **${n0(r.spentTotal)}**. Held by the ledger: **${n0(r.earnedTotal - r.spentTotal)}**.`,
    '',
    `Spend share (spent over earned): **${pct(r.share)}**. Earn rate: **${n0(r.coinPerHour)} coin per hour**. D33 assumed ${pct(SPEND)} spent.`,
    '',
    ...table('Coin earned, by source', r.earned, r.earnedTotal),
    ...table('Coin spent, by sink', r.spent, r.spentTotal),
    '## The house',
    '',
    `The house costs ${n0(HOUSING.price)} coin and Renown ${HOUSING.renown} in ${HOUSING.region}. At this player's earn rate and spend share:`,
    '',
    `- Coin: the player can pay the price from hour **${f1(p.coinHour)}** (price over one minus the spend share, over the earn rate).`,
    `- Renown: hour **${f1(p.renownHour)}** for the mixed play style in \`reports/housing-pricing.md\`.`,
    `- **Hour the player could pay: ${f1(p.payHour)}.** The later of the two.`,
    '',
    'Echo coin left on a death and picked up again counts on both sides of the ledger, so a player who dies often shows a higher share than they really spend.',
    '',
  );
  return out.join('\n');
}
