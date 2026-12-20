import { BUY_ORDERS, MARKET } from '../../content/balance/market';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { MARKET_STRINGS as M } from '../../content/strings/market';
import type { Command } from '../../sim/kernel/commands';
import { hasBuyOrders, premiumFor, travelerOrders } from '../../sim/buyOrders';
import {
  boundsFor,
  cutFor,
  feeFor,
  netFor,
  priceOf,
  TRADEABLE,
  travelerOffers,
} from '../../sim/market';
import type { SimState } from '../../sim/state';
import { identitiesOf } from '../../sim/travelers/generate';
import { detailSheet, el, put } from './parts';

const nameOf = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? id;
};
const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

type Tab = 'browse' | 'sell' | 'mine' | 'orders';
type Sort = 'name' | 'cheap' | 'dear' | 'deal' | 'move';
type Filter = 'all' | 'material' | 'consumable';

const SORTS: readonly Sort[] = ['name', 'cheap', 'dear', 'deal', 'move'];
const FILTERS: readonly Filter[] = ['all', 'material', 'consumable'];

/** One entry in a picker list: the item with the numbers the sorts and the row need. */
interface Entry {
  item: string;
  price: number;
  /** Where the price sits between floor (0) and ceiling (1). Low is a buyer's deal. */
  pos: number;
  /** Change since the previous day in the history, in coin. 0 with fewer than two days. */
  move: number;
}

/**
 * The market terminal sheet (POW-M5-10): browse items with their price now, a 14 day sparkline and
 * Traveler listings by handle to buy from; sell from the bag with a price inside the bounds, the fee
 * and the cut shown before listing; and the player's own listings to take down. Text is set with
 * `textContent`. The sparkline is drawn on a small canvas.
 */
export class MarketSheet {
  private wrap: HTMLElement | null = null;
  private tab: Tab = 'browse';
  private item: string | null = null;
  private sellSlot = -1;
  private sellPrice = 0;
  private postItem: string | null = null;
  private postQty = 1;
  private postPrice = 0;
  private sort: Sort = 'name';
  private filter: Filter = 'all';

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

  open(): void {
    this.close();
    this.tab = 'browse';
    this.item = null;
    this.build();
    this.opts.onOpenChange(true);
  }

  refresh(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.build();
  }

  private act(c: Command): void {
    this.opts.send(c);
    window.setTimeout(() => this.refresh(), 150);
  }

  private button(label: string, on: () => void, cls = 'pow-market-btn'): HTMLButtonElement {
    const b = el('button', `pow-button ${cls}`, label);
    b.type = 'button';
    b.addEventListener('click', on);
    return b;
  }

  private spark(values: readonly number[], floor: number, ceil: number): HTMLElement {
    const c = el('canvas', 'pow-market-spark');
    c.width = 168;
    c.height = 36;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', fill(M.history, { n: values.length }));
    const ctx = c.getContext('2d');
    if (ctx && values.length > 0) {
      const span = Math.max(1, ceil - floor);
      const x = (i: number): number =>
        values.length === 1 ? 84 : 4 + (i * 160) / (values.length - 1);
      const y = (v: number): number => 32 - ((v - floor) / span) * 28;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(4, 32);
      ctx.lineTo(164, 32);
      ctx.stroke();
      ctx.strokeStyle = '#e9c46a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      values.forEach((v, i) => (i === 0 ? ctx.moveTo(x(i), y(v)) : ctx.lineTo(x(i), y(v))));
      ctx.stroke();
      ctx.fillStyle = '#e9c46a';
      ctx.fillRect(x(values.length - 1) - 2, y(values[values.length - 1]!) - 2, 4, 4);
    }
    return c;
  }

  private icon(item: string, cls = 'pow-icon'): HTMLElement {
    const c = el('canvas', cls);
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    const id = ITEMS[item]?.icon;
    if (id) this.opts.drawIcon?.(c, id);
    return c;
  }

  /** The tradeable items under the current filter, in the current sort order. */
  private entries(state: SimState, only?: ReadonlySet<string>): Entry[] {
    const list: Entry[] = [];
    for (const [item, b] of TRADEABLE) {
      if (only && !only.has(item)) continue;
      if (this.filter !== 'all' && ITEMS[item]?.category !== this.filter) continue;
      const price = priceOf(state, item);
      const h = state.market.history[item] ?? [];
      list.push({
        item,
        price,
        pos: (price - b.floor) / Math.max(1, b.ceil - b.floor),
        move: h.length > 1 ? Math.round(h[h.length - 1]! - h[h.length - 2]!) : 0,
      });
    }
    const by: Record<Sort, (a: Entry, b: Entry) => number> = {
      name: () => 0,
      cheap: (a, b) => a.price - b.price,
      dear: (a, b) => b.price - a.price,
      deal: (a, b) => a.pos - b.pos,
      move: (a, b) => Math.abs(b.move) - Math.abs(a.move),
    };
    return list.sort((a, b) => by[this.sort](a, b) || nameOf(a.item).localeCompare(nameOf(b.item)));
  }

  /** Sort and category chips. Shared by every picker list. */
  private controls(): HTMLElement {
    const box = el('div', 'pow-market-controls');
    const group = <T extends string>(
      label: string,
      all: readonly T[],
      names: Record<T, string>,
      cur: T,
      set: (v: T) => void,
    ): void => {
      const row = el('div', 'pow-market-chips');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      row.appendChild(el('span', 'pow-market-meta', label));
      for (const v of all) {
        const b = this.button(names[v], () => (set(v), this.refresh()), 'pow-market-chip');
        b.setAttribute('aria-pressed', String(cur === v));
        row.appendChild(b);
      }
      box.appendChild(row);
    };
    group(M.sortBy, SORTS, M.sorts, this.sort, (v) => (this.sort = v));
    group(M.show, FILTERS, M.filters, this.filter, (v) => (this.filter = v));
    return box;
  }

  private trend(e: Entry): HTMLElement | null {
    if (e.move === 0) return null;
    const up = e.move > 0;
    const t = el(
      'span',
      `pow-market-trend ${up ? 'pow-market-up' : 'pow-market-down'}`,
      fill(up ? M.up : M.down, { n: Math.abs(e.move) }),
    );
    return t;
  }

  /** A picker row: icon, name, price now with its move, and a bar showing where it sits in the range. */
  private pickRow(e: Entry, sub: string | null, on: () => void): HTMLElement {
    const li = el('li', 'pow-market-row');
    const b = el('button', 'pow-market-pick');
    b.type = 'button';
    const text = el('span', 'pow-market-text');
    put(text, el('span', 'pow-market-name', nameOf(e.item)));
    if (sub) text.appendChild(el('span', 'pow-market-meta', sub));
    const bar = el('span', 'pow-market-bar');
    bar.style.setProperty('--at', `${Math.round(Math.min(1, Math.max(0, e.pos)) * 100)}%`);
    bar.setAttribute('aria-hidden', 'true');
    text.appendChild(bar);
    const price = el('span', 'pow-market-text pow-market-priceblock');
    put(price, el('span', 'pow-market-name', fill(M.now, { price: e.price })));
    const tr = this.trend(e);
    if (tr) price.appendChild(tr);
    put(b, this.icon(e.item), text, price);
    b.addEventListener('click', on);
    li.appendChild(b);
    return li;
  }

  private pickList(
    state: SimState,
    on: (item: string) => void,
    only?: ReadonlySet<string>,
    sub?: (item: string) => string | null,
  ): HTMLElement {
    const entries = this.entries(state, only);
    if (entries.length === 0) return el('p', 'pow-empty', M.noMatch);
    const ul = el('ul', 'pow-market-list');
    for (const e of entries)
      ul.appendChild(this.pickRow(e, sub?.(e.item) ?? null, () => on(e.item)));
    return ul;
  }

  private tabs(): HTMLElement {
    const row = el('div', 'pow-market-tabs');
    const { state } = this.opts.read();
    const tabs = hasBuyOrders(state)
      ? (['browse', 'sell', 'mine', 'orders'] as const)
      : (['browse', 'sell', 'mine'] as const);
    for (const t of tabs) {
      const b = this.button(
        M.tabs[t],
        () => {
          this.tab = t;
          this.item = null;
          this.sellSlot = -1;
          this.postItem = null;
          this.refresh();
        },
        'pow-market-tab',
      );
      b.setAttribute('aria-pressed', String(this.tab === t));
      row.appendChild(b);
    }
    return row;
  }

  private browse(state: SimState): HTMLElement[] {
    const out: HTMLElement[] = [];
    if (this.item) {
      const item = this.item;
      const b = TRADEABLE.get(item)!;
      const ids = identitiesOf(state.seed);
      out.push(this.button(M.back, () => ((this.item = null), this.refresh())));
      const head = el('h4', 'pow-market-head pow-market-headrow');
      put(head, this.icon(item, 'pow-icon pow-icon-big'), el('span', undefined, nameOf(item)));
      out.push(head);
      out.push(el('p', 'pow-part-sheet-desc', fill(M.now, { price: priceOf(state, item) })));
      out.push(this.spark(state.market.history[item] ?? [], b.floor, b.ceil));
      out.push(
        el(
          'p',
          'pow-market-meta',
          `${fill(M.history, { n: (state.market.history[item] ?? []).length })}. ${fill(M.range, { floor: b.floor, ceil: b.ceil })}`,
        ),
      );
      out.push(el('h4', 'pow-market-head', M.sellers));
      const offers = travelerOffers(state, item);
      if (offers.length === 0) out.push(el('p', 'pow-empty', M.noSellers));
      const ul = el('ul', 'pow-market-list');
      for (const o of offers) {
        const li = el('li', 'pow-market-row');
        const text = el('div', 'pow-market-text pow-market-grow');
        put(
          text,
          el('span', 'pow-market-name', ids[o.slot]?.handle ?? ''),
          el('span', 'pow-market-meta', fill(M.each, { qty: o.qty, price: o.price })),
        );
        put(
          li,
          this.icon(item),
          text,
          this.button(M.buy, () =>
            this.act({ type: 'market', op: 'buy', item, seller: o.slot, qty: 1 }),
          ),
        );
        ul.appendChild(li);
      }
      out.push(ul);
      return out;
    }
    out.push(this.controls());
    out.push(
      this.pickList(
        state,
        (item) => {
          this.item = item;
          this.refresh();
        },
        undefined,
        (item) => {
          const n = travelerOffers(state, item).reduce((t, o) => t + o.qty, 0);
          return n > 0 ? fill(M.forSale, { n }) : M.noneForSale;
        },
      ),
    );
    return out;
  }

  private sell(state: SimState, who: number): HTMLElement[] {
    const inv = state.entities.comps.inventory[who];
    const out: HTMLElement[] = [];
    if (!inv) return out;
    const st = this.sellSlot >= 0 ? inv.slots[this.sellSlot] : null;
    if (st && TRADEABLE.has(st.item)) {
      const b = TRADEABLE.get(st.item)!;
      if (this.sellPrice < b.floor || this.sellPrice > b.ceil)
        this.sellPrice = priceOf(state, st.item);
      const p = this.sellPrice;
      out.push(this.button(M.back, () => ((this.sellSlot = -1), this.refresh())));
      const sh = el('h4', 'pow-market-head pow-market-headrow');
      put(
        sh,
        this.icon(st.item, 'pow-icon pow-icon-big'),
        el('span', undefined, `${nameOf(st.item)} x${st.qty}`),
      );
      out.push(sh);
      out.push(el('p', 'pow-part-sheet-desc', fill(M.now, { price: priceOf(state, st.item) })));
      out.push(this.spark(state.market.history[st.item] ?? [], b.floor, b.ceil));
      const row = el('div', 'pow-market-price');
      put(
        row,
        this.button(M.lower, () => ((this.sellPrice = Math.max(b.floor, p - 1)), this.refresh())),
        el('span', 'pow-market-name', fill(M.price, { price: p })),
        this.button(M.higher, () => ((this.sellPrice = Math.min(b.ceil, p + 1)), this.refresh())),
      );
      out.push(row);
      out.push(
        el('p', 'pow-market-meta', fill(M.fee, { fee: feeFor(p, st.qty), cut: cutFor(p, st.qty) })),
      );
      out.push(
        el('p', 'pow-market-meta', fill(M.net, { net: netFor(p, st.qty) + feeFor(p, st.qty) })),
      );
      out.push(
        this.button(fill(M.list, { qty: st.qty, price: p }), () => {
          this.act({ type: 'market', op: 'list', slot: this.sellSlot, qty: st.qty, price: p });
          this.sellSlot = -1;
        }),
      );
      return out;
    }
    // One row per bag stack that the market takes, sorted like the browse list.
    const slotOf = new Map<string, number>();
    const qtyOf = new Map<string, number>();
    inv.slots.forEach((x, i) => {
      if (!x || !TRADEABLE.has(x.item) || x.q || x.mark || x.affixes?.length) return;
      if (!slotOf.has(x.item)) slotOf.set(x.item, i);
      qtyOf.set(x.item, (qtyOf.get(x.item) ?? 0) + x.qty);
    });
    if (slotOf.size === 0) return [el('p', 'pow-empty', M.sellNone)];
    out.push(this.controls());
    out.push(
      this.pickList(
        state,
        (item) => {
          this.sellSlot = slotOf.get(item)!;
          this.sellPrice = priceOf(state, item);
          this.refresh();
        },
        new Set(slotOf.keys()),
        (item) => fill(M.inBag, { qty: qtyOf.get(item) ?? 0 }),
      ),
    );
    return out;
  }

  private mine(state: SimState): HTMLElement[] {
    const ls = state.market.listings;
    if (ls.length === 0) return [el('p', 'pow-empty', M.noListings)];
    const ul = el('ul', 'pow-market-list');
    for (const l of ls) {
      const li = el('li', 'pow-market-row');
      put(
        li,
        this.icon(l.item),
        el(
          'span',
          'pow-market-text pow-market-grow',
          fill(M.listing, { qty: l.qty, item: nameOf(l.item), price: l.price }),
        ),
        this.button(M.cancel, () => this.act({ type: 'market', op: 'cancel', id: l.id })),
      );
      ul.appendChild(li);
    }
    return [ul, el('p', 'pow-market-meta', `${ls.length} / ${MARKET.maxListings}`)];
  }

  private orders(state: SimState, who: number): HTMLElement[] {
    const out: HTMLElement[] = [];
    const inv = state.entities.comps.inventory[who];
    if (this.postItem) {
      const item = this.postItem;
      const b = boundsFor(item)!;
      if (this.postPrice < b.floor || this.postPrice > b.ceil)
        this.postPrice = priceOf(state, item);
      const p = this.postPrice;
      const q = this.postQty;
      out.push(this.button(M.back, () => ((this.postItem = null), this.refresh())));
      const oh = el('h4', 'pow-market-head pow-market-headrow');
      put(oh, this.icon(item, 'pow-icon pow-icon-big'), el('span', undefined, nameOf(item)));
      out.push(oh);
      out.push(el('p', 'pow-part-sheet-desc', fill(M.now, { price: priceOf(state, item) })));
      const qrow = el('div', 'pow-market-price');
      put(
        qrow,
        this.button(M.fewer, () => ((this.postQty = Math.max(1, q - 1)), this.refresh())),
        el('span', 'pow-market-name', fill(M.qtyN, { qty: q })),
        this.button(M.more, () => ((this.postQty = Math.min(99, q + 1)), this.refresh())),
      );
      out.push(qrow);
      const row = el('div', 'pow-market-price');
      put(
        row,
        this.button(M.lower, () => ((this.postPrice = Math.max(b.floor, p - 1)), this.refresh())),
        el('span', 'pow-market-name', fill(M.price, { price: p })),
        this.button(M.higher, () => ((this.postPrice = Math.min(b.ceil, p + 1)), this.refresh())),
      );
      out.push(row);
      out.push(el('p', 'pow-market-meta', fill(M.hold, { hold: p * q })));
      out.push(
        this.button(fill(M.post, { price: p }), () => {
          this.act({ type: 'order', op: 'post', item, qty: q, price: p });
          this.postItem = null;
        }),
      );
      return out;
    }
    const ids = identitiesOf(state.seed);
    out.push(el('h4', 'pow-market-head', M.wanted));
    const wanted = travelerOrders(state);
    if (wanted.length === 0) out.push(el('p', 'pow-empty', M.noWanted));
    const ul = el('ul', 'pow-market-list');
    for (const o of wanted) {
      const have = (inv?.slots ?? []).reduce(
        (n, s) => (s && s.item === o.item && !s.q && !s.mark && !s.affixes?.length ? n + s.qty : n),
        0,
      );
      const give = Math.min(o.qty, have);
      const li = el('li', 'pow-market-row');
      put(
        li,
        this.icon(o.item),
        el(
          'span',
          'pow-market-text pow-market-grow',
          fill(M.wants, {
            who: ids[o.slot]?.handle ?? '',
            qty: o.qty,
            item: nameOf(o.item),
            price: o.price,
            premium: premiumFor(o.price, o.qty),
          }),
        ),
        give > 0
          ? this.button(fill(M.fillN, { qty: give }), () =>
              this.act({ type: 'order', op: 'fill', key: o.key, qty: give }),
            )
          : el('span', 'pow-market-meta', M.haveNone),
      );
      ul.appendChild(li);
    }
    out.push(ul);
    out.push(el('h4', 'pow-market-head', M.yourOrders));
    const mine = state.market.orders ?? [];
    if (mine.length === 0) out.push(el('p', 'pow-empty', M.noOrders));
    const ml = el('ul', 'pow-market-list');
    for (const o of mine) {
      const li = el('li', 'pow-market-row');
      const text = el('div', 'pow-market-text pow-market-grow');
      put(
        text,
        el(
          'span',
          'pow-market-name',
          fill(M.order, { qty: o.qty, item: nameOf(o.item), price: o.price }),
        ),
        ...(o.got > 0 || o.refund > 0
          ? [el('span', 'pow-market-meta', fill(M.orderGot, { got: o.got, refund: o.refund }))]
          : []),
      );
      put(li, this.icon(o.item), text);
      if (o.got > 0 || o.refund > 0)
        li.appendChild(
          this.button(M.collect, () => this.act({ type: 'order', op: 'collect', id: o.id })),
        );
      if (o.qty > 0)
        li.appendChild(
          this.button(M.cancel, () => this.act({ type: 'order', op: 'cancel', id: o.id })),
        );
      ml.appendChild(li);
    }
    out.push(ml);
    out.push(
      el(
        'p',
        'pow-market-meta',
        fill(M.orderCap, { n: mine.length, max: BUY_ORDERS.maxPlayerOrders }),
      ),
    );
    out.push(el('h4', 'pow-market-head', M.postOrder));
    out.push(this.controls());
    out.push(
      this.pickList(state, (item) => {
        this.postItem = item;
        this.postQty = 1;
        this.postPrice = priceOf(state, item);
        this.refresh();
      }),
    );
    return out;
  }

  private build(): void {
    const { state, who } = this.opts.read();
    const body =
      this.tab === 'browse'
        ? this.browse(state)
        : this.tab === 'sell'
          ? this.sell(state, who)
          : this.tab === 'orders'
            ? this.orders(state, who)
            : this.mine(state);
    const sheet = detailSheet({
      title: M.title,
      extra: [this.tabs(), ...body],
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-market');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
