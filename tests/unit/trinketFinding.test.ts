import { describe, expect, it } from 'vitest';
import { ACCESSORY_RECIPES } from '../../src/content/items/accessories';
import { VENOM_RECIPES } from '../../src/content/items/venoms';
import { expand } from '../../src/content/items/recipes';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { knowsRecipe } from '../../src/sim/recipesKnown';
import { createDemoState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { playCraft } from '../support/craftHand';

/** Accessories (POW-M12-20) are found by trying, as any recipe is (POW-M12-15). */
function at(kind: string, region: string) {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const p = feetAt(20, 20);
  const me = createAvatar(s, p.x, p.y);
  spawnFixture(s, kind, 20, 21);
  s.entities.comps.avatar[me]!.facing = 4;
  s.region = region;
  const seen: SimEvent[] = [];
  const tick = (...commands: Command[]): void => {
    stepWorld(s, me, { commands });
    seen.push(...s.events.list);
  };
  tick({ type: 'scheme', scheme: 'classic' });
  const bag = (i: string): number => countItem(s.entities.comps.inventory[me]!, i);
  return { s, me, seen, tick, bag };
}

describe('finding an accessory by trying', () => {
  it('works for every new mix at its bench, where the land makes that tier, and is known after', () => {
    for (const r of [...ACCESSORY_RECIPES, ...VENOM_RECIPES]) {
      const t = at(r.station, 'crown');
      const units = expand(r.ingredients);
      for (const u of units) give(t.s, t.me, u, 1, 'seed');
      expect(knowsRecipe(t.s, t.me, r.id), r.id).toBe(false);
      t.tick({ type: 'craft', items: units });
      playCraft(t.s, t.me, t.tick);
      expect(
        t.seen.find((e) => e.type === 'crafted'),
        r.id,
      ).toMatchObject({
        recipe: r.id,
        found: true,
      });
      expect(t.bag(r.result), r.id).toBe(r.qty);
      expect(knowsRecipe(t.s, t.me, r.id), r.id).toBe(true);
    }
  });

  it('is turned away past what the land makes, and nothing is spent', () => {
    const r = ACCESSORY_RECIPES.find((x) => x.result === 'item.clasp_skysteel')!;
    const t = at(r.station, 'dawnmeadow');
    const units = expand(r.ingredients);
    for (const u of units) give(t.s, t.me, u, 1, 'seed');
    t.tick({ type: 'craft', items: units });
    expect(t.seen.find((e) => e.type === 'denied')).toMatchObject({ reason: 'bench' });
    for (const u of units) expect(t.bag(u)).toBeGreaterThan(0);
  });
});
