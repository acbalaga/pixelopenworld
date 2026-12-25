import { describe, expect, it } from 'vitest';
import { MAGIC_WEAPON_RECIPES } from '../../src/content/items/magicGear';
import { UI_STRINGS as S } from '../../src/content/strings/ui';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { unitsOf } from '../../src/sim/crafting';
import { give, learnRecipe } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { aboutItem } from '../../src/ui/menu/model';
import { recipeRows } from '../../src/ui/menu/stationModel';
import { playCraft } from '../support/craftHand';

/** A crafter facing the station of a recipe, with the recipe learned and its materials in the bag. */
function at(station: string, recipe: string, units: readonly string[]) {
  const s: SimState = createDemoState(7, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const events: SimEvent[] = [];
  const tick = (...commands: Command[]): void => {
    stepWorld(s, me, { commands });
    events.push(...s.events.list);
  };
  tick({ type: 'scheme', scheme: 'classic' });
  spawnFixture(s, station, 20, 21);
  tick({ type: 'move', dir: 4 });
  tick({ type: 'move', dir: null });
  for (let i = 0; i < 6; i++) tick();
  learnRecipe(s, me, recipe);
  for (const u of units) give(s, me, u, 1, 'start');
  return { s, me, tick, events };
}

describe('magic weapons at the crafting screen (POW-M9-18)', () => {
  it.each(MAGIC_WEAPON_RECIPES.map((r) => [r.id, r] as const))(
    '%s is listed as a weapon, says what it does for magic, and is made',
    (id, r) => {
      const units = unitsOf(r);
      const { s, me, tick, events } = at(r.station, id, units);
      const row = recipeRows(s, me, r.station, { show: 'weapon' }).find((x) => x.recipe.id === id);
      expect(row?.can).toBe(1);
      const { spellPct, focCostPct, focBack } = S.magicGear;
      const said = [spellPct, focCostPct, focBack].map((t) => t.replace('{n}', '\\d+')).join('|');
      expect(aboutItem(s, me, r.result)).toMatch(new RegExp(said));
      tick({ type: 'craft', items: units });
      playCraft(s, me, tick);
      const made = events.find((e) => e.type === 'crafted');
      expect(made).toMatchObject({ item: r.result, qty: 1 });
    },
  );
});
