import { findCreature } from '../../content/registry';
import { FISH_BY_ITEM } from '../../content/fishing/fish';
import { FURNITURE_STRINGS } from '../../content/strings/furniture';
import { ITEM_STRINGS } from '../../content/strings/items';
import { ITEMS } from '../../content/items';
import { BOSS_CLEARED } from '../../sim/systems/dungeon';
import type { EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import { LORE_S } from '../../content/strings/lorePage';
import { foundPieces, type FoundPiece } from '../menu/loreModel';
import { detailSheet, el, put, row } from './parts';

const S = FURNITURE_STRINGS.piece;

/**
 * What a trophy stand, a fish tank or a bookshelf shows (POW-M6-13). It reads the save and changes
 * nothing. Text is set with `textContent` only.
 */
export class PieceSheet {
  private wrap: HTMLElement | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: EntityId };
      onOpenChange: (open: boolean) => void;
      /** Opens one piece of old writing from the shelf. */
      readPiece: (id: string) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  open(piece: string): void {
    if (this.wrap) return;
    const { state, who } = this.opts.read();
    const lines: string[] = [];
    const books: HTMLElement[] = [];
    let title: string = S.bookshelfTitle;
    if (piece === 'trophy_stand') {
      title = S.trophyTitle;
      const flags = state.entities.comps.journal[who]?.flags ?? [];
      for (const f of flags)
        if (f.startsWith(BOSS_CLEARED)) {
          const id = f.slice(BOSS_CLEARED.length);
          lines.push(findCreature(id)?.name ?? id);
        }
      lines.unshift(
        lines.length ? S.trophyCount.replace('{n}', String(lines.length)) : S.trophyNone,
      );
    } else if (piece === 'fish_tank') {
      title = S.tankTitle;
      for (const [item, r] of Object.entries(state.fishing.records)) {
        const name = ITEM_STRINGS[ITEMS[item]?.nameKey ?? ''] ?? FISH_BY_ITEM[item]?.item ?? item;
        lines.push(
          S.tankRow
            .replace('{name}', name)
            .replace('{cm}', String(r.best))
            .replace('{n}', String(r.n)),
        );
      }
      if (!lines.length) lines.push(S.tankNone);
    } else {
      for (const p of foundPieces(state)) books.push(this.book(p));
      lines.push(books.length > 0 ? LORE_S.shelf : S.bookshelfNone);
    }
    const sheet = detailSheet({
      title,
      extra: [...lines.map((l) => el('p', 'pow-part-sheet-desc', l)), ...books],
      actions: [{ label: S.close, key: 'piece-close', primary: true, onClick: () => this.close() }],
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-pit');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
    sheet.title.focus();
    this.opts.onOpenChange(true);
  }

  /** One found piece on the shelf: a tap takes it down. */
  private book(p: FoundPiece): HTMLElement {
    return row({
      key: `book-${p.def.id}`,
      name: p.place,
      sub: LORE_S.on[p.def.on],
      onOpen: () => {
        this.close();
        this.opts.readPiece(p.def.id);
      },
    });
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
