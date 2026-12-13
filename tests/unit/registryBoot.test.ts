import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/**
 * The game imports every module before boot registers the packs (POW-M8-00), so no module may read
 * region content while it is imported. Imported fresh here, with nothing registered, a module that
 * reads the registry at its top level throws.
 */

const root = join(process.cwd(), 'src');
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

describe('no module reads region content while it is imported', () => {
  it('imports every module under src with no pack registered', async () => {
    vi.resetModules();
    const registry = await import('../../src/content/registry');
    expect(registry.registeredRegions()).toEqual([]);
    const files = walk(root).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));
    const failed: string[] = [];
    for (const f of files) {
      try {
        await import(f);
      } catch (e) {
        // Only a read of region content counts here: a module that needs a browser to import
        // (a worker, the canvas) is not this test's business.
        const m = (e as Error).message;
        if (m.startsWith('content:')) failed.push(`${relative(root, f)}: ${m}`);
      }
    }
    expect(failed).toEqual([]);
    expect(registry.registeredRegions()).toEqual([]);
    vi.resetModules();
  }, 120_000);
});
