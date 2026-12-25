import { SHOP_BALANCE as B } from '../../content/balance/shop';
import { UI_BALANCE } from '../../content/balance/ui';
import { AFFIXES, parseAffix } from '../../content/items/affixes';
import { ITEMS } from '../../content/items';
import { findNpc, findShop } from '../../content/registry';
import { ITEM_STRINGS } from '../../content/strings/items';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { acceptChance } from '../../sim/economy';
import { gearStats, newStack } from '../../sim/items';
import type { Command } from '../../sim/kernel/commands';
import type { SimEvent } from '../../sim/kernel/events';
import type { Haggle, SimState } from '../../sim/state';
import { haggleAsk, haggleLot, haggleOf, lotPay, shopPurse, type LotAsk } from '../../sim/trade';
import { magicLines } from '../menu/gearModel';
import { effectLines, usedInLine } from '../menu/model';
import { itemName } from '../menu/recipeModel';
import {
  buyCommands,
  buyLimit,
  buyLot,
  buyRows,
  buyTotal,
  haggleStop,
  keepId,
  mendAll,
  mendRows,
  sellCommands,
  sellLot,
  sellMax,
  sellPick,
  sellRows,
  sellTotal,
  undoCommands,
  type BuyRow,
  type BuyStop,
  type SellRow,
  type SellShow,
  type SellSort,
} from '../menu/shopModel';
import { el, pickOne, put, tradeList, type TradeList, type TradeRow } from './parts';

/** The player's own marks, kept in the UI settings and not in the save. */
export interface TradePrefs {
  keep: () => readonly string[];
  toggleKeep: (id: string) => void;
  quick: () => readonly string[];
}

type Tab = 'buy' | 'sell' | 'buyback' | 'repair';
const n = (x: number): string => String(x);

/** What to say when no more can be picked. `any` is false when not even one fits. */
export const stopWords = (stop: BuyStop, any: boolean): string =>
  stop === 'coin'
    ? any
      ? S.trade.noMoreCoin
      : S.trade.noCoin
    : stop === 'bag'
      ? S.trade.noRoom
      : stop === 'stock' && any
        ? S.trade.noMoreStock
        : '';

/** Quality, maker and affixes in a few words: two swords of one name are not one sword. */
export function qualityTag(q: number, marked: boolean, affixes: readonly string[]): string {
  return [
    q > 0 ? `${S.quality[q] ?? ''} ${S.qualityGlyph[q] ?? ''}`.trim() : '',
    ...affixes.map((a) => ITEM_STRINGS[AFFIXES[parseAffix(a).id]?.nameKey ?? ''] ?? ''),
    marked ? S.trade.yourMake : '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** What to think twice about before a thing leaves the Bag. */
export const warnings = (r: Pick<SellRow, 'wanted' | 'quick' | 'onlyTool'>): string =>
  [
    r.wanted > 0 ? fill(S.trade.wanted, { n: n(r.wanted) }) : '',
    r.quick ? S.trade.quick : '',
    r.onlyTool ? S.trade.onlyTool : '',
  ]
    .filter(Boolean)
    .join(' ');

/**
 * The shopkeeper's counter (POW-M3-10, rebuilt by POW-M8-28): buy and sell with a basket, buy back,
 * mend, and haggle. It draws into the sheet that `TalkSheet` opens. Everything goes to the sim as
 * the commands single taps always sent, so the coin is the same. Text uses `textContent` only.
 */
export class ShopPanel {
  private shopId = '';
  private tab: Tab = 'buy';
  private msg = '';
  private haggleNote = '';
  private readonly basket = new Map<string, number>();
  private sort: SellSort = 'bag';
  private show: SellShow = 'all';
  /** Answers still to come for the basket just sent, and what they add up to so far. */
  private deal = { left: 0, units: 0, coin: 0, kinds: 0 };
  /** What changed hands in the haggle now closing, or null when none is open. */
  private struck: { units: number; coin: number; stacks: number } | null = null;
  /** How many of the last stacks sold here the Undo button takes back. */
  private undo = 0;
  private view: TradeList | null = null;

  constructor(
    private readonly sheet: HTMLElement,
    private readonly deps: {
      read: () => { state: SimState; who: number };
      send: (c: Command) => void;
      drawIcon: (canvas: HTMLCanvasElement, iconId: string) => void;
      prefs?: TradePrefs;
      close: () => void;
    },
    shopId: string,
  ) {
    this.shopId = shopId;
    this.render(true);
  }

  private get keeperName(): string {
    return findNpc(findShop(this.shopId)?.npc ?? '')?.name ?? '';
  }

  /** Sends a whole basket at once. The answers come back as events and are told as one line. */
  private trade(commands: readonly Command[]): void {
    if (commands.length === 0) return;
    this.deal = { left: commands.length, units: 0, coin: 0, kinds: 0 };
    this.msg = '';
    this.undo = 0;
    this.basket.clear();
    for (const c of commands) this.deps.send(c);
    // A command the sim drops without a word (a slot emptied since) must not leave the sheet waiting.
    window.setTimeout(() => {
      if (this.deal.left === 0 || !this.sheet.isConnected) return;
      this.deal.left = 0;
      this.render();
    }, UI_BALANCE.trade.answerMs);
  }

  /** Counts one answer to a basket, and picks the words: one thing by its name, more by the count. */
  private tally(e: { item: string; coin: number; qty?: number }, one: string, many: string): void {
    const d = this.deal;
    if (d.left <= 0) Object.assign(d, { left: 1, units: 0, coin: 0, kinds: 0 });
    d.left--;
    d.units += e.qty ?? 1;
    d.coin += e.coin;
    d.kinds++;
    this.msg =
      d.kinds === 1
        ? fill(one, { item: itemName(e.item), qty: n(d.units), n: n(d.coin) })
        : fill(many, { n: n(d.units), coin: n(d.coin) });
  }

  onEvent(e: SimEvent): void {
    // A lot that was haggled over comes in pieces. They are told as one deal when it closes.
    if (this.struck && (e.type === 'bought' || e.type === 'sold')) {
      this.struck.units += e.qty;
      this.struck.coin += e.coin;
      this.struck.stacks++;
      return;
    }
    switch (e.type) {
      case 'bought':
        this.tally(e, S.shop.bought, S.shop.boughtMany);
        this.undo = 0;
        break;
      case 'sold':
        this.tally(e, S.shop.sold, S.shop.soldMany);
        this.undo++;
        break;
      case 'boughtBack':
        this.tally(e, S.shop.boughtBack, S.shop.tookBack);
        this.undo = 0;
        break;
      case 'mended':
        this.tally(e, S.shop.mended, S.shop.mendedMany);
        break;
      case 'shopDenied':
        this.deal.left = Math.max(0, this.deal.left - 1);
        this.msg = fill(S.shop.denied[e.reason], { name: this.keeperName });
        break;
      case 'haggleStep':
        if (e.result === 'open') {
          this.msg = '';
          this.struck = { units: 0, coin: 0, stacks: 0 };
        }
        this.haggleNote = fill(S.shop.haggle.says[e.result], { n: n(this.paid(e.price)) });
        break;
      case 'haggleEnded':
        this.haggleNote = '';
        this.closeDeal(e);
        break;
      default:
        return;
    }
    // A basket is answered in one tick, so it is drawn once, with its last answer.
    if (this.deal.left === 0) this.render();
  }

  /** Says how a haggle ended. The basket stays, unless its things have changed hands. */
  private closeDeal(e: Extract<SimEvent, { type: 'haggleEnded' }>): void {
    const got = this.struck;
    this.struck = null;
    if (!got || got.units === 0) {
      // A walk away or a deal that failed has its own message, or none.
      if (e.refused) this.msg = e.kinds > 1 ? S.shop.haggle.lostMany : S.shop.haggle.lost;
      return;
    }
    const selling = this.tab === 'sell';
    const H = S.shop.haggle;
    const one = e.won ? (selling ? H.wonSell : H.won) : selling ? S.shop.sold : S.shop.bought;
    const many = e.won
      ? selling
        ? H.wonSellMany
        : H.wonMany
      : selling
        ? S.shop.soldMany
        : S.shop.boughtMany;
    this.msg =
      e.kinds === 1
        ? fill(one, { item: itemName(e.item), qty: n(got.units), n: n(got.coin) })
        : fill(many, { n: n(got.units), coin: n(got.coin) });
    this.undo = selling ? got.stacks : 0;
    this.basket.clear();
  }

  /** Draws the shop again, unless an answer that draws it is on its way. */
  refresh(): void {
    if (this.deal.left === 0) this.render();
  }

  private icon(id: string, cls = 'pow-icon'): HTMLCanvasElement {
    const c = el('canvas', cls);
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    this.deps.drawIcon(c, id);
    return c;
  }
  private itemIcon = (item: string): HTMLCanvasElement => this.icon(ITEMS[item]?.icon ?? '');

  private button(label: string, key: string, run: () => void): HTMLButtonElement {
    const b = el('button', 'pow-button', label);
    b.type = 'button';
    b.dataset.key = key;
    b.addEventListener('click', run);
    return b;
  }

  /** The Haggle button beside the sum: one haggle over everything in the basket. */
  private haggleDeal(
    dir: 'buy' | 'sell',
    lot: () => LotAsk[],
  ): Parameters<typeof tradeList>[0]['deal'] {
    return {
      label: S.shop.haggle.button,
      icon: this.icon('ui.icon_haggle'),
      why: () => {
        const { state, who } = this.deps.read();
        const stop = haggleStop(state, who, this.shopId, dir, lot());
        if (stop === null) return '';
        const words = stop === 'cheap' ? S.shop.haggle.cheap[dir] : S.shop.haggle.stop[stop];
        return fill(words, { name: this.keeperName });
      },
      run: () =>
        this.deps.send({ type: 'haggle', shop: this.shopId, step: 'start', dir, lot: lot() }),
    };
  }

  /** What a thing on the shelf is and does, and for gear how it compares with what is worn. */
  private aboutBuying(state: SimState, who: number, item: string): string {
    const def = ITEMS[item];
    if (!def) return '';
    const out = [ITEM_STRINGS[def.descKey] ?? '', ...effectLines(def)];
    if (def.equip && (def.equip.power || def.equip.defense || def.equip.weapon)) {
      const g = gearStats(def, newStack(item, 1));
      const w = state.entities.comps.inventory[who]?.equipment[def.equip.slot];
      const wd = w ? ITEMS[w.item] : undefined;
      const ws = w && wd ? gearStats(wd, w) : null;
      out.push(
        fill(ws ? S.shop.statsWorn : S.shop.stats, {
          power: n(g.power),
          defense: n(g.defense),
          wpower: n(ws?.power ?? 0),
          wdefense: n(ws?.defense ?? 0),
        }),
        ...magicLines(newStack(item, 1)).map((x) => `${x}.`),
      );
    }
    return out.filter(Boolean).join(' ');
  }

  private buyView(state: SimState, who: number): TradeList {
    const rows = buyRows(state, who, this.shopId);
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const row = (r: BuyRow): TradeRow => ({
      key: r.key,
      icon: this.itemIcon(r.key),
      name: itemName(r.key),
      price: fill(S.shop.price, { n: n(r.each) }),
      count: r.left > 0 ? fill(S.shop.left, { n: n(r.left) }) : S.shop.soldOut,
      detail: this.aboutBuying(state, who, r.key),
      ...(r.have > 0 ? { sub: fill(S.trade.have, { n: n(r.have) }) } : {}),
      ...(r.left <= 0
        ? { blocked: S.shop.denied.stock }
        : r.each > coin
          ? { blocked: S.trade.noCoin }
          : {}),
      ...(r.locked ? { note: S.shop.denied.locked } : {}),
    });
    return tradeList({
      rows: rows.map(row),
      basket: this.basket,
      limit: (key) => {
        const { max, stop } = buyLimit(state, who, rows, this.basket, key);
        return { max, why: stopWords(stop, max > 0) };
      },
      sum: (_, units) => {
        const cost = buyTotal(rows, this.basket);
        return {
          say: fill(S.shop.buySay, { n: n(coin - cost) }),
          go: units > 0 ? fill(S.shop.buyGo, { n: n(units), coin: n(cost) }) : S.shop.buyOne,
        };
      },
      hint: S.shop.buyHint,
      message: this.msg,
      empty: S.shop.denied.stock,
      deal: this.haggleDeal('buy', () => buyLot(this.basket)),
      onGo: () => this.trade(buyCommands(this.shopId, this.basket)),
    });
  }

  private sellView(state: SimState, who: number): { tools: HTMLElement | null; list: TradeList } {
    const { prefs } = this.deps;
    const shop = findShop(this.shopId);
    const opts = { keep: prefs?.keep() ?? [], quick: prefs?.quick() ?? [] };
    const all = sellRows(state, who, this.shopId, opts);
    const kinds = [...new Set(all.map((r) => r.bag))];
    if (this.show !== 'all' && !kinds.includes(this.show)) this.show = 'all';
    const rows = sellRows(state, who, this.shopId, { ...opts, sort: this.sort, show: this.show });
    const k = state.entities.comps.npc.find((x) => x?.id === shop?.npc) ?? null;
    const row = (r: SellRow): TradeRow => {
      const id = keepId(r.item, r.q);
      const uses = usedInLine(state, who, r.item);
      const note = r.kept
        ? S.trade.kept
        : [warnings(r), k?.locked.includes(r.item) ? S.shop.denied.locked : '']
            .filter(Boolean)
            .join(' ');
      return {
        key: r.key,
        icon: this.itemIcon(r.item),
        name: itemName(r.item),
        tag: qualityTag(r.q, r.marked, r.affixes),
        price: fill(S.shop.price, { n: n(r.each) }),
        count: `x${r.qty}`,
        first: sellPick(r),
        ...(note ? { note } : {}),
        ...(uses ? { detail: uses } : {}),
        ...(r.kept ? { blocked: S.trade.keptHint } : {}),
        extras: () => [
          ...(prefs
            ? [
                this.button(r.kept ? S.trade.letGo : S.trade.keep, 'keep', () => {
                  prefs.toggleKeep(id);
                  this.basket.delete(r.key);
                  this.msg = '';
                  this.render();
                }),
              ]
            : []),
        ],
      };
    };
    const list = tradeList({
      rows: rows.map(row),
      basket: this.basket,
      limit: (key) => {
        const max = sellMax(state, this.shopId, rows, this.basket, key);
        const held = rows.find((r) => r.key === key)?.qty ?? 0;
        return {
          max,
          why:
            max >= held
              ? ''
              : fill(max > 0 ? S.shop.purseAll : S.shop.denied.purse, { name: this.keeperName }),
        };
      },
      sum: (_, units) => {
        const pay = sellTotal(rows, this.basket);
        const stacks = sellCommands(this.shopId, rows, this.basket).length;
        return {
          say: fill(stacks > B.buybackSlots ? S.shop.sellManySay : S.shop.sellSay, {
            name: this.keeperName,
            n: n(shopPurse(state, this.shopId) - pay),
            max: n(B.buybackSlots),
          }),
          go: units > 0 ? fill(S.shop.sellGo, { n: n(units), coin: n(pay) }) : S.shop.sellOne,
        };
      },
      hint: shop?.assay ? S.shop.assayHint : S.shop.sellHint,
      message: this.msg,
      empty: shop?.assay
        ? S.shop.assayNothing
        : all.length > 0
          ? S.shop.noneShown
          : S.shop.nothingToSell,
      deal: this.haggleDeal('sell', () => sellLot(rows, this.basket)),
      aside:
        undoCommands(state, this.shopId, this.undo).length > 0
          ? {
              label: S.shop.undo,
              run: () => this.trade(undoCommands(this.deps.read().state, this.shopId, this.undo)),
            }
          : null,
      onGo: () => {
        // Read the Bag again: a slot may hold something else since the list was drawn.
        const now = sellRows(this.deps.read().state, who, this.shopId, opts);
        for (const [key, qty] of [...this.basket]) {
          const max = sellMax(this.deps.read().state, this.shopId, now, this.basket, key);
          if (max > 0) this.basket.set(key, Math.min(qty, max));
          else this.basket.delete(key);
        }
        this.trade(sellCommands(this.shopId, now, this.basket));
      },
    });
    if (all.length < UI_BALANCE.trade.listTools) return { tools: null, list };
    const tools = el('div', 'pow-trade-tools');
    put(
      tools,
      pickOne<SellSort>({
        label: S.trade.sort,
        key: 'sell-sort',
        value: this.sort,
        options: (['bag', 'worth', 'name'] as const).map((value) => ({
          value,
          label: S.shop.sorts[value],
        })),
        onChange: (v) => ((this.sort = v), this.render()),
      }),
      kinds.length > 1
        ? pickOne<SellShow>({
            label: S.trade.show,
            key: 'sell-show',
            value: this.show,
            options: (['all', ...kinds] as const).map((value) => ({
              value,
              label: S.bagFilters[value],
            })),
            onChange: (v) => {
              // What is not on show is not sold: the basket only ever holds rows on screen.
              this.show = v;
              this.basket.clear();
              this.render();
            },
          })
        : null,
    );
    return { tools, list };
  }

  /** A row with one button, for the tabs where each line is a deal of its own. */
  private line(
    item: string,
    label: string,
    tag: string,
    cost: number,
    run: () => void,
  ): HTMLElement {
    const li = el('li', 'pow-trade-row pow-trade-line');
    const price = fill(S.shop.price, { n: n(cost) });
    const b = this.button(label, `line-${label}-${item}`, run);
    b.setAttribute('aria-label', `${label} ${itemName(item)}${tag}, ${price}`);
    put(
      li,
      this.itemIcon(item),
      el('span', 'pow-trade-main pow-trade-name', `${itemName(item)}${tag}`),
      el('span', 'pow-shop-price', price),
      b,
    );
    return li;
  }

  private buybackList(state: SimState): HTMLElement {
    const list = el('ul', 'pow-trade-list');
    const shop = findShop(this.shopId);
    const held = state.entities.comps.npc.find((x) => x?.id === shop?.npc)?.buyback ?? [];
    // The last thing sold is the likeliest mistake, so it comes first.
    for (let index = held.length - 1; index >= 0; index--) {
      const b = held[index]!;
      const words = qualityTag(b.stack.q ?? 0, b.stack.mark === 1, b.stack.affixes ?? []);
      list.appendChild(
        this.line(
          b.stack.item,
          S.shop.buyBackOne,
          `${b.stack.qty > 1 ? ` x${b.stack.qty}` : ''}${words ? ` (${words})` : ''}`,
          b.price * b.stack.qty,
          () => this.trade([{ type: 'buyback', shop: this.shopId, index }]),
        ),
      );
    }
    if (held.length === 0) list.appendChild(el('li', 'pow-hint', S.shop.nothingBack));
    return list;
  }

  private repairList(state: SimState, who: number): { list: HTMLElement; all: HTMLElement | null } {
    const list = el('ul', 'pow-trade-list');
    const rows = mendRows(state, who);
    for (const r of rows)
      list.appendChild(
        this.line(
          r.item,
          S.shop.mendOne,
          r.from === 'worn' ? ` (${S.shop.worn})` : '',
          r.cost,
          () => this.trade([{ type: 'mend', shop: this.shopId, from: r.from, slot: r.slot }]),
        ),
      );
    if (rows.length === 0) list.appendChild(el('li', 'pow-hint', S.shop.nothingWorn));
    if (rows.length < 2) return { list, all: null };
    const { cost, commands } = mendAll(state, this.shopId, rows);
    const short = (state.entities.comps.avatar[who]?.coin ?? 0) < cost;
    const b = this.button(
      fill(short ? S.shop.mendAllShort : S.shop.mendAll, { coin: n(cost) }),
      'mend-all',
      () => this.trade(commands),
    );
    b.classList.add('pow-trade-go');
    b.disabled = short;
    return { list, all: b };
  }

  /** Redraws the sheet. The list stays where it was scrolled and the focus stays on its button. */
  private render(fresh = false): void {
    const s = this.sheet;
    const shop = findShop(this.shopId);
    if (!shop) return;
    const { state, who } = this.deps.read();
    const top = s.querySelector('.pow-trade-list')?.scrollTop ?? 0;
    const at = (document.activeElement as HTMLElement | null)?.dataset?.key;
    s.textContent = '';
    // The assay office only buys (POW-M8-08 part C2), so it opens on the sell tab.
    if (shop.assay && (this.tab === 'buy' || this.tab === 'repair')) this.tab = 'sell';
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const head = el('header', 'pow-shop-head');
    const close = this.button(S.shop.close, 'close', () => this.deps.close());
    close.classList.add('pow-close');
    put(
      head,
      el(
        'h2',
        'pow-talk-name',
        `${this.keeperName}: ${shop.assay ? S.shop.assayTitle : S.shop.title}`,
      ),
      el('span', 'pow-shop-coin', fill(S.shop.coin, { n: n(coin) })),
      close,
    );
    const haggling = haggleOf(state, who);
    if (haggling && haggling.shop === shop.id) {
      this.view = null;
      const msg = el('p', 'pow-shop-msg', this.msg);
      msg.setAttribute('role', 'status');
      put(s, head, msg, this.haggle(haggling, shop.firmness));
      return;
    }

    const tabs = el('div', 'pow-shop-tabs');
    tabs.setAttribute('role', 'tablist');
    const names: readonly Tab[] = shop.assay
      ? ['sell', 'buyback']
      : shop.repairs
        ? ['buy', 'sell', 'buyback', 'repair']
        : ['buy', 'sell', 'buyback'];
    for (const t of names) {
      const b = el('button', 'pow-tab', S.shop[t]);
      b.type = 'button';
      b.dataset.key = `tab-${t}`;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(this.tab === t));
      b.addEventListener('click', () => {
        if (this.tab === t) return;
        this.tab = t;
        this.basket.clear();
        this.msg = '';
        this.undo = 0;
        this.render(true);
      });
      tabs.appendChild(b);
    }
    const purse = el(
      'p',
      'pow-hint pow-trade-purse',
      fill(S.shop.purse, { name: this.keeperName, n: n(shopPurse(state, shop.id)) }),
    );

    let list: HTMLElement;
    if (this.tab === 'buy') {
      this.view = this.buyView(state, who);
      list = this.view.list;
      put(s, head, tabs, list, this.view.foot);
    } else if (this.tab === 'sell') {
      const v = this.sellView(state, who);
      this.view = v.list;
      list = v.list.list;
      put(s, head, tabs, purse, v.tools, list, v.list.foot);
    } else {
      this.view = null;
      const msg = el('p', 'pow-shop-msg pow-trade-say', this.msg);
      msg.setAttribute('role', 'status');
      const r = this.tab === 'repair' ? this.repairList(state, who) : null;
      list = r ? r.list : this.buybackList(state);
      const foot = put(el('div', 'pow-trade-foot'), msg, r?.all ?? null);
      put(s, head, tabs, list, foot);
    }
    if (fresh) return (list.querySelector('button') as HTMLElement | null)?.focus();
    list.scrollTop = top;
    const same = at ? s.querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`) : null;
    (same ?? (list.querySelector('button') as HTMLElement | null))?.focus({ preventScroll: true });
  }

  /** What a sum for the lot comes to for the avatar: on a buy, their own discounts come off. */
  private paid(sum: number): number {
    const { state, who } = this.deps.read();
    const h = haggleOf(state, who);
    return h ? lotPay(state, who, h.shop, h.dir, haggleLot(state, who), sum) : sum;
  }

  /** The haggle panel: the sum standing, the exchanges left, and the four choices. */
  private haggle(h: Haggle, firmness: number): HTMLElement {
    const H = S.shop.haggle;
    const { state, who } = this.deps.read();
    const lot = haggleLot(state, who);
    const units = lot.reduce((sum, l) => sum + l.qty, 0);
    const buying = h.dir === 'buy';
    const mixed = lot.some((l) => l.item !== h.item);
    const what = mixed
      ? fill(H.things, { n: n(units) })
      : units > 1
        ? `${n(units)} ${itemName(h.item)}`
        : itemName(h.item);
    const box = el('section', 'pow-haggle');
    put(
      box,
      el('h3', 'pow-haggle-title', fill(buying ? H.titleBuy : H.titleSell, { item: what })),
      el('p', 'pow-haggle-price', fill(H.standing, { n: n(this.paid(h.cur)) })),
      el('p', 'pow-hint', fill(H.rounds, { n: n(h.rounds - h.round), max: n(h.rounds) })),
      el('p', 'pow-haggle-says', this.haggleNote ? `${this.keeperName}: ${this.haggleNote}` : ''),
    );
    const pts = state.entities.comps.skills[who]?.points['skill.bartering'] ?? 0;
    const btn = (label: string, step: 'low' | 'fair' | 'accept' | 'cancel'): void => {
      const b = this.button(label, `haggle-${step}`, () =>
        this.deps.send({ type: 'haggle', shop: h.shop, step }),
      );
      b.classList.add('pow-choice');
      box.appendChild(b);
    };
    const offer = (kind: 'low' | 'fair'): void => {
      const ask = haggleAsk(state, who, kind);
      // An offer no better than what stands would only take it, and there is a button for that.
      if (buying ? ask >= h.cur : ask <= h.cur) return;
      const chance = acceptChance(kind, pts, firmness);
      btn(fill(buying ? H[kind] : H.sell[kind], { n: n(this.paid(ask)), p: n(chance) }), kind);
    };
    const left = box.childElementCount;
    if (h.round < h.rounds) {
      offer('low');
      offer('fair');
    }
    if (box.childElementCount > left) {
      put(box, el('p', 'pow-hint', fill(mixed ? H.riskMany : H.risk, { name: this.keeperName })));
    }
    btn(fill(H.accept, { n: n(this.paid(h.cur)) }), 'accept');
    btn(H.walk, 'cancel');
    return box;
  }
}
