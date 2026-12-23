import { QUAY_STRINGS as Q } from '../../content/strings/quay';
import { QUAY_STALL_DATA } from '../../content/quay/stalls';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import type { Command } from '../../sim/kernel/commands';
import { fishMarketOpen, isFishStall, tableOf } from '../../sim/quay';
import { countItem } from '../../sim/items';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { buyLimit, buyTotal } from '../menu/shopModel';
import { detailSheet, el, put, swapSheet, tradeList } from './parts';
import { stopWords } from './shopPanel';

const nameOf = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? id;
};
const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/**
 * A quay stall at Port Brine (POW-M8-06 C2e): what is on its table today, with a price and what is
 * left, and the basket every shop shares (POW-M8-28). A fish stall says so when the fish market is
 * shut. Text is set with `textContent`.
 */
export class QuaySheet {
  private wrap: HTMLElement | null = null;
  private stall = 0;
  private readonly basket = new Map<string, number>();
  private msg = '';
  private deal = { kinds: 0, qty: 0, coin: 0 };

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: number };
      send: (c: Command) => void;
      /** Paints an item icon (12 x 12) into a canvas. */
      drawIcon?: (canvas: HTMLCanvasElement, iconId: string) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  open(stall: number): void {
    this.close();
    this.stall = stall;
    this.basket.clear();
    this.msg = '';
    this.build();
    this.opts.onOpenChange(true);
  }

  refresh(): void {
    if (this.wrap) this.build();
  }

  /** Tells what a basket came to, as one line. */
  onEvent(e: SimEvent): void {
    if (!this.wrap || e.type !== 'quayBought') return;
    const d = this.deal;
    d.kinds++;
    d.qty += e.qty;
    d.coin += e.coin;
    this.msg =
      d.kinds === 1
        ? fill(Q.bought, { qty: d.qty, item: nameOf(e.item), coin: d.coin })
        : fill(Q.boughtMany, { n: d.qty, coin: d.coin });
  }

  private icon(item: string): HTMLElement {
    const c = el('canvas', 'pow-icon');
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    const id = ITEMS[item]?.icon;
    if (id) this.opts.drawIcon?.(c, id);
    return c;
  }

  private build(): void {
    const { state, who } = this.opts.read();
    const def = QUAY_STALL_DATA[this.stall];
    const inv = state.entities.comps.inventory[who];
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const goods = tableOf(state, this.stall);
    const rows = goods.map((g) => ({ key: g.item, each: g.price, left: g.qty }));
    const trade = tradeList({
      rows: goods.map((g) => {
        const have = inv ? countItem(inv, g.item) : 0;
        return {
          key: g.item,
          icon: this.icon(g.item),
          name: nameOf(g.item),
          price: fill(S.shop.price, { n: g.price }),
          count: fill(S.shop.left, { n: g.qty }),
          ...(have > 0 ? { sub: fill(S.trade.have, { n: have }) } : {}),
          ...(g.price > coin ? { blocked: S.trade.noCoin } : {}),
        };
      }),
      basket: this.basket,
      limit: (key) => {
        const { max, stop } = buyLimit(state, who, rows, this.basket, key);
        return { max, why: stopWords(stop, max > 0) };
      },
      sum: (_, units) => {
        const cost = buyTotal(rows, this.basket);
        return {
          say: fill(S.shop.buySay, { n: coin - cost }),
          go: units > 0 ? fill(S.shop.buyGo, { n: units, coin: cost }) : S.shop.buyOne,
        };
      },
      hint: goods.length > 0 ? S.shop.buyHint : '',
      message: this.msg,
      empty: isFishStall(this.stall) && !fishMarketOpen(state) ? Q.closed : Q.empty,
      onGo: () => {
        this.deal = { kinds: 0, qty: 0, coin: 0 };
        this.msg = '';
        // A table changes at dawn. A basket is only paid at the price it showed.
        const now = tableOf(this.opts.read().state, this.stall);
        const same = [...this.basket].every(([key, qty]) => {
          const g = now.find((x) => x.item === key);
          return !!g && g.qty >= qty && g.price === rows.find((r) => r.key === key)?.each;
        });
        if (same)
          for (const [item, qty] of this.basket)
            this.opts.send({ type: 'quay', stall: this.stall, item, qty });
        else this.msg = Q.moved;
        this.basket.clear();
        window.setTimeout(() => this.refresh(), same ? 150 : 0);
      },
    });
    const sheet = detailSheet({
      title: def ? ((Q as Record<string, string>)[def.name] ?? Q.title) : Q.title,
      extra: [
        state.marketDay === true ? el('p', 'pow-market-meta', Q.marketDay) : null,
        trade.list,
      ],
      foot: goods.length > 0 ? trade.foot : null,
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-market');
    put(wrap, sheet.el);
    if (this.wrap) swapSheet(this.wrap, wrap, true);
    else this.root.appendChild(wrap);
    this.wrap = wrap;
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
