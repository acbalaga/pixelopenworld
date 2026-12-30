/** Small strokes that several sprite files draw with. */
import type { Img, Tones4 } from './img';

/** A straight line, ends included. */
export const line = (im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    im.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
};

/** Single pixels of one color. */
export const dots = (im: Img, c: number, at: readonly (readonly [number, number])[]): void => {
  for (const [x, y] of at) im.set(x, y, c);
};

/** A blade of grass from `foot` up to `top`, leaning by `lean`. */
export const blade = (im: Img, x: number, top: number, foot: number, c: number, lean = 0): void => {
  for (let y = foot; y >= top; y--)
    im.set(x + Math.round(((foot - y) / Math.max(1, foot - top)) * lean), y, c);
};

export const box = (
  im: Img,
  x: number,
  y: number,
  w: number,
  h: number,
  d: number,
  t: Tones4,
): void => {
  im.rect(x, y, x + w - 1, y + d - 1, t[2]);
  im.rect(x, y, x + w - 1, y, t[3]);
  im.rect(x, y + d, x + w - 1, y + h - 1, t[1]);
  im.rect(x + w - 1, y + d, x + w - 1, y + h - 1, t[0]);
  im.rect(x, y + h - 1, x + w - 1, y + h - 1, t[0]);
};

export const disc = (im: Img, cx: number, cy: number, r: number, c: number): void => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if (Math.hypot(x - cx, y - cy) <= r) im.set(x, y, c);
};

export const ring = (im: Img, cx: number, cy: number, r: number, wide: number, t: Tones4): void => {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r && d > r - wide) im.set(x, y, x + y < cx + cy ? t[3] : t[1]);
    }
};
