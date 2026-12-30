/** Small text helpers. */

/** Puts values into a string's `{name}` places. A name with no value leaves nothing. */
export const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/** Play time in words: `45 min`, `3 h 20 min`. */
export function playedText(sec: number): string {
  const m = Math.max(1, Math.round(sec / 60));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}
