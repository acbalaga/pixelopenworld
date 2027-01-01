import { itemName } from '../../content/items/name';
import { MAIL_STRINGS as M } from '../../content/strings/mail';
import { fill } from '../../shared/text';
import { letterText } from '../../sim/chat/letters';
import { clearable, hasAttachment, mailDay, type Letter } from '../../sim/mail';
import type { SimState } from '../../sim/state';
import { identitiesOf } from '../../sim/travelers/generate';

/**
 * What the mailbox shows (POW-M12-14). Pure. A letter is a row in its sender's voice. Market sales
 * are coin, not letters, so the sales of one thing on one day share a short row.
 */

export type MailShow = 'all' | 'letters' | 'sales';
export const MAIL_SHOWS: readonly MailShow[] = ['all', 'letters', 'sales'];

export interface MailRow {
  key: string;
  kind: 'letter' | 'sale';
  /** The letters behind the row. A sale row can stand for several. */
  ids: number[];
  title: string;
  /** The day it came, in words, or empty with no clock. */
  when: string;
  fresh: boolean;
  /** The letter itself, or who bought. */
  text: string;
  /** What comes with it, in words, or empty. */
  carries: string;
  /** The item to draw, or empty. */
  item: string;
  /** Something is still there to take. */
  waiting: boolean;
  /** Something came with it and was taken. */
  taken: boolean;
}

const dayWords = (now: number | null, day: number): string => {
  if (now === null) return '';
  const ago = now - day;
  return ago <= 0 ? M.today : ago === 1 ? M.yesterday : fill(M.daysAgo, { n: ago });
};

const goods = (l: Pick<Letter, 'item' | 'qty' | 'coin'>): string =>
  [
    l.item !== '' && l.qty > 0
      ? l.qty > 1
        ? `${l.qty} ${itemName(l.item)}`
        : itemName(l.item)
      : '',
    l.coin > 0 ? fill(M.coin, { n: l.coin }) : '',
  ]
    .filter(Boolean)
    .join(', ');

/** The rows, newest first. `fresh` holds the letters that were unread when the box was opened. */
export function mailRows(
  state: SimState,
  show: MailShow,
  fresh: ReadonlySet<number> = new Set(),
): MailRow[] {
  const ids = identitiesOf(state.seed);
  const now = mailDay(state);
  const out: MailRow[] = [];
  const sales = new Map<string, { row: MailRow; qty: number; coin: number; who: Set<string> }>();
  for (const l of [...state.mail.letters].reverse()) {
    const from = ids[l.slot]?.handle ?? '';
    if (l.market) {
      if (show === 'letters') continue;
      const key = `sale-${l.day}-${l.item}-${l.claimed ? 1 : 0}`;
      let s = sales.get(key);
      if (!s) {
        const row: MailRow = {
          key,
          kind: 'sale',
          ids: [],
          title: '',
          when: dayWords(now, l.day),
          fresh: false,
          text: '',
          carries: '',
          item: l.item,
          waiting: !l.claimed,
          taken: l.claimed,
        };
        s = { row, qty: 0, coin: 0, who: new Set() };
        sales.set(key, s);
        out.push(row);
      }
      s.qty += l.qty;
      s.coin += l.coin;
      s.who.add(from);
      s.row.ids.push(l.id);
      s.row.fresh ||= fresh.has(l.id);
      s.row.title = fill(M.sold, { n: s.qty, item: itemName(l.item) });
      s.row.text =
        s.who.size === 1 ? fill(M.soldTo, { name: from }) : fill(M.soldToMany, { n: s.who.size });
      s.row.carries = fill(M.coin, { n: s.coin });
      continue;
    }
    if (show === 'sales') continue;
    const has = hasAttachment(l);
    out.push({
      key: `letter-${l.id}`,
      kind: 'letter',
      ids: [l.id],
      title: fill(M.from, { name: from }),
      when: dayWords(now, l.day),
      fresh: fresh.has(l.id),
      text: letterText(state, l),
      carries: has ? goods(l) : '',
      item: l.qty > 0 ? l.item : '',
      waiting: has && !l.claimed,
      taken: has && l.claimed,
    });
  }
  return out;
}

/** Everything still to take, as letter ids and in words: "340 coin, 2 gifts". */
export function mailWaiting(state: SimState): { ids: number[]; words: string } {
  const ls = state.mail.letters.filter((l) => hasAttachment(l) && !l.claimed);
  const coin = ls.reduce((n, l) => n + l.coin, 0);
  const gifts = ls.filter((l) => !l.market && l.item !== '' && l.qty > 0).length;
  return {
    ids: ls.map((l) => l.id),
    words: [
      coin > 0 ? fill(M.coin, { n: coin }) : '',
      gifts === 1 ? M.oneGift : gifts > 1 ? fill(M.gifts, { n: gifts }) : '',
    ]
      .filter(Boolean)
      .join(', '),
  };
}

/** Letters the player is done with, which Clear throws away. */
export const mailDone = (state: SimState): number =>
  state.mail.letters.filter((l) => clearable(state, l)).length;
