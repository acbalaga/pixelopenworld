import {
  ACCESSORIES as A,
  NEW_ACCESSORY_KINDS,
  type AccessoryKind,
  type AccessoryTier,
  type NewAccessoryKind,
} from '../balance/accessories';
import { ITEMS_BALANCE } from '../balance/items';
import type { Mod } from './affixes';
import { charmMods } from './casterMods';
import { item } from './define';
import type { ItemDef, RecipeDef } from './types';

/**
 * Accessories for every build (POW-M12-20, owner 2027-01-01). Ten kinds, two worn at once, all made at
 * the tinker bench. Seven kinds are new here: the metal of the tier sets how strong a piece is, and the
 * one thing that goes with it sets its kind, so whoever finds one can guess the next. What each does is
 * in `balance/accessories.ts`.
 */
const C = ITEMS_BALANCE.gearCurve;
const TINK = 'fixture.tinker_bench';

/** What a kind does for its wearer, at a tier. */
export function accessoryMods(kind: AccessoryKind, t: AccessoryTier): readonly Mod[] {
  switch (kind) {
    case 'ring':
      return [{ stat: 'critPct', add: A.ring.critPct[t] }];
    case 'belt':
      return [{ stat: 'hpMax', add: A.belt.hpMax[t] }];
    case 'charm':
      return charmMods(t);
    case 'clasp':
      return [{ stat: 'blockStaPct', pct: A.clasp.blockStaPct[t] }];
    case 'feather':
      return [{ stat: 'dodgeHp', add: A.feather.dodgeHp[t] }];
    case 'thorn':
      return [{ stat: 'dotPct', pct: A.thorn.dotPct[t] }];
    case 'bell':
      return [
        { stat: 'songTicksPct', pct: A.bell.songTicksPct[t] },
        { stat: 'healPct', pct: A.bell.healPct[t] },
      ];
    case 'whistle':
      return [{ stat: 'companionPct', pct: A.whistle.companionPct[t] }];
    case 'veil':
      return [{ stat: 'noticedPct', pct: A.veil.noticedPct[t] }];
    case 'loupe':
      return [
        { stat: 'sweetWindowTicks', add: A.loupe.sweetWindowTicks[t] },
        { stat: 'fineScore', add: A.loupe.fineScore[t] },
      ];
  }
}

/** A tier 1 or 2 number, or the tier 2 one moved along a curve. */
const at = (
  two: Readonly<Record<1 | 2, number>>,
  curve: Readonly<Record<number, number>>,
  t: AccessoryTier,
): number => (t <= 2 ? two[t as 1 | 2] : Math.round((two[2] * (curve[t] ?? 100)) / 100));

/** The metal of each tier, from 1 to 8. */
const METALS = [
  'copper',
  'iron',
  'cobalt',
  'deepiron',
  'bog_iron',
  'froststeel',
  'star_iron',
  'skysteel',
] as const;

/** What goes with the metal: the one thing that tells a kind from the others. */
const WITH: Readonly<Record<NewAccessoryKind, string>> = {
  clasp: 'item.hide_rough',
  feather: 'item.duck_feather',
  thorn: 'item.nightshade',
  bell: 'item.clay',
  whistle: 'item.oak_plank',
  veil: 'item.linen_cloth',
  loupe: 'item.quartz',
};

interface Row {
  kind: NewAccessoryKind;
  metal: string;
  tier: AccessoryTier;
}

/** Tier 8's feather is the Feather Boots, which are older than the kind. */
const ROWS: readonly Row[] = NEW_ACCESSORY_KINDS.flatMap((kind) =>
  METALS.map((metal, i): Row => ({ kind, metal, tier: (i + 1) as AccessoryTier })).filter(
    (r) => !(r.kind === 'feather' && r.tier === 8),
  ),
);

export const ACCESSORY_ITEMS: readonly ItemDef[] = ROWS.map(({ kind, metal, tier }) =>
  item(`item.${kind}_${metal}`, 'armor', {
    value: at(A.value, C.value, tier),
    tier,
    quality: true,
    durability: at(A.durability, C.durability, tier),
    affixSlots: 1,
    equip: {
      slot: 'accessory',
      kind,
      defense: at({ 1: A.defense, 2: A.defense }, C.defense, tier),
      mods: accessoryMods(kind, tier),
    },
  }),
);

const recipe = (
  result: string,
  tier: number,
  ingredients: readonly (readonly [item: string, qty?: number])[],
): RecipeDef => ({
  id: `recipe.${result.replace(/^item\./, '')}`,
  craft: 'tinkering',
  tier,
  station: TINK,
  ingredients: ingredients.map(([i, n]) => ({ item: i, qty: n ?? 1 })),
  result,
  qty: 1,
  learn: 'experiment',
});

export const ACCESSORY_RECIPES: readonly RecipeDef[] = [
  ...ROWS.map(({ kind, metal, tier }) =>
    recipe(`item.${kind}_${metal}`, tier, [[`item.${metal}_ingot`], [WITH[kind]]]),
  ),
  // The first rings, charms and belt had no recipe at all.
  recipe('item.ring_copper', 1, [['item.copper_ingot'], ['item.river_pebble']]),
  recipe('item.ring_silver', 2, [['item.iron_ingot'], ['item.river_pebble'], ['item.quartz']]),
  recipe('item.amulet_bone', 1, [['item.bone_shard', 2], ['item.thread_spool']]),
  recipe('item.charm_sun', 2, [['item.essence_ember'], ['item.sunwort'], ['item.quartz']]),
  recipe('item.belt_leather', 1, [['item.leather_strip', 2], ['item.thread_spool']]),
];
