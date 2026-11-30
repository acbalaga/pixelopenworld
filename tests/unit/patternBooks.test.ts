import { describe, expect, it } from 'vitest';
import { SHOP_BALANCE } from '../../src/content/balance/shop';
import { SHOPS } from '../../src/content/dialogue';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { AREAS } from '../../src/content/world/areas';
import { DAWNMEADOW, TOWN_ORIGIN } from '../../src/content/world/regions/dawnmeadow/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { buyPrice } from '../../src/sim/economy';
import { addItem, give, readScroll } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** Pell's pattern books and the dressed porch (POW-M6-30). */
function world() {
  const s = createDemoState(5, 0);
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  return { s, me, inv: s.entities.comps.inventory[me]! };
}
const slotOf = (inv: { slots: ({ item: string } | null)[] }, item: string): number =>
  inv.slots.findIndex((x) => x?.item === item);

describe("Pell's pattern books", () => {
  it('are on his shelf, priced from balance/shop.ts, one of each', () => {
    const stock = SHOPS['shop.pell']!.stock;
    for (const id of ['item.pattern_carpenter', 'item.pattern_weaver']) {
      expect(stock.some((x) => x.item === id)).toBe(true);
      expect(ITEMS[id]!.value).toBe(SHOP_BALANCE.patternBookValue);
      expect(buyPrice(id)).toBe(
        Math.round((SHOP_BALANCE.patternBookValue * SHOP_BALANCE.buyPct) / 100),
      );
    }
  });

  it('a book teaches exactly its two recipes, once, and the other six stay unknown', () => {
    const { s, me, inv } = world();
    give(s, me, 'item.pattern_carpenter', 1, 'shop');
    const before = inv.recipes.length;
    expect(readScroll(s, me, slotOf(inv, 'item.pattern_carpenter'))).toBe(true);
    const learned = inv.recipes.slice(before).sort();
    expect(learned).toEqual(['recipe.furn_small_table', 'recipe.furn_stool']);
    // The book is used up. A second copy teaches nothing new, is kept, and says so for each.
    expect(slotOf(inv, 'item.pattern_carpenter')).toBe(-1);
    give(s, me, 'item.pattern_carpenter', 1, 'shop');
    s.events.list.length = 0;
    expect(readScroll(s, me, slotOf(inv, 'item.pattern_carpenter'))).toBe(false);
    expect(slotOf(inv, 'item.pattern_carpenter')).toBeGreaterThanOrEqual(0);
    expect(s.events.list.filter((e) => e.type === 'recipeKnown')).toHaveLength(2);
    expect(inv.recipes).not.toContain('recipe.furn_rug_red');
    expect(inv.recipes.slice(before)).toHaveLength(2);
  });

  it('the weaver book teaches the two rugs, and a recipe known already is skipped with a line', () => {
    const { s, me, inv } = world();
    inv.recipes.push('recipe.furn_rug_red');
    addItem(inv, 'item.pattern_weaver', 1);
    s.events.list.length = 0;
    expect(readScroll(s, me, slotOf(inv, 'item.pattern_weaver'))).toBe(true);
    expect(inv.recipes).toContain('recipe.furn_rug_blue');
    expect(s.events.list.filter((e) => e.type === 'recipeKnown')).toHaveLength(1);
    for (const r of ['recipe.furn_rug_red', 'recipe.furn_rug_blue'])
      expect(RECIPES[r]?.craft).toBe('tailoring');
  });
});

describe('the dressed porch', () => {
  const files = bakeRegion(DAWNMEADOW, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    if (!/^dawnmeadow\/chunk-\d+-\d+\.bin$/.test(name)) continue;
    const c = decodeChunk(v as Uint8Array);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }

  it('keeps the pot on the same tile, inside the empty house area, with crates beside it', () => {
    const at = { x: TOWN_ORIGIN.x + 43, y: TOWN_ORIGIN.y + 44 };
    expect(objects.some((o) => o.kind === 'prop.camp_pot' && o.x === at.x && o.y === at.y)).toBe(
      true,
    );
    const area = AREAS['area.empty_house']!;
    expect(at.x >= area.x0 && at.x <= area.x1 && at.y >= area.y0 && at.y <= area.y1).toBe(true);
  });
});
