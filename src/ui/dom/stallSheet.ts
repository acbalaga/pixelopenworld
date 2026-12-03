import { PLAYER_SHOP as P } from '../../content/balance/shop';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { STALL_STRINGS as S } from '../../content/strings/stall';
import type { Quality } from '../../content/items/types';
import type { Command } from '../../sim/kernel/commands';
import { travelerOffers, TRADEABLE } from '../../sim/market';
import {
  ceilOf,
  expectedPerDay,
  fairOf,
  inHub,
  stallSeller,
  stallTaken,
  today,
  whyNotVenue,
  type Venue,
} from '../../sim/shop';
import type { SimState } from '../../sim/state';
import { identitiesOf } from '../../sim/travelers/generate';
import { detailSheet, el, put } from './parts';

const nameOf = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? id;
};
const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/**
 * The line the sheet shows in place of the stocking controls when a venue cannot take stock, or
 * null when it can. One place for it so the sheet and its test read the same text.
 */
export function lockNote(state: SimState, who: number, venue: Venue): string | null {
  const why = whyNotVenue(state, who, venue);
  if (!why) return null;
  const key = why === 'rent' ? 'needStall' : why === 'bartering' ? 'needBartering' : 'needCounter';
  return fill(S[key as 'needStall'] ?? '', { n: P.counterBartering });
}

/**
 * The shop sheet (POW-M6-11): opened at a market street stall or at the counter in your own house.
 * It shows who keeps the stall, books a day, takes stock from the bag with a price, hires the clerk,
 * empties the collection box and lists the recent sales. Text is set with `textContent`.
 */
export class StallSheet {
  private wrap: HTMLElement | null = null;
  private stall = -1;
  private pickSlot = -1;
  private price = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: number };
      send: (c: Command) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  open(stall: number): void {
    this.close();
    this.stall = stall;
    this.pickSlot = -1;
    this.build();
    this.opts.onOpenChange(true);
  }

  refresh(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.build();
  }

  /** A denial from the sim, shown at the top of the sheet. */
  deny(reason: string): void {
    this.note = (S.denied as Record<string, string>)[reason] ?? '';
    this.refresh();
  }
  private note = '';

  private act(c: Command): void {
    this.note = '';
    this.opts.send(c);
    window.setTimeout(() => this.refresh(), 150);
  }

  private button(label: string, on: () => void): HTMLButtonElement {
    const b = el('button', 'pow-button pow-market-btn', label);
    b.type = 'button';
    b.addEventListener('click', on);
    return b;
  }

  private dayLabel(offset: number): string {
    return offset === 0 ? S.today : offset === 1 ? S.tomorrow : fill(S.inDays, { n: offset });
  }

  private days(state: SimState): HTMLElement[] {
    const out: HTMLElement[] = [el('h4', 'pow-market-head', S.days)];
    const ids = identitiesOf(state.seed);
    const d0 = today(state);
    const ul = el('ul', 'pow-market-list');
    for (let k = 0; k < P.stallDaysAhead; k++) {
      const day = d0 + k;
      const li = el('li', 'pow-market-row');
      const mine = state.shop.rented.some((r) => r.day === day && r.slot === this.stall);
      const other = state.shop.rented.some((r) => r.day === day && r.slot !== this.stall);
      const text = el('div', 'pow-market-text');
      let status: string;
      if (mine) status = S.yours;
      else if (stallTaken(state, day, this.stall)) {
        const who = stallSeller(state, day, this.stall);
        status = fill(S.takenBy, { name: ids[who]?.handle ?? '' });
      } else status = S.free;
      put(
        text,
        el('span', 'pow-market-name', this.dayLabel(k)),
        el('span', 'pow-market-meta', status),
      );
      li.appendChild(text);
      if (!mine && !other && status === S.free)
        li.appendChild(
          this.button(fill(S.rent, { price: P.stallRent }), () =>
            this.act({ type: 'shop', op: 'rent', stall: this.stall, day }),
          ),
        );
      ul.appendChild(li);
    }
    out.push(ul);
    // Who keeps the stall today, and what is on it.
    const d = d0;
    if (!state.shop.rented.some((r) => r.day === d && r.slot === this.stall)) {
      const seller = stallSeller(state, d, this.stall);
      if (seller >= 0) {
        const wares: string[] = [];
        for (const item of TRADEABLE.keys())
          for (const o of travelerOffers(state, item))
            if (o.slot === seller && wares.length < 4)
              wares.push(fill(S.line, { item: nameOf(item), qty: o.qty, price: o.price }));
        out.push(
          el('p', 'pow-market-meta', fill(S.sellerWares, { name: ids[seller]?.handle ?? '' })),
        );
        out.push(el('p', 'pow-market-meta', wares.length ? wares.join('. ') : S.sellerNone));
      }
    }
    return out;
  }

  private stock(state: SimState, who: number, venue: Venue): HTMLElement[] {
    const out: HTMLElement[] = [el('h4', 'pow-market-head', S.stock)];
    const lines = state.shop[venue];
    if (lines.length === 0) out.push(el('p', 'pow-empty', S.empty));
    const ul = el('ul', 'pow-market-list');
    lines.forEach((l, i) => {
      const li = el('li', 'pow-market-row');
      const max = ceilOf(l.item, (l.q ?? 0) as Quality);
      put(
        li,
        el(
          'span',
          'pow-market-text',
          fill(S.line, { item: nameOf(l.item), qty: l.qty, price: l.price }),
        ),
        this.button(S.lower, () =>
          this.act({ type: 'shop', op: 'price', venue, line: i, price: Math.max(1, l.price - 1) }),
        ),
        this.button(S.higher, () =>
          this.act({
            type: 'shop',
            op: 'price',
            venue,
            line: i,
            price: Math.min(max, l.price + 1),
          }),
        ),
        this.button(S.takeBack, () => this.act({ type: 'shop', op: 'unstock', venue, line: i })),
      );
      ul.appendChild(li);
    });
    out.push(ul);
    if (lines.length > 0)
      out.push(
        el('p', 'pow-market-meta', fill(S.rate, { n: Math.round(expectedPerDay(state, venue)) })),
      );
    const lock = lockNote(state, who, venue);
    if (lock) {
      out.push(el('p', 'pow-market-meta', lock));
      return out;
    }
    const inv = state.entities.comps.inventory[who];
    const st = this.pickSlot >= 0 ? inv?.slots[this.pickSlot] : null;
    if (inv && st && (ITEMS[st.item]?.value ?? 0) > 0) {
      const q = (st.q ?? 0) as Quality;
      const top = ceilOf(st.item, q);
      if (this.price < 1 || this.price > top) this.price = Math.min(top, fairOf(state, st.item, q));
      out.push(this.button(S.back, () => ((this.pickSlot = -1), this.refresh())));
      out.push(el('h4', 'pow-market-head', `${nameOf(st.item)} x${st.qty}`));
      out.push(
        el('p', 'pow-market-meta', fill(S.fair, { price: fairOf(state, st.item, q), ceil: top })),
      );
      const row = el('div', 'pow-market-price');
      put(
        row,
        this.button(S.lower, () => ((this.price = Math.max(1, this.price - 1)), this.refresh())),
        el('span', 'pow-market-name', String(this.price)),
        this.button(S.higher, () => ((this.price = Math.min(top, this.price + 1)), this.refresh())),
      );
      out.push(row);
      out.push(
        this.button(fill(S.stockAll, { qty: st.qty, price: this.price }), () => {
          this.act({
            type: 'shop',
            op: 'stock',
            venue,
            slot: this.pickSlot,
            qty: st.qty,
            price: this.price,
          });
          this.pickSlot = -1;
        }),
      );
      return out;
    }
    out.push(el('h4', 'pow-market-head', S.bag));
    const bag = el('ul', 'pow-market-list');
    inv?.slots.forEach((x, i) => {
      if (!x || (ITEMS[x.item]?.value ?? 0) <= 0) return;
      const li = el('li', 'pow-market-row');
      const b = el('button', 'pow-market-pick');
      b.type = 'button';
      put(b, el('span', 'pow-market-name', `${nameOf(x.item)} x${x.qty}`));
      b.addEventListener('click', () => {
        this.pickSlot = i;
        this.price = 0;
        this.refresh();
      });
      li.appendChild(b);
      bag.appendChild(li);
    });
    out.push(bag.childElementCount > 0 ? bag : el('p', 'pow-empty', S.bagNone));
    return out;
  }

  private extras(state: SimState): HTMLElement[] {
    const sh = state.shop;
    const out: HTMLElement[] = [el('h4', 'pow-market-head', S.clerk)];
    out.push(
      el(
        'p',
        'pow-market-meta',
        sh.clerk >= today(state) ? fill(S.clerkPaid, { day: sh.clerk }) : S.clerkNone,
      ),
    );
    out.push(
      this.button(fill(S.hire, { price: P.clerkWage }), () =>
        this.act({ type: 'shop', op: 'clerk', days: 1 }),
      ),
    );
    out.push(el('h4', 'pow-market-head', S.box));
    out.push(
      el(
        'p',
        'pow-market-meta',
        sh.box.length ? fill(S.boxHolds, { n: sh.box.length }) : S.boxEmpty,
      ),
    );
    if (sh.box.length)
      out.push(this.button(S.collect, () => this.act({ type: 'shop', op: 'collect' })));
    out.push(el('h4', 'pow-market-head', S.sales));
    const ids = identitiesOf(state.seed);
    const recent = sh.log.slice(-5).reverse();
    if (recent.length === 0) out.push(el('p', 'pow-empty', S.noSales));
    for (const r of recent)
      out.push(
        el(
          'p',
          'pow-market-meta',
          fill(S.sale, {
            name: ids[r.slot]?.handle ?? '',
            qty: r.qty,
            item: nameOf(r.item),
            coin: r.coin,
          }),
        ),
      );
    return out;
  }

  private build(): void {
    const { state, who } = this.opts.read();
    const venue: Venue = this.stall >= 0 ? 'stall' : 'counter';
    const body: HTMLElement[] = [];
    if (this.note) body.push(el('p', 'pow-market-meta', this.note));
    if (!state.shop.license) {
      body.push(el('p', 'pow-part-sheet-desc', S.noLicense));
      if (inHub(state, who))
        body.push(
          this.button(fill(S.buyLicense, { price: P.licenseCost }), () =>
            this.act({ type: 'shop', op: 'license' }),
          ),
        );
      else body.push(el('p', 'pow-market-meta', S.away));
    } else {
      if (venue === 'stall') body.push(...this.days(state));
      body.push(...this.stock(state, who, venue), ...this.extras(state));
    }
    const sheet = detailSheet({
      title: venue === 'stall' ? S.titleStall : S.titleCounter,
      extra: body,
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
