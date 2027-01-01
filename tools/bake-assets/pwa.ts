/**
 * PWA assets from the authored app icons (tech/03 "Icons and PWA assets"): each icon at integer
 * scales, a maskable one with the safe zone respected, and a web app manifest for each. Colors come
 * from the master palette. Output goes to `public/`, where Vite copies it to the site root.
 */
import { PALETTE } from '../../src/content/sprites/palette';
import { LIT } from '../../src/content/sprites/storybook';
import { ICON_ART, iconArt } from '../../src/content/sprites/ui/appIcons';
import { APP_ICONS, iconPath, manifestPath, type AppIcon } from '../../src/content/ui/appIcons';
import { encodePng, fill, hex, newImage, type Rgba } from './png';

/** The page's theme color. */
const BG = 0;

/** The middle of an icon at an integer scale, as much of it as fills a square of `size` px. */
function render(id: AppIcon, size: number, scale: number): Rgba {
  const img = newImage(size, size);
  const off = Math.floor((size - ICON_ART * scale) / 2);
  iconArt(id).forEach((row, y) =>
    row.forEach((c, x) =>
      fill(img, off + x * scale, off + y * scale, scale, scale, hex(LIT[c] as string)),
    ),
  );
  return img;
}

/** The colors the manifest and the page share. Both come from the palette. */
export const THEME = PALETTE[BG] as string;

const manifest = (id: AppIcon): object => ({
  name: 'Pixel Open World',
  short_name: 'Pixel World',
  description: 'A pixel RPG that plays in the browser and keeps playing offline.',
  id: '/',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'any',
  background_color: THEME,
  theme_color: THEME,
  icons: [
    { src: iconPath(id, '192'), sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: iconPath(id, '512'), sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: iconPath(id, 'maskable-512'),
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
});

/** Every generated PWA file, keyed by path under `public/`. */
export function bakePwa(): Map<string, Uint8Array | string> {
  const out = new Map<string, Uint8Array | string>();
  const put = (path: string, v: Uint8Array | string): unknown => out.set(path.slice(1), v);
  // 3 x 64 = 192, 8 x 64 = 512, and 3 x 60 = 180 for an iPhone's home screen. At 6 the maskable
  // icon shows nearly the whole drawing, which puts its subject inside Android's safe zone, a
  // circle of 40% of the side.
  for (const id of APP_ICONS) {
    put(iconPath(id, '192'), encodePng(render(id, 192, 3)));
    put(iconPath(id, '512'), encodePng(render(id, 512, 8)));
    put(iconPath(id, 'apple-180'), encodePng(render(id, 180, 3)));
    put(iconPath(id, 'maskable-512'), encodePng(render(id, 512, 6)));
    put(manifestPath(id), `${JSON.stringify(manifest(id), null, 2)}\n`);
  }
  return out;
}
