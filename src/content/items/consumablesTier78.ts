import { CONSUMABLES78 as B } from '../balance/consumables78';
import { ITEMS_BALANCE } from '../balance/items';
import { item, T } from './define';
import { make } from './gearKit';
import type { ItemDef, RecipeDef } from './types';

/**
 * Tier 7 and 8 consumables (design/16 section 4, POW-M9-10B): potions on the rules potions have,
 * four elixirs and four bombs on the rules of `consumablesTier56.ts`.
 */
const potion = (id: string, value: number, tier: 7 | 8, food: ItemDef['food']): ItemDef =>
  item(id, 'consumable', {
    value,
    tier,
    quality: true,
    stack: ITEMS_BALANCE.potionStack,
    ...(food ? { food } : {}),
  });

const elixir = (
  id: string,
  value: number,
  tier: 7 | 8,
  mods: NonNullable<ItemDef['elixir']>['mods'],
): ItemDef => ({
  ...potion(id, value, tier, { hp: 0, sta: 0, foc: 0 }),
  elixir: { ticks: B.elixirTicks, mods },
});

const bomb = (
  id: string,
  value: number,
  tier: 7 | 8,
  kind: NonNullable<ItemDef['bomb']>,
): ItemDef =>
  item(id, 'consumable', {
    value,
    tier,
    stack: ITEMS_BALANCE.potionStack,
    gadget: 'bomb',
    bomb: kind,
  });

export const TIER78_CONSUMABLES: readonly ItemDef[] = [
  // What calms Overcast (POW-M9-08).
  item('item.fish_crate', 'misc', { value: 520, tier: 8, bag: 'other', stack: 5 }),
  // What calms Manyfold (POW-M9-06).
  item('item.water_bowl', 'misc', { value: 140, tier: 7, bag: 'other', stack: 10 }),
  // Potions, tier 7.
  potion('item.potion_health_7', 590, 7, { hp: 400, sta: 0, foc: 0 }),
  potion('item.potion_stamina_7', 620, 7, {
    hp: 0,
    sta: 2600,
    foc: 0,
    fed: { ticks: 4 * T, hpMax: 0, staMax: 350, focMax: 0 },
  }),
  potion('item.potion_focus_7', 620, 7, {
    hp: 0,
    sta: 0,
    foc: 2600,
    fed: { ticks: 4 * T, hpMax: 0, staMax: 0, focMax: 350 },
  }),
  potion('item.potion_ward_7', 545, 7, {
    hp: 60,
    sta: 0,
    foc: 0,
    fed: { ticks: 5 * T, hpMax: 185, staMax: 0, focMax: 0 },
  }),
  {
    ...potion('item.cooling_tonic', 250, 7, { hp: 60, sta: 200, foc: 0 }),
    status: { clear: ['burning', 'poisoned'], apply: { status: 'warded', ticks: 600 } },
  },
  // Potions, tier 8.
  potion('item.potion_health_8', 870, 8, { hp: 520, sta: 0, foc: 0 }),
  potion('item.potion_stamina_8', 910, 8, {
    hp: 0,
    sta: 3400,
    foc: 0,
    fed: { ticks: 5 * T, hpMax: 0, staMax: 400, focMax: 0 },
  }),
  potion('item.potion_focus_8', 910, 8, {
    hp: 0,
    sta: 0,
    foc: 3400,
    fed: { ticks: 5 * T, hpMax: 0, staMax: 0, focMax: 400 },
  }),
  potion('item.potion_ward_8', 800, 8, {
    hp: 70,
    sta: 0,
    foc: 0,
    fed: { ticks: 6 * T, hpMax: 235, staMax: 0, focMax: 0 },
  }),
  potion('item.potion_full_8', 1250, 8, {
    hp: 260,
    sta: 1700,
    foc: 1700,
    fed: { ticks: 6 * T, hpMax: 100, staMax: 300, focMax: 300 },
  }),
  // Elixirs.
  elixir('item.elixir_cool', 490, 7, [{ stat: 'heatFillPct', pct: B.heatFillPct }]),
  elixir('item.elixir_clear_eye', 490, 7, [{ stat: 'glint', add: 1 }]),
  elixir('item.elixir_light_foot', 720, 8, [{ stat: 'fallProof', add: 1 }]),
  elixir('item.elixir_sure_hand', 720, 8, [{ stat: 'sureCraft', add: 1 }]),
  // Bombs.
  bomb('item.flask_sand', 125, 7, 'sand'),
  bomb('item.flask_glass', 125, 7, 'glass'),
  bomb('item.flask_storm', 185, 8, 'storm'),
  bomb('item.flask_quiet', 185, 8, 'quiet'),
];

const ALCH = 'fixture.alchemy_table';
const at = (result: string, tier: 7 | 8, ing: Parameters<typeof make>[4], qty = 1): RecipeDef =>
  make('alchemy', ALCH, tier, result, ing, 'experiment', qty);

const DEW = ['item.dew_vial'] as const;

/**
 * At the alchemy table, found by experiment. Clear Eye, the Sand Flask and the Glass Flask are made
 * from what the first six regions give, so a good alchemist can have them before the Desert opens.
 */
export const TIER78_CONSUMABLE_RECIPES: readonly RecipeDef[] = [
  at('item.potion_health_7', 7, [['item.saffron'], ['item.dune_silk'], DEW]),
  at('item.potion_stamina_7', 7, [['item.honeygrape'], ['item.salt_coal'], DEW]),
  at('item.potion_focus_7', 7, [['item.artichoke'], ['item.lapis'], DEW]),
  at('item.potion_ward_7', 7, [['item.star_iron_ore'], ['item.sunstone'], DEW]),
  at('item.cooling_tonic', 7, [['item.frostberry'], ['item.glass_resin'], DEW]),
  at('item.potion_health_8', 8, [['item.saffron'], ['item.cloudflax'], DEW]),
  at('item.potion_stamina_8', 8, [['item.honeygrape'], ['item.white_coal'], DEW]),
  at('item.potion_focus_8', 8, [['item.artichoke'], ['item.star_sapphire'], DEW]),
  at('item.potion_ward_8', 8, [['item.skystone_ore'], ['item.diamond'], DEW]),
  at('item.potion_full_8', 8, [['item.saffron'], ['item.edelweiss'], ['item.star_sapphire']]),
  at('item.elixir_cool', 7, [['item.frostberry'], ['item.dune_silk'], DEW]),
  at('item.elixir_clear_eye', 7, [['item.moonwort'], ['item.edelweiss'], DEW]),
  at('item.elixir_light_foot', 8, [['item.duck_feather'], ['item.cloudflax'], DEW]),
  at('item.elixir_sure_hand', 8, [['item.edelweiss'], ['item.silver_sap'], DEW]),
  at('item.flask_sand', 7, [['item.salt', 2], ['item.jet'], ['item.sea_glass']], 3),
  at('item.flask_glass', 7, [['item.blue_topaz'], ['item.salt'], ['item.sea_glass', 2]], 3),
  at('item.flask_storm', 8, [['item.white_coal'], ['item.gold_wire'], ['item.sea_glass']], 3),
  at('item.flask_quiet', 8, [['item.cloudflax'], ['item.snowfelt'], ['item.sea_glass']], 3),
];
