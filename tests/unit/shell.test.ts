import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// POW-M6-38: the page's shell never imports the game statically, so the game is a separate chunk.
describe('the shell', () => {
  const main = readFileSync(join(__dirname, '..', '..', 'src', 'main.ts'), 'utf8');

  it('statically imports only the stylesheet and the small shell modules, never the game', () => {
    // POW-M7-10 and 12 add the device class and the splash to the shell, and the chosen app icon has
    // to be in the page before it has loaded. Nothing from the game, the sim or the content tree may
    // come along, but for the device rule and the short list of icon names.
    const statics = [...main.matchAll(/^import\s.*$/gm)].map((m) => m[0]);
    expect(statics).toEqual([
      "import './style.css';",
      "import { commitDevice } from './platform/device';",
      "import { chosenIcon, showIcon } from './platform/pwa/icon';",
      "import { reportBoot } from './shared/boot';",
      "import { dropSplash, failSplash, preloadArt, startSplash } from './shell/splash';",
    ]);
    const shellFiles = [
      'platform/device.ts',
      'platform/pwa/icon.ts',
      'shared/boot.ts',
      'shell/splash.ts',
    ].map((f) => readFileSync(join(__dirname, '..', '..', 'src', f), 'utf8'));
    for (const src of shellFiles) {
      const from = [...src.matchAll(/^import\s[\s\S]*?from '([^']+)';/gm)].map((m) => m[1]);
      for (const f of from)
        expect(f, f).toMatch(
          /^(\.\.\/content\/balance\/device|\.\.\/\.\.\/content\/ui\/appIcons|\.\.\/shared\/boot|\.\.\/\.\.\/baked\/.*\?url)$/,
        );
    }
    const icons = readFileSync(join(__dirname, '..', '..', 'src/content/ui/appIcons.ts'), 'utf8');
    expect(icons).not.toMatch(/^import\s/m);
  });

  it('loads the game with a dynamic import', () => {
    expect(main).toContain("import('./game/world')");
  });

  it('removes the splash for the dev pages as well as the game', () => {
    expect(main).toMatch(/startsWith\('\/dev\/'\)\) dropSplash\(\)/);
  });

  it('has a text-free splash in the page: a mark, a ten-cell bar and a hidden reload button', () => {
    const html = readFileSync(join(__dirname, '..', '..', 'index.html'), 'utf8');
    const splash = /<div id="boot-splash"[^>]*>([\s\S]*?)<\/div>\s*<canvas/.exec(html)?.[1] ?? '';
    expect(splash).toContain('class="boot-mark"');
    expect(splash.match(/<i><\/i>/g)).toHaveLength(10);
    expect(splash).toMatch(/<button id="boot-retry"[^>]*hidden/);
    // No visible text: strip tags and attributes and nothing is left.
    expect(splash.replace(/<[^>]*>/g, '').trim()).toBe('');
  });
});
