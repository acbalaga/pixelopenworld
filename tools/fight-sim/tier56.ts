import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { ROLES } from '../../src/content/creatures/roles';
import { CREATURES } from '../../tests/support/content';
import type { BossDef } from '../../src/content/creatures/bosses/types';
import { FROST_BOSSES } from '../../src/content/regions/frostspine/bosses';
import { MIRE_BOSSES } from '../../src/content/regions/sunken_mire/bosses';
import { ARMOR, BUILDS, type SimTier } from './builds';
import { fight, runScript } from './harness';
import { BANDS, STEP_OF, TARGETS, TIER4_PAR, TIER5_PAR, TIER6_PAR } from './targets';

/**
 * Tiers 5 and 6 of the gear curve (POW-M9-10A). This measures the step itself first: each build at par in tier 4, 5 and 6 gear against
 * the strongest roster in the game, Ironvale's. Each tier should end the same fight sooner and lose
 * it no more often. Sunken Mire's roster (POW-M9-02) follows at tier 5 par and Frostspine's
 * (POW-M9-04) at tier 6, against their target bands.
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
  /** A region's roster met alone by every build at its par, against the target bands. */
  const roster = (tier: 5 | 6, who: Iterable<string>) => {
    const r = {
      rows: [] as string[],
      cells: 0,
      inBand: 0,
      fell: 0,
      fights: 0,
      out: [] as string[],
    };
    const list = [...who];
    for (const b of BUILDS)
      for (const c of list) {
        const role = ROLES[c] as keyof typeof BANDS;
        const [lo, hi] = BANDS[role];
        const rs = Array.from({ length: seeds }, (_, i) =>
          fight(b, tier, par[tier] as number, c, i + 1, 1, 'engaged', STEP_OF[c]),
        );
        const m = median(rs.filter((x) => x.ttk !== null).map((x) => x.ttk as number));
        const fell = rs.filter((x) => x.died).length;
        const ok = m !== null && m >= lo - 0.75 && m <= hi + 0.75;
        r.cells++;
        if (ok) r.inBand++;
        else r.out.push(`${b.id}|${c} ${f1(m)}`);
        r.fell += fell;
        r.fights += rs.length;
        r.rows.push(
          `| ${b.label} | ${CREATURES[c]?.name ?? c} (${role}) | ${lo} to ${hi} | ${f1(m)} (${fell}/${rs.length}) | ${ok ? 'ok' : 'out'} |`,
        );
      }
    return r;
  };
  const at5 = roster(
    5,
    [...TIER5_PAR].filter((c) => !MIRE_BOSSES.some((x) => x.creature === c)),
  );
  const at6 = roster(
    6,
    [...TIER6_PAR].filter((c) => !FROST_BOSSES.some((x) => x.creature === c)),
  );
  // The dungeons' bosses with their phases, by someone who stands and trades blows: no tap opened,
  // no mark sent back on purpose, no standing still, no fire lit, and the Sexton met face on.
  const line = (x: BossDef, tier: 5 | 6): string => {
    const cells = BUILDS.map((b) => {
      const rs = Array.from({ length: seeds }, (_, i) =>
        runScript({
          build: b,
          tier,
          rank: par[tier] as number,
          seed: i + 1,
          start: 'engaged',
          armor: b.armor?.[tier] ?? ARMOR[tier],
          encounters: [{ creature: x.creature, count: 1, boss: x.id }],
        }),
      );
      const m = median(rs.filter((r) => r.won === 1).map((r) => r.seconds[0] as number));
      return `${f1(m)} (${rs.filter((r) => r.died).length}/${rs.length})`;
    });
    return `| ${CREATURES[x.creature]?.name ?? x.id} | ${cells.join(' | ')} |`;
  };
  const bosses = MIRE_BOSSES.map((x) => line(x, 5));
  const frost = FROST_BOSSES.map((x) => line(x, 6));
  const head = STEPS.map((t) => {
    const s = sum[t]!;
    return `| ${t} | ${par[t]} | ${(s.t / Math.max(1, s.n)).toFixed(1)} | ${s.fell} of ${s.fights} |`;
  });
  const md = `# Fight simulator: tiers 5 and 6

Made by \`npm run fight-sim -- --tier56\` (POW-M9-10A). Do not edit by hand. ${seeds} seeds per cell. Each build at the par rank of tiers 4, 5 and 6 in that tier's gear, against Ironvale's roster without its bosses. Cells are the median time to kill in seconds, then fights lost over fights. Sunken Mire's roster and Frostspine's follow at their own par.

| Gear tier | Rank | Mean time to kill, s | Fights lost |
| --- | --- | --- | --- |
${head.join('\n')}

Slower in tier 6 gear than in tier 4: ${slower.length === 0 ? 'none' : slower.join(', ')}.

| Build | Creature | Tier 4 | Tier 5 | Tier 6 |
| --- | --- | --- | --- | --- |
${rows.join('\n')}

## Sunken Mire at tier 5 par (POW-M9-02)

Sunken Mire's roster met alone by every build at rank ${par[5]} in tier 5 gear, the region's par.

**At tier 5 par:** ${at5.inBand} of ${at5.cells} cells inside the target band (0.75 s of give). The avatar fell in ${at5.fell} of ${at5.fights} fights.

| Build | Creature | Target s | Tier 5 | Band |
| --- | --- | --- | --- | --- |
${at5.rows.join('\n')}

## Sunken Mire's dungeon bosses at tier 5 par (POW-M9-03 part A)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: no tap is opened for Old Proof, nobody stands still for the Grey Heron, and the Sexton is met face on, where its stone turns three quarters of a blow. Median seconds, then fights lost over fights. Shown, not checked.

| Boss | ${BUILDS.map((b) => b.label).join(' | ')} |
| --- | ${BUILDS.map(() => '---').join(' | ')} |
${bosses.join('\n')}

## Frostspine at tier 6 par (POW-M9-04)

Frostspine's roster met alone by every build at rank ${par[6]} in tier 6 gear, the region's par, warm the whole time.

**At tier 6 par:** ${at6.inBand} of ${at6.cells} cells inside the target band (0.75 s of give). The avatar fell in ${at6.fell} of ${at6.fights} fights.

| Build | Creature | Target s | Tier 6 | Band |
| --- | --- | --- | --- | --- |
${at6.rows.join('\n')}

## Frostspine's dungeon bosses at tier 6 par (POW-M9-05 part A)

Each boss with its phases, against a build that trades blows and uses none of what the room offers: no fire is lit, so the Shardback's pieces always get home and the Hearthless and the Whitemane take less from every blow, and the Ram King has no pillar to run into. Median seconds, then fights lost over fights. Shown, not checked.

| Boss | ${BUILDS.map((b) => b.label).join(' | ')} |
| --- | ${BUILDS.map(() => '---').join(' | ')} |
${frost.join('\n')}
`;
  for (const [t, r] of [
    [5, at5],
    [6, at6],
  ] as const)
    if (r.out.length > 0) console.log(`tier ${t} cells out of band: ${r.out.join(', ')}`);
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md.split('\n').slice(4, 12).join('\n'));
}
