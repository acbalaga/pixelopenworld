import { breakdownItems } from '../../src/sim/breakdown';
import { describe, expect, it } from 'vitest';
import { CREATURES, SHOPS } from '../support/content';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CROP_LIST } from '../../src/content/farming/crops';
import { FISH } from '../../src/content/fishing/fish';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { ITEMS } from '../../src/content/items';
import { MATERIAL_ITEMS } from '../../src/content/items/materials';
import { NODES, RECIPES } from '../../src/content/items/recipes';
import { PENDING_SOURCES } from '../../src/content/items/sources';
import { COMING_REGIONS } from '../../src/content/items/tier56';
import { STATIONS } from '../../src/content/items/stations';
import { QUAY_STALL_DATA } from '../../src/content/quay/stalls';
import { REGIONS } from '../../src/content/world/regions';

/**
 * Tier 3 to 6 content is reachable (POW-M8-09 part A): every recipe of those tiers is made at a
 * station that exists, at a skill rank under 75, and every input has a source. A source is a node
 * in some region's supply, a creature drop, a fish, a crop, a shop or quay stall, a farm animal's
 * good, the mill, a pending entry for a region
 * ticket not yet merged, or the output of a recipe whose own inputs have a source.
 */
const supplied = new Set(REGIONS.flatMap((r) => r.supply.nodes));

function raw(): Set<string> {
  const out = new Set<string>(Object.keys(PENDING_SOURCES));
  for (const n of Object.values(NODES))
    if (supplied.has(n.id)) for (const y of n.yields) out.add(y.item);
  for (const c of Object.values(CREATURES)) for (const d of c.drops) out.add(d.item);
  for (const f of FISH) out.add(f.item);
  for (const c of CROP_LIST) out.add(c.result);
  for (const s of Object.values(SHOPS)) for (const i of s.stock) out.add(i.item);
  for (const s of QUAY_STALL_DATA) for (const i of s.pool) out.add(i);
  for (const a of ANIMALS) out.add(a.good);
  // Aldo's mill turns wheat into flour (`sim/cooking.ts`).
  out.add('item.flour');
  // Old gear broken down at the tinker bench (POW-M9-23).
  for (const item of breakdownItems()) if (item.endsWith('_dust')) out.add(item);
  return out;
}

function reachable(): Set<string> {
  const have = raw();
  for (let grew = true; grew;) {
    grew = false;
    for (const r of Object.values(RECIPES)) {
      if (!r.result || have.has(r.result)) continue;
      if (r.ingredients.every((i) => have.has(i.item))) {
        have.add(r.result);
        grew = true;
      }
    }
  }
  return have;
}

const late = Object.values(RECIPES).filter((r) => r.tier >= 3);

describe('tier 3 to 6 reachability (POW-M8-09 part A)', () => {
  const have = reachable();

  it('has tier 3 to 6 recipes to check', () => {
    expect(late.length).toBeGreaterThan(10);
  });

  it('makes every tier 3 to 6 recipe at a station that exists, under rank 75', () => {
    for (const r of late) {
      expect(STATIONS[r.station], `${r.id} station ${r.station}`).toBeDefined();
      const par = SKILLS_BALANCE.challenge.parRank[r.tier] ?? Infinity;
      expect(par, `${r.id} tier ${r.tier}`).toBeLessThan(75);
    }
  });

  it('has a source for every input of every tier 3 to 6 recipe', () => {
    const missing = late.flatMap((r) =>
      r.ingredients.filter((i) => !have.has(i.item)).map((i) => `${r.id}: ${i.item}`),
    );
    expect(missing).toEqual([]);
  });

  it('has a source for every tier 3 to 6 material of design/14 section 2', () => {
    const mats = MATERIAL_ITEMS.filter((i) => i.tier >= 3);
    expect(mats.filter((m) => !have.has(m.id)).map((m) => m.id)).toEqual([]);
  });

  it('lists a pending source only for a planned region, and only while nothing else gives it', () => {
    const real = new Set(raw());
    for (const k of Object.keys(PENDING_SOURCES)) real.delete(k);
    for (const [item, p] of Object.entries(PENDING_SOURCES)) {
      expect(ITEMS[item], item).toBeDefined();
      // Tier 5 and 6 name a region with no map yet (POW-M9-10A).
      const region = REGIONS.find((r) => r.id === p.region);
      if (region) expect(region.status, item).toBe('planned');
      else expect(COMING_REGIONS, item).toContain(p.region);
      expect(real.has(item), `${item} has a real source now: remove it`).toBe(false);
    }
  });
});
