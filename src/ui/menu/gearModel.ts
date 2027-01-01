import { ITEMS } from '../../content/items';
import { AFFIXES, parseAffix, type Mod } from '../../content/items/affixes';
import {
  ACCESSORY_SLOTS,
  EQUIP_SLOTS,
  type AccessorySlot,
  type EquipSlot,
} from '../../content/items/types';
import { ITEM_STRINGS } from '../../content/strings/items';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS } from '../../content/strings/ui';
import { ATTACKS, WEAPONS } from '../../content/combat/attacks';
import { TECHNIQUES } from '../../content/combat/techniques';
import { TECHNIQUE_STRINGS } from '../../content/strings/techniques';
import { accessoryKind, kindWornIn, slotFor } from '../../sim/accessories';
import { boltCost } from '../../sim/combat/magic';
import { gearStats, isBroken } from '../../sim/items';
import { innateMods, modAdd, modPct, wornMods } from '../../sim/mods';
import type { Inventory, ItemStack, SimState } from '../../sim/state';

/**
 * Gear on the Character tab and in the Bag (POW-M8-29): what fits a slot, how it measures up to
 * what is worn, and which piece is plainly better. Pure: it reads the sim and nothing else.
 */

const S = UI_STRINGS.gearSheet;

export interface PieceView {
  /** The bag slot it lies in, or null for a worn piece. */
  bag: number | null;
  item: string;
  name: string;
  icon: string | null;
  /** Its own numbers: "Power 14", "Defense 3", then speed and affixes. */
  stats: string;
  /** Against what is worn: "Power +3, Defense -1", "Same numbers", or empty for the worn piece. */
  versus: string;
  /** Which way the sum goes: 1 better, -1 worse, 0 level or not comparable. */
  sign: 1 | 0 | -1;
  broken: boolean;
}

/** A piece's name with its quality: "Fine Iron Sword". */
export function pieceName(s: ItemStack): string {
  const name = ITEM_STRINGS[ITEMS[s.item]?.nameKey ?? ''] ?? s.item;
  const q = s.q ?? 0;
  return q > 0 ? `${UI_STRINGS.quality[q] ?? ''} ${name}` : name;
}

const affixNames = (s: ItemStack): string[] =>
  (s.affixes ?? []).map((a) => ITEM_STRINGS[AFFIXES[parseAffix(a).id]?.nameKey ?? ''] ?? a);

/**
 * What a piece or all that is worn does besides its numbers, in words (POW-M9-18, POW-M9-22). Empty
 * for plain gear.
 */
function magicWords(mods: readonly Mod[], weapon: string | undefined): string[] {
  const M = UI_STRINGS.magicGear;
  const back = ATTACKS[WEAPONS[weapon ?? '']?.auto ?? '']?.focBack ?? 0;
  const said = (text: string, n: number): string => (n > 0 ? fill(text, { n }) : '');
  return [
    said(M.spellPct, modPct(mods, 'spellPct')),
    said(M.focCostPct, -modPct(mods, 'focCostPct')),
    said(M.focMax, Math.floor(modAdd(mods, 'focMax') / 10)),
    said(M.focRegen, modPct(mods, 'focRegen')),
    said(M.focBack, Math.floor(back / 10)),
    said(M.hpMax, modAdd(mods, 'hpMax')),
    said(M.critPct, modAdd(mods, 'critPct')),
    said(M.dodgeCost, -modPct(mods, 'dodgeCost')),
    said(M.arrowPct, modPct(mods, 'familyPct', 'archery')),
    said(M.arrowSavePct, modPct(mods, 'arrowSavePct')),
    said(M.staggerPct, modPct(mods, 'staggerPct')),
    said(M.blockStaPct, -modPct(mods, 'blockStaPct')),
    said(M.dodgeHp, modAdd(mods, 'dodgeHp')),
    said(M.dotPct, modPct(mods, 'dotPct')),
    said(M.songTicksPct, modPct(mods, 'songTicksPct')),
    said(M.healPct, modPct(mods, 'healPct')),
    said(M.companionPct, modPct(mods, 'companionPct')),
    said(M.noticedPct, -modPct(mods, 'noticedPct')),
    said(
      modAdd(mods, 'sweetWindowTicks') > 1 ? M.sweetWindowTicks : M.sweetOne,
      modAdd(mods, 'sweetWindowTicks'),
    ),
    said(M.fineScore, modAdd(mods, 'fineScore')),
  ].filter((x) => x !== '');
}

/** What one piece does for its wearer, as its quality and wear leave it, and what its bolts cost. */
export function magicLines(s: ItemStack): string[] {
  const M = UI_STRINGS.magicGear;
  const weapon = ITEMS[s.item]?.equip?.weapon;
  const out = magicWords(innateMods(s), weapon);
  const cost = boltCost(s.item);
  if (cost > 0) out.push(fill(M.boltCost, { n: cost / 10 }));
  const w = WEAPONS[weapon ?? ''];
  const sig = w?.family === 'magic' ? TECHNIQUES[w.signature ?? ''] : undefined;
  if (sig) out.push(fill(M.signature, { name: TECHNIQUE_STRINGS[sig.nameKey] ?? '' }));
  return out;
}

/** What everything worn does together, for the line under the totals. */
export const magicTotals = (state: SimState, who: number): string[] =>
  magicWords(wornMods(state, who), state.entities.comps.combatant[who]?.weapon);

const slotOf = (s: ItemStack | null | undefined): EquipSlot | null =>
  (s && ITEMS[s.item]?.equip?.slot) || null;

const isAccessorySlot = (slot: EquipSlot): slot is AccessorySlot =>
  (ACCESSORY_SLOTS as readonly string[]).includes(slot);

/**
 * True if a bag piece can go in this slot. An accessory goes in either of two, but one whose kind is
 * worn in the other trades places there, so this slot does not offer it (POW-M12-20).
 */
const fitsSlot = (inv: Inventory, s: ItemStack, slot: EquipSlot): boolean => {
  if (!isAccessorySlot(slot)) return slotOf(s) === slot;
  return slotOf(s) === 'accessory' && (kindWornIn(inv.equipment, s.item) ?? slot) === slot;
};

/**
 * Only pieces of one kind are compared: a bow is not a better sword, nor a shield a lantern, nor an
 * iron helm a better silk hood, nor an orb a tome. So "Wear best" never takes a mage out of caster
 * cloth, nor swaps a quiver for a bracer.
 */
const kindOf = (s: ItemStack): string => {
  const d = ITEMS[s.item];
  const e = d?.equip;
  if (e?.slot === 'accessory') return accessoryKind(s.item);
  if (e?.slot === 'off' && e.mods) return `off.${e.doll?.offHand ?? ''}`;
  return e?.weapon ?? d?.gadget ?? (e?.mods ? `${e.slot}.magic` : (e?.slot ?? ''));
};

const statsOf = (s: ItemStack | null | undefined): { power: number; defense: number } => {
  const d = s ? ITEMS[s.item] : undefined;
  return s && d ? gearStats(d, s) : { power: 0, defense: 0 };
};

/** What a piece does for a fighter, as one number (the off-hand pieces, POW-M9-22). */
const fightOf = (mods: readonly Mod[]): number =>
  modAdd(mods, 'critPct') -
  modPct(mods, 'dodgeCost') +
  modPct(mods, 'familyPct', 'archery') +
  modPct(mods, 'arrowSavePct') +
  modPct(mods, 'staggerPct') -
  modPct(mods, 'blockStaPct') +
  modAdd(mods, 'dodgeHp') +
  modPct(mods, 'dotPct') +
  modPct(mods, 'songTicksPct') +
  modPct(mods, 'healPct') +
  modPct(mods, 'companionPct') -
  modPct(mods, 'noticedPct') +
  modAdd(mods, 'sweetWindowTicks') +
  modAdd(mods, 'fineScore');

/** How much a piece does besides its numbers: only pieces of one kind are held against it. */
const effectOf = (s: ItemStack | null | undefined): number => {
  const mods = innateMods(s);
  return (
    modPct(mods, 'spellPct') +
    modPct(mods, 'focRegen') +
    modAdd(mods, 'focMax') / 10 +
    modAdd(mods, 'hpMax') +
    fightOf(mods)
  );
};

const signed = (n: number): string => (n > 0 ? `+${n}` : String(n));

/** The change of wearing `s` in place of `worn`, in words and as a direction. */
export function versus(
  s: ItemStack,
  worn: ItemStack | null | undefined,
): { text: string; sign: 1 | 0 | -1 } {
  const a = statsOf(s);
  const b = statsOf(worn);
  const dp = a.power - b.power;
  const dd = a.defense - b.defense;
  const parts = [
    dp !== 0 ? fill(S.power, { n: signed(dp) }) : '',
    dd !== 0 ? fill(S.defense, { n: signed(dd) }) : '',
  ].filter((x) => x !== '');
  const other = !!worn && kindOf(worn) !== kindOf(s);
  if (other && slotOf(s) === 'accessory')
    return { text: [...parts, S.otherAccessory].join(', '), sign: 0 };
  const dm = effectOf(s) - effectOf(worn);
  if (dm !== 0) {
    // Of the accessories only a charm is a mage's: a belt gives Health to anyone.
    const fights =
      fightOf(innateMods(s)) + fightOf(innateMods(worn)) > 0 ||
      (slotOf(s) === 'accessory' && kindOf(s) !== 'charm');
    parts.push(dm > 0 ? (fights ? S.effectUp : S.magicUp) : fights ? S.effectDown : S.magicDown);
  }
  const text = parts.length > 0 ? parts.join(', ') : S.same;
  if (other) return { text: `${text}, ${S.other}`, sign: 0 };
  return { text, sign: Math.sign(dp + dd + dm) as 1 | 0 | -1 };
}

function pieceView(s: ItemStack, bag: number | null, worn: ItemStack | null): PieceView {
  const d = ITEMS[s.item];
  const g = statsOf(s);
  const v = bag === null ? { text: '', sign: 0 as const } : versus(s, worn);
  const stats = [
    g.power > 0 ? fill(S.power, { n: g.power }) : '',
    g.defense > 0 ? fill(S.defense, { n: g.defense }) : '',
    ...magicLines(s),
    ...affixNames(s),
    isBroken(s) ? UI_STRINGS.detailBroken : '',
  ].filter((x) => x !== '');
  return {
    bag,
    item: s.item,
    name: pieceName(s),
    icon: d?.icon ?? null,
    stats: stats.length > 0 ? stats.join(', ') : S.plain,
    versus: v.text,
    sign: v.sign,
    broken: isBroken(s),
  };
}

export interface GearSheetView {
  slot: EquipSlot;
  label: string;
  worn: PieceView | null;
  /** Bag pieces for this slot: the same kind as the worn one first, then the strongest. */
  fits: PieceView[];
  /** How many of them are plainly better than what is worn. */
  better: number;
}

const total = (s: ItemStack): number => {
  const g = statsOf(s);
  return g.power + g.defense + effectOf(s);
};

/** Everything the sheet of one gear slot shows. */
export function gearSheetView(state: SimState, who: number, slot: EquipSlot): GearSheetView {
  const inv = state.entities.comps.inventory[who];
  const worn = inv?.equipment[slot] ?? null;
  const fits = (inv?.slots ?? [])
    .flatMap((s, i) => (s && inv && fitsSlot(inv, s, slot) ? [{ s, i }] : []))
    .sort(
      (a, b) =>
        (worn ? Number(kindOf(b.s) === kindOf(worn)) - Number(kindOf(a.s) === kindOf(worn)) : 0) ||
        total(b.s) - total(a.s) ||
        a.i - b.i,
    )
    .map(({ s, i }) => pieceView(s, i, worn));
  return {
    slot,
    label: UI_STRINGS.slots[slot],
    worn: worn ? pieceView(worn, null, null) : null,
    fits,
    better: fits.filter((p) => p.sign > 0).length,
  };
}

/** The sum of what is worn, for the line under the doll. */
export function gearTotals(state: SimState, who: number): { power: number; defense: number } {
  const c = state.entities.comps.combatant[who];
  return { power: c?.power ?? 0, defense: c?.defense ?? 0 };
}

/**
 * The bag slots "Wear best" would wear, one a gear slot at most: the strongest piece of the kind
 * that is worn already, or the strongest of any kind where nothing is. It never changes the kind
 * of weapon in hand, and never swaps a lantern for a shield.
 */
export function bestGear(state: SimState, who: number): number[] {
  const inv = state.entities.comps.inventory[who];
  if (!inv) return [];
  const out: number[] = [];
  for (const slot of EQUIP_SLOTS) {
    const worn = inv.equipment[slot];
    let best = -1;
    let score = worn ? total(worn) : -1;
    inv.slots.forEach((s, i) => {
      if (!s || !fitsSlot(inv, s, slot) || isBroken(s)) return;
      // The other slot's pick is not picked again, nor another of its kind.
      if (isAccessorySlot(slot) && out.some((k) => kindOf(inv.slots[k]!) === kindOf(s))) return;
      if (worn && kindOf(worn) !== kindOf(s)) return;
      const n = total(s);
      if (n > score) {
        score = n;
        best = i;
      }
    });
    if (best >= 0) out.push(best);
  }
  return out;
}

/** The bag slots holding a piece plainly better than the one worn, for the mark on their cells. */
export function upgrades(state: SimState, who: number): ReadonlySet<number> {
  const inv = state.entities.comps.inventory[who];
  const out = new Set<number>();
  inv?.slots.forEach((s, i) => {
    const slot = s ? slotFor(inv.equipment, s.item) : null;
    if (s && slot && !isBroken(s) && versus(s, inv.equipment[slot]).sign > 0) out.add(i);
  });
  return out;
}
