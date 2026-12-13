import { describe, expect, it } from 'vitest';
import { checkBuild, checkSources, type ChunkReport } from '../../tools/check-packs';

/** The region pack check (POW-M8-00) on made-up sources and builds. */

const root = '/repo';
const sources = (files: Record<string, string>): Map<string, string> =>
  new Map(Object.entries(files));

describe('the pack check, on sources', () => {
  it('passes the loader importing packs dynamically', () => {
    const faults = checkSources(
      root,
      sources({
        'src/platform/world/packs.ts':
          "const a = () => import('../../content/regions/dawnmeadow/pack');",
        'src/sim/state.ts': "type T = import('./party').Party;",
      }),
    );
    expect(faults).toEqual([]);
  });

  it('fails a static import of a pack from the sim', () => {
    const faults = checkSources(
      root,
      sources({
        'src/sim/taming.ts': "import { PACK } from '../content/regions/dawnmeadow/pack';",
      }),
    );
    expect(faults.some((f) => f.includes('only src/platform/world/packs.ts may'))).toBe(true);
  });

  it('fails the loader importing a pack statically', () => {
    const faults = checkSources(
      root,
      sources({
        'src/platform/world/packs.ts': "import { PACK } from '../../content/regions/slice/pack';",
      }),
    );
    expect(faults).toEqual([
      'src/platform/world/packs.ts: imports the pack src/content/regions/slice/pack statically',
    ]);
  });

  it('fails game code that reads a region module directly, and a dynamic import in the sim', () => {
    const faults = checkSources(
      root,
      sources({
        'src/ui/x.ts': "import { NPCS } from '../content/regions/dawnmeadow/dialogue';",
        'src/sim/y.ts': "const m = await import('./z');",
      }),
    );
    expect(faults).toHaveLength(2);
  });

  it('lets region content import region content', () => {
    const faults = checkSources(
      root,
      sources({ 'src/content/regions/dawnmeadow/pack.ts': "import { NPCS } from './dialogue';" }),
    );
    expect(faults).toEqual([]);
  });
});

describe('the pack check, on a build', () => {
  const chunk = (file: string, ...modules: string[]) => ({
    file,
    modules: Object.fromEntries(modules.map((m) => [m, 1])),
  });
  const good = (mode: string, ...extra: ReturnType<typeof chunk>[]): ChunkReport => ({
    mode,
    chunks: [
      chunk('assets/index-a.js', 'src/main.ts'),
      chunk('assets/region-dawnmeadow-b.js', 'src/content/regions/dawnmeadow/pack.ts'),
      ...extra,
    ],
  });
  const html = '<script type="module" src="/assets/index-a.js"></script>';

  it('passes packs in their own chunks', () => {
    expect(checkBuild(good('production'), html)).toEqual([]);
  });

  it('fails region content in a start chunk', () => {
    const r = good(
      'production',
      chunk('assets/step-c.js', 'src/content/regions/dawnmeadow/creatures/meadow.ts'),
    );
    expect(checkBuild(r, html)).toHaveLength(1);
  });

  it('fails a pack named in index.html', () => {
    const page = `${html}<link rel="modulepreload" href="/assets/region-dawnmeadow-b.js">`;
    expect(checkBuild(good('production'), page)).toHaveLength(1);
  });

  it('fails the slice pack in a production build, and allows it in an e2e build', () => {
    const slice = chunk('assets/region-slice-d.js', 'src/content/regions/slice/pack.ts');
    expect(checkBuild(good('production', slice), html).length).toBeGreaterThan(0);
    expect(checkBuild(good('e2e', slice), html)).toEqual([]);
  });
});
