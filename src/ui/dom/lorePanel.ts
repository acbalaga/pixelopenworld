import { SCRIPT_CHARS } from '../../content/lore/glyphs';
import { LATE } from '../../content/strings/late';
import { LORE_S } from '../../content/strings/lorePage';
import type { EntityId } from '../../sim/kernel/entities';
import type { Command } from '../../sim/kernel/commands';
import { loreOf } from '../../sim/lore';
import type { SimState } from '../../sim/state';
import { CLUE_LOOK } from '../../content/world/unwritten/ids';
import { clueOf, signOf } from '../menu/farModel';
import { foundPieces, marksMet } from '../menu/loreModel';
import { guestRows, pillarText } from '../menu/roomsModel';
import { detailSheet, el, put, type SheetAction } from './parts';
import { markEl, pieceText, scriptEl, scriptSay } from './script';

/**
 * What there is to read out in the world (POW-M10-02, 07 and 08): a piece of old writing once it is found,
 * the few words on a thing behind the shut doors, the guest book, and the last room's one conversation.
 */
export class LorePanel {
  private wrap: HTMLElement | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: EntityId; player: string };
      send: (c: Command) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  /** Shows a piece that was found. One that was not shows nothing. */
  open(id: string): void {
    const { state, who } = this.opts.read();
    const piece = foundPieces(state).find((p) => p.def.id === id);
    if (!piece?.text) return;
    this.show(LORE_S.on[piece.def.on], [pieceText(piece.def, piece.text, marksMet(state, who))]);
  }

  /** Shows the words on a thing. `id` is the thing itself, for one of the pillars. */
  look(look: string, id: EntityId): void {
    const { state, who, player } = this.opts.read();
    if (look === 'keeper') return this.keeper();
    if (look === 'guestbook') return this.book();
    if (look === 'pillar') {
      const p = pillarText(state, id, player);
      if (p)
        this.show(
          p.title,
          p.lines.map((l) => el('p', 'pow-lore-text pow-lore-line', l)),
        );
      return;
    }
    // A clue of one of the Unwritten's trails (POW-M11-04).
    const clue = look.startsWith(CLUE_LOOK) ? clueOf(look.slice(CLUE_LOOK.length)) : null;
    if (clue) return this.show(clue.title, [el('p', 'pow-lore-text', clue.text)]);
    const sign = signOf(look);
    if (sign)
      return this.show(
        sign.title,
        sign.lines.map((l) => el('p', 'pow-lore-text', l)),
      );
    const w = LATE.looks[look];
    if (!w) return;
    if (look === 'chart') return this.show(w.title, [chart()]);
    if (!w.script) return this.show(w.title, [el('p', 'pow-lore-text', w.text)]);
    const marks = marksMet(state, who);
    const p = el('p', 'pow-lore-text');
    put(p, el('span', 'pow-sr', scriptSay(w.text, marks)), scriptEl(w.text, marks));
    this.show(w.title, [p]);
  }

  /** The guest book by the palace doors: every name in it. */
  private book(): void {
    const w = LATE.rooms?.book;
    if (!w) return;
    const ul = el('ul', 'pow-chronicle');
    for (const r of guestRows(this.opts.read().state)) {
      const li = el('li', 'pow-chronicle-line');
      put(li, el('span', 'pow-hearts-name', r.name), el('span', 'pow-hearts-next', ` ${r.last}`));
      put(ul, li);
    }
    this.show(w.title, [el('p', 'pow-hint', w.intro), ul]);
  }

  /** The last room. One line at a time, at the player's own pace, and a way out under every one. */
  private keeper(): void {
    const w = LATE.rooms?.keeper;
    if (!w) return;
    const { send } = this.opts;
    const before = loreOf(this.opts.read().state).keeper?.answer;
    const say = (lines: readonly string[], then: () => void, at = 0): void => {
      const last = at === lines.length - 1;
      this.step(w.title, lines.slice(0, at + 1), [
        { label: w.leave, key: 'keeper-leave', onClick: () => this.close() },
        {
          label: w.next,
          key: 'keeper-next',
          primary: true,
          onClick: () => (last ? then() : say(lines, then, at + 1)),
        },
      ]);
    };
    const end = (lines: readonly string[]): void => say(lines, () => this.close());
    const ask = (question: string, yes: SheetAction, no: SheetAction): void =>
      this.step(
        w.title,
        [question],
        [{ label: w.notNow, key: 'keeper-leave', onClick: () => this.close() }, no, yes],
      );
    const keep = (lines: readonly string[]) => (): void => {
      send({ type: 'keeper', answer: 'keep' });
      end(lines);
    };
    const rest = (): void =>
      say(w.sure, () =>
        ask(
          w.sureQuestion,
          {
            label: w.sureYes,
            key: 'keeper-rest',
            onClick: () => {
              send({ type: 'keeper', answer: 'rest' });
              end(w.resting);
            },
          },
          { label: w.sureNo, key: 'keeper-keep', onClick: keep(w.kept) },
        ),
      );
    if (before === 'rest')
      return say(w.again.rest, () =>
        ask(
          w.questionAgain.rest,
          { label: w.yes, key: 'keeper-yes', onClick: keep(w.back) },
          { label: w.no, key: 'keeper-no', onClick: () => this.close() },
        ),
      );
    say(before === 'keep' ? w.again.keep : w.first, () =>
      ask(
        before === 'keep' ? w.questionAgain.keep : w.question,
        { label: w.yes, key: 'keeper-yes', onClick: keep(w.kept) },
        { label: w.no, key: 'keeper-no', onClick: rest },
      ),
    );
  }

  private step(title: string, lines: readonly string[], actions: readonly SheetAction[]): void {
    const box = el('div', 'pow-keeper');
    box.setAttribute('aria-live', 'polite');
    for (const l of lines) put(box, el('p', 'pow-lore-text', l));
    this.close(true);
    this.show(title, [box], actions);
  }

  private show(title: string, extra: HTMLElement[], actions?: readonly SheetAction[]): void {
    if (this.wrap) return;
    const sheet = detailSheet({
      title,
      extra,
      actions: actions ?? [
        { label: LORE_S.close, key: 'lore-close', primary: true, onClick: () => this.close() },
      ],
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-pit');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
    sheet.title.focus();
    this.opts.onOpenChange(true);
  }

  /** `turning` when another page of the same thing follows at once. */
  close(turning = false): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    if (!turning) this.opts.onOpenChange(false);
  }
}

/** The chart in the first room: every mark, and the letter it is. */
function chart(): HTMLElement {
  const grid = el('div', 'pow-marks');
  for (const c of [...SCRIPT_CHARS].sort()) {
    const cell = el('div', 'pow-markbtn is-known');
    cell.appendChild(markEl(c));
    put(cell, el('span', '', c));
    put(grid, cell);
  }
  return grid;
}
