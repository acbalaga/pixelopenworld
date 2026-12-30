// CLI: `tsx tools/bake-far-dungeons/index.ts [--check]`. Tries numbers in order and writes down the first 500
// whose dungeon is sound and unlike the ones before it (POW-M11-04). `--check` fails if the file differs.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../tests/support/content';
import { farLayout } from '../../src/sim/world/far/layout';
import { checkLayout } from './check';

const WANTED = 500;
const file = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/content/world/unwritten/layouts.ts',
);

const good: number[] = [];
const seen = new Set<string>();
const why = new Map<string, number>();
let tried = 0;
while (good.length < WANTED) {
  const n = ++tried;
  if (tried > 20_000) throw new Error(`only ${good.length} sound dungeons in ${tried}`);
  const l = farLayout(n);
  const look = l?.rows.join('') ?? '';
  if (!l || seen.has(look)) continue;
  const problems = checkLayout(n, l);
  if (problems.length > 0) {
    const p = (problems[0] as string).replace(/^dungeon\S+ /, '').replace(/\d+/g, '#');
    why.set(p, (why.get(p) ?? 0) + 1);
    continue;
  }
  seen.add(look);
  good.push(n);
}

const lines: string[] = [];
for (const n of good) {
  const last = lines[lines.length - 1];
  if (last !== undefined && last.length + String(n).length < 90) lines[lines.length - 1] += ` ${n}`;
  else lines.push(String(n));
}
const text = `/** The numbers of the small dungeons that passed every check. Written by \`npm run bake:far\`. Do not edit. */
export const FAR_LAYOUTS: readonly number[] = \`
${lines.join('\n')}
\`
  .trim()
  .split(/\\s+/)
  .map(Number);
`;
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) {
    console.error('layouts.ts is not what the rooms make. Run npm run bake:far.');
    process.exit(1);
  }
} else writeFileSync(file, text);
console.log(`${good.length} sound dungeons out of ${tried} tried.`);
for (const [p, n] of why) console.log(`  ${n} left out: ${p}`);
