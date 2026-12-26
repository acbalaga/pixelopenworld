import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { ROLES } from '../../src/content/creatures/roles';
import { CROWN_BOSSES } from '../../src/content/regions/crown/bosses';
import { FROST_BOSSES } from '../../src/content/regions/frostspine/bosses';
import { DESERT_BOSSES } from '../../src/content/regions/glass_desert/bosses';
import { CREATURES } from '../../tests/support/content';
import { bossRow } from './bossRow';
import { BUILDS, type SimTier } from './builds';
import { fight } from './harness';
import { BANDS, STEP_OF, TIER6_PAR, TIER7_PAR, TIER8_PAR } from './targets';

/**
 * Tiers 7 and 8 of the gear curve (POW-M9-10B): each build at par in tier 6, 7 and 8 gear against
 * the strongest roster in the game, Frostspine's. Each tier should end the same fight sooner and
 * lose it no more often. The Glass Desert's roster (POW-M9-06) follows at tier 7 par, cool the whole
 * time, and the Crown's (POW-M9-08) at tier 8 par.
 */
const STEPS: readonly SimTier[] = [6, 7, 8];

const median = (xs: number[]): number | null =>
  xs.length === 0 ? null : ([...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] as number);
const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));

/** Every build at a tier's par against a roster, one at a time, held to the target bands. */
export function atPar(
  tier: SimTier,
  roster: readonly string[],
  seeds: number,
): { cells: number; inBand: number; fell: number; fights: number; rows: string[] } {
  const rank = SKILLS_BALANCE.challenge.parRank[tier] as number;
  const at = { cells: 0, inBand: 0, fell: 0, fights: 0, rows: [] as string[] };
  const out: string[] = [];
  for (const b of BUILDS)
    for (const c of roster) {
      const role = ROLES[c] as keyof typeof BANDS;
      const [lo, hi] = BANDS[role];
      const rs = Array.from({ length: seeds }, (_, i) =>
        fight(b, tier, rank, c, i + 1, 1, 'engaged', STEP_OF[c]),
      );
      const m = median(rs.filter((x) => x.ttk !== null).map((x) => x.ttk as number));
      const fell = rs.filter((x) => x.died).length;
      const ok = m !== null && m >= lo - 0.75 && m <= hi + 0.75;
      at.cells++;
      if (ok) at.inBand++;
      else out.push(`${b.id}|${c} ${f1(m)}`);
      at.fell += fell;
      at.fights += rs.length;
      at.rows.push(
        `| ${b.label} | ${CREATURES[c]?.name ?? c} (${role}) | ${lo} to ${hi} | ${f1(m)} (${fell}/${rs.length}) | ${ok ? 'ok' : 'out'} |`,
      );
    }
  if (out.length > 0) console.log(`tier ${tier} cells out of band: ${out.join(', ')}`);
  console.log(
    `tier ${tier}: ${at.inBand} of ${at.cells} in band, fell in ${at.fell} of ${at.fights}`,
  );
  return at;
}

export function runTier78(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const roster = [...TIER6_PAR].filter((c) => !FROST_BOSSES.some((x) => x.creature === c));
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
  // The Glass Desert's own, at its par.
  const lords = DESERT_BOSSES.map((x) => bossRow(x, 7, seeds));
  const desert = [...TIER7_PAR].filter((c) => !DESERT_BOSSES.some((x) => x.creature === c));
  const at7 = atPar(7, desert, seeds);
  // The Crown's (POW-M9-08). Overcast is a field boss, met by a crowd, so its row is shown apart.
  const at8 = atPar(
    8,
    [...TIER8_PAR].filter(
      (c) => c !== 'creature.overcast' && !CROWN_BOSSES.some((x) => x.creature === c),
    ),
    seeds,
  );

  const court = CROWN_BOSSES.map((x) => bossRow(x, 8, seeds));

  const md = `# Fight simulator: tiers 7 and 8

Made by \`npm run fight-sim -- --tier78\` (POW-M9-10B). Do not edit by hand. ${seeds} seeds per cell. Each build at the par rank of tiers 6, 7 and 8 in that tier's gear, against Frostspine's roster without its bosses. Nobody has a rank 75 technique yet at these ranks. Cells are the median time to kill in seconds, then fights lost over fights.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --- | --- | --- | --- |
${head.join('\n')}

Slower in tier 8 gear than in tier 6: ${slower.length === 0 ? 'none' : slower.join(', ')}.

| Build | Creature | Tier 6 | Tier 7 | Tier 8 |
| --- | --- | --- | --- | --- |
${rows.join('\n')}

## The Glass Desert at tier 7 par (POW-M9-06)

The Glass Desert's roster met alone by every build at rank ${par[7]} in tier 7 gear, the region's par, in the shade the whole time.

**At tier 7 par:** ${at7.inBand} of ${at7.cells} cells inside the target band (0.75 s of give). The avatar fell in ${at7.fell} of ${at7.fights} fights.

| Build | Creature | Target s | Tier 7 | Band |
| --- | --- | --- | --- | --- |
${at7.rows.join('\n')}

## The Glass Desert's dungeon bosses at tier 7 par (POW-M9-07 part A)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: nobody turns the Lens's beam back, no board of the Recorder's comes down, no sand falls on the Grinder, and the Noon Lion is left to mend in the light. Median seconds, then fights lost over fights. Shown, not checked.

| Boss | ${BUILDS.map((b) => b.label).join(' | ')} |
| --- | ${BUILDS.map(() => '---').join(' | ')} |
${lords.join('\n')}

## The Crown at tier 8 par (POW-M9-08)

The Crown's roster met alone by every build at rank ${par[8]} in tier 8 gear, the region's par. Nobody rides a stone.

**At tier 8 par:** ${at8.inBand} of ${at8.cells} cells inside the target band (0.75 s of give). The avatar fell in ${at8.fell} of ${at8.fights} fights.

| Build | Creature | Target s | Tier 8 | Band |
| --- | --- | --- | --- | --- |
${at8.rows.join('\n')}

## The Crown's dungeon bosses at tier 8 par (POW-M9-08 part B)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: no floor goes out from under the Gatekeeper's Stone, no clock makes the Chamberlain late, and no shutter turns the Regent's light. The Drillmaster has no statues to take. Median seconds, then fights lost over fights. Shown, not checked.

| Boss | ${BUILDS.map((b) => b.label).join(' | ')} |
| --- | ${BUILDS.map(() => '---').join(' | ')} |
${court.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md.split('\n').slice(4, 11).join('\n'));
  console.log([...lords, ...court].join('\n'));
}
