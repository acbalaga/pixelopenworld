/** A tile inside a box of `x0, y0, x1, y1`, the far edges left out. */
export const inBox = (r: [number, number, number, number], x: number, y: number): boolean =>
  x >= r[0] && x < r[2] && y >= r[1] && y < r[3];

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Whether two boxes share any ground. Touching edges do not count. */
export const overlap = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
