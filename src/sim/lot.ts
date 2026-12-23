import { SHOP_BALANCE as B } from '../content/balance/shop';
import { bestPrice } from './economy';

/**
 * A lot is what one haggle is about (POW-M8-28): one piece, a stack, or a whole basket. The two
 * sides agree on one sum for all of it. Every unit still changes hands at a whole price between its
 * opening price and `bestPrice`, so a lot can reach no price that a single piece could not.
 */
export interface LotLine {
  item: string;
  /** Bag slot of what is sold. -1 when buying. */
  slot: number;
  qty: number;
  /** The opening price of one. */
  open: number;
  /** False when the shopkeeper is done haggling on it today: it goes along at the opening price. */
  moves: boolean;
}

export interface LotPiece {
  item: string;
  slot: number;
  qty: number;
  each: number;
}

type Dir = 'buy' | 'sell';

/** What the lot comes to at the opening prices. */
export const lotOpen = (lines: readonly LotLine[]): number =>
  lines.reduce((n, l) => n + l.open * l.qty, 0);

/** How far one unit of a line can move, in coin. */
const reach = (dir: Dir, l: LotLine): number =>
  l.moves ? Math.abs(bestPrice(dir, l.open) - l.open) : 0;

/**
 * The most coin a haggle can win on the lot. Buying, each unit's own best price adds up. Selling, a
 * single piece always moves by at least one coin, which would double the price of a heap of moss,
 * so a lot moves by its share of the whole sum. `purse` is what the shopkeeper can pay in all.
 */
export function lotReach(dir: Dir, lines: readonly LotLine[], purse = Infinity): number {
  const units = lines.reduce((n, l) => n + reach(dir, l) * l.qty, 0);
  if (dir === 'buy' || units === 0) return units;
  const open = lotOpen(lines.filter((l) => l.moves));
  const share = Math.max(1, bestPrice('sell', open) - open);
  return Math.max(0, Math.min(units, share, purse - lotOpen(lines)));
}

/** The sum an offer asks for: `low` asks for all a haggle can win, `fair` for `fairShare` of it. */
export function lotAsk(
  dir: Dir,
  lines: readonly LotLine[],
  kind: 'low' | 'fair',
  purse = Infinity,
): number {
  const most = lotReach(dir, lines, purse);
  const part = Math.floor((most * B.fairShare) / 100);
  const move = kind === 'low' ? most : dir === 'sell' ? Math.min(most, Math.max(1, part)) : part;
  return lotOpen(lines) + (dir === 'buy' ? -move : move);
}

/** The lot at an agreed sum, as pieces at whole prices. They add up to exactly `sum`. */
export function lotPieces(dir: Dir, lines: readonly LotLine[], sum: number): LotPiece[] {
  const sign = dir === 'buy' ? -1 : 1;
  const caps = lines.map((l) => reach(dir, l) * l.qty);
  const all = caps.reduce((n, c) => n + c, 0);
  const move = Math.min(all, Math.abs(sum - lotOpen(lines)));
  const share = caps.map((c) => (all > 0 ? Math.floor((move * c) / all) : 0));
  let left = move - share.reduce((n, x) => n + x, 0);
  caps.forEach((c, i) => {
    const more = Math.min(left, c - share[i]!);
    share[i]! += more;
    left -= more;
  });
  const out: LotPiece[] = [];
  lines.forEach((l, i) => {
    const step = Math.floor(share[i]! / l.qty);
    const extra = share[i]! % l.qty;
    const add = (qty: number, by: number): void => {
      if (qty > 0) out.push({ item: l.item, slot: l.slot, qty, each: l.open + sign * by });
    };
    add(l.qty - extra, step);
    add(extra, step + 1);
  });
  return out;
}
