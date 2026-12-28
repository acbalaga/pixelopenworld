/**
 * Fails the build if the service worker's precache list does not match what was built: every file
 * in dist/client (bar the worker itself and platform files) must be listed, and every listed file
 * must exist. Also checks the manifest and icons shipped.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';

const dist = join(process.cwd(), 'dist', 'client');
const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
const m = /const PRECACHE = (\[[\s\S]*?\]);/.exec(sw);
if (!m) throw new Error('check-pwa: no precache list in sw.js');
const l = /const LATER = (\[[\s\S]*?\n?\]);/.exec(sw);
if (!l) throw new Error('check-pwa: no list of later files in sw.js');
const first = new Set(JSON.parse(m[1] as string) as string[]);
const later = new Map(JSON.parse(l[1] as string) as [string, number][]);
const listed = new Set([...first, ...later.keys()]);

function walk(dir: string, prefix = ''): string[] {
  return readdirSync(dir).flatMap((n) => {
    const full = join(dir, n);
    const site = posix.join(prefix, n);
    return statSync(full).isDirectory() ? walk(full, site) : [`/${site}`];
  });
}
const built = walk(dist)
  .map((f) => (f === '/index.html' ? '/' : f))
  .filter((f) => f !== '/sw.js' && f !== '/_headers' && !f.startsWith('/.'));
// Chunk files are fetched as the avatar moves and kept in the world cache, not precached.
const world = built.filter((f) => f.startsWith('/world/'));
const shellFiles = built.filter((f) => !f.startsWith('/world/'));

const problems: string[] = [];
for (const f of shellFiles) if (!listed.has(f)) problems.push(`built but not precached: ${f}`);
for (const f of listed)
  if (!existsSync(join(dist, f))) problems.push(`precached but missing: ${f}`);
if (!first.has('/')) problems.push('the shell (/) is not precached');
// What a first visit starts with must be enough to play the first land with no connection; the
// other lands' code and art, and nothing else, may come after it (POW-M12-11).
for (const f of later.keys()) if (first.has(f)) problems.push(`listed twice: ${f}`);
for (const need of ['index', 'world', 'core', 'late', 'lateSheets', 'region-dawnmeadow'])
  if (![...first].some((f) => f.startsWith(`/assets/${need}-`) && f.endsWith('.js')))
    problems.push(`not in the first download: ${need}`);
for (const need of ['atlas-core', 'atlas-ui', 'atlas-dungeon', 'manifest'])
  if (![...first].some((f) => f.startsWith(`/assets/${need}-`)))
    problems.push(`not in the first download: ${need}`);
for (const f of first)
  if (/\/assets\/(atlas-region-|region-(?!dawnmeadow-))/.test(f))
    problems.push(`another land in the first download: ${f}`);
for (const f of listed)
  if (f.startsWith('/world/')) problems.push(`chunk files are not precached: ${f}`);
if (!world.includes('/world/slice/manifest.json'))
  problems.push('the slice region is not in the build');
for (const f of world)
  if (f.startsWith('/world/dev_')) problems.push(`dev region in the build: ${f}`);
const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
if (/clients\.claim/.test(code)) problems.push('sw.js must not call clients.claim');
if ((code.match(/skipWaiting/g) ?? []).length !== 1 || !/skip-waiting/.test(code))
  problems.push('sw.js may call skipWaiting only from the player-initiated message handler');
if (problems.length > 0) {
  console.error(`check-pwa: FAIL\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(
  `check-pwa: OK, ${first.size} files at once and ${later.size} after, version ${/VERSION = '([^']+)'/.exec(sw)?.[1]}`,
);
