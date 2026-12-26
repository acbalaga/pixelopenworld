import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { UNDERCROFT_BOSSES } from '../../src/content/regions/undercroft/bosses';
import { CREATURES } from '../../tests/support/content';
import { bossRow } from './bossRow';
import { BUILDS, type SimTier } from './builds';
import { UNDERCROFT_PAR } from './targets';
import { atPar } from './tier78';

/** The Undercroft (POW-M9-09): every creature of it against every build at the par of the creature's own tier. */
export function runUndercroft(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const roster = [...UNDERCROFT_PAR].filter(
    (c) => c !== 'creature.cellar_cat' && !UNDERCROFT_BOSSES.some((x) => x.creature === c),
  );
  const tiers = [...new Set(roster.map((c) => CREATURES[c]!.tier))].sort((a, b) => a - b);
  const parts = tiers.map((t) => {
    const at = atPar(
      t as SimTier,
      roster.filter((c) => CREATURES[c]!.tier === t),
      seeds,
    );
    return `## Tier ${t}, at rank ${par[t]}

${at.inBand} of ${at.cells} cells inside the target band (0.75 s of give). The avatar fell in ${at.fell} of ${at.fights} fights.

| Build | Creature | Target s | Tier ${t} | Band |
| --- | --- | --- | --- | --- |
${at.rows.join('\n')}`;
  });
  const lords = UNDERCROFT_BOSSES.map((x) =>
    bossRow(x, CREATURES[x.creature]!.tier as SimTier, seeds),
  );
  const md = `# Fight simulator: the Undercroft

Made by \`npm run fight-sim -- --undercroft\` (POW-M9-09). Do not edit by hand. ${seeds} seeds per cell. Each creature of the Undercroft met alone by every build at the par of the creature's own tier, in the dark, with no lamp lit. Cells are the median time to kill in seconds, then fights lost over fights.

${parts.join('\n\n')}

## The bosses, each at the par of its tier

Each boss with its phases, against a build that trades blows and uses none of what the room offers: no bowl is lit over the Taproot, and nobody brings the shoal back from Old Lanternjaw. Median seconds, then fights lost over fights. Shown, not checked.

| Boss | ${BUILDS.map((b) => b.label).join(' | ')} |
| --- | ${BUILDS.map(() => '---').join(' | ')} |
${lords.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(lords.join('\n'));
}
