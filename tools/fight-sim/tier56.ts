import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { ROLES } from '../../src/content/creatures/roles';
import { CREATURES } from '../../tests/support/content';
import { BUILDS, type SimTier } from './builds';
import { fight } from './harness';
import { STEP_OF, TARGETS, TIER4_PAR } from './targets';

/**
 * Tiers 5 and 6 of the gear curve (POW-M9-10A). Their own creatures come with Sunken Mire and
 * Frostspine, so this measures the step itself: each build at par in tier 4, 5 and 6 gear against
 * the strongest roster in the game, Ironvale's. Each tier should end the same fight sooner and lose
 * it no more often. The regions' tickets set the target bands for the creatures they add.
 */
const STEPS: readonly SimTier[] = [4, 5, 6];

export function runTier56(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const targets = TARGETS.filter(
    (c) => TIER4_PAR.has(c) && ROLES[c] !== 'boss' && ROLES[c] !== 'miniboss',
  );
  const median = (xs: number[]): number | null =>
    xs.length === 0 ? null : ([...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] as number);
  const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));
  const sum: Record<number, { t: number; n: number; fell: number; fights: number }> = {};
  for (const t of STEPS) sum[t] = { t: 0, n: 0, fell: 0, fights: 0 };
  const rows: string[] = [];
  const slower: string[] = [];
  for (const b of BUILDS)
    for (const c of targets) {
      const m: (number | null)[] = [];
      const cols = STEPS.map((tier) => {
        const rs = Array.from({ length: seeds }, (_, i) =>
          fight(b, tier, par[tier] as number, c, i + 1, 1, 'engaged', STEP_OF[c]),
        );
        const won = rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number);
        const fell = rs.filter((r) => r.died).length;
        const mid = median(won);
        m.push(mid);
        const s = sum[tier]!;
        if (mid !== null) {
          s.t += mid;
          s.n++;
        }
        s.fell += fell;
        s.fights += rs.length;
        return `${f1(mid)} (${fell}/${rs.length})`;
      });
      if (m[0] != null && m[2] != null && m[2] > m[0]) slower.push(`${b.id} on ${c}`);
      rows.push(`| ${b.label} | ${CREATURES[c]?.name ?? c} (${ROLES[c]}) | ${cols.join(' | ')} |`);
    }
  const head = STEPS.map((t) => {
    const s = sum[t]!;
    return `| ${t} | ${par[t]} | ${(s.t / Math.max(1, s.n)).toFixed(1)} | ${s.fell} of ${s.fights} |`;
  });
  const md = `# Fight simulator: tiers 5 and 6

Made by \`npm run fight-sim -- --tier56\` (POW-M9-10A). Do not edit by hand. ${seeds} seeds per cell. Each build at the par rank of tiers 4, 5 and 6 in that tier's gear, against Ironvale's roster without its bosses. Cells are the median time to kill in seconds, then fights lost over fights. The creatures of tiers 5 and 6 come with their regions, which set their own target bands.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --- | --- | --- | --- |
${head.join('\n')}

Slower in tier 6 gear than in tier 4: ${slower.length === 0 ? 'none' : slower.join(', ')}.

| Build | Creature | Tier 4 | Tier 5 | Tier 6 |
| --- | --- | --- | --- | --- |
${rows.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md.split('\n').slice(4, 12).join('\n'));
}
