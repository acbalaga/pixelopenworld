import { ITEMS_BALANCE } from '../balance/items';
import { OFF_HAND, type OffHandKind, type OffHandTier } from '../balance/offHand';
import type { Mod } from './affixes';
import { item } from './define';
import type { ItemDef, RecipeDef } from './types';

/**
 * Support pieces for the off hand (POW-M9-22, owner 2026-12-26): what a character holds there
 * besides a shield, one of each kind at every tier. What each does is in `balance/offHand.ts`; its
 * value, wear and defense follow the gear curve as every other piece's do.
 */
const C = ITEMS_BALANCE.gearCurve;

/** What a kind does for whoever holds it, at a tier. */
export function offHandMods(kind: OffHandKind, t: OffHandTier): readonly Mod[] {
  const { orb, tome, sideblade, quiver, bracer } = OFF_HAND;
  switch (kind) {
    case 'orb':
      return [{ stat: 'spellPct', pct: orb.spellPct[t] }];
    case 'tome':
      return [
        { stat: 'focMax', add: tome.focMax[t] },
        { stat: 'focRegen', pct: tome.focRegen[t] },
        { stat: 'hpMax', add: tome.hpMax[t] },
      ];
    case 'sideblade':
      return [
        { stat: 'critPct', add: sideblade.critPct[t] },
        { stat: 'dodgeCost', pct: sideblade.dodgeCost[t] },
      ];
    case 'quiver':
      return [
        { stat: 'familyPct', arg: 'archery', pct: quiver.arrowPct[t] },
        { stat: 'arrowSavePct', pct: quiver.arrowSavePct[t] },
      ];
    case 'bracer':
      return [
        { stat: 'staggerPct', pct: bracer.staggerPct[t] },
        { stat: 'hpMax', add: bracer.hpMax[t] },
      ];
  }
}

/** A tier 1 or 2 number, or the tier 2 one moved along a curve. */
const at = (
  two: Readonly<Record<1 | 2, number>>,
  curve: Readonly<Record<number, number>>,
  t: OffHandTier,
): number => (t <= 2 ? two[t as 1 | 2] : Math.round((two[2] * (curve[t] ?? 100)) / 100));

const make = (kind: OffHandKind, name: string, tier: OffHandTier): ItemDef => {
  const d = OFF_HAND.defense[kind];
  return item(`item.${kind}_${name}`, 'armor', {
    value: at(OFF_HAND.value, C.value, tier),
    tier,
    quality: true,
    durability: at(OFF_HAND.durability, C.durability, tier),
    affixSlots: 2,
    equip: {
      slot: 'off',
      defense: at({ 1: Math.ceil(d / 2), 2: d }, C.defense, tier),
      mods: offHandMods(kind, tier),
      doll: { offHand: kind },
    },
  });
};

type Ing = readonly [item: string, qty?: number];
type Line = readonly [name: string, ing: readonly Ing[]];

/** Each kind's bench, and its line from tier 1 to tier 8: a name and what it is made of. */
const LINES: Readonly<
  Record<OffHandKind, { craft: RecipeDef['craft']; station: string; line: readonly Line[] }>
> = {
  orb: {
    craft: 'tinkering',
    station: 'fixture.tinker_bench',
    line: [
      ['spark', [['spark_dust', 2], ['clay']]],
      ['quartz', [['quartz', 2], ['iron_ingot']]],
      ['pearl', [['pearl'], ['sea_glass']]],
      ['garnet', [['garnet'], ['deepiron_ingot']]],
      ['amber', [['amber'], ['jet']]],
      ['moonstone', [['moonstone'], ['horn_glue']]],
      ['sunstone', [['sunstone'], ['glass_resin']]],
      ['sapphire', [['star_sapphire'], ['silver_sap']]],
    ],
  },
  tome: {
    craft: 'tailoring',
    station: 'fixture.loom',
    line: [
      ['linen', [['linen_cloth'], ['leather_strip']]],
      ['silk', [['silk_cloth'], ['leather']]],
      ['sailcloth', [['sail_canvas'], ['sharkskin_leather']]],
      ['heat', [['heat_cloth'], ['heavy_leather']]],
      ['waxed', [['waxed_cloth'], ['eelskin_leather']]],
      ['snowfelt', [['snowfelt'], ['rime_leather']]],
      ['sunweave', [['sunweave'], ['viper_leather']]],
      ['skycloth', [['skycloth'], ['storm_leather']]],
    ],
  },
  sideblade: {
    craft: 'smithing',
    station: 'fixture.anvil',
    line: [
      ['copper', [['copper_ingot'], ['leather_strip']]],
      ['iron', [['iron_ingot'], ['leather_strip']]],
      ['cobalt', [['cobalt_ingot'], ['sharkskin_leather']]],
      ['deepiron', [['deepiron_ingot'], ['heavy_leather']]],
      ['bog_iron', [['bog_iron_ingot'], ['eelskin_leather']]],
      ['froststeel', [['froststeel_ingot'], ['rime_leather']]],
      ['star_iron', [['star_iron_ingot'], ['viper_leather']]],
      ['skysteel', [['skysteel_ingot'], ['storm_leather']]],
    ],
  },
  quiver: {
    craft: 'tailoring',
    station: 'fixture.loom',
    line: [
      ['strap', [['leather_strip', 2], ['thread_spool']]],
      ['leather', [['leather', 2], ['rope']]],
      ['sharkskin', [['sharkskin_leather', 2], ['rope']]],
      ['heavy', [['heavy_leather', 2], ['rope']]],
      ['eelskin', [['eelskin_leather', 2], ['reed_cord']]],
      ['rime', [['rime_leather', 2], ['ice_rope']]],
      ['viper', [['viper_leather', 2], ['sinew_cord']]],
      ['storm', [['storm_leather', 2], ['cloudflax']]],
    ],
  },
  bracer: {
    craft: 'tinkering',
    station: 'fixture.tinker_bench',
    line: [
      ['copper', [['copper_ingot'], ['leather_strip']]],
      ['iron', [['iron_ingot'], ['leather']]],
      ['cobalt', [['cobalt_ingot'], ['sharkskin_leather']]],
      ['deepiron', [['deepiron_ingot'], ['heavy_leather']]],
      ['bog_iron', [['bog_iron_ingot'], ['eelskin_leather']]],
      ['froststeel', [['froststeel_ingot'], ['rime_leather']]],
      ['star_iron', [['star_iron_ingot'], ['viper_leather']]],
      ['skysteel', [['skysteel_ingot'], ['storm_leather']]],
    ],
  },
};

const KINDS = Object.keys(LINES) as OffHandKind[];

export const OFF_HAND_ITEMS: readonly ItemDef[] = KINDS.flatMap((k) =>
  LINES[k].line.map(([name], i) => make(k, name, (i + 1) as OffHandTier)),
);

/** The first of each kind is known from the start. The rest are found by experiment, as other gear is. */
export const OFF_HAND_RECIPES: readonly RecipeDef[] = KINDS.flatMap((k) =>
  LINES[k].line.map(([name, ing], i): RecipeDef => ({
    id: `recipe.${k}_${name}`,
    craft: LINES[k].craft,
    tier: i + 1,
    station: LINES[k].station,
    ingredients: ing.map(([m, n]) => ({ item: `item.${m}`, qty: n ?? 1 })),
    result: `item.${k}_${name}`,
    qty: 1,
    learn: i === 0 ? 'start' : 'experiment',
  })),
);
