import { UI_STRINGS as S } from '../../content/strings/ui';
import { fill } from '../../content/strings/skills';
import { EQUIP_SLOTS, type EquipSlot } from '../../content/items/types';
import {
  bestGear,
  gearSheetView,
  gearTotals,
  magicTotals,
  type PieceView,
} from '../menu/gearModel';
import { button, type MenuHost, type SheetSpec } from './menuHost';
import { el, emptyState, put, withIcon } from './parts';

const G = S.gearSheet;

/** What the gear part shows, for the Menu's redraw check. */
export function gearSignature(h: MenuHost): string {
  const { state, who } = h.deps.read();
  return JSON.stringify([
    EQUIP_SLOTS.map((s) => gearSheetView(state, who, s)),
    bestGear(state, who),
    gearTotals(state, who),
  ]);
}

/**
 * The doll at 2x in the center with its gear slots around it: armor to the left, hands and
 * accessory to the right. Every slot, worn or empty, opens a sheet with what else fits there; a
 * mark says when the Bag holds something plainly better. Under it, the sum and "Wear best".
 */
export function gearPane(h: MenuHost): HTMLElement[] {
  const { state, who } = h.deps.read();
  const doll = el('div', 'pow-doll');
  const av = el('canvas', 'pow-avatar');
  av.width = 24;
  av.height = 32;
  av.setAttribute('role', 'img');
  av.setAttribute('aria-label', S.avatarAlt);
  h.deps.drawAvatar(av);
  const left = el('ul', 'pow-doll-col');
  left.setAttribute('aria-label', S.gear);
  const right = el('ul', 'pow-doll-col');
  for (const slot of EQUIP_SLOTS) {
    const v = gearSheetView(state, who, slot);
    const b = button('', `gear-${slot}`, () => h.openSheet('gear', slot, `gear-${slot}`));
    b.className = v.worn ? 'pow-gear-btn' : 'pow-gear-btn pow-empty';
    b.setAttribute('aria-haspopup', 'dialog');
    const more =
      v.better > 0
        ? G.better
        : v.fits.length === 0
          ? ''
          : v.fits.length === 1
            ? G.fitsOne
            : fill(G.fitsMany, { n: v.fits.length });
    b.setAttribute(
      'aria-label',
      `${v.label}: ${v.worn?.name ?? S.slotEmpty}. ${more ? `${more}. ` : ''}${G.open}`,
    );
    put(
      b,
      v.worn ? h.icon(v.worn.icon) : null,
      put(
        el('span', 'pow-gear-text'),
        el('span', 'pow-gear-label', v.label),
        el('span', 'pow-gear-item', v.worn?.name ?? S.slotEmpty),
      ),
    );
    // The same arrow the Bag puts on better gear. The words are in the button's name.
    if (v.better > 0) {
      const up = el('span', 'pow-cell-mark is-up');
      up.setAttribute('aria-hidden', 'true');
      b.appendChild(up);
    }
    put(['head', 'body', 'legs'].includes(slot) ? left : right, put(el('li', 'pow-gear-slot'), b));
  }
  put(doll, left, av, right);
  const best = bestGear(state, who);
  const t = gearTotals(state, who);
  const magic = magicTotals(state, who);
  const line = put(
    el('div', 'pow-gear-sum'),
    el('p', 'pow-gear-totals', fill(G.totals, t)),
    best.length > 0
      ? withIcon(
          button(G.best, 'gear-best', () => {
            // Each piece trades places with what it replaces, so no other slot moves under the next.
            for (const slot of bestGear(state, who)) h.deps.send({ type: 'equip', slot });
          }),
          'up',
        )
      : null,
  );
  // A mage's gear says what it adds up to on a line of its own (POW-M9-18).
  return magic.length > 0
    ? [doll, line, el('p', 'pow-gear-totals', magic.join('. ') + '.')]
    : [doll, line];
}

const isSlot = (s: string): s is EquipSlot => (EQUIP_SLOTS as readonly string[]).includes(s);

/** The sheet of one gear slot: what is worn, then what in the Bag could be, best first. */
export function gearSheet(h: MenuHost, slot: string): SheetSpec | null {
  if (!isSlot(slot)) return null;
  const { state, who } = h.deps.read();
  const v = gearSheetView(state, who, slot);
  const piece = (p: PieceView, act: HTMLElement): HTMLElement => {
    const versus = p.versus ? el('span', 'pow-piece-versus', p.versus) : null;
    if (versus) versus.dataset.sign = String(p.sign);
    return put(
      el('li', 'pow-piece'),
      h.icon(p.icon),
      put(
        el('div', 'pow-piece-text'),
        el('span', 'pow-piece-name', p.name),
        el('span', 'pow-piece-stats', p.stats),
        versus,
      ),
      act,
    );
  };
  const worn = el('ul', 'pow-pieces');
  if (v.worn)
    put(
      worn,
      piece(
        v.worn,
        button(G.takeOff, 'gear-take-off', () => h.deps.send({ type: 'unequip', slot })),
      ),
    );
  const fits = el('ul', 'pow-pieces');
  for (const p of v.fits) {
    const at = p.bag!;
    const b = button(
      G.wear,
      `gear-wear-${at}`,
      () =>
        h.deps.send({
          type: 'equip',
          slot: at,
          ...(slot === 'accessory' || slot === 'accessory2' ? { to: slot } : {}),
        }),
      p.sign > 0 ? 'pow-button pow-primary' : 'pow-button',
    );
    b.setAttribute('aria-label', fill(G.wearNamed, { name: p.name, versus: p.versus }));
    put(fits, piece(p, b));
  }
  return {
    sig: JSON.stringify(v),
    parts: {
      title: v.label,
      extra: [
        el('h4', 'pow-h', G.worn),
        v.worn ? worn : emptyState(G.nothing),
        el('h4', 'pow-h', G.fits),
        v.fits.length > 0 ? fits : emptyState(G.noFits),
        ...(slot.startsWith('accessory') ? [el('p', 'pow-hint', G.pair)] : []),
      ],
    },
  };
}
