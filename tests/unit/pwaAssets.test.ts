import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PALETTE } from '../../src/content/sprites/palette';
import { LIT } from '../../src/content/sprites/storybook';
import { APP_ICONS, iconPath, manifestPath } from '../../src/content/ui/appIcons';
import { decodePng } from '../../tools/bake-assets/png';

const pub = (p: string): Buffer => readFileSync(join(process.cwd(), 'public', p));
const manifest = JSON.parse(pub('manifest.webmanifest').toString('utf8')) as {
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  display: string;
  theme_color: string;
  background_color: string;
  icons: { src: string; sizes: string; type: string; purpose: string }[];
};

describe('web app manifest (installability checklist)', () => {
  it('has the fields a browser needs to offer install', () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
  });
  it('takes its colors from the palette', () => {
    expect(PALETTE).toContain(manifest.theme_color);
    expect(manifest.background_color).toBe(manifest.theme_color);
  });
  it('has 192 and 512 icons and a maskable one, all real PNGs of the stated size', () => {
    const purposes = manifest.icons.map((i) => `${i.sizes}:${i.purpose}`).sort();
    expect(purposes).toEqual(['192x192:any', '512x512:any', '512x512:maskable']);
    for (const i of manifest.icons) {
      const img = decodePng(pub(i.src.slice(1)));
      expect(`${img.width}x${img.height}`).toBe(i.sizes);
    }
  });
  it('fills every icon to its edges, because phones cut the corners themselves', () => {
    for (const id of APP_ICONS)
      for (const file of ['192', '512', 'maskable-512', 'apple-180'] as const) {
        const img = decodePng(pub(iconPath(id, file).slice(1)));
        expect(img.data.every((v, i) => i % 4 !== 3 || v === 255)).toBe(true);
      }
  });
  it('gives each icon to choose a manifest that differs in nothing but the icon', () => {
    for (const id of APP_ICONS) {
      const m = JSON.parse(pub(manifestPath(id).slice(1)).toString('utf8')) as typeof manifest;
      expect({ ...m, icons: [] }).toEqual({ ...manifest, icons: [] });
      expect(m.icons.map((i) => i.src)).toEqual(
        manifest.icons.map((i) => i.src.replace('gate', id)),
      );
      for (const i of m.icons) {
        const img = decodePng(pub(i.src.slice(1)));
        expect(`${img.width}x${img.height}`).toBe(i.sizes);
      }
    }
  });
  it('keeps the maskable gate inside the safe zone, a circle of 40% of the side', () => {
    const maskable = manifest.icons.find((i) => i.purpose === 'maskable');
    const img = decodePng(pub((maskable as { src: string }).src.slice(1)));
    const stone = new Set([16, 17, 18, 19].map((i) => LIT[i]));
    const c = img.width / 2;
    let seen = 0;
    let far = 0;
    for (let y = 0; y < img.height; y++)
      for (let x = 0; x < img.width; x++) {
        const i = (y * img.width + x) * 4;
        const color = `#${Buffer.from(img.data.slice(i, i + 3)).toString('hex')}`;
        if (!stone.has(color)) continue;
        seen++;
        far = Math.max(far, Math.hypot(x + 0.5 - c, y + 0.5 - c));
      }
    expect(seen).toBeGreaterThan(10_000);
    expect(far).toBeLessThanOrEqual(img.width * 0.4);
  });
  it('is linked from the page, with an apple touch icon', () => {
    const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
    const touch = /rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/.exec(html)?.[1];
    const img = decodePng(pub((touch as string).slice(1)));
    expect([img.width, img.height]).toEqual([180, 180]);
  });
});
