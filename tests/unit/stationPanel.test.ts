import { describe, expect, it } from 'vitest';
import { CRAFTING as C } from '../../src/content/balance/crafting';
import { ITEMS } from '../../src/content/items';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { UI_STRINGS as S } from '../../src/content/strings/ui';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give, learnRecipe } from '../../src/sim/items';
import { createDemoState, type SimState } from '../../src/sim/state';
import {
  RECIPE_KINDS,
  bestOdds,
  enchantPieces,
  handWords,
  kindOf,
  madeLine,
  missingLine,
  percents,
  recipeRows,
  tryOf,
} from '../../src/ui/menu/stationModel';

const ANVIL = 'fixture.anvil';
function start(): { s: SimState; me: number; give: (i: string, n: number) => void } {
  const s = createDemoState(7, 0, 'slice');
  const at = feetAt(20, 20);
  const me = createAvatar(s, at.x, at.y);
  return { s, me, give: (i, n) => give(s, me, i, n, 'start') };
}

describe("the crafting station's list (POW-M9-12)", () => {
  it('puts what can be made first, best tier first, and counts how many', () => {
    const { s, me, give } = start();
    learnRecipe(s, me, 'recipe.sword_iron');
    give('item.copper_ore', 7);
    give('item.coal', 9);
    const rows = recipeRows(s, me, ANVIL);
    expect(rows[0]!.recipe.id).toBe('recipe.copper_ingot');
    expect(rows[0]!.can).toBe(3);
    const ready = rows.map((r) => r.can > 0);
    expect(ready).toEqual([...ready].sort((a, b) => Number(b) - Number(a)));
    const short = rows.find((r) => r.recipe.id === 'recipe.sword_iron')!;
    expect(short.can).toBe(0);
    expect(missingLine(short.needs)).toBe('2 Iron Ingot, 1 Oak Plank');
    // Every recipe is open (POW-M9-23), and never more than one run holds.
    expect(rows.length).toBeGreaterThan(s.entities.comps.inventory[me]!.recipes.length);
    give('item.copper_ore', 90);
    give('item.coal', 90);
    expect(recipeRows(s, me, ANVIL)[0]!.can).toBe(C.batch.max);
  });
  it('shows one kind, or only what can be made now, in three orders', () => {
    const { s, me, give } = start();
    for (const r of Object.values(RECIPES)) if (r.station === ANVIL) learnRecipe(s, me, r.id);
    give('item.copper_ore', 2);
    give('item.coal', 1);
    const weapons = recipeRows(s, me, ANVIL, { show: 'weapon' });
    expect(weapons.length).toBeGreaterThan(10);
    expect(weapons.every((r) => ITEMS[r.recipe.result]!.category === 'weapon')).toBe(true);
    expect(recipeRows(s, me, ANVIL, { show: 'ready' }).map((r) => r.recipe.id)).toEqual([
      'recipe.copper_ingot',
    ]);
    // What only another forge makes is last in every order.
    const here = (sort: 'name' | 'tier') =>
      recipeRows(s, me, ANVIL, { sort }).filter((r) => r.far === null);
    const names = here('name').map((r) => r.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const tiers = here('tier').map((r) => r.recipe.tier);
    expect(tiers).toEqual([...tiers].sort((a, b) => b - a));
  });
  it('every recipe of the game has a kind, and every kind a name', () => {
    const seen = new Set(Object.values(RECIPES).map(kindOf));
    for (const k of seen) expect(RECIPE_KINDS).toContain(k);
    for (const k of RECIPE_KINDS) expect(S.craft.shows[k], k).toBeTruthy();
  });
  it('a try names what it makes', () => {
    const units = expand(RECIPES['recipe.sword_iron']!.ingredients);
    expect(tryOf(ANVIL, units)?.id).toBe('recipe.sword_iron');
    expect(tryOf(ANVIL, [])).toBeNull();
  });
  it('a rune offers the gear that takes it, and nothing else', () => {
    const { s, me, give } = start();
    const r = RECIPES['recipe.enchant_power_1']!;
    expect(enchantPieces(s, me, r)).toEqual([]);
    give('item.sword_bronze', 1);
    give('item.cap_wool', 1);
    give('item.coal', 1);
    expect(enchantPieces(s, me, r)).toEqual(['item.sword_bronze']);
    const inv = s.entities.comps.inventory[me]!;
    const sword = inv.slots.find((x) => x?.item === 'item.sword_bronze')!;
    // Full: a rune of another line has no room, and the same one can still come out better.
    sword.affixes = ['affix.crit_1'];
    expect(enchantPieces(s, me, r)).toEqual([]);
    sword.affixes = ['affix.power_1'];
    expect(enchantPieces(s, me, r)).toEqual(['item.sword_bronze']);
    sword.affixes = ['affix.power_1~3'];
    expect(enchantPieces(s, me, r)).toEqual([]);
  });
  it('the odds add up, and a thing with no quality has none', () => {
    const { s, me } = start();
    const r = RECIPES['recipe.copper_ingot']!;
    const odds = percents(bestOdds(s, me, r, expand(r.ingredients))!);
    expect(odds.reduce((a, b) => a + b, 0)).toBe(100);
    expect(percents([1 / 3, 1 / 3, 1 / 3, 0])).toEqual([34, 33, 33, 0]);
    const plain = RECIPES['recipe.arrow_t0']!;
    expect(bestOdds(s, me, plain, expand(plain.ingredients))).toBeNull();
  });
  it('tells a run by quality, best first, and a step by how the hand did', () => {
    expect(madeLine([4, 5, 1, 0])).toBe('1 Superior ++, 5 Fine +, 4 Common');
    expect(madeLine([0, 6, 0, 0])).toBe('Fine +');
    expect([30, 20, 5, 0].map(handWords)).toEqual([
      S.craft.hands.perfect,
      S.craft.hands.steady,
      S.craft.hands.shaky,
      S.craft.hands.none,
    ]);
  });
});
