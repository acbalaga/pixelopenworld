import type { RecipeDef } from './types';

/**
 * Who sells the recipes of each craft (POW-M9-23, owner decision of 2026-12-26: recipes "cost from
 * NPCs across the world"). One person for each tier, 1 to 8, in the land of that tier, whose work it
 * is. Everything not known from the start and not taught for free by a cook is theirs to sell.
 */
export const RECIPE_SELLERS: Readonly<Record<RecipeDef['craft'], readonly string[]>> = {
  smithing: ['smith', 'edwy', 'iona', 'brannoc', 'gil', 'astrid', 'leda', 'maud'],
  woodworking: ['carpenter', 'pim', 'dunstan', 'fen', 'tam', 'jonas', 'joss', 'ambrose'],
  tailoring: ['outfitter', 'wynn', 'perrin', 'lark', 'petra', 'dorte', 'sabeth', 'winifred'],
  alchemy: ['herbalist', 'liss', 'vell', 'sabine', 'silas', 'signe', 'amara', 'hester'],
  tinkering: ['tinker', 'fidget', 'tibbet', 'ada', 'tam', 'jonas', 'haddon', 'roswell'],
  enchanting: ['scholar', 'ondine', 'juno', 'vintor', 'morwen', 'ursel', 'senna', 'hester'],
  cooking: ['cook', 'tansy', 'dagny', 'hogg', 'ivo', 'magnus', 'marlo', 'aldous'],
};

/** Sold a land or two before their tier: a Trial or a request there asks for the thing. */
const SOLD_EARLY: Readonly<Record<string, string>> = {
  'recipe.hearty_stew': 'cook',
  'recipe.bakers_loaf': 'cook',
  'recipe.fish_baked': 'cook',
  'recipe.lantern': 'tinker',
  'recipe.sword_iron': 'smith',
  'recipe.bow_larch': 'pim',
  'recipe.miners_stew': 'dagny',
  'recipe.robe_heat': 'perrin',
  'recipe.potion_health_xl': 'vell',
};

/** True if coin buys the recipe: not one a new character has, nor one a person teaches for nothing. */
export const forSale = (r: RecipeDef): boolean => r.learn !== 'start' && r.learn !== 'teach';

/** The person who sells a recipe, or null for one that is never sold. */
export const sellerOf = (r: RecipeDef): string | null =>
  forSale(r) ? `npc.${SOLD_EARLY[r.id] ?? RECIPE_SELLERS[r.craft][Math.max(1, r.tier) - 1]}` : null;
