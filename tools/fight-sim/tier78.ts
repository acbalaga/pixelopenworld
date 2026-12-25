import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { ROLES } from '../../src/content/creatures/roles';
import { FROST_BOSSES } from '../../src/content/regions/frostspine/bosses';
import { CREATURES } from '../../tests/support/content';
import { BUILDS, type SimTier } from './builds';
import { fight } from './harness';
import { STEP_OF, TIER6_PAR } from './targets';

/**
 * Tiers 7 and 8 of the gear curve (POW-M9-10B): each build at par in tier 6, 7 and 8 gear against
 * the strongest roster in the game, Frostspine's. Each tier should end the same fight sooner and
 * lose it no more often. The Glass Desert's roster and the Crown's join when they are built.
 */
const STEPS: readonly SimTier[] = [6, 7, 8];

export function runTier78(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const roster = [...TIER6_PAR].filter((c) => !FROST_BOSSES.some((x) => x.creature === c));
  const median = (xs: number[]): number | null =>
    xs.length === 0 ? null : ([...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] as number);
  const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));
  const sum = new Map(STEPS.map((t) => [t, { t: 0, n: 0, fell: 0, fights: 0 }]));
  const slower: string[] = [];
  const rows: string[] = [];
  for (const b of BUILDS)
    for (const c of roster) {
      const mids: (number | null)[] = [];
      const cols = STEPS.map((tier) => {
        const rs = Array.from({ length: seeds }, (_, i) =>
          fight(b, tier, par[tier] as number, c, i + 1, 1, 'engaged', STEP_OF[c]),
        );
        const mid = median(rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number));
        const fell = rs.filter((r) => r.died).length;
        const s = sum.get(tier)!;
        if (mid !== null) {
          s.t += mid;
          s.n++;
        }
        s.fell += fell;
        s.fights += rs.length;
        mids.push(mid);
        return `${f1(mid)} (${fell}/${rs.length})`;
      });
      const [first, , last] = mids;
      if (first != null && last != null && last > first) slower.push(`${b.id} on ${c}`);
      rows.push(`| ${b.label} | ${CREATURES[c]?.name ?? c} (${ROLES[c]}) | ${cols.join(' | ')} |`);
    }
  const head = STEPS.map((t) => {
    const s = sum.get(t)!;
    return `| ${t} | ${par[t]} | ${(s.t / Math.max(1, s.n)).toFixed(1)} | ${s.fell} of ${s.fights} |`;
  });
  const md = `# Fight simulator: tiers 7 and 8

Made by \`npm run fight-sim -- --tier78\` (POW-M9-10B). Do not edit by hand. ${seeds} seeds per cell. Each build at the par rank of tiers 6, 7 and 8 in that tier's gear, against Frostspine's roster without its bosses. Nobody has a rank 75 technique yet at these ranks. Cells are the median time to kill in seconds, then fights lost over fights.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --- | --- | --- | --- |
${head.join('\n')}

Slower in tier 8 gear than in tier 6: ${slower.length === 0 ? 'none' : slower.join(', ')}.

| Build | Creature | Tier 6 | Tier 7 | Tier 8 |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md.split('\n').slice(4, 11).join('\n'));
}
