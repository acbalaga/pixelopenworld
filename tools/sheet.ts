import type { SpriteDef } from '../src/content/sprites/types';
import { fill, type newImage } from './bake-assets/png';
import { renderFrame } from './bake-assets/sheets';

/** Draws a frame of a sprite onto a contact sheet, `scale` px to a pixel. */
export function blit(
  img: ReturnType<typeof newImage>,
  s: SpriteDef,
  frame: string,
  x: number,
  y: number,
  scale: number,
): void {
  const f = renderFrame(s, frame);
  for (let j = 0; j < f.height; j++)
    for (let i = 0; i < f.width; i++) {
      const k = (j * f.width + i) * 4;
      if (f.data[k + 3] === 0) continue;
      fill(img, x + i * scale, y + j * scale, scale, scale, [
        f.data[k] as number,
        f.data[k + 1] as number,
        f.data[k + 2] as number,
      ]);
    }
}
