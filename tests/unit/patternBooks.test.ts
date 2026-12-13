import { describe, expect, it } from 'vitest';
import { SHOP_BALANCE } from '../../src/content/balance/shop';
import { SHOPS } from '../../src/content/dialogue';
import { ITEMS } from '../../src/content/items';
import { PATTERN_BOOKS } from '../../src/content/items/furniture';
import { RECIPES } from '../../src/content/items/recipes';
import { taughtBy } from '../../src/content/items/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give, readScroll } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';

/** Pell's pattern books (POW-M6-30). */
const books = Object.entries(PATTERN_BOOKS);

function bagged(item: string): { s: ReturnType<typeof createDemoState>; me: number; slot: number } {
  const s = createDemoState(7, 0, 'slice');
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  give(s, me, item, 1, 'start');
  const inv = s.entities.comps.inventory[me]!;
  return { s, me, slot: inv.slots.findIndex((x) => x?.item === item) };
}

describe("Pell's pattern books", () => {
  it("are on Pell's shelf, one copy each, priced from the shop balance", () => {
    const stock = SHOPS['shop.pell']!.stock;
    for (const [who, b] of books) {
      expect(stock.find((x) => x.item === b.item)?.max, who).toBe(1);
      expect(ITEMS[b.item]!.value).toBe(
        SHOP_BALANCE.patternBookValue[who as keyof typeof SHOP_BALANCE.patternBookValue],
      );
    }
  });

  it('each teaches two household recipes of its own station, and the sets do not overlap', () => {
    const taught = books.map(([, b]) => taughtBy(ITEMS[b.item]));
    for (const t of taught) expect(t).toHaveLength(2);
    expect(new Set(taught.flat()).size).toBe(4);
    for (const id of taught[0]!) expect(RECIPES[id]!.station).toBe('fixture.workbench');
    for (const id of taught[1]!) expect(RECIPES[id]!.station).toBe('fixture.loom');
    // Four of the eight household recipes stay experiment-only.
    // (The 48 pieces POW-M6-13 added are not taught by these books.)
    const first = [
      'straw_bed',
      'small_chest',
      'stool',
      'small_table',
      'lantern',
      'wardrobe',
      'rug_red',
      'rug_blue',
    ];
    const household = Object.values(RECIPES).filter((r) =>
      first.some((id) => r.id === `recipe.furn_${id}`),
    );
    expect(household).toHaveLength(8);
  });

  it('reading a book teaches exactly its two recipes, once', () => {
    for (const [who, b] of books) {
      const { s, me, slot } = bagged(b.item);
      const before = new Set(s.entities.comps.inventory[me]!.recipes);
      expect(readScroll(s, me, slot), who).toBe(true);
      const after = new Set(s.entities.comps.inventory[me]!.recipes);
      const fresh = [...after].filter((r) => !before.has(r)).sort();
      expect(fresh).toEqual([...b.teaches].sort());
      // The book is used up, so a second copy teaches nothing and is kept.
      give(s, me, b.item, 1, 'start');
      const again = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === b.item);
      expect(readScroll(s, me, again), `${who} again`).toBe(false);
      expect(s.entities.comps.inventory[me]!.slots[again]?.item).toBe(b.item);
    }
  });
});
