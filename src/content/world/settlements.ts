/**
 * Where the settlements stand in a region, as the stamp, its top left tile and its size in tiles. Camps
 * do not count inside one (POW-M4-23C). A test checks these against the region spec's placements and
 * the stamps themselves: the sizes are written out so the game never loads every town's building plan
 * to learn four rectangles.
 */
export const REGION_SETTLEMENTS: Readonly<
  Record<string, readonly { stamp: string; x: number; y: number; w: number; h: number }[]>
> = {
  dawnmeadow: [
    { stamp: 'hearthford', x: 164, y: 164, w: 56, h: 56 },
    { stamp: 'millbrook', x: 272, y: 96, w: 28, h: 28 },
    { stamp: 'reedmouth', x: 296, y: 236, w: 24, h: 18 },
    { stamp: 'stonecrop', x: 164, y: 36, w: 26, h: 22 },
  ],
};

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The tile rectangles (x1 and y1 exclusive) of a region's settlements. */
export const settlementRects = (region: string): readonly Rect[] =>
  (REGION_SETTLEMENTS[region] ?? []).map((s) => ({
    x0: s.x,
    y0: s.y,
    x1: s.x + s.w,
    y1: s.y + s.h,
  }));

/** True when the tile is inside a settlement of the region. */
export function inSettlement(region: string, tx: number, ty: number): boolean {
  return settlementRects(region).some((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1);
}
