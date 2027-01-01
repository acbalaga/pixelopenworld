import { describe, expect, it } from 'vitest';
import { CRAFTING as C } from '../../src/content/balance/crafting';
import { FORGE_FLAG } from '../../src/content/balance/crown';
import { RECIPES, expand } from '../../src/content/items/recipes';
import type { RecipeDef } from '../../src/content/items/types';
import { UI_STRINGS as S } from '../../src/content/strings/ui';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { stepWaits } from '../../src/sim/craftSteps';
import { craftMeter, startCraft } from '../../src/sim/crafting';
import { countItem, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { pressPlays } from '../../src/sim/pressPlays';
import { knowsRecipe } from '../../src/sim/recipesKnown';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { toFind, tryHint } from '../../src/sim/tryOut';
import { hintWords, recipeRows, tryOf } from '../../src/ui/menu/stationModel';
import { playCraft, STEP_RECIPES } from '../support/craftHand';

/** Recipes are found by trying, and every minigame is a press anywhere (POW-M12-15, owner, 2027-01-01). */
const ALL = Object.values(RECIPES);
const ANVIL = 'fixture.anvil';

function at(kind: string, region = 'dawnmeadow') {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const p = feetAt(20, 20);
  const me = createAvatar(s, p.x, p.y);
  // Some stations stand only in their own land's map: any fixture there will do for the place.
  const f = spawnFixture(s, 'fixture.anvil', 20, 21);
  s.entities.comps.interactable[f]!.kind = kind;
  s.entities.comps.journal[me]!.flags.push(FORGE_FLAG);
  s.entities.comps.avatar[me]!.facing = 4;
  s.region = region;
  const seen: SimEvent[] = [];
  const tick = (...commands: Command[]): void => {
    stepWorld(s, me, { commands });
    seen.push(...s.events.list);
  };
  tick({ type: 'scheme', scheme: 'classic' });
  const bag = (i: string): number => countItem(s.entities.comps.inventory[me]!, i);
  const stock = (units: readonly string[]): void => {
    for (const u of units) give(s, me, u, 1, 'seed');
  };
  return { s, me, seen, tick, bag, stock };
}
const unknown = (s: SimState, me: number, kind: string): RecipeDef[] => toFind(s, me, kind);

describe('finding a recipe by trying', () => {
  it('works for every recipe, at a station of the first land that makes it, and it is known from then on', () => {
    // One of each craft and tier is played through. The rest are asked only if they can be begun.
    const played = new Set<string>();
    for (const r of ALL) {
      if (r.learn === 'start' || r.enchant) continue;
      const k = `${r.craft}${r.station}${r.tier}`;
      if (played.has(k)) continue;
      played.add(k);
      const t = at(r.station, 'crown');
      const units = expand(r.ingredients);
      t.stock(units);
      expect(knowsRecipe(t.s, t.me, r.id), r.id).toBe(false);
      t.tick({ type: 'craft', items: units, n: 5 });
      playCraft(t.s, t.me, t.tick);
      const made = t.seen.find((e) => e.type === 'crafted');
      expect(made, r.id).toMatchObject({ recipe: r.id, found: true });
      expect(made, r.id).not.toHaveProperty('run');
      expect(t.s.entities.comps.inventory[t.me]!.recipes).toContain(r.id);
      expect(t.seen.filter((e) => e.type === 'recipeDiscovered')).toHaveLength(1);
      // The second is an ordinary one.
      t.seen.length = 0;
      t.stock(units);
      t.tick({ type: 'craft', items: units });
      playCraft(t.s, t.me, t.tick);
      expect(t.seen.find((e) => e.type === 'crafted')).not.toHaveProperty('found');
    }
    expect(played.size).toBeGreaterThan(40);
  });

  it('works for a rune too, on a piece that takes it', () => {
    const r = ALL.find((x) => x.enchant === 'affix.crit_1' || (x.enchant && x.learn !== 'start'))!;
    const t = at('fixture.rune_stone', 'crown');
    const units = expand(r.ingredients);
    t.stock(['item.sword_skysteel', ...units]);
    t.tick({ type: 'craft', items: ['item.sword_skysteel', ...units] });
    playCraft(t.s, t.me, t.tick);
    expect(t.seen.find((e) => e.type === 'crafted')).toMatchObject({ found: true });
    expect(knowsRecipe(t.s, t.me, r.id)).toBe(true);
  });

  it('is limited by the station: a recipe past the bench is refused, and nothing is spent', () => {
    const t = at(ANVIL);
    const r = ALL.find((x) => x.station === ANVIL && x.tier === 4)!;
    const units = expand(r.ingredients);
    t.stock(units);
    expect(startCraft(t.s, t.me, units)).toBe(false);
    for (const i of r.ingredients) expect(t.bag(i.item)).toBe(i.qty);
    expect(unknown(t.s, t.me, ANVIL).every((x) => x.tier <= 1 + C.reach)).toBe(true);
    expect(unknown(t.s, t.me, ANVIL).length).toBeGreaterThan(10);
  });

  it('costs nothing when it fails, and the same wrong mix counts once', () => {
    const t = at(ANVIL);
    const mix = ['item.copper_ore', 'item.berry_red'];
    t.stock(mix);
    for (const fresh of [true, false]) {
      t.seen.length = 0;
      t.tick({ type: 'craft', items: mix });
      expect(t.seen.filter((e) => e.type === 'craftFailed')).toEqual([
        { type: 'craftFailed', id: t.me, fresh },
      ]);
    }
    expect(mix.map(t.bag)).toEqual([1, 1]);
    expect(t.s.entities.comps.craft[t.me] ?? null).toBeNull();
  });
});

describe('what a failed try tells', () => {
  const t = at(ANVIL);
  const r = unknown(t.s, t.me, ANVIL).find(
    (x) =>
      x.ingredients.length >= 2 &&
      expand(x.ingredients).length === 3 &&
      // Its first two things make nothing by themselves, or the nearest recipe would be that one.
      tryOf(ANVIL, expand(x.ingredients).slice(0, 2)) === null,
  )!;
  const units = expand(r.ingredients);
  const hint = (u: readonly string[]) => tryHint(t.s, t.me, ANVIL, u);
  it('how near it came: one short, one too many, one wrong, a part, nothing', () => {
    expect(hint(units.slice(0, 2)).how).toBe('more');
    expect(hint([...units, 'item.berry_red']).how).toBe('less');
    expect(hint([...units.slice(0, 2), 'item.berry_red']).how).toBe('swap');
    expect(hint([...units.slice(0, 2), 'item.berry_red', 'item.sunwort']).how).toBe('some');
    expect(hint(['item.berry_red', 'item.sunwort']).how).toBe('none');
  });
  it('what sort of thing it nearly was, and never its name or what is missing', () => {
    for (const x of unknown(t.s, t.me, ANVIL)) {
      const all = expand(x.ingredients);
      const h = hint(all.slice(0, -1));
      if (h.how === 'none') continue;
      const said = hintWords(h);
      expect(said).not.toMatch(/[{}]/);
      expect(said).not.toContain(S.craft.title[ANVIL]!);
    }
    for (const row of recipeRows(t.s, t.me, ANVIL)) if (row.find) expect(row.can).toBe(0);
  });
  it('the list tells one thing of each, how many go in, and when the bag holds them all', () => {
    const row = () => recipeRows(t.s, t.me, ANVIL).find((x) => x.recipe.id === r.id)!;
    expect(row().find).toEqual({ first: r.ingredients[0]!.item, n: 3, all: false });
    t.stock(units);
    expect(row().find!.all).toBe(true);
    const rows = recipeRows(t.s, t.me, ANVIL);
    expect(rows.filter((x) => x.find)[0]!.find!.all).toBe(true);
    // Known first, then what is to be found here, then what other lands make.
    const place = rows.map((x) => (x.far ? 2 : x.find ? 1 : 0));
    expect(place).toEqual([...place].sort());
  });
});

describe('every step waits for the first press, and any press starts it', () => {
  for (const [kind, id] of STEP_RECIPES)
    it(kind, () => {
      const r = RECIPES[id]!;
      const t = at(r.station, 'crown');
      const units = expand(r.ingredients);
      t.stock(r.enchant ? ['item.sword_skysteel', ...units] : units);
      t.tick({ type: 'craft', items: r.enchant ? ['item.sword_skysteel', ...units] : units });
      const c = () => t.s.entities.comps.craft[t.me]!;
      for (let i = 0; i < 90; i++) t.tick();
      expect(stepWaits(c())).toBe(true);
      const still = craftMeter(t.s, t.me);
      t.tick();
      expect(craftMeter(t.s, t.me)).toEqual(still);
      playCraft(t.s, t.me, t.tick);
      // Three seconds of looking first cost the hand nothing.
      const made = t.seen.find((e) => e.type === 'crafted') as { grade: number };
      expect(made.grade).toBeGreaterThanOrEqual(C.step.grade - 3);
    });
});

describe('a press anywhere is asked for', () => {
  it('by a gather, a held out hand and a song, and not by a fish on the line', () => {
    const { s, me } = at(ANVIL);
    expect(pressPlays(s, me)).toBe(false);
    const gather = { node: 0, t: 0, swing: 0, hits: 0, tool: -1, wait: 0 };
    s.entities.comps.gather[me] = gather;
    expect(pressPlays(s, me)).toBe(true);
    s.entities.comps.gather[me] = { ...gather, fish: { phase: 'bite' } as never };
    expect(pressPlays(s, me)).toBe(true);
    s.entities.comps.gather[me] = { ...gather, fish: { phase: 'reel' } as never };
    expect(pressPlays(s, me)).toBe(false);
    s.entities.comps.gather[me] = null;
    s.tameTry = { who: me, id: 1, item: 'item.carrot', start: 0 };
    expect(pressPlays(s, me)).toBe(true);
    s.tameTry = undefined;
  });
});
