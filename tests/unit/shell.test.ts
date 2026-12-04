import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// POW-M6-38: the page's shell never imports the game statically, so the game is a separate chunk.
describe('the shell', () => {
  const main = readFileSync(join(__dirname, '..', '..', 'src', 'main.ts'), 'utf8');

  it('imports only the stylesheet statically', () => {
    const statics = [...main.matchAll(/^import\s.*$/gm)].map((m) => m[0]);
    expect(statics).toEqual(["import './style.css';"]);
  });

  it('loads each scene with a dynamic import', () => {
    for (const scene of ['scene', 'ui', 'world'])
      expect(main).toContain(`import('./demo/${scene}')`);
  });

  it('removes the splash for the dev pages as well as the game', () => {
    expect(main).toMatch(/startsWith\('\/dev\/'\)\) dropSplash\(\)/);
  });

  it('has a text-free splash in the page', () => {
    const html = readFileSync(join(__dirname, '..', '..', 'index.html'), 'utf8');
    expect(html).toMatch(/<div id="boot-splash" aria-hidden="true"><\/div>/);
  });
});
