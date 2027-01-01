import { describe, expect, it } from 'vitest';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { RECIPE_SELLERS, forSale, sellerOf } from '../../src/content/items/recipeSellers';
import { STATIONS } from '../../src/content/items/stations';
import { INDEX_REGIONS, indexed } from '../../src/content/regionIndex';
import { findDialogue, findPerson, requestTable } from '../../src/content/registry';
import { TRIALS } from '../../src/content/skills';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { validateCommand } from '../../src/sim/kernel/commands';
import { buyRecipe, recipePrice, soldBy } from '../../src/sim/recipeShop';
import { knowsRecipe } from '../../src/sim/recipesKnown';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { recipesToBuy } from '../../src/ui/menu/lessonModel';
import { recipeRows, soldOf } from '../../src/ui/menu/stationModel';

/** Recipes cost coin, from people across the world (POW-M9-23, owner decision of 2026-12-26). */
const ALL = Object.values(RECIPES);
const LANDS = [
  'dawnmeadow',
  'whisperwood',
  'saltreach',
  'ironvale',
  'sunken_mire',
  'frostspine',
  'glass_desert',
  'crown',
];
function start(): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  const p = feetAt(20, 20);
  return { s, me: createAvatar(s, p.x, p.y) };
}

describe('who sells recipes', () => {
  it('is one person a craft in each land, and each can be talked to', () => {
    for (const [craft, npcs] of Object.entries(RECIPE_SELLERS)) {
      expect(npcs, craft).toHaveLength(8);
      npcs.forEach((n, i) => {
        const id = `npc.${n}`;
        expect(indexed('npc', id)?.region, `${craft} ${id}`).toBe(LANDS[i]);
        expect(findPerson(id), id).toBeTruthy();
        expect(findDialogue(id), id).toBeTruthy();
      });
    }
  });

  it('leaves no recipe out: a new character has it, a cook teaches it, or it is sold by the land of its tier', () => {
    for (const r of ALL) {
      const npc = sellerOf(r);
      if (!npc) {
        expect(['start', 'teach'], r.id).toContain(r.learn);
        continue;
      }
      const land = INDEX_REGIONS.find((x) => x.id === indexed('npc', npc)!.region)!;
      expect(land.tier, r.id).toBeLessThanOrEqual(Math.max(1, r.tier));
      expect(soldBy(npc), r.id).toContain(r);
    }
  });

  it('has what a Trial or a request asks for in its giver’s land or an earlier one', () => {
    const tierOf = (npc: string): number =>
      INDEX_REGIONS.find((x) => x.id === indexed('npc', npc)?.region)?.tier ?? 0;
    const asks = [...Object.values(requestTable()), ...Object.values(TRIALS)];
    let seen = 0;
    for (const a of asks) {
      const giver = typeof a.giver === 'string' ? a.giver : 'npc' in a.giver ? a.giver.npc : '';
      if (!giver.startsWith('npc.')) continue;
      const text = JSON.stringify(a);
      for (const [, id] of text.matchAll(/"recipe":"(recipe\.[a-z0-9_]+)"/g)) {
        const npc = RECIPES[id!] && sellerOf(RECIPES[id!]!);
        if (!npc) continue;
        seen++;
        // The last Trial of a craft asks for the best there is, wherever it is sold.
        if ('threshold' in a && a.threshold === 100) continue;
        expect(tierOf(npc), `${a.id} ${id}`).toBeLessThanOrEqual(tierOf(giver));
      }
    }
    expect(seen).toBeGreaterThan(20);
  });

  it('asks more for each tier, and less for a dish than for a blade', () => {
    const gear = ALL.filter((r) => r.enchant).sort((a, b) => a.tier - b.tier);
    for (let i = 1; i < gear.length; i++)
      if (gear[i]!.tier > gear[i - 1]!.tier)
        expect(recipePrice(gear[i]!)).toBeGreaterThan(recipePrice(gear[i - 1]!));
    const dish = ALL.find((r) => r.craft === 'cooking' && r.tier === 5)!;
    expect(recipePrice(dish)).toBeLessThan(recipePrice(gear.find((r) => r.tier === 5)!));
    for (const r of ALL) expect(recipePrice(r), r.id).toBeGreaterThan(0);
  });
});

describe('buying one', () => {
  const r = RECIPES['recipe.sword_steel']!;
  const npc = sellerOf(r)!;
  function rig() {
    const { s, me } = start();
    spawnNpc(s, npc, 20, 21);
    s.entities.comps.avatar[me]!.coin = recipePrice(r) + 5;
    return { s, me };
  }
  it('takes the coin once, and the recipe is known for good', () => {
    expect(validateCommand({ type: 'buyRecipe', npc, recipe: r.id }).ok).toBe(true);
    expect(validateCommand({ type: 'buyRecipe', npc, recipe: 'x' }).ok).toBe(false);
    const { s, me } = rig();
    expect(recipesToBuy(s, me, npc).map((o) => o.id)).toContain(r.id);
    const spent = s.ledger.coinSpent.recipe ?? 0;
    expect(buyRecipe(s, me, npc, r.id)).toBe(true);
    expect(s.entities.comps.avatar[me]!.coin).toBe(5);
    expect((s.ledger.coinSpent.recipe ?? 0) - spent).toBe(recipePrice(r));
    expect(knowsRecipe(s, me, r.id)).toBe(true);
    expect(buyRecipe(s, me, npc, r.id)).toBe(false);
    expect(recipesToBuy(s, me, npc).map((o) => o.id)).not.toContain(r.id);
  });
  it('is refused short of coin, away from the seller, or from the wrong one', () => {
    const { s, me } = rig();
    expect(buyRecipe(s, me, 'npc.cook', r.id)).toBe(false);
    s.entities.comps.avatar[me]!.coin = recipePrice(r) - 1;
    expect(buyRecipe(s, me, npc, r.id)).toBe(false);
    const away = start();
    away.s.entities.comps.avatar[away.me]!.coin = 9999;
    expect(buyRecipe(away.s, away.me, npc, r.id)).toBe(false);
  });
});

describe('a recipe not learned', () => {
  it('tells who sells it and one thing that goes in, and not the rest (POW-M12-15)', () => {
    const r = ALL.find((x) => forSale(x) && x.station === 'fixture.anvil' && x.tier === 1)!;
    const { s, me } = start();
    const row = recipeRows(s, me, 'fixture.anvil').find((x) => x.recipe.id === r.id)!;
    expect(row.sold?.why).toContain('Tobin in Dawnmeadow');
    expect(row.sold?.why).toContain(`${recipePrice(r)} coin`);
    expect(row.find).toEqual({
      first: r.ingredients[0]!.item,
      n: expand(r.ingredients).length,
      all: false,
    });
    expect(row.can).toBe(0);
    // A thing made before this version stays known, on the list or only in the ledger.
    s.ledger.crafts[r.id] = 1;
    expect(soldOf(s, me, r)).toBeNull();
    delete s.ledger.crafts[r.id];
    s.entities.comps.inventory[me]!.recipes.push(r.id);
    expect(soldOf(s, me, r)).toBeNull();
  });
  it('comes after what is known, and before what other lands make, in every list', () => {
    const { s, me } = start();
    s.region = 'dawnmeadow';
    for (const kind of Object.keys(STATIONS)) {
      const place = recipeRows(s, me, kind).map((x) => (x.far ? 2 : x.find ? 1 : 0));
      expect(place, kind).toEqual([...place].sort());
    }
  });
});
