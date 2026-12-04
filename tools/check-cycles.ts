// Fails on import cycles under src/sim (POW-M6-40). A cycle there works until a load-order change
// (a chunk split, a new entry) runs a module before its dependency has finished, and then it
// breaks at boot. Imports erased at build time (type-only) are not edges.
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const simDir = join(root, 'src', 'sim');

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : [];
  });

const resolveImport = (from: string, spec: string): string | null => {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec.replace(/\.js$/, ''));
  for (const c of [`${base}.ts`, join(base, 'index.ts')]) if (existsSync(c)) return c;
  return null;
};

// Runtime edges only: transpile each file the way the build does (imports used only as types are
// elided), then read the import specifiers left in the output.
const edges = new Map<string, string[]>();
for (const f of walk(simDir)) {
  const js = ts.transpileModule(readFileSync(f, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  const out: string[] = [];
  for (const m of js.matchAll(
    /(?:^|\n)\s*(?:import|export)\b[^;]*?\bfrom\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g,
  )) {
    const t = resolveImport(f, (m[1] ?? m[2]) as string);
    if (t && t.startsWith(simDir)) out.push(t);
  }
  edges.set(f, out);
}

// Tarjan strongly connected components. An edge whose two ends share a component is on a cycle.
const index = new Map<string, number>();
const low = new Map<string, number>();
const onStack = new Set<string>();
const stack: string[] = [];
const comp = new Map<string, number>();
let counter = 0;
let comps = 0;
const connect = (v: string): void => {
  index.set(v, counter);
  low.set(v, counter);
  counter++;
  stack.push(v);
  onStack.add(v);
  for (const w of edges.get(v) ?? []) {
    if (!index.has(w)) {
      connect(w);
      low.set(v, Math.min(low.get(v) as number, low.get(w) as number));
    } else if (onStack.has(w)) {
      low.set(v, Math.min(low.get(v) as number, index.get(w) as number));
    }
  }
  if (low.get(v) === index.get(v)) {
    let w: string;
    do {
      w = stack.pop() as string;
      onStack.delete(w);
      comp.set(w, comps);
    } while (w !== v);
    comps++;
  }
};
for (const n of edges.keys()) if (!index.has(n)) connect(n);

const rel = (p: string): string => relative(root, p).split('\\').join('/');
const cyclic: string[] = [];
for (const [from, tos] of edges) {
  for (const to of tos) {
    if (from === to || comp.get(from) === comp.get(to)) cyclic.push(`${rel(from)} -> ${rel(to)}`);
  }
}
cyclic.sort();

// Cycles that predate this check are listed in the baseline and shrink as they are fixed. An edge
// that lands on a cycle and is not in the baseline fails.
const baselinePath = join(root, 'tools', 'sim-cycles-baseline.json');
if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, JSON.stringify(cyclic, null, 2) + '\n');
  console.log(`check-cycles: baseline written, ${cyclic.length} edges on cycles`);
  process.exit(0);
}
const baseline = new Set<string>(
  existsSync(baselinePath) ? (JSON.parse(readFileSync(baselinePath, 'utf8')) as string[]) : [],
);
const added = cyclic.filter((e) => !baseline.has(e));
const now = new Set(cyclic);
const fixed = [...baseline].filter((e) => !now.has(e));
if (added.length > 0) {
  console.error('check-cycles: new import cycle under src/sim. These edges close a cycle:');
  for (const e of added) console.error(`  ${e}`);
  console.error(
    'Break the cycle (move the shared piece to a leaf module), do not add it to the baseline.',
  );
  process.exit(1);
}
if (fixed.length > 0) {
  console.log(
    `check-cycles: ${fixed.length} baseline edges are gone. Run: npx tsx tools/check-cycles.ts --update`,
  );
}
console.log(
  `check-cycles: ${edges.size} sim files, no new import cycles (${cyclic.length} legacy edges)`,
);
