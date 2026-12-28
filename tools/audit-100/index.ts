// CLI: `npx tsx tools/audit-100/index.ts [--write]`. The 100% audit (POW-M10-10): every item of every
// category of the Chronicle's tally, and whether something in the game gives it. `--write` also writes the
// lists the page reads (`src/content/late/lands.ts`).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { buildTallies, talliesSource } from './lands';
import { audit } from './reach';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'src', 'content', 'late', 'lands.ts');

if (process.argv.includes('--write')) {
  const config = await resolveConfig(out);
  writeFileSync(
    out,
    await format(talliesSource(buildTallies()), { ...config, parser: 'typescript' }),
  );
  console.log(`wrote ${out}`);
}

const rows = audit();
const bad = rows.reduce((n, r) => n + r.unreachable.length, 0);
const md = [
  '# The 100% audit (POW-M10-10)',
  '',
  'Written by `npx tsx tools/audit-100/index.ts --write`. Do not edit by hand.',
  '',
  'Every entry of every category of the Chronicle’s tally that stands or drops somewhere, and whether the content gives a way to have it: placed on a baked map, made by something placed, or made of things that can be had. Skills and Paths are not here because each Trial and each Path has a test that plays it. A dungeon’s doors and keys are checked when its map is baked.',
  '',
  '| Category | Entries | Cannot be had |',
  '| --- | ---: | --- |',
  ...rows.map((r) => `| ${r.id} | ${r.total} | ${r.unreachable.join(', ') || 'none'} |`),
  '',
].join('\n');
console.log(md);
if (process.argv.includes('--write')) writeFileSync(join(root, 'reports', 'audit-100.md'), md);
if (bad > 0) {
  console.error(`${bad} counted things cannot be had`);
  process.exit(1);
}
