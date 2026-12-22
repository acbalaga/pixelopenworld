/**
 * The game's emblem (POW-M12-07): a stone portal at night with the daylight world inside it, 32 by
 * 32. The app icons are this drawing at whole scales, and the title and the loading screen show the
 * same gate, so the icon on a phone's home screen is the first thing the player sees move.
 */
export const EMBLEM_SIZE = 32;

const NIGHT = 0;
const STONE = [16, 17, 18, 19] as const;
const RIM = [24, 25, 26, 27] as const;
const SKY = [13, 14, 15] as const;
const SUN = [22, 23, 47] as const;
const PEAK = [29, 30, 3] as const;
const LEAF = [8, 9, 10, 11] as const;
const PATH = [5, 6] as const;

const CX = 15.5;
const CY = 14.5;

/** How far (x, y) is from the middle of an ellipse, 1 on its edge. */
const reach = (x: number, y: number, rx: number, ry: number): number =>
  Math.hypot((x - CX) / rx, (y - CY) / ry);

/** What the gate looks onto: a pale sky, a low sun, snow peaks, and a path over green hills. */
function world(x: number, y: number): number {
  const hill = 17 + Math.round(Math.sin((x - 6) * 0.42) * 1.2);
  if (y >= hill) {
    const mid = 15.5 + Math.sin((y - 16) * 0.6) * 1.4;
    if (Math.abs(x - mid) <= 0.6 + (y - hill) * 0.16) return PATH[x > mid ? 0 : 1];
    if (y === hill) return LEAF[3];
    return y > hill + 3 ? LEAF[1] : LEAF[2];
  }
  for (const [px, top, half] of [
    [12, 9, 1],
    [19, 12, 1.1],
  ] as const) {
    const w = (y - top) * half;
    if (y >= top && Math.abs(x - px) <= w) {
      if (y - top < 3 && x <= px) return PEAK[2];
      return x <= px ? PEAK[1] : PEAK[0];
    }
  }
  const sun = Math.hypot(x - 18.5, y - 8.5);
  if (sun < 1.6) return SUN[2];
  if (sun < 2.4) return SUN[1];
  return y < 7 ? SKY[1] : SKY[2];
}

/** The emblem as rows of palette indices. */
export function emblem(): number[][] {
  const g = Array.from({ length: EMBLEM_SIZE }, () => Array<number>(EMBLEM_SIZE).fill(NIGHT));
  const set = (x: number, y: number, c: number): void => {
    const row = g[y];
    if (row && x >= 0 && x < EMBLEM_SIZE) row[x] = c;
  };
  // The mound the gate stands on, behind its foot.
  for (let y = 25; y <= 29; y++)
    for (let x = 0; x < EMBLEM_SIZE; x++) {
      const half = 13.5 - Math.max(0, 27 - y) * 1.6 - Math.max(0, y - 27) * 2;
      if (Math.abs(x - CX) > half) continue;
      const top = Math.abs(x - CX) > half - 1.7 || y === 25;
      set(x, y, y >= 29 ? LEAF[0] : top && x < CX ? LEAF[3] : x < 20 ? LEAF[2] : LEAF[1]);
    }
  // The ring: cut stones, lit from the top left, with a violet edge where the gate is open.
  for (let y = 0; y < EMBLEM_SIZE; y++)
    for (let x = 0; x < EMBLEM_SIZE; x++) {
      const out = reach(x, y, 11.6, 13.4);
      if (out > 1) continue;
      if (reach(x, y, 8, 9.8) <= 1) {
        const edge = reach(x, y, 7, 8.8) > 1;
        set(x, y, edge ? RIM[x + y < 28 ? 1 : 3] : world(x, y));
        continue;
      }
      const lit = -(x - CX) / 11.6 - ((y - CY) / 13.4) * 1.1;
      const step = lit > 0.62 ? 3 : lit > -0.1 ? 2 : lit > -0.75 ? 1 : 0;
      const turn = ((Math.atan2(y - CY, x - CX) / Math.PI) * 6 + 12.5) % 1;
      const joint = turn < 0.13;
      set(x, y, STONE[joint ? Math.max(0, step - 1) : step] as number);
    }
  // Two steps up to it.
  for (const [y, half] of [
    [26, 5],
    [27, 6],
    [28, 7],
  ] as const)
    for (let x = Math.ceil(CX - half); x <= CX + half; x++)
      set(x, y, y === 28 ? STONE[1] : x < CX + half - 3 ? STONE[3] : STONE[2]);
  return g;
}
