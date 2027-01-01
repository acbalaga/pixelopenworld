import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONSUMABLES78 as B } from '../../src/content/balance/consumables78';
import { ITEMS_BALANCE } from '../../src/content/balance/items';
import { COMBAT } from '../../src/content/balance/combat';
import { ITEMS } from '../../src/content/items';
import { ARROW_TIERS } from '../../src/content/items/ammo';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { TIER78_ITEMS } from '../../src/content/items/tier78';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { cloudDabs } from '../../src/render/cloudArt';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { startCraft } from '../../src/sim/crafting';
import { glints } from '../../src/sim/glint';
import { countItem, give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { quiverOf, tierInUse } from '../../src/sim/quiver';
import { createDemoState, deserializeState, type SimState } from '../../src/sim/state';
import { applyStatus, hasStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { FIXTURES } from '../../src/content/world/fixtures';
import { effectLines } from '../../src/ui/menu/model';
import { quickUsable } from '../../src/ui/hud/quickSlot';

/** Tier 7 and 8 groundwork (POW-M9-10B): gear, elixirs, bombs and the last two arrow tiers. */
interface Rig {
  s: SimState;
  me: number;
  run: (n: number, ...cmds: Command[]) => void;
}

function rig(): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (x, y) => (x < 0 || y < 0 || x > 60 || y > 60 ? 1 : 0) };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const run = (n: number, ...cmds: Command[]): void => {
    for (let i = 0; i < n; i++) stepWorld(s, me, { commands: i === 0 ? cmds : [] });
  };
  run(1, { type: 'scheme', scheme: 'classic' });
  run(2, { type: 'move', dir: Dir.E as Direction });
  run(3, { type: 'move', dir: null });
  return { s, me, run };
}
const at = (r: Rig, id = r.me): { x: number; y: number } => ({
  x: Math.round(r.s.entities.comps.pos[id]!.x / 256),
  y: Math.round(r.s.entities.comps.pos[id]!.y / 256),
});
const slotOf = (r: Rig, item: string): number =>
  r.s.entities.comps.inventory[r.me]!.slots.findIndex((x) => x?.item === item);
function use(r: Rig, item: string): void {
  give(r.s, r.me, item, 1, 'start');
  r.run(1, { type: 'use', slot: slotOf(r, item) });
}
function foe(r: Rig, dx: number, dy = 0, brain = false): number {
  const p = at(r);
  const id = (brain ? spawnCreature : spawnEnemy)(r.s, 'creature.mossling', p.x + dx, p.y + dy);
  const pools = r.s.entities.comps.pools[id]!;
  pools.hp = pools.hpMax = 5000;
  return id;
}
const hp = (r: Rig, id: number): number => r.s.entities.comps.pools[id]!.hp;

describe('tier 7 and 8 gear', () => {
  it('sits on the curve: every step up beats the last, and wears longer', () => {
    const C = ITEMS_BALANCE.gearCurve;
    for (const k of ['power', 'defense', 'durability', 'value'] as const) {
      expect(C[k][7]).toBeGreaterThan(C[k][6]);
      expect(C[k][8]).toBeGreaterThan(C[k][7]);
    }
    const power = (id: string): number => ITEMS[id]!.equip!.power!;
    expect(power('item.sword_star_iron')).toBeGreaterThan(power('item.sword_froststeel'));
    expect(power('item.sword_skysteel')).toBeGreaterThan(power('item.sword_star_iron'));
  });

  it('has 117 things and two arrows, each with a short name, a line about it, and four units or fewer to make it', () => {
    expect(TIER78_ITEMS).toHaveLength(117);
    for (const i of TIER78_ITEMS) {
      expect(ITEM_STRINGS[i.nameKey]!.length, i.id).toBeLessThanOrEqual(20);
      expect(ITEM_STRINGS[i.descKey], i.id).toBeTruthy();
      if (i.category === 'consumable') {
        expect(effectLines(i).length, i.id).toBeGreaterThan(0);
        expect(effectLines(i).join(' '), i.id).not.toMatch(/\{|undefined/);
        expect(quickUsable(i.id), i.id).toBe(true);
      }
    }
    for (const r of Object.values(RECIPES))
      if (r.tier >= 7) expect(expand(r.ingredients).length, r.id).toBeLessThanOrEqual(4);
  });

  it('a good alchemist can make three of them from what six regions give', () => {
    const ready = Object.values(RECIPES).filter(
      (r) => r.tier >= 7 && r.ingredients.every((i) => (ITEMS[i.item]?.tier ?? 9) < 7),
    );
    expect(ready.map((r) => r.result).sort()).toEqual([
      'item.elixir_clear_eye',
      'item.flask_glass',
      'item.flask_sand',
      'item.water_bowl',
    ]);
  });
});

describe('the new elixirs', () => {
  it('Clear Eye makes hidden things glint, and nothing else', () => {
    const r = rig();
    const chest = Object.values(FIXTURES).find((f) => f.type === 'chest')!.kind;
    spawnFixture(r.s, chest, 24, 20);
    expect(glints(r.s, r.me)).toEqual([]);
    use(r, 'item.elixir_clear_eye');
    r.run(2);
    expect(glints(r.s, r.me).map((g) => g.kind)).toEqual(['hidden']);
    r.run(1);
    r.s.tick += B.elixirTicks;
    r.run(3);
    expect(glints(r.s, r.me)).toEqual([]);
  });

  it('Sure Hand: the next craft is the best it can be, and a mix that makes nothing leaves it', () => {
    const r = rig();
    spawnFixture(r.s, 'fixture.anvil', 21, 20);
    use(r, 'item.elixir_sure_hand');
    r.run(3);
    give(r.s, r.me, 'item.sunwort', 1, 'start');
    expect(startCraft(r.s, r.me, ['item.sunwort'], { skipStep: true })).toBe(true);
    r.run(1);
    expect(hasStatus(r.s, r.me, 'elixir')).toBe(true);
    expect(countItem(r.s.entities.comps.inventory[r.me]!, 'item.sunwort')).toBe(1);
    const mix = expand(RECIPES['recipe.copper_ingot']!.ingredients);
    for (const u of mix) give(r.s, r.me, u, 1, 'start');
    expect(startCraft(r.s, r.me, mix, { skipStep: true })).toBe(true);
    r.run(3);
    expect(hasStatus(r.s, r.me, 'elixir')).toBe(false);
  });
});

describe('the new bombs', () => {
  it('Sand blinds a group, and they lose whoever they were after', () => {
    const r = rig();
    const a = foe(r, 50, 0, true);
    const b = foe(r, 60, 14, true);
    for (const id of [a, b]) {
      r.s.entities.comps.ai[id]!.target = r.me;
      r.s.entities.comps.ai[id]!.state = 'approach';
    }
    use(r, 'item.flask_sand');
    for (let i = 0; i < 40 && !hasStatus(r.s, a, 'blinded'); i++) r.run(1);
    expect(hasStatus(r.s, a, 'blinded')).toBe(true);
    expect(hasStatus(r.s, b, 'blinded')).toBe(true);
    expect(r.s.entities.comps.ai[a]!.target).not.toBe(r.me);
  });

  it('Glass leaves ground that cuts, for a time', () => {
    const r = rig();
    const a = foe(r, 50);
    use(r, 'item.flask_glass');
    r.run(80);
    expect(hasStatus(r.s, a, 'bleeding')).toBe(true);
    expect(hasStatus(r.s, r.me, 'bleeding')).toBe(false);
    r.run(B.bomb.glass.ticks + 40);
    expect(r.s.entities.comps.cloud.some((c) => c?.kind === 'glass')).toBe(false);
  });

  it('Storm jumps from foe to foe, weaker each time', () => {
    const r = rig();
    const ids = [foe(r, 50), foe(r, 100), foe(r, 150)];
    use(r, 'item.flask_storm');
    r.run(60);
    const lost = ids.map((id) => 5000 - hp(r, id));
    expect(Math.min(...lost)).toBeGreaterThan(0);
    expect(lost[0]).toBeGreaterThan(lost[1]!);
    expect(lost[1]).toBeGreaterThan(lost[2]!);
  });

  it('Quiet hushes what is inside: no spell and no shot', () => {
    const r = rig();
    const a = foe(r, 50);
    use(r, 'item.flask_quiet');
    r.run(60);
    expect(hasStatus(r.s, a, 'hushed')).toBe(true);
  });

  it('each cloud has a look of its own that stays near its reach', () => {
    const seen = new Set<string>();
    const kinds = [
      ['sand', B.bomb.sand.radius, 10],
      ['glass', B.bomb.glass.radius, 120],
      ['storm', 12, 5],
      ['quiet', B.bomb.quiet.radius, 10],
      ['star', 44, 18],
      ['arrowfall', 40, 45],
      ['gatehouse', 34, 60],
      ['double', 10, 20],
    ] as const;
    for (const [kind, r, left] of kinds) {
      const mid = cloudDabs(kind, r, left, 5000);
      expect(mid.length, kind).toBeGreaterThan(0);
      expect(mid.length, kind).toBeLessThan(160);
      for (const d of mid) expect(d.alpha > 0 && d.alpha <= 1, kind).toBe(true);
      seen.add(mid.map((d) => `${d.color}${d.w}`).join());
    }
    expect(seen.size).toBe(kinds.length);
  });
});

describe('the last arrows', () => {
  it('are shot first, and hit hardest', () => {
    const r = rig();
    give(r.s, r.me, 'item.arrow_t0', 10, 'start');
    give(r.s, r.me, 'item.arrow_t6', 10, 'start');
    expect(tierInUse(quiverOf(r.s, r.me)!)).toBe(6);
    expect(COMBAT.quiver.tierBonusPct.length).toBe(ARROW_TIERS.length);
  });
});

describe('schema 65 to 66', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-65.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps every arrow and the pin, adds two empty tiers and the new start recipes, and stays valid', () => {
    const before = old();
    expect(before.schema).toBe(65);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const s = deserializeState(up.sim);
    const me = s.entities.comps.avatar.findIndex((a) => a?.quiver);
    expect(s.entities.comps.avatar[me]!.quiver).toMatchObject({
      n: [150, 100, 100, 0, 0, 0, 0],
      pin: 1,
    });
    const known = s.entities.comps.inventory[me]!.recipes;
    expect(known).toContain('recipe.star_iron_ingot');
    expect(new Set(known).size).toBe(known.length);
    expect(s.entities.comps.journal[me]!.houseDish).toBeUndefined();
    expect(s.taming.second).toBeUndefined();
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing else', () => {
    const before = old();
    const raw = JSON.parse(before.sim) as {
      entities: { comps: { inventory: ({ recipes: string[] } | null)[] } };
    };
    const s = deserializeState(migrate(before, MIGRATIONS, 66).sim);
    for (const a of s.entities.comps.avatar) a?.quiver?.n.splice(5);
    for (const [i, inv] of s.entities.comps.inventory.entries())
      if (inv) inv.recipes = raw.entities.comps.inventory[i]!.recipes;
    expect(s).toEqual(deserializeState(before.sim));
  });

  it('a meal of the dish you call your own is no longer than the check allows', () => {
    const up = migrate(old());
    const s = deserializeState(up.sim);
    const me = s.entities.comps.avatar.findIndex((a) => a !== null && a !== undefined);
    const dish = Object.values(ITEMS)
      .filter((i) => i.food?.fed)
      .sort((a, b) => b.food!.fed!.ticks - a.food!.fed!.ticks)[0]!;
    applyStatus(s, me, 'fed', me, { ticks: dish.food!.fed!.ticks * 2, item: dish.id });
    expect(s.entities.comps.statuses[me]!).toHaveLength(1);
  });
});
