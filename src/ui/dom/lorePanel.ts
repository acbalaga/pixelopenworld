import { LORE_S } from '../../content/strings/lorePage';
import type { EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import { foundPieces, marksMet } from '../menu/loreModel';
import { detailSheet, el, put } from './parts';
import { pieceText } from './script';

/** What a piece of old writing says, over the world, once it is found (POW-M10-02). Reads the save only. */
export class LorePanel {
  private wrap: HTMLElement | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState; who: EntityId };
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  /** Shows a piece that was found. One that was not shows nothing. */
  open(id: string): void {
    if (this.wrap) return;
    const { state, who } = this.opts.read();
    const piece = foundPieces(state).find((p) => p.def.id === id);
    if (!piece?.text) return;
    const sheet = detailSheet({
      title: LORE_S.on[piece.def.on],
      extra: [pieceText(piece.def, piece.text, marksMet(state, who))],
      actions: [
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

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
