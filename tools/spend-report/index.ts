/**
 * `npm run spend-report -- <export.powsave>` writes `reports/m6-spend.md`.
 * `npm run spend-report -- --fixture` runs it on the test fixture and marks the report as such.
 * Exported saves stay out of git (`*.powsave` is ignored). See docs/ops/m6-review.md.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// The seal source reads a build-time constant that Vite defines. Outside Vite it is empty, which
// selects the committed material, exactly as in a normal build (the same as tools/tamper).
(globalThis as { __SEAL_ENV__?: string }).__SEAL_ENV__ = '';

const { analyzeSave, renderReport } = await import('./lib');
const { sealSave } = await import('../../src/save/powsave');
const { honestPlain } = await import('../../tests/support/saves');

const arg = process.argv[2];
let bytes: Uint8Array;
const fixture = arg === '--fixture';
if (fixture) bytes = await sealSave(honestPlain());
else if (arg && !arg.startsWith('--')) bytes = new Uint8Array(readFileSync(arg));
else {
  console.error('usage: npm run spend-report -- <export.powsave>   (or --fixture)');
  process.exit(2);
}

const result = await analyzeSave(bytes);
const text = renderReport(result, { fixture });
mkdirSync('reports', { recursive: true });
if (process.argv.includes('--no-write')) console.log(text);
else writeFileSync('reports/m6-spend.md', text);
console.log(
  result.status === 'ok'
    ? `spend-report: earned ${Math.round(result.earnedTotal)}, spent ${Math.round(result.spentTotal)}, share ${(result.share * 100).toFixed(1)}%`
    : `spend-report: ${result.status}`,
);
