import { CONSUMABLES56 as B } from '../balance/consumables56';
import { ITEMS_BALANCE } from '../balance/items';
import { item, T } from './define';
import { make } from './gearKit';
import type { ItemDef, RecipeDef } from './types';

/**
 * Tier 5 and 6 consumables (design/15 section 4, POW-M9-10A): potions on the rules potions have,
 * and two new kinds. An elixir changes one number for a few minutes, one elixir at a time, beside
 * whatever meal is running. A bomb is thrown at the nearest foe ahead and does one thing where it
 * lands (`sim/gadgets.ts`).
 */
const potion = (id: string, value: number, tier: 5 | 6, food: ItemDef['food']): ItemDef =>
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
  tier: 5 | 6,
  mods: NonNullable<ItemDef['elixir']>['mods'],
): ItemDef => ({
  ...potion(id, value, tier, { hp: 0, sta: 0, foc: 0 }),
  elixir: { ticks: B.elixirTicks, mods },
});

const bomb = (
  id: string,
  value: number,
  tier: 5 | 6,
  kind: NonNullable<ItemDef['bomb']>,
): ItemDef =>
  item(id, 'consumable', {
    value,
    tier,
    stack: ITEMS_BALANCE.potionStack,
    gadget: 'bomb',
    bomb: kind,
  });

export const TIER56_CONSUMABLES: readonly ItemDef[] = [
  // Potions, tier 5.
  potion('item.potion_health_5', 270, 5, { hp: 240, sta: 0, foc: 0 }),
  potion('item.potion_stamina_5', 285, 5, {
    hp: 0,
    sta: 1500,
    foc: 0,
    fed: { ticks: 3 * T, hpMax: 0, staMax: 250, focMax: 0 },
  }),
  potion('item.potion_focus_5', 285, 5, {
    hp: 0,
    sta: 0,
    foc: 1500,
    fed: { ticks: 3 * T, hpMax: 0, staMax: 0, focMax: 250 },
  }),
  potion('item.potion_ward_5', 250, 5, {
    hp: 40,
    sta: 0,
    foc: 0,
    fed: { ticks: 4 * T, hpMax: 110, staMax: 0, focMax: 0 },
  }),
  potion('item.potion_clarity_5', 250, 5, {
    hp: 0,
    sta: 0,
    foc: 700,
    fed: { ticks: 4 * T, hpMax: 0, staMax: 0, focMax: 450 },
  }),
  {
    ...potion('item.antidote_5', 130, 5, { hp: 60, sta: 0, foc: 0 }),
    status: { clear: ['poisoned', 'bleeding'] },
  },
  // Potions, tier 6.
  potion('item.potion_health_6', 400, 6, { hp: 310, sta: 0, foc: 0 }),
  potion('item.potion_stamina_6', 420, 6, {
    hp: 0,
    sta: 2000,
    foc: 0,
    fed: { ticks: 4 * T, hpMax: 0, staMax: 300, focMax: 0 },
  }),
  potion('item.potion_focus_6', 420, 6, {
    hp: 0,
    sta: 0,
    foc: 2000,
    fed: { ticks: 4 * T, hpMax: 0, staMax: 0, focMax: 300 },
  }),
  potion('item.potion_ward_6', 370, 6, {
    hp: 50,
    sta: 0,
    foc: 0,
    fed: { ticks: 5 * T, hpMax: 145, staMax: 0, focMax: 0 },
  }),
  potion('item.potion_vigor_6', 460, 6, {
    hp: 160,
    sta: 1000,
    foc: 700,
    fed: { ticks: 5 * T, hpMax: 60, staMax: 250, focMax: 200 },
  }),
  {
    ...potion('item.warming_tonic', 170, 6, { hp: 60, sta: 200, foc: 0 }),
    status: { clear: ['chilled', 'wet'], apply: { status: 'warded', ticks: 600 } },
  },
  // Elixirs.
  elixir('item.elixir_stillwater', 220, 5, [{ stat: 'focRegen', pct: B.focRegenPct }]),
  elixir('item.elixir_breath', 220, 5, [{ stat: 'swimDrainPct', pct: B.swimDrainPct }]),
  elixir('item.elixir_quiet', 220, 5, [{ stat: 'noticedPct', pct: B.noticedPct }]),
  elixir('item.elixir_steady', 330, 6, [{ stat: 'sweetWindowTicks', add: B.sweetTicks }]),
  {
    ...elixir('item.elixir_cold', 330, 6, [{ stat: 'chillProof', add: 1 }]),
    status: { clear: ['chilled'] },
  },
  // Bombs.
  bomb('item.flask_fire', 60, 5, 'fire'),
  bomb('item.flask_smoke', 50, 5, 'smoke'),
  bomb('item.flask_frost', 85, 6, 'frost'),
  bomb('item.flask_flash', 85, 6, 'flash'),
  // What calms Gulper (POW-M9-02).
  item('item.candlefly_jar', 'misc', { value: 96, tier: 5, bag: 'other', stack: 10 }),
  // What calms Underwhite (POW-M9-04).
  item('item.frozen_fish', 'misc', { value: 60, tier: 6, bag: 'other', stack: 10 }),
  // Poured into fouled water, for the Mire's dungeons and quests (POW-M9-02).
  item('item.pool_cleanser', 'misc', { value: 90, tier: 5, bag: 'tools', gadget: 'cleanse' }),
];

const ALCH = 'fixture.alchemy_table';
const at = (result: string, tier: 5 | 6, ing: Parameters<typeof make>[4], qty = 1): RecipeDef =>
  make('alchemy', ALCH, tier, result, ing, 'experiment', qty);

const DEW = ['item.dew_vial'] as const;

/**
 * At the alchemy table, found by experiment. The tier 5 elixirs and bombs are made from what the
 * first four regions already give, so they can be made before Sunken Mire opens. The rest wait for
 * the new regions' materials.
 */
export const TIER56_CONSUMABLE_RECIPES: readonly RecipeDef[] = [
  at('item.potion_health_5', 5, [['item.saffron'], ['item.bog_cotton'], DEW]),
  at('item.potion_stamina_5', 5, [['item.honeygrape'], ['item.peat_brick'], DEW]),
  at('item.potion_focus_5', 5, [['item.artichoke'], ['item.jet'], DEW]),
  at('item.potion_ward_5', 5, [['item.bog_iron_ore'], ['item.amber'], DEW]),
  at('item.potion_clarity_5', 5, [['item.woad_leaf'], ['item.jet'], DEW]),
  at('item.antidote_5', 5, [['item.garlic'], ['item.bog_cotton'], DEW]),
  at('item.potion_health_6', 6, [['item.saffron'], ['item.snow_wool'], DEW]),
  at('item.potion_stamina_6', 6, [['item.honeygrape'], ['item.blue_coal'], DEW]),
  at('item.potion_focus_6', 6, [['item.artichoke'], ['item.blue_topaz'], DEW]),
  at('item.potion_ward_6', 6, [['item.rime_ore'], ['item.moonstone'], DEW]),
  at('item.potion_vigor_6', 6, [['item.saffron'], ['item.melon'], ['item.blue_topaz']]),
  at('item.warming_tonic', 6, [['item.frostroot'], ['item.blue_coal'], DEW]),
  at('item.elixir_stillwater', 5, [['item.saffron'], ['item.frostroot'], DEW]),
  at('item.elixir_breath', 5, [['item.kale'], ['item.pearl'], DEW]),
  at('item.elixir_quiet', 5, [['item.woad_leaf'], ['item.moss_tuft'], DEW]),
  at('item.elixir_steady', 6, [['item.artichoke'], ['item.horn_glue'], DEW]),
  at('item.elixir_cold', 6, [['item.kale'], ['item.rime_ore'], DEW]),
  at('item.flask_fire', 5, [['item.ember_coal'], ['item.pitch'], ['item.sea_glass']], 3),
  at('item.flask_smoke', 5, [['item.moss_tuft'], ['item.pitch'], ['item.sea_glass']], 3),
  at('item.flask_frost', 6, [['item.rime_ore'], ['item.salt'], ['item.sea_glass']], 3),
  at('item.flask_flash', 6, [['item.blue_coal'], ['item.salt'], ['item.sea_glass']], 3),
  at('item.pool_cleanser', 5, [['item.bog_cotton'], ['item.salt'], ['item.clay']]),
];
