import { describe, expect, it } from 'vitest';
import { COOKING } from '../../src/content/balance/cooking';
import { RUNES } from '../../src/content/balance/runes';
import { AFFIXES, parseAffix, runeLine } from '../../src/content/items/affixes';
import { ITEMS } from '../../src/content/items';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { breakDown, breakYield } from '../../src/sim/breakdown';
import { enchantTarget, runePlace, startCraft } from '../../src/sim/crafting';
import { countItem, eat, give, learnRecipe } from '../../src/sim/items';
import { validateCommand } from '../../src/sim/kernel/commands';
import { activeMods } from '../../src/sim/mods';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus, mealOf, statusesOf } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { breakRows } from '../../src/ui/menu/stationModel';
import { runeAdds, runeNote } from '../../src/ui/menu/recipeModel';
import { playCraft } from '../support/craftHand';

/** The chain (POW-M9-23): old gear gives dust, dust makes runes, and a bake runs beside a meal. */
const STONE = 'fixture.rune_stone';
const BENCH = 'fixture.tinker_bench';

function at(kind: string, region = 'crown', skill = 90): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  const p = feetAt(20, 20);
  const me = createAvatar(s, p.x, p.y);
  spawnFixture(s, kind, 20, 21);
  s.entities.comps.avatar[me]!.facing = 4;
  s.region = region;
  for (const k of ['skill.enchanting', 'skill.tinkering'])
    s.entities.comps.skills[me]!.points[k] = skill;
  for (const r of Object.values(RECIPES)) learnRecipe(s, me, r.id);
  return { s, me };
}
const slotOf = (s: SimState, me: number, item: string): number =>
  s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === item);
const stack = (item: string, affixes: string[] = []) => ({ item, qty: 1, affixes });

describe('runes', () => {
  it('climb with their tier, and each has a name', () => {
    const lines = new Map<string, number[]>();
    for (const a of Object.values(AFFIXES).sort((x, y) => x.tier - y.tier)) {
      expect(ITEM_STRINGS[a.nameKey], a.id).toBeTruthy();
      const line = lines.get(runeLine(a.id)) ?? [];
      line.push(a.mods[0]!.add!);
      lines.set(runeLine(a.id), line);
    }
    for (const [line, adds] of lines)
      expect(adds, line).toEqual([...new Set(adds)].sort((a, b) => a - b));
    expect(Object.values(AFFIXES).some((a) => a.tier === 8)).toBe(true);
  });

  it('above tier 2 all take dust, which nothing but old gear gives', () => {
    for (const r of Object.values(RECIPES))
      if (r.enchant)
        expect(
          r.ingredients.some((i) => i.item.endsWith('_dust') && i.item !== 'item.spark_dust'),
          r.id,
        ).toBe(r.tier > RUNES.anyTier);
      else expect(['item.rune_dust', 'item.bright_dust']).not.toContain(r.result);
  });

  it('go one of a line on a piece: a better one takes the place, a weaker one is refused', () => {
    const { s, me } = at(STONE);
    const on = (affixes: string[], id: string) =>
      runePlace(s, me, stack('item.sword_skysteel', affixes), AFFIXES[id]!);
    expect(on([], 'affix.power_8')).toBe(-1);
    expect(on(['affix.crit_8', 'affix.power_2~3'], 'affix.power_8')).toBe(1);
    expect(on(['affix.power_8'], 'affix.power_7')).toBeNull();
    // The same again can come out better, until it is the best there is.
    expect(on(['affix.power_8~2'], 'affix.power_8')).toBe(0);
    expect(on(['affix.power_8~3'], 'affix.power_8')).toBeNull();
    // It must suit the piece, and be no finer than it.
    expect(on([], 'affix.defense_8')).toBeNull();
    expect(runePlace(s, me, stack('item.sword_bronze'), AFFIXES['affix.power_3']!)).toBeNull();
    expect(runePlace(s, me, stack('item.sword_bronze'), AFFIXES['affix.power_2']!)).toBe(-1);
  });

  it('are refused with nothing spent when the piece cannot take them', () => {
    const { s, me } = at(STONE);
    const r = RECIPES['recipe.enchant_power_8']!;
    const units = expand(r.ingredients);
    for (const u of [...units, 'item.sword_bronze']) give(s, me, u, 1, 'seed');
    s.events.list.length = 0;
    expect(startCraft(s, me, ['item.sword_bronze', ...units])).toBe(false);
    expect(s.events.list).toContainEqual({ type: 'denied', id: me, reason: 'requires' });
    for (const i of r.ingredients)
      expect(countItem(s.entities.comps.inventory[me]!, i.item)).toBe(i.qty);
  });

  it('are drawn over the weaker one, played by hand, and the piece keeps its others', () => {
    const { s, me } = at(STONE);
    const r = RECIPES['recipe.enchant_power_8']!;
    const units = expand(r.ingredients);
    for (const u of [...units, 'item.sword_skysteel']) give(s, me, u, 1, 'seed');
    const i = slotOf(s, me, 'item.sword_skysteel');
    s.entities.comps.inventory[me]!.slots[i]!.affixes = ['affix.power_2~3', 'affix.crit_1'];
    expect(enchantTarget(s, me, 'item.sword_skysteel', 'affix.power_8')).toBe(i);
    const tick = (...commands: Parameters<typeof stepWorld>[2]['commands'][number][]): void =>
      void stepWorld(s, me, { commands });
    tick({ type: 'scheme', scheme: 'classic' });
    expect(startCraft(s, me, ['item.sword_skysteel', ...units])).toBe(true);
    playCraft(s, me, tick);
    const got = s.entities.comps.inventory[me]!.slots[i]!.affixes!;
    expect(got.map((a) => parseAffix(a).id)).toEqual(['affix.power_8', 'affix.crit_1']);
  });

  it('say what they do in the game’s own numbers', () => {
    expect(runeAdds('affix.power_8')).toBe('10 Power');
    expect(runeAdds('affix.stamina_3')).toBe('14 Stamina');
    for (const a of Object.values(AFFIXES)) expect(runeNote(a.id), a.id).not.toContain('{');
  });
});

describe('gear broken down', () => {
  const gear = Object.values(ITEMS).filter((d) => breakYield({ item: d.id }));

  it('gives dust, and never materials worth more than the piece or its recipe', () => {
    expect(gear.length).toBeGreaterThan(100);
    const made = new Map(Object.values(RECIPES).map((r) => [r.result, r]));
    for (const d of gear) {
      const got = breakYield({ item: d.id })!;
      expect(got.at(-1)!.item, d.id).toMatch(/_dust$/);
      expect(got.at(-1)!.qty, d.id).toBeGreaterThan(0);
      const worth = got.reduce((n, g) => n + ITEMS[g.item]!.value * g.qty, 0);
      expect(worth, d.id).toBeLessThanOrEqual(d.value);
      const back = got.slice(0, -1);
      const need = new Map(made.get(d.id)?.ingredients.map((i) => [i.item, i.qty]) ?? []);
      for (const g of back) expect(g.qty, d.id).toBeLessThanOrEqual(need.get(g.item) ?? 0);
      // Making a piece to break it always loses something.
      if (need.size > 0)
        expect(
          back.reduce((n, g) => n + g.qty, 0),
          d.id,
        ).toBeLessThan([...need.values()].reduce((n, q) => n + q, 0));
    }
  });

  it('is a command: the piece goes, the yield comes, and its runes add dust', () => {
    expect(validateCommand({ type: 'breakDown', slot: 3 }).ok).toBe(true);
    expect(validateCommand({ type: 'breakDown', slot: 'x' }).ok).toBe(false);
    const { s, me } = at(BENCH);
    give(s, me, 'item.sword_skysteel', 1, 'seed');
    const slot = slotOf(s, me, 'item.sword_skysteel');
    const piece = s.entities.comps.inventory[me]!.slots[slot]!;
    const plain = breakYield(piece)!.at(-1)!.qty;
    piece.affixes = ['affix.power_1', 'affix.crit_1'];
    const got = breakYield(piece)!;
    expect(got.at(-1)).toEqual({ item: 'item.bright_dust', qty: plain + 2 * RUNES.dustPerRune });
    stepWorld(s, me, { commands: [{ type: 'breakDown', slot }] });
    const inv = s.entities.comps.inventory[me]!;
    expect(countItem(inv, 'item.sword_skysteel')).toBe(0);
    for (const g of got) expect(countItem(inv, g.item), g.item).toBe(g.qty);
  });

  it('keeps a piece past the bench, and does nothing away from one', () => {
    const { s, me } = at(BENCH, 'dawnmeadow');
    give(s, me, 'item.sword_skysteel', 1, 'seed');
    give(s, me, 'item.sword_bronze', 1, 'seed');
    const [far, near] = ['item.sword_skysteel', 'item.sword_bronze'].map((i) => slotOf(s, me, i));
    const rows = breakRows(s, me);
    expect(rows.find((r) => r.slot === far)?.far).toContain('Frostspine');
    expect(rows.find((r) => r.slot === near)?.far).toBeNull();
    expect(breakDown(s, me, far!)).toBe(false);
    const stone = at(STONE);
    give(stone.s, stone.me, 'item.sword_bronze', 1, 'seed');
    expect(breakDown(stone.s, stone.me, slotOf(stone.s, stone.me, 'item.sword_bronze'))).toBe(
      false,
    );
    expect(breakDown(s, me, near!)).toBe(true);
  });

  it('leaves alone what a place needs back, and what is worth nothing', () => {
    for (const d of Object.values(ITEMS))
      if (d.kept || d.value === 0) expect(breakYield({ item: d.id }), d.id).toBeNull();
  });
});

describe('a bake beside a meal', () => {
  const dish = (station: string) =>
    Object.values(RECIPES).find(
      (r) => r.station === station && r.tier === 5 && ITEMS[r.result]?.food?.fed?.hpMax,
    )!.result;
  it('runs at the same time, lasts longer and adds less', () => {
    const { s, me } = at(STONE);
    const pot = dish('camp_pot');
    const oven = dish('fixture.oven');
    const hp = (): number =>
      activeMods(s, me)
        .filter((m) => m.stat === 'hpMax')
        .reduce((n, m) => n + (m.add ?? 0), 0);
    const before = hp();
    for (const i of [pot, oven]) {
      give(s, me, i, 1, 'seed');
      expect(eat(s, me, slotOf(s, me, i)), i).toBe(true);
      s.tick += 60;
    }
    const on = statusesOf(s, me).map((x) => x.id);
    expect(on).toContain('fed');
    expect(on).toContain('baked');
    const part = Math.floor((ITEMS[oven]!.food!.fed!.hpMax * COOKING.bake.maxPct) / 100);
    expect(hp() - before).toBe(ITEMS[pot]!.food!.fed!.hpMax + part);
    expect(mealOf(oven)!.ticks).toBe(ITEMS[oven]!.food!.fed!.ticks * 2);
  });
  it('a meal eaten before this version keeps all it gave', () => {
    const { s, me } = at(STONE);
    const oven = dish('fixture.oven');
    applyStatus(s, me, 'fed', -1, { ticks: 900, item: oven });
    expect(activeMods(s, me)).toContainEqual({
      stat: 'hpMax',
      add: ITEMS[oven]!.food!.fed!.hpMax,
    });
  });
});
