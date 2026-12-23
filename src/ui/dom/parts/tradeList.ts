import { UI_STRINGS as S } from '../../../content/strings/ui';
import { el, put } from './dom';
import { stepper, type Stepper } from './stepper';

/** One line of a shelf, a Bag or a seller's table. Its whole head is the touch target. */
export interface TradeRow {
  key: string;
  icon: HTMLElement;
  name: string;
  /** Quality, maker and affixes, beside the name. */
  tag?: string;
  price: string;
  /** Under the price: how many there are. */
  count?: string;
  /** Under the name: what the player already has. */
  sub?: string;
  /** Something to think about before trading it away. */
  note?: string;
  /** What it is and does, shown while the row is the last one touched. */
  detail?: string;
  /** How many the first tap picks. 1 when absent. */
  first?: number;
  /** Set when it cannot be traded now: the words the foot says when it is tapped. */
  blocked?: string;
  /** Buttons in the opened row, such as Keep. A blocked row with some still opens. */
  extras?: () => HTMLElement[];
}

export interface TradeFoot {
  /** The line over the buttons: what the basket comes to. */
  say: string;
  /** The button that trades the basket. */
  go: string;
}

export interface TradeList {
  list: HTMLElement;
  /** Fixed under the list, in reach of the thumb: what the basket comes to, and the button. */
  foot: HTMLElement;
  /** Says a line in the foot until the basket next changes. */
  say: (text: string) => void;
}

/**
 * The basket list every shop shares (POW-M8-28). A tap on a row picks it, a second tap puts it
 * back, and a picked row opens a stepper. The foot adds the basket up and trades it in one press.
 * Picking changes the page in place, so the list never jumps and a held button keeps its press.
 */
export function tradeList(o: {
  rows: readonly TradeRow[];
  /** Units picked by row key. The caller owns it, so it can outlive a redraw. */
  basket: Map<string, number>;
  /** The most of a row the basket can take now, and the words for what stops it there. */
  limit: (key: string) => { max: number; why: string };
  sum: (things: number, units: number) => TradeFoot;
  /** The foot's line while nothing is picked. */
  hint: string;
  message?: string;
  /** Said in place of an empty list. */
  empty: string;
  /** Shown while the basket is empty, beside the main button (Undo). */
  aside?: { label: string; run: () => void } | null;
  /**
   * A second way to trade the basket, beside the sum (Haggle). `why` says what is in the way, asked
   * on every change of the basket: the button then dims, and a tap says so.
   */
  deal?: { label: string; icon: HTMLElement; why: () => string; run: () => void } | undefined;
  onGo: () => void;
}): TradeList {
  const list = el('ul', 'pow-trade-list');
  const foot = el('div', 'pow-trade-foot');
  const line = el('p', 'pow-shop-msg pow-trade-say');
  line.setAttribute('role', 'status');
  const buttons = el('div', 'pow-trade-buttons');
  const side = el('button', 'pow-button pow-trade-side');
  side.type = 'button';
  side.dataset.key = 'trade-side';
  const go = el('button', 'pow-button pow-primary pow-trade-go');
  go.type = 'button';
  go.dataset.key = 'trade-go';
  put(buttons, side, go);
  const deal = o.deal ? el('button', 'pow-button pow-trade-deal') : null;
  if (deal && o.deal) {
    deal.type = 'button';
    deal.dataset.key = 'trade-deal';
    put(deal, o.deal.icon, el('span', '', o.deal.label));
  }
  put(foot, put(el('div', 'pow-trade-sum'), line, deal), buttons);

  let message = o.message ?? '';
  let open: string | null = null;
  const parts = new Map<
    string,
    { row: TradeRow; li: HTMLElement; head: HTMLButtonElement; more: HTMLElement; step?: Stepper }
  >();

  const syncFoot = (): void => {
    const picked = [...o.basket].filter(([, n]) => n > 0);
    const units = picked.reduce((n, [, q]) => n + q, 0);
    const f = o.sum(picked.length, units);
    line.textContent = message || (units > 0 ? f.say : o.hint);
    go.textContent = f.go;
    go.disabled = units === 0;
    const aside = units > 0 ? S.trade.clear : o.aside?.label;
    side.hidden = !aside;
    side.textContent = aside ?? '';
    if (deal && o.deal) {
      deal.hidden = units === 0;
      deal.setAttribute('aria-disabled', String(units > 0 && o.deal.why() !== ''));
    }
  };
  /** Draws the opened part of a row, or takes it away. */
  const syncRow = (key: string): void => {
    const p = parts.get(key);
    if (!p) return;
    const n = o.basket.get(key) ?? 0;
    p.li.classList.toggle('is-picked', n > 0);
    p.head.setAttribute('aria-pressed', String(n > 0));
    p.more.textContent = '';
    delete p.step;
    const extras = n > 0 || open === key ? (p.row.extras?.() ?? []) : [];
    p.more.hidden = n === 0 && extras.length === 0;
    if (p.more.hidden) return;
    if (open === key && p.row.detail) put(p.more, el('p', 'pow-trade-detail', p.row.detail));
    const bar = el('div', 'pow-trade-bar');
    if (n > 0) {
      p.step = stepper({
        label: p.row.name,
        value: n,
        min: 0,
        max: () => o.limit(key).max,
        onChange: (to) => {
          message = '';
          if (to > 0) o.basket.set(key, to);
          else {
            o.basket.delete(key);
            open = null;
            syncRow(key);
            p.head.focus({ preventScroll: true });
          }
          const lim = o.limit(key);
          if (to > 0 && to >= lim.max && lim.why) message = lim.why;
          syncOthers(key);
          syncFoot();
        },
      });
      put(bar, p.step.el);
    }
    put(bar, ...extras);
    put(p.more, bar);
  };
  /** One row's pick changes how much every other row can still take. */
  const syncOthers = (key: string): void => {
    for (const [k, p] of parts) if (k !== key) p.step?.set(o.basket.get(k) ?? 0);
  };
  const touch = (key: string): void => {
    const p = parts.get(key);
    if (!p) return;
    message = '';
    const was = open;
    if (o.basket.has(key)) {
      o.basket.delete(key);
      open = null;
    } else if (p.row.blocked !== undefined) {
      message = p.row.blocked;
      open = p.row.extras && open !== key ? key : null;
    } else {
      const { max, why } = o.limit(key);
      const first = p.row.first ?? 1;
      const n = Math.min(first, max);
      if (n > 0) {
        o.basket.set(key, n);
        open = key;
      }
      if (n < first) message = why;
    }
    if (was !== null && was !== key) syncRow(was);
    syncRow(key);
    syncOthers(key);
    syncFoot();
    if (open === key) p.li.scrollIntoView?.({ block: 'nearest' });
  };

  for (const row of o.rows) {
    const li = el('li', 'pow-trade-row');
    if (row.blocked !== undefined) li.classList.add('is-blocked');
    const head = el('button', 'pow-trade-pick');
    head.type = 'button';
    head.dataset.key = `trade-${row.key}`;
    head.setAttribute(
      'aria-label',
      [row.name, row.tag, row.price, row.count, row.sub, row.note].filter(Boolean).join(', '),
    );
    const main = el('span', 'pow-trade-main');
    const name = el('span', 'pow-trade-name', row.name);
    if (row.tag) put(name, el('span', 'pow-trade-tag', row.tag));
    put(
      main,
      name,
      row.sub ? el('span', 'pow-trade-sub', row.sub) : null,
      row.note ? el('span', 'pow-trade-note', row.note) : null,
    );
    const cost = el('span', 'pow-trade-cost');
    put(
      cost,
      el('span', 'pow-shop-price', row.price),
      row.count ? el('span', 'pow-trade-sub', row.count) : null,
    );
    put(head, row.icon, main, cost);
    head.addEventListener('click', () => touch(row.key));
    const more = el('div', 'pow-trade-more');
    put(li, head, more);
    list.appendChild(li);
    parts.set(row.key, { row, li, head, more });
  }
  if (o.rows.length === 0) list.appendChild(el('li', 'pow-hint', o.empty));

  // The basket may be older than these rows: drop what is gone, and cut what no longer fits.
  for (const key of [...o.basket.keys()]) {
    const p = parts.get(key);
    const n = p && p.row.blocked === undefined ? Math.min(o.basket.get(key)!, o.limit(key).max) : 0;
    if (n > 0) o.basket.set(key, n);
    else o.basket.delete(key);
  }
  for (const key of parts.keys()) syncRow(key);
  side.addEventListener('click', () => {
    if (o.basket.size === 0) return o.aside?.run();
    o.basket.clear();
    message = '';
    open = null;
    for (const key of parts.keys()) syncRow(key);
    syncFoot();
  });
  go.addEventListener('click', () => o.onGo());
  deal?.addEventListener('click', () => {
    const why = o.deal?.why() ?? '';
    if (why === '') return o.deal?.run();
    message = why;
    syncFoot();
  });
  syncFoot();
  return {
    list,
    foot,
    say: (text) => {
      message = text;
      syncFoot();
    },
  };
}
