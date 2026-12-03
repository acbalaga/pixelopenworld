import type { Ledger } from './ledger';

/** Records one fair good made, by item. The integrity rules read it against the tokens spent. */
export function earnedTally(l: Ledger, item: string, n: number): void {
  const t = (l.fairGoods ??= {});
  t[item] = (t[item] ?? 0) + n;
}
