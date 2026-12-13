// Region packs load with their region (POW-M8-00). Fails if:
//  - a module outside src/platform/world/packs.ts imports a region pack, or packs.ts imports one
//    statically (each pack must stay a dynamic chunk of its own);
//  - game code (sim, UI, render, saves, platform, the shell) imports anything under
//    src/content/regions, or the sim uses a dynamic import at all (sim purity);
//  - after a build: a module from src/content/regions is in a chunk that is not its region's pack,
//    a pack chunk is named in index.html (script or modulepreload), or a production build carries
//    the slice pack (dev and e2e builds only).
// The build half reads dist/chunk-report.json, which vite.config.ts writes beside dist/client.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REGIONS = 'src/content/regions/';
const LOADER = 'src/platform/world/packs.ts';
/** Game code that must read region content only through the registry, never from a module. */
const NO_REGION_IMPORTS = [
  'src/sim/',
  'src/ui/',
  'src/render/',
  'src/save/',
  'src/platform/',
  'src/shell/',
  'src/demo/',
  'src/main.ts',
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

export interface Import {
  /** Repo-relative path of the module imported, without extension. */
  target: string;
  dynamic: boolean;
}

/** The relative imports of one source file, resolved to repo-relative paths. */
export function importsOf(root: string, file: string, text: string): Import[] {
  const out: Import[] = [];
  const add = (spec: string, dynamic: boolean): void => {
    if (!spec.startsWith('.')) return;
    const abs = resolve(dirname(join(root, file)), spec);
    out.push({
      target: relative(root, abs)
        .split(sep)
        .join('/')
        .replace(/\.tsx?$/, ''),
      dynamic,
    });
  };
  for (const m of text.matchAll(/\b(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g))
    add(m[1]!, false);
  for (const m of text.matchAll(/^\s*import\s*['"]([^'"]+)['"]/gm)) add(m[1]!, false);
  for (const m of text.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) add(m[1]!, true);
  return out;
}

const isPack = (target: string): boolean =>
  /^src\/content\/regions\/[a-z0-9_]+\/pack$/.test(target);

/** Checks source files: `files` maps repo-relative paths to their text. One message per fault. */
export function checkSources(root: string, files: ReadonlyMap<string, string>): string[] {
  const faults: string[] = [];
  for (const [file, text] of files) {
    const imports = importsOf(root, file, text);
    for (const im of imports) {
      if (isPack(im.target)) {
        if (file !== LOADER)
          faults.push(`${file}: imports the pack ${im.target}; only ${LOADER} may`);
        else if (!im.dynamic) faults.push(`${file}: imports the pack ${im.target} statically`);
      }
      if (
        im.target.startsWith(REGIONS) &&
        file !== LOADER &&
        NO_REGION_IMPORTS.some((p) => file.startsWith(p))
      )
        faults.push(`${file}: imports region content ${im.target}`);
    }
    // `import('./x').T` is a type, not a load: it is followed by a dot.
    if (
      file.startsWith('src/sim/') &&
      /\bimport\s*\([^)]*\)(?!\s*\.)/.test(text.replace(/\/\/.*$/gm, ''))
    )
      faults.push(`${file}: the sim uses a dynamic import`);
  }
  return faults;
}

export interface ChunkReport {
  mode: string;
  chunks: { file: string; modules: Record<string, number> }[];
}

/** Checks a build's chunks and index.html. One message per fault. */
export function checkBuild(report: ChunkReport, html: string): string[] {
  const faults: string[] = [];
  const regionOf = (m: string): string | null =>
    m.startsWith(REGIONS) ? (m.slice(REGIONS.length).split('/')[0] ?? null) : null;
  let packs = 0;
  for (const c of report.chunks) {
    const name = c.file.split('/').pop() ?? c.file;
    const chunkRegion = /^region-([a-z0-9_]+)-/.exec(name)?.[1] ?? null;
    if (chunkRegion) packs++;
    if (chunkRegion && html.includes(name))
      faults.push(`${c.file}: a region pack is named in index.html`);
    if (chunkRegion === 'slice' && report.mode === 'production')
      faults.push(`${c.file}: the slice pack is in a production build`);
    for (const m of Object.keys(c.modules)) {
      const r = regionOf(m);
      if (r === null) continue;
      if (r !== chunkRegion) faults.push(`${c.file}: holds ${m}, which belongs in the ${r} pack`);
      if (r === 'slice' && report.mode === 'production')
        faults.push(`${c.file}: holds ${m} in a production build`);
    }
  }
  if (packs === 0) faults.push('no region pack chunk (assets/region-*) in the build');
  return faults;
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = new Map<string, string>();
  for (const f of walk(join(root, 'src')))
    files.set(relative(root, f).split(sep).join('/'), readFileSync(f, 'utf8'));
  const faults = checkSources(root, files);
  const reportFile = join(root, 'dist', 'chunk-report.json');
  let built = '';
  if (existsSync(reportFile)) {
    const report = JSON.parse(readFileSync(reportFile, 'utf8')) as ChunkReport;
    const html = readFileSync(join(root, 'dist', 'client', 'index.html'), 'utf8');
    faults.push(...checkBuild(report, html));
    const packs = report.chunks.filter((c) => /(^|\/)region-/.test(c.file)).map((c) => c.file);
    built = `, ${report.mode} build with ${packs.length} packs (${packs.join(', ')})`;
  } else {
    faults.push('dist/chunk-report.json is missing: run `npm run build` first');
  }
  if (faults.length > 0) {
    console.error(`check-packs: FAIL\n  ${faults.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`check-packs: OK, ${files.size} source files${built}`);
}
