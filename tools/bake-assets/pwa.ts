/**
 * PWA assets from one authored pixel emblem (tech/03 "Icons and PWA assets"): the icons at integer
 * scales, a maskable icon with the safe zone respected, and the web app manifest. Colors come from
 * the master palette. Output goes to `public/`, where Vite copies it to the site root.
 */
import { PALETTE } from '../../src/content/sprites/palette';
import { EMBLEM_SIZE, emblem } from '../../src/content/sprites/ui/emblem';
import { encodePng, fill, hex, newImage, put, type Rgba } from './png';

/** The emblem's background, which is also the page's theme color. */
const BG = 0;

/** Draws the emblem at an integer scale, centred on a square canvas of `size` px over `bg`. */
function render(size: number, scale: number, bgHex: string): Rgba {
  const img = newImage(size, size);
  fill(img, 0, 0, size, size, hex(bgHex));
  const off = Math.floor((size - EMBLEM_SIZE * scale) / 2);
  const g = emblem();
  for (let y = 0; y < EMBLEM_SIZE; y++)
    for (let x = 0; x < EMBLEM_SIZE; x++) {
      const c = g[y]?.[x];
      if (c === undefined) continue;
      const rgb = hex(PALETTE[c] as string);
      for (let dy = 0; dy < scale; dy++)
        for (let dx = 0; dx < scale; dx++)
          put(img, off + x * scale + dx, off + y * scale + dy, rgb);
    }
  return img;
}

/** The colors the manifest and the page share. Both come from the palette. */
export const THEME = PALETTE[BG] as string;

export const MANIFEST = {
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
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: '/icons/icon-maskable-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
} as const;

/** Every generated PWA file, keyed by path under `public/`. */
export function bakePwa(): Map<string, Uint8Array | string> {
  const out = new Map<string, Uint8Array | string>();
  // 6 x 32 = 192, 16 x 32 = 512. The maskable icon keeps the emblem inside the central 80%, a
  // circle of radius 40% of the side (204 px): at 11 x 32 = 352 px the ring and the mound
  // fit it, because the corners of the emblem are empty.
  out.set('icons/icon-192.png', encodePng(render(192, 6, THEME)));
  out.set('icons/icon-512.png', encodePng(render(512, 16, THEME)));
  out.set('icons/icon-maskable-512.png', encodePng(render(512, 11, THEME)));
  out.set('manifest.webmanifest', `${JSON.stringify(MANIFEST, null, 2)}\n`);
  return out;
}
