/** A kind of site at each of these tiles. */
export const all = (kind: string, spots: readonly (readonly [number, number])[]) =>
  spots.map(([x, y]) => ({ kind, x, y }));
