import { describe, expect, it } from 'vitest';
import { SHOP_BALANCE as B } from '../../src/content/balance/shop';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { countItem, newStack } from '../../src/sim/items';
import { quiverOf } from '../../src/sim/quiver';
import { createDemoState, type ItemStack, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { shopPurse } from '../../src/sim/trade';
import {
  buyCommands,
  buyLimit,
  buyRows,
  buyTotal,
  keepId,
  mendAll,
  mendRows,
  roomLeft,
  sellCommands,
  sellersStand,
  sellMax,
  sellPick,
  sellRows,
  sellTotal,
  undoCommands,
} from '../../src/ui/menu/shopModel';
import { wantedItems } from '../../src/sim/requestLog';

/** Baskets at the counter (POW-M8-28): the limits, and that a stack at once is a stack one by one. */
const OPEN = { solidAt: (): number => 0 };
const BRIN = 'shop.brin';

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
}
function rig(coin = 500, bag: ItemStack[] = []): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = OPEN;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  s.entities.comps.avatar[me]!.coin = coin;
  spawnNpc(s, 'npc.shopkeeper', 20, 19);
  const inv = s.entities.comps.inventory[me]!;
  inv.slots = inv.slots.map((_, i) => bag[i] ?? null);
  const events: SimEvent[] = [];
  const tick = (...cmds: Command[]): void => {
    for (const c of cmds) expect(validateCommand(c).ok).toBe(true);
    stepWorld(s, me, { commands: cmds });
    events.push(...s.events.list);
  };
  tick();
  events.length = 0;
  return { s, me, events, tick };
}
const coin = (r: Rig): number => r.s.entities.comps.avatar[r.me]!.coin;
const inv = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
const npc = (r: Rig) => r.s.entities.comps.npc.find((n) => n?.id === 'npc.shopkeeper')!;
/** Everything a trade may change that is not a tick count. */
const after = (r: Rig) => ({
  coin: coin(r),
  purse: shopPurse(r.s, BRIN),
  bag: inv(r).slots,
  stock: npc(r).stock,
  ledger: r.s.ledger,
  xp: r.s.entities.comps.skills[r.me]!.xp['skill.bartering'],
  points: r.s.entities.comps.skills[r.me]!.points['skill.bartering'],
  sales: r.s.entities.comps.deeds[r.me]!.counts['deed.plain_sales'],
  renown: r.s.entities.comps.journal[r.me]!.tradeCoin,
});

describe('a basket comes to what single taps come to', () => {
  it('sells a stack for the same coin, XP, deeds and standing as one by one', () => {
    const bag = (): ItemStack[] => [{ item: 'item.moss_tuft', qty: 30 }];
    const one = rig(0, bag());
    for (let i = 0; i < 30; i++) one.tick({ type: 'sell', shop: BRIN, slot: 0, qty: 1 });
    const all = rig(0, bag());
    const rows = sellRows(all.s, all.me, BRIN);
    const basket = new Map([[rows[0]!.key, 30]]);
    const due = sellTotal(rows, basket);
    all.tick(...sellCommands(BRIN, rows, basket));
    expect(due).toBeGreaterThan(0);
    expect(coin(all)).toBe(due);
    expect(after(all)).toEqual(after(one));
    expect(after(all).sales).toBe(30);
  });

  it('buys several things for the same coin and stock as one by one', () => {
    const one = rig();
    for (let i = 0; i < 6; i++)
      one.tick({ type: 'buy', shop: BRIN, item: 'item.dish_bread', qty: 1 });
    for (let i = 0; i < 2; i++)
      one.tick({ type: 'buy', shop: BRIN, item: 'item.cap_wool', qty: 1 });
    const all = rig();
    const basket = new Map([
      ['item.dish_bread', 6],
      ['item.cap_wool', 2],
    ]);
    const due = buyTotal(buyRows(all.s, all.me, BRIN), basket);
    all.tick(...buyCommands(BRIN, basket));
    expect(coin(all)).toBe(500 - due);
    expect(after(all)).toEqual(after(one));
  });

  it('goods sold in circles pay their coin but teach nothing more', () => {
    const r = rig(0, [{ item: 'item.moss_tuft', qty: 20 }]);
    r.tick({ type: 'sell', shop: BRIN, slot: 0, qty: 20 });
    const first = after(r);
    r.tick({ type: 'buyback', shop: BRIN, index: 0 });
    r.tick({ type: 'sell', shop: BRIN, slot: 0, qty: 20 });
    expect(after(r)).toMatchObject({ coin: first.coin, xp: first.xp, sales: first.sales });
    // What the circle did not hold still counts.
    inv(r).slots[0] = { item: 'item.moss_tuft', qty: 5 };
    r.tick({ type: 'sell', shop: BRIN, slot: 0, qty: 5 });
    expect(after(r).sales).toBe(25);
  });
});

describe('what the Bag offers', () => {
  it('puts equal stacks on one row, and quality, maker and affixes on rows of their own', () => {
    const r = rig(0, [
      { item: 'item.moss_tuft', qty: 40 },
      { item: 'item.moss_tuft', qty: 7 },
      { item: 'item.copper_ingot', qty: 2 },
      { item: 'item.copper_ingot', qty: 2, q: 1 },
      { item: 'item.copper_ingot', qty: 2, mark: 1 },
    ]);
    const rows = sellRows(r.s, r.me, BRIN);
    expect(rows.map((x) => [x.item, x.q, x.marked, x.qty])).toEqual([
      ['item.moss_tuft', 0, false, 47],
      ['item.copper_ingot', 0, false, 2],
      ['item.copper_ingot', 1, false, 2],
      ['item.copper_ingot', 0, true, 2],
    ]);
    // The small stack empties first, which frees a slot soonest.
    expect(sellCommands(BRIN, rows, new Map([[rows[0]!.key, 10]]))).toEqual([
      { type: 'sell', shop: BRIN, slot: 1, qty: 7 },
      { type: 'sell', shop: BRIN, slot: 0, qty: 3 },
    ]);
  });

  it('sells the most worn of the same gear first, and never lists what is worn', () => {
    const cap = (dur: number): ItemStack => ({ ...newStack('item.cap_wool', 1), dur });
    const r = rig(0, [cap(30), cap(5), cap(20)]);
    inv(r).equipment.head = cap(1);
    const rows = sellRows(r.s, r.me, BRIN);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.slots.map((s) => s.slot)).toEqual([1, 2, 0]);
  });

  it('a kept thing goes last and cannot be picked, by its quality', () => {
    const r = rig(0, [
      { item: 'item.copper_ingot', qty: 2 },
      { item: 'item.copper_ingot', qty: 2, q: 1 },
    ]);
    const rows = sellRows(r.s, r.me, BRIN, { keep: [keepId('item.copper_ingot')] });
    expect(rows.map((x) => [x.q, x.kept])).toEqual([
      [1, false],
      [0, true],
    ]);
    expect(sellMax(r.s, BRIN, rows, new Map(), rows[1]!.key)).toBe(0);
    expect(sellMax(r.s, BRIN, rows, new Map(), rows[0]!.key)).toBe(2);
  });

  it('sorts by worth and by name, and shows one kind', () => {
    const r = rig(0, [
      { item: 'item.moss_tuft', qty: 3 },
      { item: 'item.copper_ingot', qty: 5 },
      { item: 'item.dish_bread', qty: 1 },
    ]);
    const worth = sellRows(r.s, r.me, BRIN, { sort: 'worth' });
    expect(worth[0]!.item).toBe('item.copper_ingot');
    expect(sellRows(r.s, r.me, BRIN, { sort: 'name' })[0]!.item).toBe('item.dish_bread');
    expect(sellRows(r.s, r.me, BRIN, { show: 'food' }).map((x) => x.item)).toEqual([
      'item.dish_bread',
    ]);
  });

  it('sets aside what a request wants, and warns of the only tool', () => {
    const r = rig(0, [
      { item: 'item.moss_tuft', qty: 12 },
      newStack('item.pick_copper', 1),
      newStack('item.hoe', 1),
      newStack('item.hoe', 1),
    ]);
    r.s.entities.comps.journal[r.me]!.requests['request.test'] = {
      state: 'active',
      solution: null,
      prog: { a: { step: 0, p: { n: 0, t0: 0 } }, b: { step: 0, p: { n: 0, t0: 0 } } },
      progress: 0,
      gen: {
        id: 'request.test',
        solutions: [
          {
            id: 'a',
            labelKey: '',
            steps: [{ kind: 'deliver', item: 'item.moss_tuft', qty: 5, to: 'npc.guard' }],
          },
          {
            id: 'b',
            labelKey: '',
            steps: [{ kind: 'deliver', item: 'item.moss_tuft', qty: 3, to: 'npc.guard' }],
          },
        ],
      } as never,
    };
    expect(wantedItems(r.s, r.me).get('item.moss_tuft')).toBe(5);
    const rows = sellRows(r.s, r.me, BRIN);
    const moss = rows.find((x) => x.item === 'item.moss_tuft')!;
    expect(sellPick(moss)).toBe(7);
    expect(sellPick({ qty: 4, wanted: 5 })).toBe(1);
    // The player may still sell all of it.
    expect(sellMax(r.s, BRIN, rows, new Map(), moss.key)).toBe(12);
    const tools = sellRows(r.s, r.me, 'shop.tobin').filter((x) => ITEMS[x.item]?.tool);
    expect(tools.map((x) => [x.item, x.onlyTool])).toEqual([
      ['item.pick_copper', true],
      ['item.hoe', false],
    ]);
  });
});

describe('what a basket can hold', () => {
  it('a sale stops at what the shopkeeper can pay, over the whole basket', () => {
    const r = rig(0, [
      { item: 'item.copper_ingot', qty: 60 },
      { item: 'item.moss_tuft', qty: 90 },
    ]);
    const rows = sellRows(r.s, r.me, BRIN);
    const [ingot, moss] = [rows[0]!, rows[1]!];
    const purse = shopPurse(r.s, BRIN);
    const alone = sellMax(r.s, BRIN, rows, new Map(), ingot.key);
    expect(alone).toBe(Math.floor(purse / ingot.each));
    const basket = new Map([[ingot.key, alone]]);
    basket.set(moss.key, sellMax(r.s, BRIN, rows, basket, moss.key));
    expect(sellTotal(rows, basket)).toBeLessThanOrEqual(purse);
    r.tick(...sellCommands(BRIN, rows, basket));
    expect(r.events.filter((e) => e.type === 'shopDenied')).toEqual([]);
    expect(coin(r)).toBe(sellTotal(rows, basket));
  });

  it('a purchase stops at the coin, the shelf or the Bag, and says which', () => {
    const rows = (r: Rig) => buyRows(r.s, r.me, BRIN);
    const limit = (r: Rig, item: string, basket = new Map<string, number>()) =>
      buyLimit(r.s, r.me, rows(r), basket, item);
    const rich = rig(100_000);
    expect(limit(rich, 'item.dish_bread')).toEqual({ max: 10, stop: 'stock' });
    const bread = rows(rich).find((x) => x.key === 'item.dish_bread')!.each;
    expect(limit(rig(bread * 4), 'item.dish_bread')).toEqual({ max: 4, stop: 'coin' });
    expect(
      limit(rig(bread * 4), 'item.dish_bread', new Map([['item.herb_tea', 1]])).max,
    ).toBeLessThan(4);
    // One free slot: a cap takes it, and then no bread fits.
    const full = rig(100_000);
    inv(full).slots = inv(full).slots.map((_, i) =>
      i === 0 ? null : newStack('item.belt_leather', 1),
    );
    expect(limit(full, 'item.cap_wool')).toEqual({ max: 1, stop: 'bag' });
    expect(limit(full, 'item.dish_bread', new Map([['item.cap_wool', 1]]))).toEqual({
      max: 0,
      stop: 'bag',
    });
  });

  it('every limit it gives the sim accepts, whole', () => {
    for (const purse of [7, 40, 333, 5000]) {
      const r = rig(purse);
      const rows = buyRows(r.s, r.me, BRIN);
      const basket = new Map<string, number>();
      for (const x of rows) {
        const { max } = buyLimit(r.s, r.me, rows, basket, x.key);
        if (max > 0) basket.set(x.key, max);
      }
      const due = buyTotal(rows, basket);
      r.tick(...buyCommands(BRIN, basket));
      expect(r.events.filter((e) => e.type === 'shopDenied')).toEqual([]);
      expect(coin(r)).toBe(purse - due);
      for (const [item, qty] of basket)
        if (!ITEMS[item]?.ammo) expect(countItem(inv(r), item)).toBe(qty);
    }
  });

  it('arrows are counted against the quiver, not the Bag', () => {
    const r = rig();
    const ammo = ITEMS['item.arrow_bundle']!.ammo!;
    const empty = roomLeft(r.s, r.me, new Map(), 'item.arrow_bundle');
    quiverOf(r.s, r.me)!.n[ammo.tier]! += ammo.per * 2;
    expect(roomLeft(r.s, r.me, new Map(), 'item.arrow_bundle')).toBe(empty - 2);
  });

  it('sellers of one item share the room in the Bag, unless the rest goes to the chest', () => {
    const r = rig(100_000);
    inv(r).slots = inv(r).slots.map((_, i) => (i === 0 ? null : newStack('item.belt_leather', 1)));
    const max = ITEMS['item.copper_ingot']!.stack;
    const rows = [
      { key: '1', each: 1, left: max },
      { key: '2', each: 1, left: max },
    ];
    const itemOf = (): string => 'item.copper_ingot';
    const basket = new Map([['1', max - 3]]);
    expect(buyLimit(r.s, r.me, rows, basket, '2', { itemOf }).max).toBe(3);
    expect(buyLimit(r.s, r.me, rows, basket, '2', { itemOf, overflows: true }).max).toBe(
      Math.min(max, 99),
    );
  });
});

describe('undo and mending', () => {
  it('a market basket is only sent while its sellers still have it at that price', () => {
    const shown = [
      { slot: 4, price: 13, qty: 4 },
      { slot: 9, price: 14, qty: 3 },
    ];
    const basket = new Map([['4', 4]]);
    expect(sellersStand(shown, shown, basket)).toBe(true);
    expect(sellersStand(shown, [{ slot: 4, price: 13, qty: 3 }], basket)).toBe(false);
    expect(sellersStand(shown, [{ slot: 4, price: 12, qty: 4 }], basket)).toBe(false);
    expect(sellersStand(shown, [shown[1]!], basket)).toBe(false);
  });

  it('undo takes back exactly the last basket', () => {
    const r = rig(10, [
      { item: 'item.moss_tuft', qty: 4 },
      { item: 'item.copper_ingot', qty: 2 },
      { item: 'item.dish_bread', qty: 1 },
    ]);
    r.tick({ type: 'sell', shop: BRIN, slot: 2, qty: 1 });
    const before = { coin: coin(r), purse: shopPurse(r.s, BRIN) };
    const rows = sellRows(r.s, r.me, BRIN);
    const cmds = sellCommands(BRIN, rows, new Map(rows.map((x) => [x.key, x.qty])));
    r.tick(...cmds);
    expect(coin(r)).toBeGreaterThan(before.coin);
    r.tick(...undoCommands(r.s, BRIN, cmds.length));
    expect({ coin: coin(r), purse: shopPurse(r.s, BRIN) }).toEqual(before);
    expect(countItem(inv(r), 'item.moss_tuft')).toBe(4);
    expect(countItem(inv(r), 'item.dish_bread')).toBe(0);
    expect(npc(r).buyback).toHaveLength(1);
    expect(undoCommands(r.s, BRIN, 2)).toEqual([]);
    expect(undoCommands(r.s, BRIN, B.buybackSlots + 1)).toEqual([]);
  });

  it('mending everything costs the sum of its parts', () => {
    const r = rig(5000, [
      { ...newStack('item.cap_wool', 1), dur: 1 },
      { ...newStack('item.shield_wood', 1), dur: 1 },
    ]);
    const rows = mendRows(r.s, r.me);
    const all = mendAll(r.s, BRIN, rows);
    expect(rows.length).toBeGreaterThanOrEqual(2);
    expect(all.cost).toBe(rows.reduce((n, x) => n + x.cost, 0));
    r.tick(...all.commands);
    expect(coin(r)).toBe(5000 - all.cost);
    expect(mendRows(r.s, r.me)).toEqual([]);
  });
});
