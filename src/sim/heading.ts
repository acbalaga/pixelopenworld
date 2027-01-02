/** The side a step goes to (0 north, 2 east, 4 south, 6 west), or `keep` for no step at all. */
export const cardinal = (dx: number, dy: number, keep: 0 | 2 | 4 | 6): 0 | 2 | 4 | 6 =>
  dx === 0 && dy === 0 ? keep : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 6) : dy > 0 ? 4 : 0;
