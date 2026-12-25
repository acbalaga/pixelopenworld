import { FURNITURE_STRINGS } from '../../content/strings/furniture';
import type { EntityId } from '../../sim/kernel/entities';
import type { Command } from '../../sim/kernel/commands';
import { offerOf, WAGON_PLOT, whyNotHouse } from '../../sim/housing';
import { renownIn } from '../../sim/renown';
import type { SimState } from '../../sim/state';
import { detailSheet, el, put, type SheetAction } from './parts';

const S = FURNITURE_STRINGS.house;

/**
 * The offer on the door of a house plot (POW-M6-13): what it costs, what it asks, what the player
 * has, and a button to buy it. Walking into the door of a house that is not yours opens it. Text is
 * set with `textContent` only, and a refused sale says why in a toast, not here.
 */
export class HouseSheet {
  private wrap: HTMLElement | null = null;
  private closedAt = -Infinity;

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

  /**
   * Opens the offer for house plot `plot`. The door keeps offering while the player stands in it, so
   * an offer within `graceMs` of the last close is ignored: stepping back is how to say no.
   */
  open(plot: number, graceMs = 4000): void {
    if (this.wrap || performance.now() - this.closedAt < graceMs) return;
    const { state, who } = this.opts.read();
    const offer = offerOf(plot);
    const W = plot === WAGON_PLOT ? S.wagon : null;
    const have = renownIn(state, who, offer.region);
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const ok = whyNotHouse(state, who, plot) === null;
    const extra: HTMLElement[] = [
      el('p', 'pow-part-sheet-desc', W?.desc ?? S.desc),
      el(
        'p',
        'pow-part-sheet-desc',
        `${S.price}: ${S.coin.replace('{n}', offer.price.toLocaleString('en'))}`,
      ),
      el(
        'p',
        'pow-part-sheet-desc',
        `${W?.renown ?? S.renown}: ${S.renownOf.replace('{have}', String(have)).replace('{need}', String(offer.renown))}`,
      ),
      el(
        'p',
        'pow-part-sheet-desc',
        `${S.yours}: ${S.coin.replace('{n}', coin.toLocaleString('en'))}`,
      ),
    ];
    const actions: SheetAction[] = [
      { label: S.close, key: 'house-close', onClick: () => this.close() },
      {
        label: W?.buy ?? S.buy,
        key: 'house-buy',
        primary: true,
        // A tap is enough, and the sim refuses what cannot be bought and says why.
        onClick: () => {
          this.opts.send({ type: 'buyHouse', plot });
          this.close();
        },
      },
    ];
    if (!ok) actions[1]!.primary = false;
    const sheet = detailSheet({
      title: W?.title ?? S.title.replace('{n}', String(plot)),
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

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.closedAt = performance.now();
    this.opts.onOpenChange(false);
  }
}
