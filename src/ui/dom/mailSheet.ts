import { MAIL_STRINGS as M } from '../../content/strings/mail';
import { ITEMS } from '../../content/items';
import { fill } from '../../shared/text';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import {
  MAIL_SHOWS,
  mailDone,
  mailRows,
  mailWaiting,
  type MailRow,
  type MailShow,
} from '../menu/mailModel';
import { detailSheet, el, put, swapSheet, uiIcon } from './parts';

/**
 * The mailbox sheet (POW-M5-12, rebuilt by POW-M12-14): the letters, newest first, in the sender's
 * voice, market sales as short rows of their own, and under them one button that takes everything.
 * Opening it marks the letters read, and the ones that were new keep their mark until it closes.
 * Text is set with `textContent` only. Built on the shared Menu parts.
 */
export class MailSheet {
  private wrap: HTMLElement | null = null;
  private show: MailShow = 'all';
  private shown = '';
  /** What was unread when the box was opened. */
  private fresh: ReadonlySet<number> = new Set();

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

  open(): void {
    this.close();
    const { state } = this.opts.read();
    const unread = state.mail.letters.filter((l) => !l.read);
    this.fresh = new Set(unread.map((l) => l.id));
    for (const l of unread) this.opts.send({ type: 'mail', op: 'read', id: l.id });
    this.show = 'all';
    this.build();
    this.opts.onOpenChange(true);
  }

  /** Redraws the open sheet, after a claim. */
  refresh(): void {
    if (this.wrap) this.build();
  }

  /** The sim handles commands on the next tick: redraw shortly after. */
  private act(...cs: Command[]): void {
    for (const c of cs) this.opts.send(c);
    window.setTimeout(() => this.refresh(), 150);
  }

  private take(ids: readonly number[]): void {
    this.act(...ids.map((id): Command => ({ type: 'mail', op: 'claim', id })));
  }

  private picture(r: MailRow): HTMLElement {
    const icon = r.item ? ITEMS[r.item]?.icon : undefined;
    if (!icon) return uiIcon(r.kind === 'sale' || r.carries ? 'coin' : 'note');
    const c = el('canvas', 'pow-icon');
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    this.opts.drawIcon?.(c, icon);
    return c;
  }

  private row(r: MailRow): HTMLElement {
    const li = el('li', `pow-mail-letter is-${r.kind}`);
    if (r.taken) li.classList.add('is-taken');
    const from = el('p', 'pow-mail-from', r.title);
    if (r.fresh) from.appendChild(el('span', 'pow-mail-new', M.fresh));
    const main = put(
      el('div', 'pow-mail-main'),
      put(el('div', 'pow-mail-head'), from, r.when ? el('span', 'pow-mail-when', r.when) : null),
      el('p', 'pow-mail-text', r.text),
      r.kind === 'letter' && r.carries
        ? el('p', 'pow-mail-attached', fill(M.attached, { what: r.carries }))
        : null,
    );
    const side = el('div', 'pow-mail-side');
    if (r.kind === 'sale') put(side, el('span', 'pow-shop-price', r.carries));
    if (r.taken) put(side, el('span', 'pow-mail-when', M.claimed));
    if (r.waiting) {
      const b = el('button', 'pow-button pow-mail-claim', M.claim);
      b.type = 'button';
      b.dataset.key = `take-${r.key}`;
      b.setAttribute('aria-label', `${M.claim}, ${r.title}, ${r.carries}`);
      b.addEventListener('click', () => this.take(r.ids));
      put(side, b);
    }
    return put(li, this.picture(r), main, side.childElementCount > 0 ? side : null);
  }

  /** All, Letters and Sales, each with how many rows it has. */
  private tabs(state: SimState): HTMLElement {
    const box = el('div', 'pow-market-tabs');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', M.show);
    for (const s of MAIL_SHOWS) {
      const b = el(
        'button',
        'pow-button pow-market-tab',
        fill(M.shows[s], { n: mailRows(state, s).length }),
      );
      b.type = 'button';
      b.dataset.key = `mail-show-${s}`;
      b.setAttribute('aria-pressed', String(this.show === s));
      b.addEventListener('click', () => ((this.show = s), this.refresh()));
      box.appendChild(b);
    }
    return box;
  }

  /** Fixed under the letters, in reach of the thumb: take all there is, and clear what is done. */
  private foot(state: SimState): HTMLElement | null {
    const left = mailWaiting(state);
    const done = mailDone(state);
    if (left.ids.length === 0 && done === 0) return null;
    const buttons = el('div', 'pow-trade-buttons');
    if (done > 0) {
      const b = el('button', 'pow-button pow-trade-side', fill(M.clear, { n: done }));
      b.type = 'button';
      b.dataset.key = 'mail-clear';
      b.addEventListener('click', () => this.act({ type: 'mail', op: 'clear' }));
      put(buttons, b);
    }
    const all = el(
      'button',
      'pow-button pow-primary pow-trade-go',
      left.ids.length > 0 ? fill(M.takeAll, { what: left.words }) : M.nothing,
    );
    all.type = 'button';
    all.dataset.key = 'mail-take-all';
    all.disabled = left.ids.length === 0;
    all.addEventListener('click', () => this.take(left.ids));
    return put(el('div', 'pow-trade-foot'), put(buttons, all));
  }

  private build(): void {
    const { state } = this.opts.read();
    const rows = mailRows(state, this.show, this.fresh);
    const list = el('ul', 'pow-mail-list');
    for (const r of rows) list.appendChild(this.row(r));
    const any = state.mail.letters.length > 0;
    const sheet = detailSheet({
      title: M.title,
      extra: [
        any ? this.tabs(state) : null,
        rows.length === 0 ? el('p', 'pow-empty', M.none[this.show]) : list,
      ],
      foot: this.foot(state),
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-mail');
    put(wrap, sheet.el);
    if (this.wrap) swapSheet(this.wrap, wrap, this.show === this.shown);
    else {
      this.root.appendChild(wrap);
      sheet.title.focus();
    }
    this.shown = this.show;
    this.wrap = wrap;
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
