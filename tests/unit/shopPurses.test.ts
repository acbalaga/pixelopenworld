import { describe, expect, it } from 'vitest';
import { SHOP_BALANCE as B } from '../../src/content/balance/shop';
import { ITEMS } from '../../src/content/items';
import { shopTable } from '../../src/content/registry';
import { purseMax, purseRefill, purseStart, sellPrice } from '../../src/sim/economy';
import { shopTakes } from '../../src/sim/trade';

/** The lands with shops, and the tier of gear made there. */
const TIER: Readonly<Record<string, number>> = {
  dawnmeadow: 1,
  whisperwood: 2,
  saltreach: 3,
  ironvale: 4,
  sunken_mire: 5,
  frostspine: 6,
  glass_desert: 7,
};
const shops = Object.values(shopTable());

describe('what shopkeepers hold (POW-M12-23)', () => {
  it.each(Object.entries(TIER))(
    '%s: every shop that buys gear can pay for a piece',
    (region, t) => {
      const gear = Object.values(ITEMS).filter((i) => i.equip && i.tier === t && i.value);
      expect(gear.length).toBeGreaterThan(0);
      for (const s of shops.filter((x) => x.region === region)) {
        const sold = gear
          .filter((i) => shopTakes(s.id, i.id))
          .map((i) => sellPrice(i.id, 0, region));
        for (const p of sold) expect(p, s.id).toBeLessThanOrEqual(purseStart(s));
      }
    },
  );

  it('a purse emptied is full again in about half an hour, in every land', () => {
    for (const s of shops) {
      const minutes = (Math.ceil(purseStart(s) / purseRefill(s)) * B.purseRegenEvery) / 1800;
      expect(minutes, s.id).toBeLessThanOrEqual(36);
      expect(purseRefill(s), s.id).toBeGreaterThanOrEqual(B.purseRegen);
      expect(purseMax(s), s.id).toBeGreaterThan(purseStart(s));
    }
  });
});
