/**
 * Storybook shading (D38, POW-M12-07A): what turns finished art into the storybook look. The bake
 * runs it over every baked sprite, and the character composer runs it over a character, because a
 * character is put together in the game from parts. Nothing here draws a sprite.
 */
import { TRANSPARENT } from './grid';
import { PALETTE, PAPER, SHADOW, shadedOutline } from './palette';

/** How many sun patches there are to pick from (`fx.sun_*`). */
export const SUN_PATCHES = 3;

const OUTLINE = 0;

/** The four direct neighbors count double: they are what a line borders. */
const NEAR: readonly (readonly [number, number, number])[] = [
  [0, -1, 2],
  [-1, 0, 2],
  [1, 0, 2],
  [0, 1, 2],
  [-1, -1, 1],
  [1, -1, 1],
  [-1, 1, 1],
  [1, 1, 1],
];

/**
 * Recolors dark lines. A pixel in the darkest neutral that touches color takes the outline shade of
 * the material it touches most, so a green thing has a deep green edge and a red one a wine edge. A
 * dark area with no color beside it (a doorway, a pit) stays as dark as it was.
 */
export function colorOutlines(px: Uint8Array, w: number, h: number): Uint8Array {
  const out = px.slice();
  const votes = new Uint8Array(64);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (px[y * w + x] !== OUTLINE) continue;
      votes.fill(0);
      let best = OUTLINE;
      let most = 0;
      for (const [dx, dy, weight] of NEAR) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const v = px[ny * w + nx] as number;
        if (v === TRANSPARENT || v === OUTLINE) continue;
        const shade = shadedOutline(v);
        const n = (votes[shade] as number) + weight;
        votes[shade] = n;
        if (n > most) {
          most = n;
          best = shade;
        }
      }
      out[y * w + x] = best;
    }
  return out;
}

/** An oval of shadow on the ground, in the px of the frame it lies in. */
export interface Oval {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** Lays a flat oval of shadow under what is already drawn. */
export function castOval(px: Uint8Array, w: number, h: number, o: Oval): void {
  for (let y = Math.max(0, Math.floor(o.cy - o.ry)); y < Math.min(h, o.cy + o.ry); y++)
    for (let x = Math.max(0, Math.floor(o.cx - o.rx)); x < Math.min(w, o.cx + o.rx); x++) {
      const dx = (x + 0.5 - o.cx) / o.rx;
      const dy = (y + 0.5 - o.cy) / o.ry;
      if (dx * dx + dy * dy <= 1 && px[y * w + x] === TRANSPARENT) px[y * w + x] = SHADOW;
    }
}

/**
 * The light on the world: highlights lean warm, darks lean blue-violet, and color and contrast rise
 * a little. It is worked out per palette color when the art is baked, so it costs a frame nothing.
 * The hour's and the weather's tint still go over the finished frame.
 */
function lit(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const dark = (1 - lum) ** 2;
  const warm = lum * (1 - lum) * 4;
  const tone = (v: number, light: number, shade: number): string => {
    const rich = lum + (v - lum) * 1.16;
    const strong = 0.46 + (rich - 0.46) * 1.07;
    const n = Math.round((strong + light * warm + shade * dark) * 255);
    return Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0');
  };
  return `#${tone(r, 0.03, 0.012)}${tone(g, 0.014, 0.002)}${tone(b, -0.03, 0.05)}`;
}

/**
 * The palette as the world shows it, by index. The parchment and wood of the interface keep their
 * own colors, so a drawn button and a DOM sheet match.
 */
export const LIT: readonly string[] = PALETTE.map((hex, i) => (i >= PAPER ? hex : lit(hex)));
