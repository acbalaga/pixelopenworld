import { describe, expect, it } from 'vitest';
import { SHOP_BALANCE as B } from '../../src/content/balance/shop';
import { ITEMS } from '../../src/content/items';
import type { Quality } from '../../src/content/items/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  bestPrice,
  buyPrice,
  highestSell,
  lowestBuy,
  offerPrice,
  sellPrice,
} from '../../src/sim/economy';
import { countItem } from '../../src/sim/items';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { lotAsk, lotOpen, lotPieces, lotReach, type LotLine } from '../../src/sim/lot';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type ItemStack,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { shopPurse, type LotAsk } from '../../src/sim/trade';
import { buyLot, haggleStop, sellLot, sellRows, undoCommands } from '../../src/ui/menu/shopModel';

/** One haggle over a whole basket (POW-M8-28). */
const OPEN = { solidAt: (): number => 0 };
const BRIN = 'shop.brin';
const line = (open: number, qty: number, moves = true, slot = -1): LotLine => ({
  item: `item.${open}_${slot}`,
  slot,
  qty,
  open,
  moves,
});

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
}
function rig(seed: number, coin = 5000, bag: ItemStack[] = []): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = OPEN;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  s.entities.comps.avatar[me]!.coin = coin;
  spawnNpc(s, 'npc.shopkeeper', 20, 19);
  const inv = s.entities.comps.inventory[me]!;
  inv.slots = inv.slots.map((_, i) => (bag[i] ? { ...bag[i]! } : null));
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
const start = (dir: 'buy' | 'sell', lot: LotAsk[]): Command => ({
  type: 'haggle',
  shop: BRIN,
  step: 'start',
  dir,
  lot,
});
const say = (step: 'low' | 'fair' | 'accept' | 'cancel'): Command => ({
  type: 'haggle',
  shop: BRIN,
  step,
});
const coin = (r: Rig): number => r.s.entities.comps.avatar[r.me]!.coin;
const inv = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
const npc = (r: Rig) => r.s.entities.comps.npc.find((n) => n?.id === 'npc.shopkeeper')!;
const of = <T extends SimEvent['type']>(r: Rig, type: T) =>
  r.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);

describe('the sum of a lot', () => {
  it('one piece haggles exactly as it always did', () => {
    for (const dir of ['buy', 'sell'] as const)
      for (let open = 1; open <= 400; open++)
        for (const kind of ['low', 'fair'] as const)
          expect(lotAsk(dir, [line(open, 1)], kind), `${dir} ${kind} ${open}`).toBe(
            offerPrice(dir, open, kind),
          );
  });

  it('every sum splits into whole prices that add up, none past what one piece can reach', () => {
    const lots = [
      [line(9, 10)],
      [line(38, 3), line(15, 10), line(9, 10), line(150, 1)],
      [line(1, 58, true, 0), line(2, 28, true, 1), line(6, 9, true, 2)],
      [line(19, 7), line(40, 5, false), line(101, 4)],
    ];
    for (const dir of ['buy', 'sell'] as const)
      for (const lot of lots) {
        const open = lotOpen(lot);
        const most = lotReach(dir, lot);
        for (let move = 0; move <= most; move++) {
          const sum = dir === 'buy' ? open - move : open + move;
          const pieces = lotPieces(dir, lot, sum);
          expect(pieces.reduce((n, p) => n + p.each * p.qty, 0)).toBe(sum);
          for (const l of lot) {
            const mine = pieces.filter((p) => p.item === l.item);
            expect(mine.reduce((n, p) => n + p.qty, 0)).toBe(l.qty);
            const best = l.moves ? bestPrice(dir, l.open) : l.open;
            for (const p of mine) {
              expect(p.each).toBeGreaterThanOrEqual(Math.min(best, l.open));
              expect(p.each).toBeLessThanOrEqual(Math.max(best, l.open));
            }
          }
        }
      }
  });

  it('a heap of cheap things moves by its share, not a coin apiece', () => {
    const heap = [line(1, 58, true, 0)];
    expect(lotReach('sell', heap)).toBe(Math.floor((58 * B.haggleMaxPct) / 100));
    expect(lotReach('sell', heap, 60)).toBe(2);
    expect(lotReach('sell', heap, 58)).toBe(0);
  });

  it('no lot of any item can be bought under what it sells for', () => {
    for (const item of Object.values(ITEMS)) {
      if (item.value <= 0) continue;
      for (const q of [0, 3] as Quality[])
        for (const region of Object.keys(B.regionPct)) {
          const b = [line(buyPrice(item.id, q, region), 7)];
          const cheapest = lotPieces('buy', b, lotAsk('buy', b, 'low'));
          for (const p of cheapest) {
            const paid = Math.max(1, Math.ceil((p.each * (100 - B.hagglerPathPct)) / 100));
            expect(paid, item.id).toBeGreaterThanOrEqual(lowestBuy(item.id, q, region));
          }
          const s = [line(sellPrice(item.id, q, region), 7)];
          if (s[0]!.open === 0) continue;
          for (const p of lotPieces('sell', s, lotAsk('sell', s, 'low')))
            expect(p.each, item.id).toBeLessThanOrEqual(highestSell(item.id, q, region));
        }
    }
  });
});

describe('a haggle over a basket', () => {
  const goods = (): ItemStack[] => [
    { item: 'item.moss_tuft', qty: 40 },
    { item: 'item.copper_ore', qty: 15 },
  ];

  it('sells the whole basket at the sum agreed, as one win, and Undo takes it all back', () => {
    let wins = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const r = rig(seed, 0, goods());
      const rows = sellRows(r.s, r.me, BRIN);
      const basket = new Map(rows.map((x) => [x.key, x.qty]));
      const purse = shopPurse(r.s, BRIN);
      r.tick(start('sell', sellLot(rows, basket)));
      const open = of(r, 'haggleStep')[0]!.price;
      expect(open).toBe(rows.reduce((n, x) => n + x.each * x.qty, 0));
      r.tick(say('fair'));
      const end = of(r, 'haggleEnded')[0];
      if (!end?.won) continue;
      wins++;
      expect(end).toMatchObject({ units: 55, kinds: 2 });
      expect(end.price).toBeGreaterThan(open);
      expect(coin(r)).toBe(end.price);
      expect(shopPurse(r.s, BRIN)).toBe(purse - end.price);
      expect(inv(r).slots.every((x) => x === null)).toBe(true);
      expect(of(r, 'haggleWon')).toHaveLength(1);
      // A haggled sale is no plain sale, whatever its size.
      expect(r.s.entities.comps.deeds[r.me]!.counts['deed.plain_sales'] ?? 0).toBe(0);
      r.tick(...undoCommands(r.s, BRIN, of(r, 'sold').length));
      expect(coin(r)).toBe(0);
      expect(countItem(inv(r), 'item.moss_tuft')).toBe(40);
      expect(countItem(inv(r), 'item.copper_ore')).toBe(15);
    }
    expect(wins).toBeGreaterThan(3);
  });

  it('buys the whole basket at the sum agreed, within what the save checks allow', () => {
    let wins = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const r = rig(seed);
      const basket = new Map([
        ['item.shield_wood', 2],
        ['item.dish_bread', 5],
        ['item.cap_wool', 3],
      ]);
      r.tick(start('buy', buyLot(basket)));
      expect(of(r, 'shopDenied')).toHaveLength(0);
      r.tick(say('low'));
      r.tick(say('accept'));
      const end = of(r, 'haggleEnded')[0];
      if (!end?.won) continue;
      wins++;
      expect(coin(r)).toBe(5000 - end.price);
      expect(r.s.ledger.coinSpent.purchase).toBe(end.price);
      let least = 0;
      for (const [item, qty] of basket) {
        expect(countItem(inv(r), item)).toBe(qty);
        least += lowestBuy(item) * qty;
      }
      expect(end.price).toBeGreaterThanOrEqual(least);
    }
    expect(wins).toBeGreaterThan(2);
  });

  it('a refusal trades nothing and closes everything in it to haggling until dawn', () => {
    let seen = false;
    for (let seed = 1; seed <= 100 && !seen; seed++) {
      const r = rig(seed, 0, goods());
      const lot = [
        { slot: 0, qty: 40 },
        { slot: 1, qty: 15 },
      ];
      r.tick(start('sell', lot));
      r.tick(say('low'));
      if (!of(r, 'haggleEnded')[0]?.refused) continue;
      seen = true;
      expect(coin(r)).toBe(0);
      expect(npc(r).locked.sort()).toEqual(['item.copper_ore', 'item.moss_tuft']);
      expect(haggleStop(r.s, r.me, BRIN, 'sell', lot)).toBe('locked');
      r.events.length = 0;
      r.tick(start('sell', lot));
      expect(of(r, 'shopDenied')[0]).toMatchObject({ reason: 'locked' });
    }
    expect(seen).toBe(true);
  });

  it('what is closed to haggling goes along at its opening price', () => {
    const r = rig(3, 0, goods());
    npc(r).locked.push('item.moss_tuft');
    const each = sellPrice('item.copper_ore');
    r.tick(
      start('sell', [
        { slot: 0, qty: 40 },
        { slot: 1, qty: 15 },
      ]),
    );
    const lines = r.s.haggleLot!.lines;
    expect(lines.map((l) => l.moves)).toEqual([false, true]);
    expect(lotReach('sell', lines)).toBe(
      Math.min(15, Math.max(1, Math.floor((15 * each * B.haggleMaxPct) / 100))),
    );
  });

  it('never asks a shopkeeper for more than they have', () => {
    const r = rig(3, 0, goods());
    const lot = [{ slot: 0, qty: 40 }];
    npc(r).purse = 40 * sellPrice('item.moss_tuft');
    expect(haggleStop(r.s, r.me, BRIN, 'sell', lot)).toBe('purse');
    npc(r).purse += 1;
    expect(haggleStop(r.s, r.me, BRIN, 'sell', lot)).toBe(null);
    r.tick(start('sell', lot), say('low'), say('low'), say('accept'));
    expect(shopPurse(r.s, BRIN)).toBeGreaterThanOrEqual(0);
    expect(of(r, 'shopDenied')).toHaveLength(0);
  });

  it('goes through whole or not at all', () => {
    // Coin for the first item only.
    const poor = rig(5, buyPrice('item.shield_wood') + 5);
    poor.tick(
      start('buy', [
        { item: 'item.shield_wood', qty: 1 },
        { item: 'item.cap_wool', qty: 2 },
      ]),
      say('accept'),
    );
    expect(of(poor, 'shopDenied')[0]).toMatchObject({ reason: 'coin' });
    expect(of(poor, 'bought')).toHaveLength(0);
    expect(coin(poor)).toBe(buyPrice('item.shield_wood') + 5);
    // Room for the first item only.
    const full = rig(5);
    inv(full).slots.forEach((_, i) => (inv(full).slots[i] = { item: 'item.moss_tuft', qty: 99 }));
    inv(full).slots[0] = null;
    full.tick(
      start('buy', [
        { item: 'item.shield_wood', qty: 1 },
        { item: 'item.cap_wool', qty: 1 },
      ]),
      say('accept'),
    );
    expect(of(full, 'shopDenied')[0]).toMatchObject({ reason: 'bag' });
    expect(coin(full)).toBe(5000);
    // Part of what was on the counter is gone.
    const gone = rig(5, 0, goods());
    gone.tick(
      start('sell', [
        { slot: 0, qty: 40 },
        { slot: 1, qty: 15 },
      ]),
    );
    inv(gone).slots[1]!.qty = 3;
    gone.tick(say('accept'));
    expect(of(gone, 'sold')).toHaveLength(0);
    expect(coin(gone)).toBe(0);
  });

  it('a haggle left open in a save is walked away from', () => {
    const r = rig(3, 0, goods());
    r.tick(start('sell', [{ slot: 0, qty: 40 }]));
    expect(r.s.entities.comps.haggle[r.me]).not.toBeNull();
    const back = deserializeState(serializeState(r.s), OPEN);
    back.region = r.s.region!;
    expect(back.haggleLot).toBeUndefined();
    stepWorld(back, r.me, { commands: [say('accept')] });
    expect(back.entities.comps.haggle[r.me]).toBeNull();
    expect(back.entities.comps.avatar[r.me]!.coin).toBe(0);
  });

  it('says when a price is too low to haggle down', () => {
    const r = rig(3);
    const cheap = Object.keys(npc(r).stock).find((i) => {
      const open = buyPrice(i);
      return bestPrice('buy', open) === open;
    })!;
    expect(haggleStop(r.s, r.me, BRIN, 'buy', [{ item: cheap, qty: 5 }])).toBe('cheap');
    expect(haggleStop(r.s, r.me, BRIN, 'buy', [{ item: 'item.shield_wood', qty: 1 }])).toBe(null);
  });

  it('drops a malformed lot', () => {
    const ok = (lot: unknown, dir = 'buy'): boolean =>
      validateCommand({ type: 'haggle', shop: BRIN, step: 'start', dir, lot }).ok;
    expect(ok([{ item: 'item.cap_wool', qty: 2 }])).toBe(true);
    expect(ok([{ slot: 2, qty: 2 }], 'sell')).toBe(true);
    for (const bad of [
      [],
      'x',
      [null],
      [{ item: 'item.cap_wool', qty: 0 }],
      [{ item: 'item.cap_wool', qty: 1.5 }],
      [{ item: '<b>', qty: 1 }],
      [{ slot: 2, qty: 1 }],
    ])
      expect(ok(bad), JSON.stringify(bad)).toBe(false);
    // The same slot twice is no way to sell it twice.
    const r = rig(3, 0, goods());
    r.tick(
      start('sell', [
        { slot: 0, qty: 40 },
        { slot: 0, qty: 40 },
      ]),
    );
    expect(r.s.entities.comps.haggle[r.me]).toBeNull();
  });
});
