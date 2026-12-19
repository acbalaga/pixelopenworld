import { QUAY_STRINGS as Q } from '../../content/strings/quay';
import { QUAY_STALL_DATA } from '../../content/quay/stalls';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import type { Command } from '../../sim/kernel/commands';
import { fishMarketOpen, isFishStall, tableOf } from '../../sim/quay';
import type { SimState } from '../../sim/state';
import { detailSheet, el, put } from './parts';

const nameOf = (id: string): string => {
  const def = ITEMS[id];
  return (def ? ITEM_STRINGS[def.nameKey] : undefined) ?? id;
};
const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/**
 * A quay stall at Port Brine (POW-M8-06 C2e): what is on its table today, with a price and what is
 * left, and a button to buy one or five. A fish stall says so when the fish market is shut. Text is
 * set with `textContent`.
 */
export class QuaySheet {
  private wrap: HTMLElement | null = null;
  private stall = 0;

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
    this.build();
    this.opts.onOpenChange(true);
  }

  refresh(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.build();
  }

  private button(label: string, on: () => void): HTMLButtonElement {
    const b = el('button', 'pow-button pow-market-btn', label);
    b.type = 'button';
    b.addEventListener('click', on);
    return b;
  }

  private build(): void {
    const { state } = this.opts.read();
    const def = QUAY_STALL_DATA[this.stall];
    const body: HTMLElement[] = [];
    if (state.marketDay === true) body.push(el('p', 'pow-market-meta', Q.marketDay));
    const goods = tableOf(state, this.stall);
    if (isFishStall(this.stall) && !fishMarketOpen(state))
      body.push(el('p', 'pow-empty', Q.closed));
    else if (goods.length === 0) body.push(el('p', 'pow-empty', Q.empty));
    const ul = el('ul', 'pow-market-list');
    for (const g of goods) {
      const li = el('li', 'pow-market-row');
      const text = el('div', 'pow-market-text');
      put(
        text,
        el('span', 'pow-market-name', nameOf(g.item)),
        el('span', 'pow-market-meta', fill(Q.each, { qty: g.qty, price: g.price })),
      );
      put(
        li,
        text,
        this.button(Q.buy, () => this.act(g.item, 1)),
        ...(g.qty >= 5 ? [this.button(Q.buyFive, () => this.act(g.item, 5))] : []),
      );
      ul.appendChild(li);
    }
    body.push(ul);
    const sheet = detailSheet({
      title: def ? ((Q as Record<string, string>)[def.name] ?? Q.title) : Q.title,
      extra: body,
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-market');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
  }

  private act(item: string, qty: number): void {
    this.opts.send({ type: 'quay', stall: this.stall, item, qty });
    window.setTimeout(() => this.refresh(), 150);
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
