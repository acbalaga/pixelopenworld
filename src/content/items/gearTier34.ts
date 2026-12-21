import { ITEMS_BALANCE } from '../balance/items';
import { ARMOR_ITEMS } from './armor';
import { item } from './define';
import { TOOL_ITEMS } from './tools';
import type { DollGear, ItemDef, RecipeDef } from './types';
import { WEAPON_ITEMS } from './weapons';

/**
 * Tier 3 and 4 gear (design/14 section 3, POW-M8-09 part A). Every piece is its family's tier 2
 * piece moved along `ITEMS_BALANCE.gearCurve`: the common line from the tier 2 common piece, the
 * finer line from the tier 2 finer piece and `finePct` on top. So a tier is one step of one curve,
 * and retuning tier 2 moves tiers 3 and 4 with it.
 */
const C = ITEMS_BALANCE.gearCurve;
type Tier = 3 | 4;

const base = (id: string): ItemDef => {
  const d = [...WEAPON_ITEMS, ...ARMOR_ITEMS, ...TOOL_ITEMS].find((i) => i.id === id);
  if (!d) throw new Error(`gearTier34: no tier 2 base ${id}`);
  return d;
};
const pct = (n: number, p: number): number => Math.max(1, Math.round((n * p) / 100));

/** A weapon: `from` is its tier 2 base, `fine` adds `finePct`, `speed` overrides the base's. */
function weapon(id: string, tier: Tier, from: string, fine = false, speed?: number): ItemDef {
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
function piece(id: string, tier: Tier, from: string, fine = false, doll?: DollGear): ItemDef {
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
function tool(id: string, tier: Tier, from: string): ItemDef {
  const b = base(from);
  return item(id, 'tool', {
    value: pct(b.value, C.value[tier]),
    tier,
    quality: true,
    durability: pct(b.durability ?? 70, C.durability[tier]),
    tool: { kind: b.tool!.kind, tier },
  });
}

export const TIER34_GEAR: readonly ItemDef[] = [
  // Weapons, tier 3: a common one and a finer one per family.
  weapon('item.sword_cobalt', 3, 'item.sword_iron'),
  weapon('item.cutlass', 3, 'item.sword_steel', true, 110),
  weapon('item.maul_cobalt', 3, 'item.maul_iron'),
  weapon('item.maul_anchor', 3, 'item.maul_iron', true, 75),
  weapon('item.spear_cobalt', 3, 'item.spear_iron'),
  weapon('item.harpoon', 3, 'item.spear_steel', true),
  weapon('item.bow_black_pine', 3, 'item.bow_long'),
  weapon('item.bow_recurve', 3, 'item.bow_long', true, 105),
  weapon('item.wraps_sharkskin', 3, 'item.wraps_leather'),
  weapon('item.knuckle_bands', 3, 'item.wraps_leather', true),
  // Weapons, tier 4.
  weapon('item.sword_deepiron', 4, 'item.sword_iron'),
  weapon('item.oathblade', 4, 'item.sword_steel', true),
  weapon('item.maul_deepiron', 4, 'item.maul_iron'),
  weapon('item.maul_forge', 4, 'item.maul_iron', true, 75),
  weapon('item.spear_deepiron', 4, 'item.spear_iron'),
  weapon('item.halberd', 4, 'item.spear_steel', true, 85),
  weapon('item.bow_larch', 4, 'item.bow_long'),
  weapon('item.bow_horn', 4, 'item.bow_long', true, 105),
  weapon('item.wraps_heavy', 4, 'item.wraps_leather'),
  weapon('item.cestus_deepiron', 4, 'item.wraps_leather', true, 105),
  // Shields.
  piece('item.buckler_cobalt', 3, 'item.shield_iron'),
  piece('item.shield_kite', 3, 'item.shield_tower', true),
  piece('item.shield_deepiron', 4, 'item.shield_iron'),
  piece('item.shield_wall', 4, 'item.shield_tower', true),
  // Caster cloth.
  piece('item.hood_sailcloth', 3, 'item.hood_silk'),
  piece('item.robe_sailcloth', 3, 'item.robe_silk', false, { top: 'robe', topColor: 'blue' }),
  piece('item.skirt_sailcloth', 3, 'item.skirt_silk', false, {
    bottom: 'skirt',
    bottomColor: 'blue',
  }),
  piece('item.hood_heat', 4, 'item.hood_silk'),
  piece('item.robe_heat', 4, 'item.robe_silk', false, { top: 'robe', topColor: 'red' }),
  piece('item.skirt_heat', 4, 'item.skirt_silk', false, { bottom: 'skirt', bottomColor: 'red' }),
  // Light leather.
  piece('item.cap_sharkskin', 3, 'item.hood_hide'),
  piece('item.jerkin_sharkskin', 3, 'item.outfit_leather', false, {
    top: 'vest',
    topColor: 'slate',
  }),
  piece('item.chaps_sharkskin', 3, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'green',
  }),
  piece('item.cap_heavy', 4, 'item.hood_hide'),
  piece('item.jerkin_heavy', 4, 'item.outfit_leather', false, { top: 'vest', topColor: 'red' }),
  piece('item.chaps_heavy', 4, 'item.chaps_hide', false, {
    bottom: 'trousers',
    bottomColor: 'red',
  }),
  // Heavy metal.
  piece('item.helm_cobalt', 3, 'item.helm_iron'),
  piece('item.cuirass_cobalt', 3, 'item.cuirass_iron', false, { top: 'tunic', topColor: 'blue' }),
  piece('item.greaves_cobalt', 3, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'blue',
  }),
  piece('item.helm_deepiron', 4, 'item.helm_iron'),
  piece('item.cuirass_deepiron', 4, 'item.cuirass_iron', false, {
    top: 'tunic',
    topColor: 'violet',
  }),
  piece('item.greaves_deepiron', 4, 'item.greaves_iron', false, {
    bottom: 'trousers',
    bottomColor: 'violet',
  }),
  // Accessories.
  piece('item.ring_pearl', 3, 'item.ring_silver'),
  piece('item.charm_sea_glass', 3, 'item.charm_sun'),
  piece('item.belt_rope', 3, 'item.band_iron'),
  piece('item.ring_garnet', 4, 'item.ring_silver'),
  piece('item.amulet_fire_opal', 4, 'item.charm_sun'),
  piece('item.band_rivet', 4, 'item.band_iron'),
  // Tools.
  tool('item.pick_cobalt', 3, 'item.pick_iron'),
  tool('item.axe_cobalt', 3, 'item.axe_iron'),
  tool('item.sickle_cobalt', 3, 'item.sickle_iron'),
  tool('item.rod_black_pine', 3, 'item.rod_yew'),
  tool('item.hammer_cobalt', 3, 'item.hammer_iron'),
  tool('item.pick_deepiron', 4, 'item.pick_iron'),
  tool('item.axe_deepiron', 4, 'item.axe_iron'),
  tool('item.sickle_deepiron', 4, 'item.sickle_iron'),
  tool('item.rod_larch', 4, 'item.rod_yew'),
  tool('item.hammer_deepiron', 4, 'item.hammer_iron'),
  // Special tools. The guarded lantern is a lantern for the off hand that wears slower. The
  // climbing pick is carried: Ironvale's ice chimney (POW-M8-07, POW-M8-08) reads it by id.
  item('item.lantern_guarded', 'misc', {
    value: 110,
    tier: 3,
    quality: true,
    durability: 120,
    stack: 1,
    bag: 'gear',
    gadget: 'lantern',
    equip: { slot: 'off' },
  }),
  item('item.climbing_pick', 'misc', {
    value: 160,
    tier: 4,
    stack: 1,
    bag: 'tools',
  }),
];

type Ing = readonly [item: string, qty?: number];
const ANVIL = 'fixture.anvil';
const BENCH = 'fixture.workbench';
const LOOM = 'fixture.loom';
const TINK = 'fixture.tinker_bench';

function make(
  craft: RecipeDef['craft'],
  station: string,
  tier: Tier,
  result: string,
  ing: readonly Ing[],
): RecipeDef {
  return {
    id: `recipe.${result.replace(/^item\./, '')}`,
    craft,
    tier,
    station,
    ingredients: ing.map(([i, n]) => ({ item: i, qty: n ?? 1 })),
    result,
    qty: 1,
    learn: 'experiment',
  };
}

const CO = 'item.cobalt_ingot';
const DI = 'item.deepiron_ingot';
const BP = 'item.black_pine_plank';
const LP = 'item.larch_plank';
const SL = 'item.sharkskin_leather';
const HL = 'item.heavy_leather';

/** The recipes of the gear above, at the station of its tier 2 base. Found by experiment. */
export const TIER34_GEAR_RECIPES: readonly RecipeDef[] = [
  // Smithing.
  make('smithing', ANVIL, 3, 'item.sword_cobalt', [[CO, 2], [BP]]),
  make('smithing', ANVIL, 3, 'item.cutlass', [[CO, 2], [SL]]),
  make('smithing', ANVIL, 3, 'item.maul_cobalt', [[CO, 3], [BP]]),
  make('smithing', ANVIL, 3, 'item.maul_anchor', [[CO, 3], ['item.rope']]),
  make('smithing', ANVIL, 3, 'item.spear_cobalt', [[CO], [BP], ['item.rope']]),
  make('smithing', ANVIL, 3, 'item.harpoon', [
    [CO, 2],
    ['item.rope', 2],
  ]),
  make('smithing', ANVIL, 3, 'item.helm_cobalt', [[CO], [SL], ['item.leather_strip']]),
  make('smithing', ANVIL, 3, 'item.cuirass_cobalt', [[CO, 3], [SL]]),
  make('smithing', ANVIL, 3, 'item.greaves_cobalt', [
    [CO, 2],
    [SL, 2],
  ]),
  make('smithing', ANVIL, 3, 'item.buckler_cobalt', [[CO], [BP, 2]]),
  make('smithing', ANVIL, 3, 'item.pick_cobalt', [
    [CO, 2],
    [BP, 2],
  ]),
  make('smithing', ANVIL, 3, 'item.axe_cobalt', [[CO, 2], ['item.black_pine_log']]),
  make('smithing', ANVIL, 3, 'item.hammer_cobalt', [[CO, 3], ['item.pine_resin']]),
  make('smithing', ANVIL, 4, 'item.sword_deepiron', [[DI, 2], [LP]]),
  make('smithing', ANVIL, 4, 'item.oathblade', [[DI, 2], [HL], ['item.garnet']]),
  make('smithing', ANVIL, 4, 'item.maul_deepiron', [[DI, 3], [LP]]),
  make('smithing', ANVIL, 4, 'item.maul_forge', [[DI, 3], ['item.brass_fittings']]),
  make('smithing', ANVIL, 4, 'item.spear_deepiron', [[DI], [LP], [HL]]),
  make('smithing', ANVIL, 4, 'item.halberd', [
    [DI, 2],
    [LP, 2],
  ]),
  make('smithing', ANVIL, 4, 'item.cestus_deepiron', [[DI, 2], [HL]]),
  make('smithing', ANVIL, 4, 'item.helm_deepiron', [[DI, 2], ['item.rivets']]),
  make('smithing', ANVIL, 4, 'item.cuirass_deepiron', [[DI, 3], ['item.rivets']]),
  make('smithing', ANVIL, 4, 'item.greaves_deepiron', [
    [DI, 2],
    ['item.rivets', 2],
  ]),
  make('smithing', ANVIL, 4, 'item.shield_deepiron', [
    [DI, 2],
    [HL, 2],
  ]),
  make('smithing', ANVIL, 4, 'item.pick_deepiron', [[DI, 2], [LP], ['item.pine_resin']]),
  make('smithing', ANVIL, 4, 'item.axe_deepiron', [[DI, 2], ['item.larch_log']]),
  make('smithing', ANVIL, 4, 'item.hammer_deepiron', [[DI, 2], ['item.rivets'], [LP]]),
  make('smithing', ANVIL, 4, 'item.climbing_pick', [[DI], ['item.rivets'], ['item.rope', 2]]),
  make('smithing', ANVIL, 4, 'item.band_rivet', [['item.rivets', 3], [HL]]),
  // Woodworking.
  make('woodworking', BENCH, 3, 'item.bow_black_pine', [[BP, 2], ['item.hemp']]),
  make('woodworking', BENCH, 3, 'item.bow_recurve', [[BP, 2], [SL], ['item.hemp']]),
  make('woodworking', BENCH, 3, 'item.shield_kite', [
    [BP, 2],
    [CO, 2],
  ]),
  make('woodworking', BENCH, 3, 'item.sickle_cobalt', [[CO], [BP]]),
  make('woodworking', BENCH, 3, 'item.rod_black_pine', [[BP], ['item.rope']]),
  make('woodworking', BENCH, 4, 'item.bow_larch', [[LP, 2], ['item.spring_wool']]),
  make('woodworking', BENCH, 4, 'item.bow_horn', [[LP, 2], [HL], ['item.rope']]),
  make('woodworking', BENCH, 4, 'item.shield_wall', [
    [LP, 2],
    [DI, 2],
  ]),
  make('woodworking', BENCH, 4, 'item.sickle_deepiron', [[DI], [LP]]),
  make('woodworking', BENCH, 4, 'item.rod_larch', [[LP], ['item.rope', 2]]),
  // Tailoring.
  make('tailoring', LOOM, 3, 'item.wraps_sharkskin', [[SL], ['item.hemp']]),
  make('tailoring', LOOM, 3, 'item.knuckle_bands', [[SL], [CO]]),
  make('tailoring', LOOM, 3, 'item.hood_sailcloth', [['item.sail_canvas'], ['item.hemp']]),
  make('tailoring', LOOM, 3, 'item.robe_sailcloth', [['item.sail_canvas', 3], ['item.hemp']]),
  make('tailoring', LOOM, 3, 'item.skirt_sailcloth', [['item.sail_canvas', 2]]),
  make('tailoring', LOOM, 3, 'item.cap_sharkskin', [[SL], ['item.leather_strip']]),
  make('tailoring', LOOM, 3, 'item.jerkin_sharkskin', [[SL, 3], ['item.hemp']]),
  make('tailoring', LOOM, 3, 'item.chaps_sharkskin', [[SL, 2]]),
  make('tailoring', LOOM, 3, 'item.belt_rope', [['item.rope', 2], [SL]]),
  make('tailoring', LOOM, 4, 'item.wraps_heavy', [[HL], ['item.spring_wool']]),
  make('tailoring', LOOM, 4, 'item.hood_heat', [['item.heat_cloth'], ['item.spring_wool']]),
  make('tailoring', LOOM, 4, 'item.robe_heat', [['item.heat_cloth', 3], ['item.spring_wool']]),
  make('tailoring', LOOM, 4, 'item.skirt_heat', [['item.heat_cloth', 2]]),
  make('tailoring', LOOM, 4, 'item.cap_heavy', [[HL], ['item.leather_strip']]),
  make('tailoring', LOOM, 4, 'item.jerkin_heavy', [[HL, 3], ['item.spring_wool']]),
  make('tailoring', LOOM, 4, 'item.chaps_heavy', [[HL, 2]]),
  // Tinkering: rings, charms and the guarded lantern.
  make('tinkering', TINK, 3, 'item.ring_pearl', [['item.pearl'], [CO]]),
  make('tinkering', TINK, 3, 'item.charm_sea_glass', [['item.sea_glass', 2], ['item.rope']]),
  make('tinkering', TINK, 3, 'item.lantern_guarded', [
    ['item.lantern'],
    ['item.sea_glass', 2],
    [CO],
  ]),
  make('tinkering', TINK, 4, 'item.ring_garnet', [['item.garnet'], ['item.brass_fittings']]),
  make('tinkering', TINK, 4, 'item.amulet_fire_opal', [
    ['item.fire_opal'],
    ['item.brass_fittings'],
  ]),
];
