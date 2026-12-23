import { BUY_ORDERS, MARKET } from '../../content/balance/market';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { MARKET_STRINGS as M } from '../../content/strings/market';
import { UI_STRINGS as S } from '../../content/strings/ui';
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
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';
import { identitiesOf } from '../../sim/travelers/generate';
import { wantedItems } from '../../sim/requestLog';
import { buyLimit, buyTotal, keepId, roomLeft, sellPick } from '../menu/shopModel';
import { detailSheet, el, pickOne, priceForm, put, swapSheet, tradeList } from './parts';
import { stopWords, warnings, type TradePrefs } from './shopPanel';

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

/** What a tab hands to the sheet: the scrolled part, and what stays fixed under it. */
interface View {
  body: HTMLElement[];
  foot?: HTMLElement;
}

/**
 * The market terminal sheet (POW-M5-10): browse items with their price now, a 14 day sparkline and
 * Traveler listings by handle to buy from; sell from the bag with a price inside the bounds, the fee
 * and the cut shown before listing; and the player's own listings to take down. Buying and listing
 * use the basket and the steppers every shop shares (POW-M8-28). Text is set with
 * `textContent`. The sparkline is drawn on a small canvas.
 */
export class MarketSheet {
  private wrap: HTMLElement | null = null;
  private tab: Tab = 'browse';
  private item: string | null = null;
  private sellSlot = -1;
  private sellQty = 0;
  private sellPrice = 0;
  private postItem: string | null = null;
  private postQty = 1;
  private postPrice = 0;
  private sort: Sort = 'name';
  private filter: Filter = 'all';
  /** Units picked by the seller's slot, for the item on show. */
  private readonly basket = new Map<string, number>();
  private msg = '';
  private shown = '';

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: number };
      send: (c: Command) => void;
      /** Paints an item icon (12 x 12) into a canvas. */
      drawIcon?: (canvas: HTMLCanvasElement, iconId: string) => void;
      prefs?: TradePrefs;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  open(): void {
    this.close();
    this.tab = 'browse';
    this.leave();
    this.build();
    this.opts.onOpenChange(true);
  }

  /** Back to a tab's list, with nothing picked. */
  private leave(): void {
    this.item = null;
    this.sellSlot = -1;
    this.postItem = null;
    this.msg = '';
    this.basket.clear();
  }

  refresh(): void {
    if (this.wrap) this.build();
  }

  /** Tells what a basket came to. Several sellers answer in one tick and are told as one deal. */
  onEvent(e: SimEvent): void {
    if (!this.wrap || e.type !== 'marketBought') return;
    this.deal.qty += e.qty;
    this.deal.coin += e.coin;
    this.msg = fill(M.bought, { qty: this.deal.qty, item: nameOf(e.item), coin: this.deal.coin });
  }
  private deal = { qty: 0, coin: 0 };

  private act(c: Command): void {
    this.opts.send(c);
    window.setTimeout(() => this.refresh(), 150);
  }

  private button(label: string, on: () => void, cls = 'pow-market-btn'): HTMLButtonElement {
    const b = el('button', `pow-button ${cls}`, label);
    b.type = 'button';
    b.dataset.key = `${cls}-${label}`;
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

  /** Sort and category, one row for every picker list. */
  private controls(): HTMLElement {
    return put(
      el('div', 'pow-trade-tools'),
      pickOne<Sort>({
        label: M.sortBy,
        key: 'market-sort',
        value: this.sort,
        options: SORTS.map((value) => ({ value, label: M.sorts[value] })),
        onChange: (v) => ((this.sort = v), this.refresh()),
      }),
      pickOne<Filter>({
        label: M.show,
        key: 'market-show',
        value: this.filter,
        options: FILTERS.map((value) => ({ value, label: M.filters[value] })),
        onChange: (v) => ((this.filter = v), this.refresh()),
      }),
    );
  }

  /** Back, the item and its price now, on one line. */
  private itemHead(state: SimState, item: string, back: () => void): HTMLElement {
    const head = el('h4', 'pow-market-head pow-market-headrow');
    return put(
      head,
      this.button(M.back, back),
      this.icon(item, 'pow-icon pow-icon-big'),
      put(
        el('span', 'pow-market-text pow-market-grow'),
        el('span', undefined, nameOf(item)),
        el('span', 'pow-market-meta', fill(M.now, { price: priceOf(state, item) })),
      ),
    );
  }

  /** The price of the last days, and the range it moves in. */
  private past(state: SimState, item: string): HTMLElement[] {
    const b = TRADEABLE.get(item)!;
    const days = state.market.history[item] ?? [];
    return [
      this.spark(days, b.floor, b.ceil),
      el(
        'p',
        'pow-market-meta',
        `${fill(M.history, { n: days.length })}. ${fill(M.range, { floor: b.floor, ceil: b.ceil })}`,
      ),
    ];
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
    b.dataset.key = `pick-${e.item}`;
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
          this.leave();
          this.refresh();
        },
        'pow-market-tab',
      );
      b.setAttribute('aria-pressed', String(this.tab === t));
      row.appendChild(b);
    }
    return row;
  }

  /** One item: who sells it, each a row of the basket, and how its price has moved. */
  private sellers(state: SimState, who: number, item: string): View {
    const ids = identitiesOf(state.seed);
    const offers = travelerOffers(state, item);
    const rows = offers.map((o) => ({ key: String(o.slot), each: o.price, left: o.qty }));
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const trade = tradeList({
      rows: offers.map((o) => ({
        key: String(o.slot),
        icon: this.icon(item),
        name: ids[o.slot]?.handle ?? '',
        price: fill(M.coin, { price: o.price }),
        count: fill(M.left, { qty: o.qty }),
        ...(o.price > coin ? { blocked: stopWords('coin', false) } : {}),
      })),
      basket: this.basket,
      limit: (key) => {
        const { max, stop } = buyLimit(state, who, rows, this.basket, key, {
          itemOf: () => item,
          overflows: true,
        });
        return { max, why: stopWords(stop, max > 0) };
      },
      sum: (_, units) => {
        const cost = buyTotal(rows, this.basket);
        const fits = roomLeft(state, who, new Map(), item) >= units;
        return {
          say: fits ? fill(S.shop.buySay, { n: coin - cost }) : S.trade.toChest,
          go: units > 0 ? fill(S.shop.buyGo, { n: units, coin: cost }) : M.buyOne,
        };
      },
      hint: offers.length > 0 ? M.pickSeller : '',
      message: this.msg,
      empty: M.noSellers,
      onGo: () => {
        this.deal = { qty: 0, coin: 0 };
        this.msg = '';
        // Sellers and prices change with the in-game hour. A basket is only paid at the price it showed.
        const now = travelerOffers(this.opts.read().state, item);
        const same = [...this.basket.keys()].every(
          (key) =>
            now.find((o) => String(o.slot) === key)?.price ===
            offers.find((o) => String(o.slot) === key)?.price,
        );
        if (!same) {
          this.basket.clear();
          this.msg = M.moved;
          return this.refresh();
        }
        for (const [key, qty] of this.basket)
          this.opts.send({ type: 'market', op: 'buy', item, seller: Number(key), qty });
        this.basket.clear();
        window.setTimeout(() => this.refresh(), 150);
      },
    });
    return {
      body: [
        this.itemHead(state, item, () => (this.leave(), this.refresh())),
        el('h4', 'pow-market-head', M.sellers),
        trade.list,
        ...this.past(state, item),
      ],
      foot: trade.foot,
    };
  }

  private browse(state: SimState, who: number): View {
    if (this.item) return this.sellers(state, who, this.item);
    const out: HTMLElement[] = [];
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
    return { body: out };
  }

  /** Lists part or all of one stack: how many, for how much, and what that leaves the player. */
  private listing(state: SimState, who: number, item: string, held: number): View {
    const b = TRADEABLE.get(item)!;
    const wanted = wantedItems(state, who).get(item) ?? 0;
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    if (this.sellQty < 1 || this.sellQty > held) this.sellQty = sellPick({ qty: held, wanted });
    if (this.sellPrice < b.floor || this.sellPrice > b.ceil) this.sellPrice = priceOf(state, item);
    const kept = this.opts.prefs?.keep().includes(keepId(item)) ?? false;
    const note = [
      kept ? M.kept : '',
      warnings({
        wanted,
        quick: this.opts.prefs?.quick().includes(item) ?? false,
        onlyTool: false,
      }),
    ]
      .filter(Boolean)
      .join(' ');
    const form = priceForm({
      name: nameOf(item),
      qty: { value: this.sellQty, max: () => held },
      price: { value: this.sellPrice, min: b.floor, max: b.ceil },
      say: (q, p) => [
        fill(M.fee, { fee: feeFor(p, q), cut: cutFor(p, q) }),
        fill(M.net, { net: netFor(p, q) + feeFor(p, q) }),
      ],
      go: (q, p) => fill(M.list, { qty: q, price: p }),
      stop: (q, p) =>
        state.market.listings.length >= MARKET.maxListings
          ? fill(M.listingsFull, { max: MARKET.maxListings })
          : feeFor(p, q) > coin
            ? M.feeShort
            : null,
      onChange: (q, p) => ((this.sellQty = q), (this.sellPrice = p)),
      onGo: (qty, price) => {
        this.act({ type: 'market', op: 'list', slot: this.sellSlot, qty, price });
        this.leave();
      },
    });
    return {
      body: [
        this.itemHead(state, item, () => (this.leave(), this.refresh())),
        ...(note ? [el('p', 'pow-trade-note', note)] : []),
        form.body,
        ...this.past(state, item),
      ],
      foot: form.foot,
    };
  }

  private sell(state: SimState, who: number): View {
    const inv = state.entities.comps.inventory[who];
    const out: HTMLElement[] = [];
    if (!inv) return { body: out };
    const st = this.sellSlot >= 0 ? inv.slots[this.sellSlot] : null;
    if (st && TRADEABLE.has(st.item)) return this.listing(state, who, st.item, st.qty);
    // One row per bag stack that the market takes, sorted like the browse list.
    const slotOf = new Map<string, number>();
    const qtyOf = new Map<string, number>();
    inv.slots.forEach((x, i) => {
      if (!x || !TRADEABLE.has(x.item) || x.q || x.mark || x.affixes?.length) return;
      // A listing is made from one stack, so the largest is the one to offer.
      const best = inv.slots[slotOf.get(x.item) ?? -1];
      if (!best || x.qty > best.qty) slotOf.set(x.item, i);
      qtyOf.set(x.item, (qtyOf.get(x.item) ?? 0) + x.qty);
    });
    if (slotOf.size === 0) return { body: [el('p', 'pow-empty', M.sellNone)] };
    const keep = this.opts.prefs?.keep() ?? [];
    out.push(this.controls());
    out.push(
      this.pickList(
        state,
        (item) => {
          this.sellSlot = slotOf.get(item)!;
          this.sellQty = 0;
          this.sellPrice = priceOf(state, item);
          this.refresh();
        },
        new Set(slotOf.keys()),
        (item) =>
          `${fill(M.inBag, { qty: qtyOf.get(item) ?? 0 })}${keep.includes(keepId(item)) ? `. ${M.keptShort}` : ''}`,
      ),
    );
    return { body: out };
  }

  private mine(state: SimState): View {
    const ls = state.market.listings;
    if (ls.length === 0) return { body: [el('p', 'pow-empty', M.noListings)] };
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
    return { body: [ul, el('p', 'pow-market-meta', `${ls.length} / ${MARKET.maxListings}`)] };
  }

  /** A buy order: how many are wanted, for at most how much each. */
  private posting(state: SimState, who: number, item: string): View {
    const b = boundsFor(item)!;
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    if (this.postPrice < b.floor || this.postPrice > b.ceil) this.postPrice = priceOf(state, item);
    const form = priceForm({
      name: nameOf(item),
      qty: { value: this.postQty, max: () => 99 },
      price: { value: this.postPrice, min: b.floor, max: b.ceil },
      say: (q, p) => [fill(M.hold, { hold: p * q })],
      go: (q, p) => fill(M.postN, { qty: q, price: p }),
      stop: (q, p) =>
        (state.market.orders ?? []).length >= BUY_ORDERS.maxPlayerOrders
          ? fill(M.ordersFull, { max: BUY_ORDERS.maxPlayerOrders })
          : p * q > coin
            ? stopWords('coin', false)
            : null,
      onChange: (q, p) => ((this.postQty = q), (this.postPrice = p)),
      onGo: (qty, price) => {
        this.act({ type: 'order', op: 'post', item, qty, price });
        this.leave();
      },
    });
    return {
      body: [
        this.itemHead(state, item, () => (this.leave(), this.refresh())),
        form.body,
        ...this.past(state, item),
      ],
      foot: form.foot,
    };
  }

  private orders(state: SimState, who: number): View {
    const out: HTMLElement[] = [];
    const inv = state.entities.comps.inventory[who];
    if (this.postItem) return this.posting(state, who, this.postItem);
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
    return { body: out };
  }

  private build(): void {
    const { state, who } = this.opts.read();
    const view =
      this.tab === 'browse'
        ? this.browse(state, who)
        : this.tab === 'sell'
          ? this.sell(state, who)
          : this.tab === 'orders'
            ? this.orders(state, who)
            : this.mine(state);
    const sheet = detailSheet({
      title: M.title,
      extra: [this.tabs(), ...view.body],
      foot: view.foot ?? null,
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-market');
    put(wrap, sheet.el);
    const now = [this.tab, this.item, this.sellSlot, this.postItem, this.sort, this.filter].join();
    if (this.wrap) swapSheet(this.wrap, wrap, now === this.shown);
    else this.root.appendChild(wrap);
    this.shown = now;
    this.wrap = wrap;
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
