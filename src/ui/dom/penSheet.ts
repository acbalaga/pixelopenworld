import { HUSBANDRY } from '../../content/balance/husbandry';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { ANIMAL_NAMES, PEN_STRINGS as S, moodWord } from '../../content/strings/husbandry';
import type { Command } from '../../sim/kernel/commands';
import { heartsOf, penLeased, settlePen, troughCap } from '../../sim/husbandry';
import type { Pen } from '../../sim/penState';
import { validName } from '../../sim/penState';
import type { SimState } from '../../sim/state';
import { dayIndex } from '../../sim/time';
import { DAY_TICKS } from '../../sim/farming';
import type { EntityId } from '../../sim/kernel/entities';
import { detailSheet, el, put, type SheetAction } from './parts';

/**
 * A pen at the reeve's field (POW-M6-03), opened by the context button when there is nothing to
 * collect: the lease, the troughs, the goods waiting, and each animal with its hearts and mood and
 * buttons to pet, brush and name it. Petting shows the animal's card at the top. Text is set with
 * `textContent` only.
 */
export class PenSheet {
  private wrap: HTMLElement | null = null;
  private pen = -1;
  private card: string | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: EntityId };
      send: (c: Command) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  /** The words on an animal's card: name, kind, hearts, mood. */
  static cardText(p: Pen, slot: number): string {
    const a = p.animals[slot];
    if (!a) return '';
    return S.card
      .replace('{name}', a.name)
      .replace('{kind}', ANIMAL_NAMES[a.kind]?.one ?? a.kind)
      .replace('{hearts}', S.hearts.replace('{n}', String(heartsOf(a))))
      .replace('{mood}', moodWord(a.mood));
  }

  /** Opens the sheet; with `card`, shows that animal's card at the top (after petting it). */
  open(pen: number, card: number | null = null): void {
    this.closeQuiet();
    this.pen = pen;
    const { state, who } = this.opts.read();
    // The sheet reads a settled copy, so it shows the pen as of now without changing the save.
    const saved = state.husbandry.pens;
    state.husbandry.pens = structuredClone(saved);
    settlePen(state, who, pen);
    const p = state.husbandry.pens[pen];
    state.husbandry.pens = saved;
    if (!p) return;
    if (card !== null) this.card = PenSheet.cardText(p, card);

    const lines: string[] = [];
    const now = state.worldTick;
    if (p.paidUntil <= 0) lines.push(S.unleased);
    else if (!penLeased(state, p)) lines.push(S.lapsed);
    else {
      const days = Math.floor((p.paidUntil - now) / DAY_TICKS);
      lines.push(days >= 1 ? S.leasedFor.replace('{d}', String(days)) : S.leasedHours);
    }
    const kind = p.kind ? ANIMAL_NAMES[p.kind] : undefined;
    if (p.animals.length === 0) lines.push(S.empty);
    else {
      lines.push(
        S.holds
          .replace('{n}', String(p.animals.length))
          .replace('{max}', String(HUSBANDRY.perPen))
          .replace('{kind}', (p.animals.length === 1 ? kind?.one : kind?.many) ?? ''),
      );
      const cap = String(Math.floor(troughCap(p) / p.animals.length));
      const per = (n: number): string => String(Math.floor(n / p.animals.length));
      lines.push(S.feed.replace('{n}', per(p.feed)).replace('{max}', cap));
      lines.push(S.water.replace('{n}', per(p.water)).replace('{max}', cap));
      const list = p.ready
        .filter((g) => g.n > 0)
        .map((g) => `${ITEM_STRINGS[ITEMS[g.item]?.nameKey ?? ''] ?? g.item} x${g.n}`);
      lines.push(list.length ? S.ready.replace('{list}', list.join(', ')) : S.readyNone);
      lines.push(S.can.replace('{n}', String(state.farm.water)));
    }

    const extra: HTMLElement[] = [];
    if (this.card) extra.push(el('p', 'pow-part-sheet-desc pow-pen-card', this.card));
    extra.push(...lines.map((t) => el('p', 'pow-part-sheet-desc', t)));
    const send = (c: Command): void => {
      this.opts.send(c);
      this.close();
    };
    const on = penLeased(state, p);
    if (p.animals.length > 0) {
      extra.push(el('h4', 'pow-party-head', S.animalsHead));
      const ul = el('ul', 'pow-party-list');
      const today = dayIndex(now);
      p.animals.forEach((a, slot) => {
        const li = el('li', 'pow-party-row pow-pen-row');
        const name = el(
          'span',
          'pow-party-name',
          `${a.name}: ${S.hearts.replace('{n}', String(heartsOf(a)))}, ${moodWord(a.mood)}`,
        );
        const btn = (label: string, key: string, onClick: () => void, off = false): HTMLElement => {
          const b = el('button', 'pow-button pow-party-btn', label);
          b.type = 'button';
          b.dataset.key = `${key}-${slot}`;
          b.disabled = off || !on;
          b.addEventListener('click', onClick);
          return b;
        };
        const petted = a.pettedAt >= 0 && dayIndex(a.pettedAt) === today;
        const brushed = a.brushedAt >= 0 && dayIndex(a.brushedAt) === today;
        put(
          li,
          name,
          btn(
            S.pet,
            'pet',
            // The world reopens the sheet with this animal's card once the pet has happened.
            () => send({ type: 'pen', op: 'pet', pen, slot }),
            petted,
          ),
          btn(S.brush, 'brush', () => send({ type: 'pen', op: 'brush', pen, slot }), brushed),
          btn(S.rename, 'rename', () => this.renameRow(li, pen, slot, a.name)),
        );
        ul.appendChild(li);
      });
      extra.push(ul);
    }

    const actions: SheetAction[] = [];
    if (p.ready.some((g) => g.n > 0))
      actions.push({
        label: S.collect,
        key: 'collect',
        primary: true,
        onClick: () => send({ type: 'pen', op: 'collect', pen }),
      });
    if (on && p.animals.length > 0) {
      actions.push({
        label: S.feedBtn,
        key: 'feed',
        onClick: () => send({ type: 'pen', op: 'feed', pen }),
      });
      actions.push({
        label: S.waterBtn,
        key: 'water',
        onClick: () => send({ type: 'pen', op: 'water', pen }),
      });
      actions.push({
        label: S.clean,
        key: 'clean',
        onClick: () => send({ type: 'pen', op: 'clean', pen }),
      });
    }

    const sheet = detailSheet({
      title: S.title.replace('{n}', String(pen + 1)),
      extra,
      actions,
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-pit');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
    sheet.title.focus();
    this.opts.onOpenChange(true);
  }

  /** Swaps an animal's row for a name field. Keys typed in it never reach the game. */
  private renameRow(li: HTMLElement, pen: number, slot: number, current: string): void {
    li.replaceChildren();
    const form = el('form', 'pow-map-form');
    const input = el('input', 'pow-map-input');
    input.type = 'text';
    input.maxLength = HUSBANDRY.nameMax;
    input.value = current;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', S.renameLabel);
    input.addEventListener('keydown', (e) => e.stopPropagation());
    const ok = el('button', 'pow-button', S.rename);
    ok.type = 'submit';
    ok.dataset.key = `rename-ok-${slot}`;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!validName(name)) return;
      // The world reopens the sheet once the name is set (`animalNamed`).
      this.opts.send({ type: 'pen', op: 'name', pen, slot, name });
    });
    put(form, input, ok);
    li.appendChild(form);
    input.focus();
  }

  /** Redraws the open sheet, for a pen that changed while it was open. */
  refresh(): void {
    if (this.wrap && this.pen >= 0) this.open(this.pen);
  }

  private closeQuiet(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
  }

  close(): void {
    if (!this.wrap) return;
    this.card = null;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
