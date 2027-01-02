import { itemName as nameOf } from '../../content/items/name';
import { fill } from '../../shared/text';
import { BUY_ORDERS, MARKET } from '../../content/balance/market';
import { UI_BALANCE } from '../../content/balance/ui';
import { ITEMS } from '../../content/items';
import { MARKET_STRINGS as M } from '../../content/strings/market';
import { UI_STRINGS as S } from '../../content/strings/ui';
import type { Command } from '../../sim/kernel/commands';
import { hasBuyOrders, premiumFor, takesOrders, travelerOrders } from '../../sim/buyOrders';
import {
  askCap,
  boundsFor,
  priceOf,
  TRADEABLE,
  travelerOffers,
  type MarketListing,
} from '../../sim/market';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';
import { identitiesOf } from '../../sim/travelers/generate';
import { wantedItems } from '../../sim/requestLog';
import {
  aboutTrade,
  askPrices,
  cheapestFirst,
  hoursLeft,
  listedWorth,
  listFrom,
  listingsFit,
  lotCosts,
  marketEntries,
  salesWaiting,
  sellable,
  listPick,
  sellsIn,
  SHOWS,
  SORTS,
  TIERS,
  waitWords,
  type Entry,
  type Show,
  type Sort,
  type TierPick,
} from '../menu/marketModel';
import { buyLimit, buyTotal, keepId, roomLeft, sellersStand, sellPick } from '../menu/shopModel';
import {
  detailSheet,
  el,
  iconButton,
  pickOne,
  priceForm,
  put,
  swapSheet,
  tradeList,
} from './parts';
import { stopWords, warnings, type TradePrefs } from './shopPanel';

type Tab = 'browse' | 'sell' | 'mine' | 'orders';
/** What a tab hands to the sheet: the scrolled part, and what stays fixed under it. */
interface View {
  body: HTMLElement[];
  foot?: HTMLElement;
}

/**
 * The market terminal sheet (POW-M5-10): browse items with their price now, a 14 day sparkline and
 * Traveler listings by handle to buy from; sell from the bag with a price inside the bounds, the fee
 * and the cut shown before listing; and the player's own listings to price again or take down. Buying and listing
 * use the basket and the steppers every shop shares (POW-M8-28). The long list is found in by name,
 * tier, jobs and watched prices, and drawn a page at a time (POW-M12-14). Text is set with
 * `textContent`. The sparkline is drawn on a small canvas.
 */
export class MarketSheet {
  private wrap: HTMLElement | null = null;
  private tab: Tab = 'browse';
  private item: string | null = null;
  private sellItem: string | null = null;
  private sellQty = 0;
  private sellPrice = 0;
  /** The listing being priced again, and what it is to ask. */
  private again: number | null = null;
  private againPrice = 0;
  private postItem: string | null = null;
  private postQty = 1;
  private postPrice = 0;
  private sort: Sort = 'name';
  private show: Show = 'all';
  private tier: TierPick = '0';
  private query = '';
  /** Rows of the picker list drawn so far. */
  private rows: number = UI_BALANCE.market.page;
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
    this.sellItem = null;
    this.again = null;
    this.postItem = null;
    this.msg = '';
    this.basket.clear();
  }

  refresh(): void {
    if (this.wrap) this.build();
  }

  /** Tells what a basket or a lot came to. Several answers in one tick are told as one deal. */
  onEvent(e: SimEvent): void {
    if (!this.wrap) return;
    if (e.type === 'marketBought') {
      this.deal.qty += e.qty;
      this.deal.coin += e.coin;
      this.msg = fill(M.bought, { qty: this.deal.qty, item: nameOf(e.item), coin: this.deal.coin });
    } else if (e.type === 'marketListed') {
      this.deal.qty += e.qty;
      this.msg = fill(M.listed, { qty: this.deal.qty, item: nameOf(e.item) });
    } else if (e.type === 'marketSold' && this.tab === 'mine') this.refresh();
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

  /** What the list shows now. The Bag's own list is short, so only Browse and orders are searched. */
  private entries(state: SimState, who: number, only?: ReadonlySet<string>): Entry[] {
    const browse = only === undefined;
    return marketEntries(
      state,
      {
        sort: this.sort,
        show: browse || this.show === 'material' || this.show === 'consumable' ? this.show : 'all',
        tier: browse ? this.tier : '0',
        query: browse ? this.query : '',
      },
      {
        ...(only ? { only } : {}),
        watched: this.opts.prefs?.watched?.() ?? [],
        wanted: wantedItems(state, who),
      },
    );
  }

  /** Sort and category for every picker list, with a search and a tier where the list is long. */
  private controls(long: boolean, redraw: () => void): HTMLElement {
    const again = (): void => {
      this.rows = UI_BALANCE.market.page;
      this.refresh();
    };
    const box = el('div', 'pow-trade-tools pow-market-tools');
    const shows = long ? SHOWS : (['all', 'material', 'consumable'] as const);
    if (long) {
      const find = el('input', 'pow-map-input pow-market-find');
      find.type = 'search';
      find.maxLength = UI_BALANCE.market.searchChars;
      find.value = this.query;
      find.placeholder = M.search;
      find.autocomplete = 'off';
      find.enterKeyHint = 'search';
      find.dataset.key = 'market-find';
      find.setAttribute('aria-label', M.search);
      // Keys typed here never reach the game. Enter puts the phone's keyboard away.
      find.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') find.blur();
      });
      // Only the list is redrawn, so the field keeps its focus and the keyboard stays up.
      find.addEventListener('input', () => {
        this.query = find.value;
        this.rows = UI_BALANCE.market.page;
        redraw();
      });
      box.appendChild(find);
      box.appendChild(
        pickOne<TierPick>({
          label: M.tier,
          key: 'market-tier',
          value: this.tier,
          options: TIERS.map((value) => ({ value, label: value === '0' ? M.anyTier : value })),
          onChange: (v) => ((this.tier = v), again()),
        }),
      );
    }
    return put(
      box,
      pickOne<Sort>({
        label: M.sortBy,
        key: 'market-sort',
        value: this.sort,
        options: SORTS.map((value) => ({ value, label: M.sorts[value] })),
        onChange: (v) => ((this.sort = v), again()),
      }),
      pickOne<Show>({
        label: M.show,
        key: 'market-show',
        value: (shows as readonly Show[]).includes(this.show) ? this.show : 'all',
        options: shows.map((value) => ({ value, label: M.filters[value] })),
        onChange: (v) => ((this.show = v), again()),
      }),
    );
  }

  /** The pin that keeps an item on the Watched list. */
  private watchButton(item: string): HTMLElement | null {
    const p = this.opts.prefs;
    if (!p?.toggleWatch || !p.watched) return null;
    const on = p.watched().includes(item);
    const b = iconButton({
      icon: 'pin',
      label: on ? M.unwatch : M.watch,
      key: 'market-watch',
      cls: 'pow-market-watch',
      onClick: () => (p.toggleWatch?.(item), this.refresh()),
    });
    b.setAttribute('aria-pressed', String(on));
    return b;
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
      this.watchButton(item),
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

  /** The tools over a picker list, and the list, which a search redraws by itself. */
  private picker(
    state: SimState,
    who: number,
    on: (item: string) => void,
    o: { only?: ReadonlySet<string>; sub?: (item: string) => string | null } = {},
  ): HTMLElement[] {
    const at = el('div', 'pow-market-found');
    const draw = (): void => {
      at.textContent = '';
      const entries = this.entries(state, who, o.only);
      if (entries.length === 0) {
        const mine = o.only || this.query !== '' || this.tier !== '0';
        const why = mine
          ? M.noMatch
          : this.show === 'watch'
            ? M.noWatch
            : this.show === 'jobs'
              ? M.noJobs
              : M.noMatch;
        put(at, el('p', 'pow-empty', why));
        return;
      }
      const ul = el('ul', 'pow-market-list');
      for (const e of entries.slice(0, this.rows))
        ul.appendChild(this.pickRow(e, o.sub?.(e.item) ?? null, () => on(e.item)));
      put(at, ul);
      const left = entries.length - this.rows;
      if (left > 0)
        put(
          at,
          this.button(
            fill(M.more, { n: left }),
            () => ((this.rows += UI_BALANCE.market.page), draw()),
            'pow-market-more',
          ),
        );
    };
    draw();
    return [this.controls(o.only === undefined, draw), at];
  }

  private tabs(): HTMLElement {
    const row = el('div', 'pow-market-tabs');
    const { state } = this.opts.read();
    const tabs = hasBuyOrders(state)
      ? (['browse', 'sell', 'mine', 'orders'] as const)
      : (['browse', 'sell', 'mine'] as const);
    for (const t of tabs) {
      const up = state.market.listings.length;
      const b = this.button(
        t === 'mine' && up > 0 ? fill(M.mineN, { n: up }) : M.tabs[t],
        () => {
          this.tab = t;
          this.rows = UI_BALANCE.market.page;
          this.leave();
          this.refresh();
        },
        'pow-market-tab',
      );
      b.dataset.key = `market-tab-${t}`;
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
    const held = sellable(state.entities.comps.inventory[who]).get(item) ?? 0;
    const wanted = wantedItems(state, who).get(item) ?? 0;
    const about = aboutTrade(state, item, held, wanted, false);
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
        if (!sellersStand(offers, now, this.basket)) {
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
        ...(about ? [el('p', 'pow-market-meta', about)] : []),
        ...this.cheapest(rows, coin, wanted - held),
        el('h4', 'pow-market-head', M.sellers),
        trade.list,
        ...this.past(state, item),
      ],
      foot: trade.foot,
    };
  }

  /** Fills the basket from the cheapest seller up, so a lot is one tap and not one per seller. */
  private cheapest(
    rows: readonly { key: string; each: number; left: number }[],
    coin: number,
    short: number,
  ): HTMLElement[] {
    const all = rows.reduce((n, r) => n + r.left, 0);
    if (rows.length < 2 || cheapestFirst(rows, 1, coin).size === 0) return [];
    const pick = (label: string, n: number): HTMLElement =>
      this.button(
        label,
        () => {
          this.basket.clear();
          for (const [key, qty] of cheapestFirst(rows, n, coin)) this.basket.set(key, qty);
          this.msg = '';
          this.refresh();
        },
        'pow-market-quick',
      );
    const row = el('div', 'pow-market-quicks');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', M.cheapest);
    put(
      row,
      el('span', 'pow-market-meta', M.cheapest),
      ...[1, 5, 10].filter((n) => n < all).map((n) => pick(String(n), n)),
      pick(M.all, all),
      short > 0 && short < all ? pick(fill(M.forJobs, { n: short }), short) : null,
    );
    return [row];
  }

  private browse(state: SimState, who: number): View {
    if (this.item) return this.sellers(state, who, this.item);
    return {
      body: this.picker(
        state,
        who,
        (item) => {
          this.item = item;
          this.refresh();
        },
        {
          sub: (item) => {
            const n = travelerOffers(state, item).reduce((t, o) => t + o.qty, 0);
            return n > 0 ? fill(M.forSale, { n }) : M.noneForSale;
          },
        },
      ),
    };
  }

  /** Lists an item from the Bag: how many, for how much, how long it should take, and what it pays. */
  private listing(state: SimState, who: number, item: string, held: number): View {
    const b = TRADEABLE.get(item)!;
    const inv = state.entities.comps.inventory[who];
    const wanted = wantedItems(state, who).get(item) ?? 0;
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const top = askCap(state, item);
    if (this.sellPrice < b.floor) this.sellPrice = priceOf(state, item);
    this.sellPrice = Math.min(top, this.sellPrice);
    if (this.sellQty < 1 || this.sellQty > held)
      this.sellQty = listPick(state, item, this.sellPrice, sellPick({ qty: held, wanted }));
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
    const costs = (q: number, p: number): { fee: number; cut: number } =>
      lotCosts(listFrom(inv, item, q), p);
    const form = priceForm({
      name: nameOf(item),
      qty: { value: this.sellQty, max: () => held },
      price: { value: this.sellPrice, min: b.floor, max: top },
      say: (q, p) => {
        const { fee, cut } = costs(q, p);
        return [
          sellsIn(
            state,
            item,
            p,
            q,
            undefined,
            Math.max(1, ...listFrom(inv, item, q).map((l) => l.qty)),
          ),
          fill(M.net, { net: p * q - cut }),
          fill(M.fee, { fee, cut }),
        ];
      },
      go: (q, p) => fill(M.list, { qty: q, price: p }),
      stop: (q, p) =>
        !listingsFit(state, listFrom(inv, item, q).length)
          ? fill(M.listingsFull, { max: MARKET.maxListings })
          : costs(q, p).fee > coin
            ? M.feeShort
            : null,
      onChange: (q, p) => ((this.sellQty = q), (this.sellPrice = p)),
      onGo: (qty, price) => {
        const lot = listFrom(this.opts.read().state.entities.comps.inventory[who], item, qty);
        this.leave();
        this.deal = { qty: 0, coin: 0 };
        for (const l of lot)
          this.act({ type: 'market', op: 'list', slot: l.slot, qty: l.qty, price });
      },
    });
    const about = aboutTrade(state, item, held, wanted, true);
    return {
      body: [
        this.itemHead(state, item, () => (this.leave(), this.refresh())),
        ...(about ? [el('p', 'pow-market-meta', about)] : []),
        ...(note ? [el('p', 'pow-trade-note', note)] : []),
        this.asks(state, item, this.sellPrice, (p) => (this.sellPrice = p)),
        form.body,
        el('p', 'pow-market-meta', fill(M.askMost, { n: top })),
        ...this.past(state, item),
      ],
      foot: form.foot,
    };
  }

  /** Prices worth a tap. */
  private asks(
    state: SimState,
    item: string,
    at: number,
    set: (price: number) => void,
  ): HTMLElement {
    const ask = askPrices(state, item);
    const quick = (label: string, price: number): HTMLElement => {
      const q = this.button(
        fill(label, { n: price }),
        () => (set(price), this.refresh()),
        'pow-market-quick',
      );
      q.setAttribute('aria-pressed', String(at === price));
      return q;
    };
    return put(
      el('div', 'pow-market-quicks'),
      ask.quick < ask.today ? quick(M.askQuick, ask.quick) : null,
      // On a dear day the most that can be asked is under today's price.
      quick(ask.today < priceOf(state, item) ? M.askTop : M.askToday, ask.today),
      ask.more > ask.today ? quick(M.askMore, ask.more) : null,
    );
  }

  /** A listing's price, changed while it stays up. */
  private pricing(state: SimState, l: MarketListing): View {
    const top = Math.max(l.price, askCap(state, l.item));
    const form = priceForm({
      name: nameOf(l.item),
      qty: { value: l.qty },
      price: { value: this.againPrice, min: boundsFor(l.item)?.floor ?? 1, max: top },
      say: (q, p) => [
        sellsIn(state, l.item, p, 0, hoursLeft(state, l), l.qty),
        fill(M.net, { net: p * q - lotCosts([l], p).cut }),
      ],
      go: (_, price) => fill(M.changeTo, { price }),
      stop: (_, p) => (p === l.price ? fill(M.asks, { n: p }) : null),
      onChange: (_, p) => (this.againPrice = p),
      onGo: (_, price) => {
        this.leave();
        this.act({ type: 'market', op: 'reprice', id: l.id, price });
      },
    });
    return {
      body: [
        this.itemHead(state, l.item, () => (this.leave(), this.refresh())),
        el(
          'p',
          'pow-market-meta',
          fill(M.listing, { qty: l.qty, item: nameOf(l.item), price: l.price }),
        ),
        this.asks(state, l.item, this.againPrice, (p) => (this.againPrice = p)),
        form.body,
        el('p', 'pow-market-meta', `${fill(M.askMost, { n: top })} ${M.changeFree}`),
        ...this.past(state, l.item),
      ],
      foot: form.foot,
    };
  }

  private said(): HTMLElement[] {
    if (!this.msg) return [];
    const p = el('p', 'pow-shop-msg', this.msg);
    p.setAttribute('role', 'status');
    return [p];
  }

  private sell(state: SimState, who: number): View {
    const held = sellable(state.entities.comps.inventory[who]);
    const at = this.sellItem;
    if (at !== null && held.has(at)) return this.listing(state, who, at, held.get(at)!);
    if (held.size === 0) return { body: [...this.said(), el('p', 'pow-empty', M.sellNone)] };
    const keep = this.opts.prefs?.keep() ?? [];
    return {
      body: [
        ...this.said(),
        ...this.picker(
          state,
          who,
          (item) => {
            this.leave();
            this.sellItem = item;
            this.sellQty = 0;
            this.sellPrice = priceOf(state, item);
            this.refresh();
          },
          {
            only: new Set(held.keys()),
            sub: (item) =>
              `${fill(M.inBag, { qty: held.get(item) ?? 0 })}${keep.includes(keepId(item)) ? `. ${M.keptShort}` : ''}`,
          },
        ),
      ],
    };
  }

  /** What is up for sale and how it stands, the coin the mail holds, and what came back. */
  private mine(state: SimState): View {
    const ls = state.market.listings;
    const again = ls.find((l) => l.id === this.again);
    if (again) return this.pricing(state, again);
    const out: HTMLElement[] = [];
    const paid = salesWaiting(state.mail);
    if (paid.coin > 0)
      out.push(
        put(
          el('div', 'pow-market-row'),
          el('span', 'pow-market-name pow-market-grow', fill(M.waiting, { n: paid.coin })),
          this.button(fill(M.take, { n: paid.coin }), () => {
            for (const id of paid.ids) this.act({ type: 'mail', op: 'claim', id });
          }),
        ),
      );
    const box = state.shop.box;
    if (box.length > 0) {
      const names = box.map((e) => `${e.qty} ${nameOf(e.item)}`).join(', ');
      out.push(
        put(
          el('div', 'pow-market-row'),
          put(
            el('span', 'pow-market-text pow-market-grow'),
            el('span', 'pow-market-name', M.cameBack),
            el('span', 'pow-market-meta', names),
          ),
          this.button(M.takeBack, () => this.act({ type: 'shop', op: 'collect' })),
        ),
      );
    }
    if (ls.length === 0) return { body: [...out, el('p', 'pow-empty', M.noListings)] };
    const ul = el('ul', 'pow-market-list');
    for (const l of ls) {
      const li = el('li', 'pow-market-row pow-stall-line');
      const left = hoursLeft(state, l);
      const off = this.button(M.cancel, () => this.act({ type: 'market', op: 'cancel', id: l.id }));
      off.dataset.key = `market-off-${l.id}`;
      const change = this.button(M.change, () => {
        this.again = l.id;
        this.againPrice = l.price;
        this.refresh();
      });
      change.dataset.key = `market-price-${l.id}`;
      put(
        li,
        this.icon(l.item),
        put(
          el('span', 'pow-market-text pow-market-grow'),
          el(
            'span',
            'pow-market-name',
            fill(M.listing, { qty: l.qty, item: nameOf(l.item), price: l.price }),
          ),
          el('span', 'pow-market-meta', sellsIn(state, l.item, l.price, 0, left, l.qty)),
          el(
            'span',
            'pow-market-meta',
            `${fill(M.askToday, { n: priceOf(state, l.item) })}. ${fill(M.backIn, { t: waitWords(left) })}`,
          ),
        ),
        put(el('div', 'pow-market-acts'), change, off),
      );
      ul.appendChild(li);
    }
    return {
      body: [
        ...out,
        ul,
        el(
          'p',
          'pow-market-meta',
          `${fill(M.worth, { n: listedWorth(ls) })} ${ls.length} / ${MARKET.maxListings}`,
        ),
      ],
    };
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
      const premium = premiumFor(o.price, o.qty);
      const li = el('li', 'pow-market-row');
      put(
        li,
        this.icon(o.item),
        put(
          el('span', 'pow-market-text pow-market-grow'),
          el('span', 'pow-market-name', fill(M.wants, { qty: o.qty, item: nameOf(o.item) })),
          el(
            'span',
            'pow-market-meta',
            fill(M.pays, {
              who: ids[o.slot]?.handle ?? '',
              coin: o.price * o.qty + premium,
              premium,
            }),
          ),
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
    if (!takesOrders(state)) {
      out.push(el('p', 'pow-market-meta', M.hallOnly));
      return { body: out };
    }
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
    out.push(
      ...this.picker(state, who, (item) => {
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
    const now = [
      this.tab,
      this.item,
      this.sellItem,
      this.again,
      this.postItem,
      this.sort,
      this.show,
      this.tier,
    ].join();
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
