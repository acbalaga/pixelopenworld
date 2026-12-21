/**
 * Fight simulator, tier 3 and 4 mode (POW-M8-09A, `npm run fight-sim -- --tier34`). Each build at
 * the par ranks of tiers 2, 3 and 4, in the gear of that tier, against one of every tier 3 creature
 * with a role. The main report checks tier 3 creatures against a tier 2 build (there was no tier 3
 * build before this ticket); this one shows what the tier 3 gear curve does to the same fights.
 * It informs the curve and is not a CI gate: tier 3 bands are checked at par once the rank 30
 * techniques (POW-M8-09B) give magic builds their own tier 3 spells.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CREATURES } from '../../tests/support/content';
import { BUILDS, type SimTier } from './builds';
import { fight } from './harness';
import { BANDS, ROLES, STEP_OF, TARGETS } from './targets';

const TIERS: readonly SimTier[] = [2, 3, 4];

export function runTier34(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const targets = TARGETS.filter((c) => CREATURES[c]?.tier === 3);
  const median = (xs: number[]): number | null => {
    if (xs.length === 0) return null;
    const a = [...xs].sort((x, y) => x - y);
    return a[Math.floor(a.length / 2)] as number;
  };
  const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));
  const rows: string[] = [];
  const atPar = { cells: 0, inBand: 0, fell: 0, fights: 0 };
  for (const b of BUILDS)
    for (const c of targets) {
      const role = ROLES[c] as keyof typeof BANDS;
      const [lo, hi] = BANDS[role];
      const cols = TIERS.map((tier) => {
        const rank = par[tier] as number;
        const rs = Array.from({ length: seeds }, (_, i) =>
          fight(b, tier, rank, c, i + 1, 1, 'engaged', STEP_OF[c]),
        );
        const won = rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number);
        const fell = rs.filter((r) => r.died).length;
        const m = median(won);
        if (tier === 3) {
          atPar.cells++;
          if (m !== null && m >= lo - 0.75 && m <= hi + 0.75) atPar.inBand++;
          atPar.fell += fell;
          atPar.fights += rs.length;
        }
        return `${f1(m)} (${fell}/${rs.length})`;
      });
      rows.push(
        `| ${b.label} | ${CREATURES[c]?.name ?? c} (${role}) | ${lo} to ${hi} | ${cols.join(' | ')} |`,
      );
    }
  const md = `# Fight simulator: tiers 3 and 4

Made by \`npm run fight-sim -- --tier34\` (POW-M8-09A). Do not edit by hand. ${seeds} seeds per cell. Each tier 3 creature with a role, met alone by every build at the par rank of tiers 2, 3 and 4 (${par[2]}, ${par[3]}, ${par[4]}) in that tier's gear (\`tools/fight-sim/builds.ts\`). Each cell is the median time to kill in seconds, then fights lost over fights. Magic builds cast their tier 2 spells at every tier: no rank 30 technique exists before POW-M8-09B.

**At tier 3 par:** ${atPar.inBand} of ${atPar.cells} cells inside the target band (0.75 s of give). The avatar fell in ${atPar.fell} of ${atPar.fights} fights.

| Build | Creature | Target s | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- | --- |
${rows.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
}
