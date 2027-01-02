/** The middle one, or null of none. */
export const median = (xs: number[]): number | null => {
  if (xs.length === 0) return null;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.floor(a.length / 2)] as number;
};

/** One decimal, or "never". */
export const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));
