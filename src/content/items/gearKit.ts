import { ITEMS_BALANCE } from '../balance/items';
import { ARMOR_ITEMS } from './armor';
import { item } from './define';
import { TOOL_ITEMS } from './tools';
import type { DollGear, ItemDef, RecipeDef } from './types';
import { WEAPON_ITEMS } from './weapons';

/**
 * How gear above tier 2 is made (design/14 section 3, design/15 section 3). Every piece is its
 * family's tier 2 piece moved along `ITEMS_BALANCE.gearCurve`: the common line from the tier 2
 * common piece, the finer line from the tier 2 finer piece and `finePct` on top. So a tier is one
 * step of one curve, and retuning tier 2 moves the tiers above with it.
 */
const C = ITEMS_BALANCE.gearCurve;
export type GearTier = keyof typeof C.power;

const base = (id: string): ItemDef => {
  const d = [...WEAPON_ITEMS, ...ARMOR_ITEMS, ...TOOL_ITEMS].find((i) => i.id === id);
  if (!d) throw new Error(`gear: no tier 2 base ${id}`);
  return d;
};
const pct = (n: number, p: number): number => Math.max(1, Math.round((n * p) / 100));

/** A weapon: `from` is its tier 2 base, `fine` adds `finePct`, `speed` overrides the base's. */
export function weapon(
  id: string,
  tier: GearTier,
  from: string,
  fine = false,
  speed?: number,
): ItemDef {
  const b = base(from);
  const e = b.equip!;
  const power = pct(pct(e.power ?? 0, C.power[tier]), fine ? C.finePct : 100);
  return item(id, 'weapon', {
    value: pct(pct(b.value, C.value[tier]), fine ? C.finePct : 100),
    tier,
    quality: true,
    durability: pct(b.durability ?? 100, C.durability[tier]),
    affixSlots: 2,
    equip: {
      slot: 'main',
      weapon: e.weapon as string,
      power,
      ...((speed ?? e.speed) ? { speed: speed ?? e.speed } : {}),
      ...(e.doll ? { doll: e.doll } : {}),
    },
  });
}

/** A piece of armor, a shield or an accessory, from its tier 2 base, with its own doll colors. */
export function piece(
  id: string,
  tier: GearTier,
  from: string,
  fine = false,
  doll?: DollGear,
): ItemDef {
  const b = base(from);
  const e = b.equip!;
  return item(id, 'armor', {
    value: pct(pct(b.value, C.value[tier]), fine ? C.finePct : 100),
    tier,
    quality: true,
    durability: pct(b.durability ?? 60, C.durability[tier]),
    affixSlots: b.affixSlots ?? 1,
    equip: {
      slot: e.slot,
      defense: pct(pct(e.defense ?? 0, C.defense[tier]), fine ? C.finePct : 100),
      ...(doll ? { doll } : e.doll ? { doll: e.doll } : {}),
    },
  });
}

/** A tool, from its tier 2 base, one tool tier up per tier. */
export function tool(id: string, tier: GearTier, from: string): ItemDef {
  const b = base(from);
  return item(id, 'tool', {
    value: pct(b.value, C.value[tier]),
    tier,
    quality: true,
    durability: pct(b.durability ?? 70, C.durability[tier]),
    tool: { kind: b.tool!.kind, tier },
  });
}

export type Ing = readonly [item: string, qty?: number];
export const ANVIL = 'fixture.anvil';
export const BENCH = 'fixture.workbench';
export const LOOM = 'fixture.loom';
export const TINK = 'fixture.tinker_bench';

/** A recipe. Found by experiment unless it says otherwise. */
export function make(
  craft: RecipeDef['craft'],
  station: string,
  tier: GearTier,
  result: string,
  ing: readonly Ing[],
  learn: RecipeDef['learn'] = 'experiment',
  qty = 1,
): RecipeDef {
  return {
    id: `recipe.${result.replace(/^item\./, '')}`,
    craft,
    tier,
    station,
    ingredients: ing.map(([i, n]) => ({ item: i, qty: n ?? 1 })),
    result,
    qty,
    learn,
  };
}
