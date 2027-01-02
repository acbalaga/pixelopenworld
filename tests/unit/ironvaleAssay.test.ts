import { describe, expect, it } from 'vitest';
import { ASSAY } from '../../src/content/balance/assay';
import { SHOP_BALANCE as B } from '../../src/content/balance/shop';
import { ITEMS } from '../../src/content/items';
import { findShop, shopTable } from '../../src/content/registry';
import { saleCeiling, TPS } from '../../src/save/integrity/bounds';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { assayPrice, purseRefill, sellPrice } from '../../src/sim/economy';
import { addItem } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { openSell, shopTakes } from '../../src/sim/trade';

/**
 * The Ironvale assay office (POW-M8-08 part C2): Marta grades ore and buys it by grade, above a
 * counter's price, from her one purse, and the coin goes to ledger entry `assay`.
 */
const ASSAY_SHOP = 'shop.marta_assay';

function rig() {
  const s = createDemoState(3, 0, 'slice');
  s.world = { solidAt: (tx: number, ty: number): number => (tx < 0 || ty < 0 ? 1 : 0) };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const marta = spawnNpc(s, 'npc.marta', 20, 19);
  const events: SimEvent[] = [];
  const tick = (...commands: Command[]): void => {
    stepWorld(s, me, { commands });
    events.push(...s.events.list);
  };
  tick();
  events.length = 0;
  return { s, me, marta, events, tick };
}

describe('the assay office', () => {
  it('is Marta’s second counter, buys only the listed ores and sells nothing', () => {
    const shop = findShop(ASSAY_SHOP);
    expect(shop?.assay).toBe(true);
    expect(shop?.npc).toBe('npc.marta');
    expect(shop?.stock).toEqual([]);
    // Both of Marta's counters hold the same purse, so the bound counts it once.
    expect(shop?.purse).toEqual(findShop('shop.marta')?.purse);
    for (const ore of ASSAY.ores) {
      expect(ITEMS[ore], ore).toBeDefined();
      expect(shopTakes(ASSAY_SHOP, ore)).toBe(true);
    }
    expect(shopTakes(ASSAY_SHOP, 'item.iron_ingot')).toBe(false);
    expect(shopTakes(ASSAY_SHOP, 'item.coin')).toBe(false);
  });

  it('pays more than a counter at every grade, and more for each grade up', () => {
    for (const ore of ASSAY.ores) {
      let last = 0;
      for (const q of [0, 1, 2, 3] as const) {
        const paid = openSell(ASSAY_SHOP, ore, q);
        expect(paid).toBe(assayPrice(ore, q, 'ironvale'));
        expect(paid).toBeGreaterThanOrEqual(sellPrice(ore, q, 'ironvale'));
        expect(paid).toBeGreaterThan(last);
        last = paid;
      }
    }
    const v = ITEMS['item.deepiron_ore']!.value;
    expect(assayPrice('item.deepiron_ore', 3, 'ironvale')).toBe(
      Math.floor(
        (v *
          B.sellPct *
          (B.regionPct['ironvale'] ?? 100) *
          ASSAY.premiumPct *
          (ASSAY.gradePct[3] ?? 0)) /
          100_000_000,
      ),
    );
  });

  it('a sale pays from Marta’s purse and records ledger entry assay, not sale', () => {
    const r = rig();
    const inv = r.s.entities.comps.inventory[r.me]!;
    addItem(inv, 'item.cobalt_ore', 2, { q: 2 });
    const slot = inv.slots.findIndex((x) => x?.item === 'item.cobalt_ore');
    const each = assayPrice('item.cobalt_ore', 2, 'ironvale');
    const purse = r.s.entities.comps.npc[r.marta]!.purse;
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    r.tick({ type: 'sell', shop: ASSAY_SHOP, slot, qty: 2 });
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin + each * 2);
    expect(r.s.entities.comps.npc[r.marta]!.purse).toBe(purse - each * 2);
    expect(r.s.ledger.coinEarned['assay']).toBe(each * 2);
    expect(r.s.ledger.coinEarned['sale'] ?? 0).toBe(0);
    expect(r.events.some((e) => e.type === 'sold')).toBe(true);
  });

  it('the sale ceiling counts each shopkeeper once', () => {
    const keepers = new Set(Object.values(shopTable()).map((s) => s.npc));
    const atZero = saleCeiling(0, 0);
    const oneRegen = saleCeiling(B.purseRegenEvery / TPS, 0) - atZero;
    const first = [...keepers].map((k) => Object.values(shopTable()).find((s) => s.npc === k)!);
    expect(oneRegen).toBe(first.reduce((n, s) => n + purseRefill(s), 0));
  });
});
