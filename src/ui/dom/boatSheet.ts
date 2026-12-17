import { BOATS_BALANCE, BOAT_TIERS } from '../../content/balance/boats';
import { ITEMS } from '../../content/items';
import { BOAT_STRINGS as S } from '../../content/strings/boats';
import { ITEM_STRINGS } from '../../content/strings/items';
import { boatOf, boatSheetMode, dockNear, type BoatSheetMode } from '../../sim/boats';
import type { EntityId } from '../../sim/kernel/entities';
import type { Command } from '../../sim/kernel/commands';
import { countItem } from '../../sim/items';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import { detailSheet, el, put } from './parts';

const nameOf = (item: string): string => ITEM_STRINGS[ITEMS[item]?.nameKey ?? ''] ?? item;

/**
 * The boat sheet: the shipwright's dry dock (build and repair), a dock (board a boat that lies or is
 * moored there, and see the hold) and the deck (step ashore, the hold). The sheet only sends
 * commands; the sim decides, and says why it refuses. Text is set with `textContent` only.
 */
export class BoatSheet {
  private wrap: HTMLElement | null = null;
  private mode: BoatSheetMode = 'dock';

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

  /** Opens the sheet, or refreshes it (after a build, a repair or a hold move). */
  open(mode: BoatSheetMode = this.mode): void {
    this.closeQuiet();
    this.mode = mode;
    const { state, who } = this.opts.read();
    // The mode may have changed since the press (a boat was boarded, a hold moved): trust the sim.
    const live = boatSheetMode(state, who);
    if (live === null) return;
    this.mode = live;
    const dock = dockNear(state, who);
    const inv = state.entities.comps.inventory[who];
    const wood = pointsOf(state, who, 'skill.woodworking');
    const send = (c: Command, keepOpen = false): void => {
      this.opts.send(c);
      if (!keepOpen) this.close();
    };
    const extra: HTMLElement[] = [];
    let any = false;
    for (const tier of BOAT_TIERS) {
      const bal = BOATS_BALANCE[tier];
      const boat = boatOf(state, tier);
      const card = el('div', 'pow-boat-card');
      put(card, el('h4', 'pow-party-head', S.tiers[tier].name));
      put(card, el('p', 'pow-part-sheet-desc', S.tiers[tier].note));
      const row = el('div', 'pow-party-row');
      const btn = (label: string, key: string, onClick: () => void, off = false): HTMLElement => {
        const b = el('button', 'pow-button pow-party-btn', label);
        b.type = 'button';
        b.dataset.key = `${key}-${tier}`;
        b.disabled = off;
        b.addEventListener('click', onClick);
        return b;
      };
      if (!boat) {
        if (this.mode !== 'yard') continue;
        any = true;
        put(card, el('p', 'pow-part-sheet-desc', S.notBuilt.replace('{rank}', String(bal.rank))));
        const list = bal.build
          .map(([item, n]) => `${nameOf(item)} ${inv ? countItem(inv, item) : 0}/${n}`)
          .join(', ');
        put(card, el('p', 'pow-part-sheet-desc', S.needs.replace('{list}', list)));
        const ready =
          wood >= bal.rank && !!inv && bal.build.every(([item, n]) => countItem(inv, item) >= n);
        put(
          row,
          btn(S.build, 'build', () => send({ type: 'boat', op: 'build', tier }), !ready),
        );
      } else {
        const aboardThis = state.boats.aboard === tier;
        const here = boat.at === dock?.id || boat.home === dock?.id;
        if (this.mode === 'aboard' && !aboardThis) continue;
        if (this.mode === 'dock' && !here) continue;
        any = true;
        put(
          card,
          el(
            'p',
            'pow-part-sheet-desc',
            S.hull.replace('{hull}', String(boat.hull)).replace('{max}', String(bal.hull)),
          ),
        );
        if (boat.holed) put(card, el('p', 'pow-part-sheet-desc', S.holed));
        const where = aboardThis
          ? S.sailing
          : S.lies.replace('{dock}', S.docks[(boat.at ?? boat.home) as keyof typeof S.docks] ?? '');
        put(card, el('p', 'pow-part-sheet-desc', where));
        if (this.mode === 'yard') {
          put(
            row,
            btn(
              S.repair,
              'repair',
              () => send({ type: 'boat', op: 'repair', tier }),
              boat.hull >= bal.hull && !boat.holed,
            ),
          );
        } else if (aboardThis) {
          put(
            row,
            btn(S.ashore, 'ashore', () => send({ type: 'boat', op: 'leave' })),
          );
        } else {
          put(
            row,
            btn(S.board, 'board', () => send({ type: 'boat', op: 'board', tier }), boat.holed),
          );
        }
        // The hold, reachable aboard or at the berth.
        const reach = aboardThis || (this.mode === 'dock' && boat.at === dock?.id);
        if (reach && boat.hold.length > 0) {
          put(card, el('h4', 'pow-party-head', S.holdHead));
          const held = boat.hold.flatMap((st, slot) => (st ? [{ st, slot }] : []));
          if (held.length === 0) put(card, el('p', 'pow-part-sheet-desc', S.holdEmpty));
          for (const { st, slot } of held) {
            const li = el('div', 'pow-party-row');
            put(
              li,
              el('span', 'pow-party-name', `${nameOf(st.item)} x${st.qty}`),
              btn(S.take, `take${slot}`, () =>
                send({ type: 'boat', op: 'take', tier, slot }, true),
              ),
            );
            put(card, li);
          }
          put(card, el('h4', 'pow-party-head', S.bagHead));
          const bag = inv?.slots.flatMap((st, slot) => (st ? [{ st, slot }] : [])) ?? [];
          if (bag.length === 0) put(card, el('p', 'pow-part-sheet-desc', S.bagEmpty));
          for (const { st, slot } of bag) {
            const li = el('div', 'pow-party-row');
            put(
              li,
              el('span', 'pow-party-name', `${nameOf(st.item)} x${st.qty}`),
              btn(S.stow, `stow${slot}`, () => send({ type: 'boat', op: 'put', tier, slot }, true)),
            );
            put(card, li);
          }
        }
      }
      put(card, row);
      extra.push(card);
    }
    if (!any) extra.push(el('p', 'pow-part-sheet-desc', S.noBoats));
    const sheet = detailSheet({
      title: S.title[this.mode],
      extra,
      actions: [],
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
    this.closeQuiet();
    this.opts.onOpenChange(false);
  }

  private closeQuiet(): void {
    this.wrap?.remove();
    this.wrap = null;
  }
}
