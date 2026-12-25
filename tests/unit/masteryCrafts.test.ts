import { describe, expect, it } from 'vitest';
import { FROST } from '../../src/content/balance/frost';
import { HUSBANDRY as H } from '../../src/content/balance/husbandry';
import { T75 } from '../../src/content/balance/techniques75';
import { CROP_LIST } from '../../src/content/farming/crops';
import { ITEMS } from '../../src/content/items';
import { NODES, RECIPES } from '../../src/content/items/recipes';
import { SKILLS } from '../../src/content/skills';
import { TAMEABLES } from '../../src/content/taming';
import { FIXTURES } from '../../src/content/world/fixtures';
import { builtDungeonsOf } from '../../src/content/world/dungeons/registry';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { Terrain } from '../../src/content/world/tileset';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import { climbSystem } from '../../src/sim/climb';
import { coldKept, linedKeeps } from '../../src/sim/cold';
import { runeSlots, startCraft, unitsOf } from '../../src/sim/crafting';
import { DAY_TICKS, growthAt, newPlot } from '../../src/sim/farming';
import {
  bitingAt,
  gatherSweep,
  pressGather,
  resolveGather,
  startGather,
  yieldsFor,
} from '../../src/sim/gathering';
import { glints } from '../../src/sim/glint';
import { buyAnimal, heartsOf, leasePens } from '../../src/sim/husbandry';
import {
  addItem,
  countItem,
  equip,
  give,
  learnRecipe,
  spawnNode,
  useTool,
} from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { validateCommand } from '../../src/sim/kernel/commands';
import { clearEvents, type SimEvent } from '../../src/sim/kernel/events';
import { earnCoin } from '../../src/sim/ledger';
import { dishesKnown } from '../../src/sim/masteryPick';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { companionDrawList } from '../../src/sim/taming';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { regionFog, mapSystem } from '../../src/sim/systems/map';
import { movementSystem } from '../../src/sim/systems/movement';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { seasonOf } from '../../src/sim/time';
import { Solid } from '../../src/sim/world/chunk';
import { computeLayout } from '../../src/platform/input/layout';
import { quickSecond } from '../../src/ui/hud/quickSlot';
import { companionsView } from '../../src/ui/menu/companionsModel';
import { haggleOf } from '../../src/sim/trade';
import { mapView } from '../../src/ui/menu/mapModel';

/**
 * The rank 75 techniques that work by themselves (POW-M9-10B, design/16 section 5): one test each,
 * with the technique and without it.
 */
interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  run: (n: number, ...cmds: Command[]) => void;
}

function rig(master: string | null, seed = 7): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.weatherOverride = 'clear';
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  if (master) learn(s, me, master);
  const events: SimEvent[] = [];
  return {
    s,
    me,
    events,
    run: (n, ...cmds) => {
      for (const c of cmds) expect(validateCommand(c).ok, c.type).toBe(true);
      for (let i = 0; i < n; i++) {
        stepWorld(s, me, { commands: i === 0 ? cmds : [] });
        events.push(...s.events.list);
      }
    },
  };
}
function learn(s: SimState, me: number, skill: string): void {
  const sk = s.entities.comps.skills[me]!;
  const id = `skill.${skill}`;
  expect(SKILLS[id], id).toBeDefined();
  sk.points[id] = 75;
  if (!sk.awake.includes(id)) sk.awake.push(id);
}
const bag = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
const slotOf = (r: Rig, item: string): number => bag(r).slots.findIndex((x) => x?.item === item);
/** A node of a kind one tile south, faced and in reach. */
function nodeAt(r: Rig, kind: string): number {
  const p = r.s.entities.comps.pos[r.me]!;
  const id = spawnNode(r.s, kind, 20, 21);
  r.s.entities.comps.pos[id] = { x: p.x, y: p.y + 12 * 256 };
  return id;
}

describe('at a node', () => {
  it('Deep Ring: a clean strike sets the veins about glinting', () => {
    for (const with75 of [true, false]) {
      const r = rig(with75 ? 'mining' : null);
      const node = nodeAt(r, 'node.copper_vein');
      const vein = nodeAt(r, 'node.copper_vein');
      r.s.entities.comps.pos[vein]!.x += 100 * 256;
      give(r.s, r.me, 'item.pick_iron', 1, 'start');
      expect(startGather(r.s, r.me, node)).toBe(true);
      resolveGather(r.s, r.me, 1);
      expect(glints(r.s, r.me).filter((g) => g.kind === 'vein').length > 0).toBe(with75);
      r.s.tick += T75.deepRing.ticks;
      expect(glints(r.s, r.me)).toEqual([]);
    }
  });

  it('One Stroke: a clean strike fells a kind of tree felled before', () => {
    const swings = (with75: boolean, felled: boolean): boolean => {
      const r = rig(with75 ? 'logging' : null);
      const node = nodeAt(r, 'node.oak_tree');
      give(r.s, r.me, 'item.axe_iron', 1, 'start');
      if (felled) give(r.s, r.me, yieldsFor(NODES['node.oak_tree']!, r.s)[0]!.item, 1, 'gather');
      expect(startGather(r.s, r.me, node)).toBe(true);
      const { sweep } = gatherSweep(r.s, r.me)!;
      expect(sweep.swings).toBeGreaterThan(1);
      r.s.entities.comps.gather[r.me]!.t = sweep.sweetFrom;
      pressGather(r.s, r.me);
      return r.s.entities.comps.gather[r.me] === null;
    };
    expect(swings(false, true)).toBe(false);
    expect(swings(true, false)).toBe(false);
    expect(swings(true, true)).toBe(true);
  });

  it('Second Bloom: about one plant in five is ready again at once', () => {
    const again = (with75: boolean): number => {
      const r = rig(with75 ? 'foraging' : null);
      const node = nodeAt(r, 'node.herb_patch');
      let n = 0;
      for (let i = 0; i < 300; i++) {
        r.s.entities.comps.node[node]!.readyAt = 0;
        bag(r).slots.fill(null);
        expect(startGather(r.s, r.me, node)).toBe(true);
        resolveGather(r.s, r.me, 0);
        if (r.s.entities.comps.node[node]!.readyAt <= r.s.worldTick) n++;
      }
      return n;
    };
    expect(again(false)).toBe(0);
    expect(again(true)).toBeGreaterThan(35);
    expect(again(true)).toBeLessThan(90);
  });

  it('Read the Water: names what bites, the likeliest first', () => {
    const r = rig('fishing');
    const spot = nodeAt(r, 'node.fishing_sea');
    const seen = bitingAt(r.s, r.me, spot);
    expect(seen.length).toBeGreaterThan(1);
    expect(new Set(seen)).toEqual(
      new Set(yieldsFor(NODES['node.fishing_sea']!, r.s).map((y) => y.item)),
    );
    expect(bitingAt(r.s, r.me, nodeAt(r, 'node.copper_vein'))).toEqual([]);
    const none = rig(null);
    expect(bitingAt(none.s, none.me, nodeAt(none, 'node.fishing_sea'))).toEqual([]);
  });
});

describe('on the land', () => {
  it('Long Season: a crop in the ground grows on past its season', () => {
    const c = CROP_LIST.find((x) => x.seasons.length === 1)!;
    let t = DAY_TICKS / 2;
    while (c.seasons.includes(seasonOf(t))) t += DAY_TICKS;
    const p = {
      ...newPlot(),
      crop: c.id,
      watered: t,
      wetFor: DAY_TICKS,
      at: t,
      paidUntil: t + DAY_TICKS,
    };
    const dry = growthAt(p, t, t + DAY_TICKS / 4, () => 'rain', false);
    const long = growthAt(p, t, t + DAY_TICKS / 4, () => 'rain', true);
    expect(long).toBeGreaterThan(dry);
  });

  it('Good Name: a new animal comes with two hearts', () => {
    const hearts = (with75: boolean): number => {
      const r = rig(with75 ? 'husbandry' : null);
      r.s.entities.comps.skills[r.me]!.points['skill.husbandry'] = 75;
      earnCoin(r.s, r.me, 5000, 'seed');
      expect(leasePens(r.s, r.me, H.pens, 1)).toBe(true);
      expect(buyAnimal(r.s, r.me, 'animal.hen')).toBe(true);
      return heartsOf(r.s.husbandry.pens.flatMap((p) => p.animals)[0]!);
    };
    expect(hearts(true)).toBe(T75.goodNameHearts);
  });
});

describe('at a station', () => {
  it("Maker's Mark: a Masterwork you signed wears half as fast", () => {
    const wear = (with75: boolean, mark: boolean): number => {
      const r = rig(with75 ? 'smithing' : null);
      give(r.s, r.me, 'item.pick_iron', 1, 'start', {
        q: 3,
        ...(mark ? { mark: 1 as const } : {}),
      });
      const at = slotOf(r, 'item.pick_iron');
      const before = bag(r).slots[at]!.dur ?? ITEMS['item.pick_iron']!.durability!;
      const at0 = slotOf(r, 'item.pick_iron');
      for (let lost = 0; lost < 20;) if (useTool(r.s, r.me, at0)) lost++;
      return before - (bag(r).slots[slotOf(r, 'item.pick_iron')]!.dur ?? before);
    };
    expect(wear(false, true)).toBe(20);
    expect(wear(true, false)).toBe(20);
    expect(wear(true, true)).toBe(10);
  });

  it('Nothing Wasted: about a quarter of the planks come back', () => {
    const rec = Object.values(RECIPES).find(
      (x) =>
        x.craft === 'woodworking' && unitsOf(x).filter((u) => u === 'item.oak_plank').length === 2,
    )!;
    const back = (with75: boolean): number => {
      const r = rig(with75 ? 'woodworking' : null);
      spawnFixture(r.s, rec.station, 20, 21);
      r.run(1, { type: 'move', dir: 4 });
      r.run(6, { type: 'move', dir: null });
      let n = 0;
      for (let i = 0; i < 100; i++) {
        bag(r).slots.fill(null);
        for (const u of unitsOf(rec)) addItem(bag(r), u, 1);
        expect(startCraft(r.s, r.me, unitsOf(rec), { skipStep: true }), rec.id).toBe(true);
        n += countItem(bag(r), 'item.oak_plank');
      }
      return n;
    };
    expect(back(false)).toBe(0);
    expect(back(true)).toBeGreaterThan(30);
    expect(back(true)).toBeLessThan(75);
  });

  it('Lined: clothes you made keep a little of the weather off', () => {
    const r = rig('tailoring');
    const coat = Object.values(RECIPES).find(
      (x) => x.craft === 'tailoring' && ITEMS[x.result]?.equip?.slot === 'body',
    )!.result;
    const wear = (mark: boolean): number => {
      bag(r).slots.fill(null);
      bag(r).equipment.body = null;
      give(r.s, r.me, coat, 1, 'start', mark ? { mark: 1 } : {});
      equip(r.s, r.me, slotOf(r, coat));
      return linedKeeps(r.s, r.me);
    };
    expect(wear(false)).toBe(0);
    const bare = coldKept(r.s, r.me);
    expect(wear(true)).toBe(T75.linedKeeps);
    expect(coldKept(r.s, r.me)).toBeCloseTo(bare + T75.linedKeeps);
  });

  it('House Dish: the meal of the dish you name lasts twice as long', () => {
    const r = rig('cooking');
    learnRecipe(
      r.s,
      r.me,
      Object.values(RECIPES).find((x) => x.craft === 'cooking' && ITEMS[x.result]?.food?.fed)!.id,
    );
    const known = dishesKnown(r.s, r.me);
    expect(known.length).toBeGreaterThan(0);
    const dish = known[0]!;
    const eat = (): number => {
      r.s.entities.comps.statuses[r.me] = [];
      give(r.s, r.me, dish, 1, 'start');
      r.run(40);
      r.run(1, { type: 'use', slot: slotOf(r, dish) });
      const fed = r.s.entities.comps.statuses[r.me]!.find((x) => x.id === 'fed')!;
      return fed.until - r.s.tick;
    };
    const plain = eat();
    r.run(1, { type: 'mastery', what: 'houseDish', pick: 'item.never_made' });
    expect(r.s.entities.comps.journal[r.me]!.houseDish).toBeUndefined();
    r.run(1, { type: 'mastery', what: 'houseDish', pick: dish });
    expect(eat()).toBeGreaterThan(plain * 1.9);
    // Kept in the save, and let go again.
    const back = deserializeState(serializeState(r.s));
    expect(back.entities.comps.journal[r.me]!.houseDish).toBe(dish);
    r.run(1, { type: 'mastery', what: 'houseDish', pick: '' });
    expect(eat()).toBeLessThan(plain * 1.1);
  });

  it('Two in One: a Health potion gives back some Focus too, if that is the choice', () => {
    const drink = (pick: string | null): number => {
      const r = rig('alchemy');
      if (pick) r.run(1, { type: 'mastery', what: 'twoInOne', pick });
      const p = r.s.entities.comps.pools[r.me]!;
      p.foc = 0;
      p.hp = 10;
      give(r.s, r.me, 'item.potion_health_l', 1, 'start');
      r.s.events.list.length = 0;
      r.run(1, { type: 'use', slot: slotOf(r, 'item.potion_health_l') });
      expect(p.hp).toBeGreaterThan(10);
      return p.foc;
    };
    expect(drink('foc')).toBeGreaterThan(drink(null) + 50);
    expect(drink('hp')).toBe(drink(null));
  });

  it('Third Rune: gear of tier 5 and up takes a third, for a hand at rank 75', () => {
    const r = rig('enchanting');
    expect(runeSlots(r.s, r.me, 'item.sword_bog_iron')).toBe(3);
    expect(runeSlots(r.s, r.me, 'item.sword_steel')).toBe(2);
    r.s.entities.comps.skills[r.me]!.points['skill.enchanting'] = 74;
    expect(runeSlots(r.s, r.me, 'item.sword_bog_iron')).toBe(2);
  });

  it('Spare Hand: the second button holds the next thing on, clear of every other', () => {
    const inv = rig(null);
    give(inv.s, inv.me, 'item.potion_health_l', 2, 'start');
    give(inv.s, inv.me, 'item.dish_bread', 2, 'start');
    const prefs = { quickItems: ['item.potion_health_l', 'item.dish_bread'], quickPick: '' };
    expect(quickSecond(bag(inv), prefs)).toBe('item.dish_bread');
    expect(
      quickSecond(bag(inv), { quickItems: ['item.potion_health_l'], quickPick: '' }),
    ).toBeNull();
    for (const [w, h] of [
      [320, 568],
      [360, 640],
      [390, 844],
      [915, 412],
    ] as const)
      for (const scheme of ['flow', 'classic'] as const)
        for (const guard of [false, true]) {
          const l = computeLayout(w, h, false, { scheme, guard, spare: true });
          const q = l.buttons.quick2!;
          expect(q.x).toBeGreaterThanOrEqual(0);
          for (const [id, r] of Object.entries(l.buttons)) {
            if (id === 'quick2' || !r) continue;
            const ox = Math.min(q.x + q.w, r.x + r.w) - Math.max(q.x, r.x);
            const oy = Math.min(q.y + q.h, r.y + r.h) - Math.max(q.y, r.y);
            expect(ox > 0 && oy > 0, `${scheme} ${w}x${h} ${guard} ${id}`).toBe(false);
          }
        }
    expect(computeLayout(360, 800, false).buttons.quick2).toBeUndefined();
  });
});

describe('with people', () => {
  it('First Name: a friend behind the counter opens at a better price', () => {
    const open = (with75: boolean): number => {
      const r = rig(with75 ? 'bartering' : null);
      r.s.entities.comps.avatar[r.me]!.coin = 5000;
      spawnNpc(r.s, 'npc.shopkeeper', 20, 19);
      r.s.friends.points['npc.shopkeeper'] = 5000;
      r.run(1);
      give(r.s, r.me, 'item.sword_iron', 1, 'start');
      r.run(1, {
        type: 'haggle',
        shop: 'shop.brin',
        step: 'start',
        dir: 'sell',
        lot: [{ item: 'item.sword_iron', slot: slotOf(r, 'item.sword_iron'), qty: 1 }],
      });
      return haggleOf(r.s, r.me)!.cur;
    };
    expect(open(true)).toBeGreaterThan(open(false));
  });

  it('Two at Heel: a second one walks along, once the first is out', () => {
    const r = rig('taming');
    const kinds = Object.keys(TAMEABLES).slice(0, 2);
    kinds.forEach((kind, i) =>
      r.s.taming.owned.push({
        id: i + 1,
        kind,
        name: `Pal ${i}`,
        role: TAMEABLES[kind]!.roles[0]!,
        goodDays: 0,
        countedDay: -1,
      } as never),
    );
    r.run(1, { type: 'companion', op: 'out', id: 1 });
    expect(companionsView(r.s).rows.map((x) => x.canSecond)).toEqual([false, true]);
    r.run(3, { type: 'companion', op: 'second', id: 2 });
    expect(companionDrawList(r.s)).toHaveLength(2);
    expect(companionsView(r.s).rows[1]).toMatchObject({ id: 2, second: true });
    // Saved as a choice, never as a body.
    const back = deserializeState(serializeState(r.s));
    expect(back.taming.second).toBe(2);
    r.run(2, { type: 'companion', op: 'second', id: 2 });
    expect(companionDrawList(r.s)).toHaveLength(1);
    // Without the technique the ask is refused.
    r.s.entities.comps.skills[r.me]!.points['skill.taming'] = 74;
    r.run(2, { type: 'companion', op: 'second', id: 2 });
    expect(companionDrawList(r.s)).toHaveLength(1);
  });
});

describe('out in the world', () => {
  it('Nothing Out There: the cold fills a third more slowly', () => {
    const cold = (with75: boolean): number => {
      const r = rig(with75 ? 'survival' : null);
      r.s.region = 'frostspine';
      const f = feetAt(240, 50);
      r.s.entities.comps.pos[r.me] = { x: f.x, y: f.y };
      r.s.world = { solidAt: () => 0, terrainAt: () => Terrain.Snow };
      r.run(300);
      return r.s.frost.cold;
    };
    const plain = cold(false);
    expect(plain).toBeGreaterThan(0);
    expect(plain).toBeLessThan(FROST.cold.full);
    expect(cold(true) / plain).toBeCloseTo(T75.weatherPct / 100, 1);
  });

  it('No Ledge Needed: one breath caught on the wall between two ledges', () => {
    const falls = (with75: boolean): number => {
      const r = rig(with75 ? 'athletics' : null);
      r.s.region = 'ironvale';
      r.s.world = {
        solidAt: () => Solid.None,
        terrainAt: (_x: number, y: number) => (y >= 5 && y < 20 ? Terrain.Holds : Terrain.Snow),
      };
      const f = feetAt(5, 20);
      r.s.entities.comps.pos[r.me] = { x: f.x, y: f.y };
      applyAvatarCommand(r.s, r.me, { type: 'move', dir: 0, full: true });
      const step = (): void => {
        clearEvents(r.s.events);
        r.s.tick++;
        movementSystem(r.s);
        climbSystem(r.s);
      };
      for (let i = 0; i < 40; i++) step();
      applyAvatarCommand(r.s, r.me, { type: 'move', dir: null });
      let empty = 0;
      for (let i = 0; i < 6; i++) {
        r.s.entities.comps.pools[r.me]!.sta = 0;
        step();
        empty++;
        if (r.s.events.list.some((e) => e.type === 'slipped')) return empty;
      }
      return empty;
    };
    expect(falls(true)).toBe(falls(false) + 1);
  });

  it('The Lie of It: the map shows edges of places not found yet, and no names', () => {
    const ctx = {
      region: 'dawnmeadow',
      regionName: 'Dawnmeadow',
      chunks: DAWNMEADOW.chunks,
      landmarks: DAWNMEADOW.landmarks,
      waystones: DAWNMEADOW.waystones,
    };
    const r = rig('cartography');
    r.s.region = 'dawnmeadow';
    const v = mapView(r.s, r.me, ctx);
    expect(v.edges.length).toBeGreaterThan(3);
    expect(Object.keys(v.edges[0]!).sort()).toEqual(['r', 'x', 'y']);
    const none = rig(null);
    none.s.region = 'dawnmeadow';
    expect(mapView(none.s, none.me, ctx).edges).toEqual([]);
  });

  it('Old Hand: an inscription a few steps off is read in passing, and pays once', () => {
    const xp = (with75: boolean, tiles: number): number[] => {
      const r = rig(with75 ? 'deciphering' : null);
      const kind = Object.values(FIXTURES).find((x) => x.type === 'tablet')!.kind;
      spawnFixture(r.s, kind, 20 + tiles, 20);
      const got = (): number => r.s.ledger.xpEarned['skill.deciphering'] ?? 0;
      r.run(60);
      const first = got();
      r.run(120);
      return [first, got()];
    };
    expect(xp(false, 3)).toEqual([0, 0]);
    const [first, later] = xp(true, 3);
    expect(first).toBeGreaterThan(0);
    expect(later).toBe(first);
    expect(xp(true, 12)).toEqual([0, 0]);
  });

  it("Room Sense: a dungeon's next room is on the map before its door opens", () => {
    const seen = (with75: boolean): number => {
      const r = rig(with75 ? 'delving' : null);
      r.s.region = 'dawnmeadow';
      const d = builtDungeonsOf('dawnmeadow')[0]!;
      const a = d.rooms().find((x) => x.id === d.roomId(d.def.edges[0]!.from))!;
      const f = feetAt(Math.floor((a.x0 + a.x1) / 2), Math.floor((a.y0 + a.y1) / 2));
      r.s.entities.comps.pos[r.me] = { x: f.x, y: f.y };
      mapSystem(r.s);
      const fog = regionFog(r.s, 'dawnmeadow') as unknown as Record<string, { length: number }>;
      return JSON.stringify(fog).length;
    };
    expect(seen(true)).toBeGreaterThan(seen(false));
  });
});
