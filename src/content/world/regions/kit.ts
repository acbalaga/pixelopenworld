/** Helpers for the region specs. */
import type { Placement, SpawnZone, TilePoint } from './types';

/** A stamp with its corner at `o`. */
export const stamp = (id: string, o: { x: number; y: number }): Placement => ({
  kind: id,
  stamp: id,
  x: o.x,
  y: o.y,
});

/** A tile of a stamp, in region tiles. */
export const at = (o: { x: number; y: number }, p: { x: number; y: number }): TilePoint => ({
  x: o.x + p.x,
  y: o.y + p.y,
});

/** The dice of the hand-drawn regions: the same numbers give the same roll. */
export function hash(a: number, b: number, c: number, d: number): number {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647) + d) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** One spawn zone a chunk, for each chunk whose sketch letter has a zone. */
export function zonesOf(
  chunks: readonly string[],
  zoneOf: Readonly<Record<string, Pick<SpawnZone, 'id' | 'roster'>>>,
): SpawnZone[] {
  const out: SpawnZone[] = [];
  const t = 32;
  chunks.forEach((row, cy) => {
    for (let cx = 0; cx < row.length; cx++) {
      const z = zoneOf[row[cx] as string];
      if (!z) continue;
      const x0 = cx * t;
      const y0 = cy * t;
      out.push({
        id: `${z.id}_${cx}_${cy}`,
        roster: z.roster,
        polygon: [
          { x: x0, y: y0 },
          { x: x0 + t - 1, y: y0 },
          { x: x0 + t - 1, y: y0 + t - 1 },
          { x: x0, y: y0 + t - 1 },
        ],
      });
    }
  });
  return out;
}
