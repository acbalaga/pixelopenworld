import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { HUSBANDRY as H } from '../../src/content/balance/husbandry';
import { CROP_LIST } from '../../src/content/farming/crops';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { buyPrice, sellPrice } from '../../src/sim/economy';
import { cropUnits } from '../../src/sim/farming';
import { HARVEST_BOUND } from '../../src/save/integrity/bounds';

/**
 * What the land pays (POW-M8-24, owner 2026-12-23): four plots, or one full pen, net 50 to 120 coin
 * a real hour by hand, near fishing and foraging, whatever is grown or kept.
 */
const DAY_HOURS = HARVEST_BOUND.realSecondsPerDay / 3600;
/** In-game days a season lasts. */
const SEASON = 7;
const [LOW, HIGH] = [50, 120];

/** Coin an hour from four new plots of one crop, bought seed, over one planting in its season. */
function plots(c: (typeof CROP_LIST)[number]): number {
  const soil = (100 + (F.soilYieldPct[F.soilStart] as number)) / 100;
  const coin = sellPrice(c.result) * soil;
  let days = c.days;
  let net = cropUnits(c) * coin - buyPrice(c.seed);
  if (c.regrowDays)
    while (days + c.regrowDays <= SEASON) {
      days += c.regrowDays;
      net += cropUnits(c, true) * coin;
    }
  return (4 * net) / days / DAY_HOURS;
}

describe('what the land pays (POW-M8-24)', () => {
  // Flax is grown for cloth: its fiber sells for 1 coin, like the wild one.
  for (const c of CROP_LIST.filter((x) => x.id !== 'crop.flax'))
    it(`four plots of ${c.id} net ${LOW} to ${HIGH} an hour`, () => {
      expect(plots(c)).toBeGreaterThanOrEqual(LOW);
      expect(plots(c)).toBeLessThanOrEqual(HIGH);
    });

  for (const a of ANIMALS)
    it(`a full pen of ${a.id} earns ${LOW} to ${HIGH} an hour, bonded or not`, () => {
      const hourly = (coinPerDay: number): number => (H.perPen * coinPerDay) / DAY_HOURS;
      const good = a.batch * sellPrice(a.good);
      const plain = hourly(good / a.everyDays);
      const b = a.bonus;
      const bonded = hourly(
        b.kind === 'rate'
          ? good / b.everyDays
          : b.kind === 'quality'
            ? (a.batch * sellPrice(a.good, b.q)) / a.everyDays
            : (good + (a.batch * sellPrice(b.item) * b.chancePct) / 100) / a.everyDays,
      );
      expect(plain).toBeGreaterThanOrEqual(LOW);
      expect(bonded).toBeGreaterThanOrEqual(plain);
      expect(bonded).toBeLessThanOrEqual(HIGH);
    });
});
