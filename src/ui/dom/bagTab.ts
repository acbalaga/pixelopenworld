import { ITEMS } from '../../content/items';
import { ARROW_TIERS } from '../../content/items/ammo';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { fill } from '../../content/strings/skills';
import { MAX_KEPT } from '../../platform/settings';
import { BAG_ORDER } from '../../sim/bagOrder';
import { tierInUse } from '../../sim/quiver';
import { togglePin } from '../hud/quickSlot';
import { pieceName, versus } from '../menu/gearModel';
import { homeView } from '../menu/homeModel';
import {
  bagView,
  itemDetail,
  type BagFilterId,
  type BagSlotView,
  type BagSortId,
} from '../menu/model';
import { keepId } from '../menu/shopModel';
import { button, chips, type MenuHost, type SheetSpec } from './menuHost';
import {
  coinLine,
  el,
  emptyState,
  gridCell,
  iconTabs,
  pickOne,
  put,
  withIcon,
  type SheetAction,
} from './parts';
import { RoomPanel } from './roomPanel';
import { setView, viewOf } from './views';

const FILTERS: readonly BagFilterId[] = ['all', ...BAG_ORDER];
/** `slots` is the Bag as it lies, empty slots and all. By kind is the start. */
type Sort = BagSortId | 'slots';
const SORTS: readonly Sort[] = ['type', 'name', 'tier', 'quality', 'value', 'count', 'slots'];

/**
 * The Bag tab (POW-M4-18, POW-M8-29): a tab for each kind with its count, a remembered order,
 * Tidy, and the grid. By kind, each kind stands under its own heading. A mark on a cell says a piece of gear
 * beats the one worn, or that it is marked Keep.
 */
export class BagTab {
  private filter: BagFilterId = 'all';
  private room: RoomPanel | null = null;

  constructor(private readonly h: MenuHost) {}

  private view() {
    const { state, who } = this.h.deps.read();
    const sort = this.sort();
    return bagView(state, who, { filter: this.filter, sort: sort === 'slots' ? null : sort });
  }

  private sort(): Sort {
    return viewOf(this.h.deps.settings, 'bagSort', SORTS);
  }

  signature(): string {
    const { state, who } = this.h.deps.read();
    const open = this.h.sheet();
    return JSON.stringify([
      this.view(),
      this.sort(),
      homeView(state, who),
      state.entities.comps.avatar[who]?.quiver,
      state.entities.comps.combatant[who]?.weapon,
      this.h.deps.settings.get().keepItems,
      open?.kind === 'item' ? open.id : '',
    ]);
  }

  render(body: HTMLElement): void {
    const h = this.h;
    // Inside one of the player's rooms, the room comes first (POW-M6-07).
    this.room ??= new RoomPanel({
      read: () => h.deps.read(),
      send: (c) => h.deps.send(c),
      drawIcon: (c, id) => h.deps.drawIcon(c, id),
    });
    if (this.room.render()) body.appendChild(this.room.root);
    const v = this.view();
    const sort = this.sort();
    const count = fill(S.bagCount, { used: v.used, total: v.total });
    put(
      body,
      put(
        el('div', 'pow-bag-top'),
        el('p', 'pow-bag-count', count),
        coinLine(v.coin),
        withIcon(
          button(S.bagTools.tidy, 'bag-tidy', () => h.deps.send({ type: 'tidyBag' })),
          'tidy',
        ),
      ),
      quiverBox(h),
    );
    body
      .querySelector<HTMLElement>('[data-key="bag-tidy"]')
      ?.setAttribute('title', S.bagTools.tidyNote);
    if (v.used === 0) {
      put(body, emptyState(S.bagEmpty));
      return;
    }
    put(
      body,
      iconTabs({
        label: S.bagFiltersLabel,
        key: 'bag-filter',
        value: this.filter,
        // A kind with nothing in it is not a choice, unless it is the one showing.
        options: FILTERS.filter((f) => v.counts[f] > 0 || f === this.filter).map((value) => ({
          value,
          label: S.bagFilters[value],
          icon: value,
          count: v.counts[value],
        })),
        onPick: (f) => {
          this.filter = f;
          h.redraw();
        },
      }),
      pickOne<Sort>({
        label: S.bagSortLabel,
        key: 'bag-sort',
        icon: 'sort',
        value: sort,
        options: SORTS.map((value) => ({
          value,
          label: value === 'slots' ? S.bagSlotOrder : S.bagSorts[value],
        })),
        onChange: (value) => {
          setView(h.deps.settings, 'bagSort', value);
          h.redraw();
        },
      }),
    );
    const items = v.slots.filter((s) => s.item);
    if (items.length === 0) {
      put(body, emptyState(S.bagNothingHere));
      return;
    }
    if (sort === 'type' && this.filter === 'all') {
      for (const kind of BAG_ORDER) {
        const of = items.filter((s) => s.kind === kind);
        if (of.length === 0) continue;
        put(body, el('h3', 'pow-group-title', S.bagFilters[kind]), this.grid(of, kind));
      }
      return;
    }
    put(body, this.grid(v.slots, 'all'));
  }

  private grid(slots: readonly BagSlotView[], kind: BagFilterId): HTMLElement {
    const h = this.h;
    const grid = el('ul', 'pow-bag-grid');
    grid.setAttribute('aria-label', kind === 'all' ? S.bagTitle : S.bagFilters[kind]);
    const kept = h.deps.settings.get().keepItems;
    const open = h.sheet();
    for (const s of slots) {
      const li = el('li', 'pow-bag-cell');
      if (s.item) {
        const keep = kept.includes(keepId(s.item, s.q));
        const cell = gridCell({
          key: `slot-${s.index}`,
          label: keep ? `${s.label}, ${S.bagTools.cellKept}` : s.label,
          icon: h.icon(s.icon, 'pow-icon pow-icon-big'),
          qty: s.qty,
          glyph: s.glyph,
          broken: s.broken,
          pressed: open?.kind === 'item' && open.id === String(s.index),
          onOpen: () => h.openSheet('item', String(s.index), `slot-${s.index}`),
        });
        const mark = s.upgrade ? 'is-up' : keep ? 'is-kept' : '';
        if (mark) {
          const m = el('span', `pow-cell-mark ${mark}`);
          m.setAttribute('aria-hidden', 'true');
          cell.appendChild(m);
        }
        li.appendChild(cell);
      } else {
        li.classList.add('pow-empty');
        li.setAttribute('aria-hidden', 'true');
      }
      grid.appendChild(li);
    }
    return grid;
  }
}

/** One bag slot: what it is, how it measures up to what is worn, and what can be done with it. */
export function itemSheet(h: MenuHost, slot: number): SheetSpec | null {
  const { state, who } = h.deps.read();
  const d = itemDetail(state, who, slot);
  if (!d) return null;
  const inv = state.entities.comps.inventory[who]?.slots[slot];
  const gearSlot = inv ? ITEMS[inv.item]?.equip?.slot : undefined;
  const icon = inv ? h.icon(ITEMS[inv.item]?.icon ?? null, 'pow-icon pow-icon-big') : null;
  const pinned = !!inv && h.deps.settings.get().quickItems.includes(inv.item);
  const actions: SheetAction[] = d.actions.map((a) =>
    a === 'quick'
      ? {
          label: pinned ? S.quickUnpin : S.actions.quick,
          key: `act-${a}`,
          icon: pinned ? 'unpin' : 'pin',
          onClick: () => {
            if (!inv) return;
            const st = h.deps.settings.get();
            h.deps.settings.set(togglePin(st, inv.item));
            h.closeSheet();
          },
        }
      : a === 'drop' || a === 'trash'
        ? {
            label: S.actions[a],
            key: `act-${a}`,
            icon: a === 'drop' ? 'down' : 'trash',
            onHold: () => {
              h.deps.send({ type: a, slot });
              h.closeSheet();
            },
          }
        : {
            label: a === 'use' ? d.useLabel : S.actions[a],
            key: `act-${a}`,
            ...(a === 'equip' ? { icon: 'gear' as const } : {}),
            primary: true,
            onClick: () => {
              h.deps.send(a === 'tame' ? { type: 'tame', op: 'begin', slot } : { type: a, slot });
              // What was worn trades places with it: the sheet would go on to show the old piece.
              if (a === 'equip') h.closeSheet();
            },
          },
  );
  const worn = inv ? state.entities.comps.inventory[who]?.equipment[gearSlot ?? 'main'] : null;
  const against = inv && gearSlot ? versus(inv, worn) : null;
  const line = against
    ? el(
        'p',
        'pow-piece-versus',
        worn
          ? fill(S.gearSheet.against, { name: pieceName(worn), versus: against.text })
          : fill(S.gearSheet.againstNone, { versus: against.text }),
      )
    : null;
  if (line && against) line.dataset.sign = String(against.sign);
  const mark = inv ? keepId(inv.item, inv.q) : '';
  const kept = h.deps.settings.get().keepItems.includes(mark);
  const keep = button(kept ? S.bagTools.kept : S.bagTools.keep, 'act-keep', () => {
    const had = h.deps.settings.get().keepItems;
    h.deps.settings.set({
      keepItems: kept ? had.filter((x) => x !== mark) : [...had, mark].slice(-MAX_KEPT),
    });
    h.redraw();
  });
  keep.setAttribute('aria-pressed', String(kept));
  withIcon(keep, 'lock');
  // The primary action sits last, on the thumb side.
  actions.sort((x, y) => Number(x.primary === true) - Number(y.primary === true));
  return {
    sig: JSON.stringify([d, pinned, kept, against, worn]),
    parts: {
      title: d.name,
      icon,
      desc: d.description,
      lines: [d.category, d.value, d.qty, ...d.lines],
      extra: [
        line,
        put(
          el('div', 'pow-keep-row'),
          keep,
          kept ? el('p', 'pow-hint', S.bagTools.keepNote) : null,
        ),
      ],
      actions,
    },
  };
}

/** The quiver: arrows per tier and which tier the bow shoots (POW-M6-32). Null with no arrows and no bow. */
function quiverBox(h: MenuHost): HTMLElement | null {
  const { state, who } = h.deps.read();
  const q = state.entities.comps.avatar[who]?.quiver;
  const bow = state.entities.comps.combatant[who]?.weapon === 'bow';
  if (!q && !bow) return null;
  const n = q?.n ?? [];
  if (!bow && !n.some((k) => k > 0)) return null;
  const Q = S.quiver;
  const use = q ? tierInUse(q) : -1;
  const pin = q?.pin ?? -1;
  const box = el('div', 'pow-quiver');
  box.dataset.key = 'quiver';
  put(box, el('span', 'pow-quiver-title', Q.title));
  const held = ARROW_TIERS.filter((i) => (n[i] ?? 0) > 0 || i === pin);
  const name = (i: number): string => Q.tiers[i] as string;
  // One kind of arrow is nothing to choose between: say how many and stop there.
  if (held.length < 2 && pin === -1)
    return put(box, el('span', '', held.map((i) => `${name(i)} ${n[i]}`).join('') || '0'));
  const inUse = pin === -1 && use >= 0 ? ` (${name(use)})` : '';
  put(
    box,
    chips({
      label: Q.title,
      key: 'quiver-pin',
      value: String(pin),
      options: [
        { value: '-1', label: `${Q.auto}${inUse}` },
        ...held.map((i) => ({ value: String(i), label: name(i), count: n[i] ?? 0 })),
      ],
      onPick: (v) => h.deps.send({ type: 'quiverPin', tier: Number(v) }),
    }),
  );
  return box;
}
