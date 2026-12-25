/**
 * Clears the stray squares out of a region's mask (POW-M8-35). The ragged edges between chunks are
 * drawn cell by cell, so a cliff line came out as a row of teeth with loose boxes in front of it.
 * A cell of another height than three or more of its four neighbours takes the height and the
 * biome of those around it. Runs until nothing changes. Cells `keep` names stay as they are.
 */
export function tidyCliffs(
  biomes: string[],
  elevation: string[],
  rows: number,
  keep: (x: number, y: number) => boolean = () => false,
): void {
  const at = (g: readonly string[], x: number, y: number): string | undefined => g[y]?.[x];
  const put = (g: string[], x: number, y: number, c: string): void => {
    g[y] = `${g[y]!.slice(0, x)}${c}${g[y]!.slice(x + 1)}`;
  };
  for (let pass = 0, changed = true; changed && pass < 8; pass++) {
    changed = false;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < elevation[y]!.length; x++) {
        if (keep(x, y)) continue;
        const own = at(elevation, x, y);
        const near = [
          [0, -1],
          [-1, 0],
          [1, 0],
          [0, 1],
        ]
          .map(([dx, dy]) => [x + dx!, y + dy!] as const)
          .filter(([nx, ny]) => ny < rows && at(elevation, nx, ny) !== undefined);
        const other = near.filter(([nx, ny]) => at(elevation, nx, ny) !== own);
        if (other.length < Math.min(3, near.length)) continue;
        const [nx, ny] = other[0]!;
        put(elevation, x, y, at(elevation, nx, ny)!);
        put(biomes, x, y, at(biomes, nx, ny)!);
        changed = true;
      }
  }
}
