import { SCRIPT_CHARS } from '../../content/lore/glyphs';
import { LORE_S } from '../../content/strings/lorePage';
import { canStartPile, piles, pileView, roomsSeen } from '../menu/boardModel';
import { foundPieces, marksMet, type FoundPiece, type MarkRow } from '../menu/loreModel';
import { dateLine } from '../menu/model';
import { button, chips, type MenuHost, type SheetSpec } from './menuHost';
import { el, put, row } from './parts';
import { markEl, pieceText } from './script';

/*
 * The Chronicle's page of old writing (POW-M10-02, 03): what was found, in the order it was, and the marks
 * of the old script with what the player takes them for. It sums nothing up and says nothing of its own.
 */

/** What a mark is called: by its number, and by its reading only once there is one. */
const nameOf = (m: MarkRow): string => LORE_S.mark.replace('{n}', String(m.n));
const readingOf = (m: MarkRow): string =>
  m.known
    ? LORE_S.readAs.replace('{c}', m.char)
    : m.note
      ? LORE_S.yours.replace('{c}', m.note)
      : LORE_S.notRead;

export function writingPage(h: MenuHost, body: HTMLElement): void {
  const { state, who } = h.deps.read();
  const marks = marksMet(state, who);
  if (marks.length > 0) {
    const grid = el('div', 'pow-marks');
    for (const m of marks) {
      const b = button(
        '',
        `mark-${m.n}`,
        () => h.openSheet('mark', String(m.n), `mark-${m.n}`),
        m.known ? 'pow-markbtn is-known' : 'pow-markbtn',
      );
      b.setAttribute('aria-label', `${nameOf(m)}, ${readingOf(m)}`);
      b.appendChild(markEl(m.char));
      put(b, el('span', m.known ? '' : 'pow-script-note', m.known ? m.char : (m.note ?? '\u00A0')));
      put(grid, b);
    }
    put(
      body,
      h.sec(
        'writing-marks',
        LORE_S.marks,
        marks.length,
        el('p', 'pow-hint', LORE_S.marksHint),
        grid,
      ),
    );
  }
  const board = el('div', 'pow-piles');
  for (const g of piles(state))
    put(
      board,
      row({
        key: `pile-${g.index}`,
        name: g.tag ? `${g.name}: ${g.tag}` : g.name,
        sub: g.count,
        onOpen: () => h.openSheet('pile', String(g.index), `pile-${g.index}`),
      }),
    );
  if (canStartPile(state))
    put(
      board,
      button(LORE_S.newGroup, 'pile-new', () =>
        h.deps.send({ type: 'loreBoard', op: 'new', group: 0, card: '', tag: -1 }),
      ),
    );
  if (board.childElementCount > 0)
    put(
      body,
      h.sec('writing-board', LORE_S.board, undefined, el('p', 'pow-hint', LORE_S.boardHint), board),
    );
  const been = roomsSeen(state);
  if (been.names.length > 0)
    put(
      body,
      el('h3', 'pow-group-title', LORE_S.places),
      ...been.names.map((n) => el('p', 'pow-chronicle-line', n)),
    );
  if (been.found) put(body, el('p', 'pow-bestiary-count', been.found));
  for (const p of foundPieces(state))
    put(
      body,
      row({
        key: `writing-${p.def.id}`,
        name: p.place,
        sub: `${LORE_S.on[p.def.on]}. ${dateLine(p.tick)}`,
        onOpen: () => h.openSheet('writing', p.def.id, `writing-${p.def.id}`),
      }),
    );
}

/** One found piece, whole. */
export function writingSheet(h: MenuHost, id: string): SheetSpec | null {
  const { state, who } = h.deps.read();
  const p = foundPieces(state).find((x) => x.def.id === id);
  if (!p) return null;
  const marks = marksMet(state, who);
  return {
    sig: JSON.stringify([id, p.text, marks]),
    parts: {
      title: p.place,
      extra: [
        pieceText(p.def, p.text, marks),
        el(
          'p',
          'pow-hint',
          `${LORE_S.on[p.def.on]}. ${LORE_S.found.replace('{date}', dateLine(p.tick))}`,
        ),
      ],
    },
  };
}

/** One pile: what is on it, a word for it, and every other piece to add with a tap. */
export function pileSheet(h: MenuHost, index: number): SheetSpec | null {
  const { state } = h.deps.read();
  const v = pileView(state, index);
  if (!v) return null;
  const send = (op: 'clear' | 'put' | 'take' | 'tag', card = '', tag = -1): void =>
    h.deps.send({ type: 'loreBoard', op, group: index, card, tag });
  const line = (p: FoundPiece, on: boolean): HTMLElement =>
    row({
      key: `${on ? 'off' : 'on'}-${p.def.id}`,
      name: p.place,
      sub: `${LORE_S.on[p.def.on]}. ${dateLine(p.tick)}`,
      label: (on ? LORE_S.takeOff : LORE_S.putOn).replace('{name}', p.place),
      state: on ? '\u2212' : '+',
      onOpen: () => send(on ? 'take' : 'put', p.def.id),
    });
  return {
    sig: JSON.stringify([v.tagIndex, v.on.map((p) => p.def.id), v.off.length]),
    parts: {
      title: v.name,
      extra: [
        chips({
          label: LORE_S.tagLabel,
          key: 'tag',
          value: String(v.tagIndex),
          options: LORE_S.tags.map((label, i) => ({ value: String(i), label })),
          onPick: (t) => send('tag', '', Number(t) === v.tagIndex ? -1 : Number(t)),
        }),
        el('h3', 'pow-group-title', LORE_S.onIt),
        ...(v.on.length > 0 ? v.on.map((p) => line(p, true)) : [el('p', 'pow-hint', LORE_S.empty)]),
        el('h3', 'pow-group-title', LORE_S.addTo),
        ...(v.full ? [el('p', 'pow-hint', LORE_S.full)] : v.off.map((p) => line(p, false))),
      ],
      actions: [
        {
          label: LORE_S.clear,
          key: 'pile-clear',
          icon: 'trash',
          onHold: () => {
            send('clear');
            h.closeSheet();
          },
        },
      ],
    },
  };
}

/** One mark: how often it was seen, and the letters and numerals to choose a reading from. */
export function markSheet(h: MenuHost, n: number): SheetSpec | null {
  const { state, who } = h.deps.read();
  const m = marksMet(state, who).find((x) => x.n === n);
  if (!m) return null;
  const send = (as: string | null): void => h.deps.send({ type: 'loreMark', mark: m.char, as });
  const big = el('div', 'pow-mark-big');
  big.appendChild(markEl(m.char));
  const grid = el('div', 'pow-marks');
  // In plain order, so the list says nothing of which mark is which.
  for (const c of [...SCRIPT_CHARS].sort()) {
    const b = button(c, `take-${c}`, () => send(c), 'pow-markbtn');
    b.setAttribute('aria-pressed', String((m.known ? m.char : m.note) === c));
    put(grid, b);
  }
  return {
    sig: JSON.stringify(m),
    parts: {
      title: nameOf(m),
      icon: big,
      lines: [
        ...(m.seen === 0
          ? []
          : [m.seen === 1 ? LORE_S.markSeenOnce : LORE_S.markSeen.replace('{n}', String(m.seen))]),
        readingOf(m),
      ],
      extra: m.known ? [] : [el('p', 'pow-hint', LORE_S.pick), grid],
      actions:
        m.known || !m.note
          ? []
          : [{ label: LORE_S.rubOut, key: 'mark-clear', onClick: () => send(null) }],
    },
  };
}
