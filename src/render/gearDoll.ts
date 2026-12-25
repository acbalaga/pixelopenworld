import type { DollSpec } from '../content/dolls/parts';
import { ITEMS } from '../content/items';
import { EQUIP_SLOTS, type EquipSlot } from '../content/items/types';
import { findAvatar } from '../shared/summary';
import type { SimState } from '../sim/state';

/** The look of a character wearing `equipment` over its `base` look. Pure. */
export function dollWithGear(
  base: DollSpec,
  equipment: Readonly<Record<EquipSlot, { item: string } | null>>,
): DollSpec {
  const out: DollSpec = { ...base, mainHand: 'none', offHand: 'none' };
  for (const slot of EQUIP_SLOTS) {
    const d = ITEMS[equipment[slot]?.item ?? '']?.equip?.doll;
    if (!d) continue;
    if (d.top) out.top = d.top;
    if (d.topColor) out.topColor = d.topColor;
    if (d.bottom) out.bottom = d.bottom;
    if (d.bottomColor) out.bottomColor = d.bottomColor;
    if (d.mainHand) out.mainHand = d.mainHand;
    if (d.offHand) out.offHand = d.offHand;
  }
  return out;
}

/** What a character has on: a slot name to the stack worn there, or null. */
export type Worn = Parameters<typeof dollWithGear>[1];

/**
 * What the saved character is wearing, or `fresh` (a new character's clothes) with no save. A game
 * that is continued starts dressed from this: a redraw on a change of gear alone would leave the
 * figure in its first clothes until something was put on again (owner playtest, 2026-12-25).
 */
export function wornIn(saved: SimState | null, fresh: Worn): Worn {
  const who = saved ? findAvatar(saved) : null;
  return (who === null ? undefined : saved?.entities.comps.inventory[who]?.equipment) ?? fresh;
}
