// Fails if the gzip size of JS exceeds a budget in tools/budgets.json.
// Shell JS = JS files referenced from dist/client/index.html (script and modulepreload): all the
// page loads before it can paint, so it stays small (POW-M6-38).
// Play-ready JS (budget key bootJsGzipBytes) = every JS chunk the game needs to start: the shell plus the game chunks it imports on
// load, and the pack of the region the game starts in (Dawnmeadow, which is also the crowd's home
// and always loads at boot). It is the "shell plus core game" figure in docs/tech/04-quality.md.
// Region packs (POW-M8-00) live under assets/region-<region>-*: each is printed, and each must fit
// regionPackJsGzipBytes on its own.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.env.DIST_DIR ?? join(root, 'dist', 'client');
const budgets = JSON.parse(readFileSync(join(root, 'tools', 'budgets.json'), 'utf8'));
const limit = Number(process.env.BOOT_JS_BUDGET ?? budgets.bootJsGzipBytes);
const shellLimit = Number(process.env.SHELL_JS_BUDGET ?? budgets.shellJsGzipBytes);
const packLimit = Number(process.env.REGION_PACK_BUDGET ?? budgets.regionPackJsGzipBytes);
// The region the game starts in, whose pack is on the start path.
const START_REGION = 'dawnmeadow';

const html = readFileSync(join(dist, 'index.html'), 'utf8');
const files = new Set();
for (const m of html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^"]+\.js)"/g)) {
  files.add(m[1].replace(/^\//, ''));
}
if (files.size === 0) {
  console.error('check-bundle: no boot JS found in dist/client/index.html');
  process.exit(1);
}

const gz = (f) => gzipSync(readFileSync(join(dist, f))).length;
let shell = 0;
for (const f of files) {
  if (!existsSync(join(dist, f))) {
    console.error(`check-bundle: ${f} referenced but missing`);
    process.exit(1);
  }
  const size = gz(f);
  shell += size;
  console.log(`Shell ${f}: ${size} B gzip`);
}
console.log(`Shell JS total: ${shell} B gzip, budget ${shellLimit} B`);

// The start path: the shell, the chunk main.ts imports for the default scene (world-*), the chunk
// worker the world streams through, the start region's pack, and whatever those import
// statically. The two demo scenes (scene-*, ui-*) load only for `?scene=` and are not on it.
const assets = join(dist, 'assets');
const all = readdirSync(assets).filter((n) => n.endsWith('.js'));
const packs = all.filter((n) => /^region-[a-z0-9_]+-/.test(n)).sort();
const regionOf = (n) => /^region-([a-z0-9_]+)-/.exec(n)[1];
const roots = [
  ...all.filter((n) => /^(world|chunkWorker)-/.test(n)),
  ...packs.filter((n) => regionOf(n) === START_REGION),
];
if (!roots.some((n) => n.startsWith('region-'))) {
  console.error(`check-bundle: no pack for the start region ${START_REGION} in dist/client/assets`);
  process.exit(1);
}
const seen = new Set();
const queue = [...[...files].map((f) => f.replace(/^assets\//, '')), ...roots];
while (queue.length > 0) {
  const n = queue.pop();
  if (seen.has(n) || !existsSync(join(assets, n))) continue;
  seen.add(n);
  const src = readFileSync(join(assets, n), 'utf8');
  for (const m of src.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) queue.push(m[1]);
}
let total = 0;
for (const n of seen) {
  const size = gz(`assets/${n}`);
  total += size;
  if (!files.has(`assets/${n}`)) console.log(`game assets/${n}: ${size} B gzip`);
}
console.log(`Play-ready JS total: ${total} B gzip, budget ${limit} B`);
let failed = false;
// Each pack on its own: the pack's chunk, not the shared chunks it reads (those are on the
// start path already).
for (const n of packs) {
  const size = gz(`assets/${n}`);
  console.log(`Region pack ${regionOf(n)} assets/${n}: ${size} B gzip, budget ${packLimit} B`);
  if (size > packLimit) {
    console.error(
      `check-bundle: FAIL region pack ${regionOf(n)} over budget by ${size - packLimit} B`,
    );
    failed = true;
  }
}
if (shell > shellLimit) {
  console.error(`check-bundle: FAIL shell over budget by ${shell - shellLimit} B`);
  failed = true;
}
if (total > limit) {
  console.error(`check-bundle: FAIL Play-ready JS over budget by ${total - limit} B`);
  failed = true;
}
if (failed) process.exit(1);
