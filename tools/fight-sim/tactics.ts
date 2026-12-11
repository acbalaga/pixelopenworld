/**
 * Fight simulator, Tactics mode (POW-M7-05, `npm run fight-sim -- --tactics`). The same tier 1
 * par cells against one common creature, fought twice: once by the scripted policy
 * (`harness.ts`) and once by the default Tactics set through `sim/tactics/decide`. Tactics is
 * meant to fight worse than a competent player, so it should take longer, lose more Health and
 * still not fall. Writes `reports/fight-sim-tactics.md`; `--check` fails when the margins miss.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CREATURES } from '../../src/content/creatures';
import type { TacticRule } from '../../src/sim/automationState';
import { BUILDS, type Build } from './builds';
import { fight, type FightResult } from './harness';
import { PAR_TIER, ROLES, STEP_OF, TARGETS } from './targets';

/** How much worse Tactics must fight than the script, and how rarely it may fall. */
export const TACTICS_MARGINS = { ttkLongerPct: 10, damageMorePct: 20, maxFallPct: 2 } as const;

/**
 * The default set (ticket POW-M7-05). `technique` 1 "when affordable" needs a condition that
 * always holds; the vocabulary has none, so the harness uses Health under 101%, which a player
 * cannot pick (values run 10 to 90). The affordability is the action's own check.
 */
export function defaultSet(build: Build): TacticRule[] {
  return [
    { when: 'selfHpBelow', value: 40, act: 'eat' },
    { when: 'telegraphNear', act: 'dodgeAway' },
    ...(build.kind === 'magic'
      ? [{ when: 'selfHpBelow', value: 101, act: 'technique', slot: 1 }]
      : []),
  ];
}

interface Row {
  build: string;
  creature: string;
  script: FightResult[];
  tactics: FightResult[];
}

const median = (xs: number[]): number | null => {
  if (xs.length === 0) return null;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.floor(a.length / 2)] as number;
};
const won = (rs: FightResult[]): number[] =>
  rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number);
const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);
const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));

export function runTactics(seeds: number, out: string, check: boolean, write: boolean): void {
  const rank = SKILLS_BALANCE.challenge.parRank[1] as number;
  const commons = TARGETS.filter(
    (c) => ROLES[c] === 'common' && (PAR_TIER[c] ?? ((CREATURES[c]?.tier ?? 1) >= 2 ? 2 : 1)) === 1,
  );
  const rows: Row[] = [];
  for (const b of BUILDS)
    for (const creature of commons) {
      const step = STEP_OF[creature];
      const script: FightResult[] = [];
      const tactics: FightResult[] = [];
      for (let i = 1; i <= seeds; i++) {
        script.push(fight(b, 1, rank, creature, i, 1, 'engaged', step));
        tactics.push(fight(b, 1, rank, creature, i, 1, 'engaged', step, defaultSet(b)));
      }
      rows.push({ build: b.id, creature, script, tactics });
    }

  const all = (pick: (r: Row) => FightResult[]): FightResult[] => rows.flatMap(pick);
  const sTtk = median(won(all((r) => r.script)));
  const tTtk = median(won(all((r) => r.tactics)));
  const sDmg = sum(all((r) => r.script).map((r) => r.damage));
  const tDmg = sum(all((r) => r.tactics).map((r) => r.damage));
  const fights = all((r) => r.tactics).length;
  const tFell = all((r) => r.tactics).filter((r) => r.died).length;
  const sFell = all((r) => r.script).filter((r) => r.died).length;
  const ttkPct = sTtk && tTtk !== null ? ((tTtk - sTtk) / sTtk) * 100 : 0;
  const dmgPct = sDmg > 0 ? ((tDmg - sDmg) / sDmg) * 100 : 0;
  const fallPct = fights === 0 ? 0 : (tFell / fights) * 100;

  const label = (id: string): string => BUILDS.find((b) => b.id === id)?.label ?? id;
  const name = (id: string): string => CREATURES[id]?.name ?? id;
  const table = (pick: (r: Row) => FightResult[]): string =>
    [
      '| Build | Creature | TTK median s | Damage taken | Food | Fell |',
      '| --- | --- | --- | --- | --- | --- |',
      ...rows.map((r) => {
        const rs = pick(r);
        return `| ${label(r.build)} | ${name(r.creature)} | ${f1(median(won(rs)))} | ${(sum(rs.map((x) => x.damage)) / rs.length).toFixed(0)} | ${(sum(rs.map((x) => x.eaten)) / rs.length).toFixed(1)} | ${rs.filter((x) => x.died).length} of ${rs.length} |`;
      }),
    ].join('\n');

  const m = TACTICS_MARGINS;
  const md = `# Fight simulator: Tactics against the scripted policy

Made by \`npm run fight-sim -- --tactics\` (POW-M7-05). Do not edit by hand. The tier 1 par cells (rank ${rank}) against one common creature, ${seeds} seeds each, fought twice: by the scripted policy of \`reports/fight-sim.md\`, and by the default Tactics set (\`eat\` at Health 40, \`dodgeAway\` on \`telegraphNear\`, \`technique\` 1 when affordable for magic builds, ELSE \`attack\`) through \`src/sim/tactics/decide.ts\`. Tactics reads a creature \`reactionTicks\` late and its dodges land off by a seeded error, so it fights worse than the script by design.

**Totals.** Median time to kill: script ${f1(sTtk)} s, Tactics ${f1(tTtk)} s (${ttkPct >= 0 ? '+' : ''}${ttkPct.toFixed(0)}%, at least +${m.ttkLongerPct}% wanted). Health lost: script ${sDmg.toFixed(0)}, Tactics ${tDmg.toFixed(0)} (${dmgPct >= 0 ? '+' : ''}${dmgPct.toFixed(0)}%, at least +${m.damageMorePct}% wanted). Falls: script ${sFell} of ${fights}, Tactics ${tFell} of ${fights} (${fallPct.toFixed(1)}%, at most ${m.maxFallPct}% wanted).

## Scripted policy

${table((r) => r.script)}

## Tactics, default set

${table((r) => r.tactics)}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
  if (check) {
    const bad: string[] = [];
    if (ttkPct < m.ttkLongerPct)
      bad.push(`Tactics takes only ${ttkPct.toFixed(0)}% longer (at least ${m.ttkLongerPct}%)`);
    if (dmgPct < m.damageMorePct)
      bad.push(
        `Tactics loses only ${dmgPct.toFixed(0)}% more Health (at least ${m.damageMorePct}%)`,
      );
    if (fallPct > m.maxFallPct)
      bad.push(`Tactics fell in ${fallPct.toFixed(1)}% of fights (at most ${m.maxFallPct}%)`);
    if (bad.length > 0) {
      console.error(`fight-sim --tactics: FAILED\n- ${bad.join('\n- ')}`);
      process.exit(1);
    }
    console.log('fight-sim --tactics: within margins');
  }
}
