import { describe, expect, it } from 'vitest';
import { CARAVANS as C, CARAVAN_TOWNS } from '../../src/content/balance/caravans';
import { DAYS_PER_SEASON, SEASONS } from '../../src/content/balance/time';
import { WORKERS } from '../../src/content/balance/automation';
import { ITEMS } from '../../src/content/items';
import { purchaseRange } from '../../src/save/integrity/bounds';
import { validateSave } from '../../src/save/integrity';
import {
  endAt,
  payFor,
  payMost,
  quoteOf,
  roadTicks,
  shortagesOf,
  startCaravan,
  townEnd,
  wantOf,
  WHATEVER,
  whyNotCaravan,
} from '../../src/sim/automation/caravan';
import { HAND_NAMES } from '../../src/content/automation/hands';
import { stopAt, stopRoutine } from '../../src/sim/automation/routine';
import { automationSystem } from '../../src/sim/automation/system';
import type { Routine } from '../../src/sim/automationState';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem } from '../../src/sim/items';
import { validateCommand } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { cheapestAsk, netFor, priceOf, seasonPrice } from '../../src/sim/market';
import { settle } from '../../src/sim/settle';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { putAway, fitStorage } from '../../src/sim/storage';
import { DAY_TICKS } from '../../src/sim/time';
import { caravanPage, resetCaravan } from '../../src/ui/dom/caravanPage';
import {
  caravansView,
  changeLoad,
  draftWhy,
  endChoices,
  loadChoices,
} from '../../src/ui/menu/caravanModel';
import { caravanToast, endName } from '../../src/ui/menu/caravanWords';
import { routinesView } from '../../src/ui/menu/routinesModel';
import { welcomeLines } from '../../src/ui/dom/welcomeBack';
import { CARAVAN_STRINGS } from '../../src/content/strings/caravans';
import { outpostOfCell } from '../../src/sim/world/far/outposts';
import { plainFor, tamper } from '../support/saves';

/** Caravans (POW-M11-09). */
const SEASON = DAYS_PER_SEASON * DAY_TICKS;
const A = townEnd('dawnmeadow');
const B = townEnd('whisperwood');

interface Rig {
  s: SimState;
  me: number;
  hand: number;
}

/** An outpost about an hour and a half out by cart. */
const far = Array.from({ length: 256 }, (_, k) =>
  outpostOfCell((k % 16) - 8, Math.floor(k / 16) - 8),
)
  .flatMap((o) => o ?? [])
  .find((o) => Math.abs(roadTicks(A, o.id) / 1800 - 90) < 10)!;

/** Somebody known in every town, with a hand paid for and the trade to send them. */
function rig(seed = 11, o: { bartering?: number; renown?: number } = {}): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'dawnmeadow';
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  s.entities.comps.skills[me]!.points['skill.bartering'] = o.bartering ?? C.bartering;
  s.entities.comps.journal[me]!.renown = Object.fromEntries(
    CARAVAN_TOWNS.map((t) => [t.region, o.renown ?? C.renown]),
  );
  s.worldTick = SEASON + 5_000;
  const hand = s.automation.next++;
  s.automation.workers.push({
    ...{ id: hand, kind: 'hand', name: HAND_NAMES[0]!, level: 0 },
    paidDay: 10_000,
  });
  return { s, me, hand };
}

/** Puts goods in the chest of the towns, as made by hand. */
function chest({ s, me }: Rig, item: string, qty: number): void {
  const store = s.entities.comps.storage[me]!;
  s.ledger.itemsMade.seed = { ...s.ledger.itemsMade.seed };
  s.ledger.itemsMade.seed[item] = (s.ledger.itemsMade.seed[item] ?? 0) + qty;
  expect(putAway(store, fitStorage(s, store), { item, qty })).toBe(0);
}
const inChest = ({ s, me }: Rig, item: string): number =>
  s.entities.comps.storage[me]!.slots.reduce((n, x) => n + (x?.item === item ? x.qty : 0), 0);
const coinOf = ({ s, me }: Rig): number => s.entities.comps.avatar[me]!.coin;

/** Time passing while the game is open. */
function play({ s }: Rig, ticks: number, step = 30): SimEvent[] {
  const out: SimEvent[] = [];
  for (let t = 0; t < ticks; t += step) {
    s.tick += step;
    s.worldTick += step;
    automationSystem(s);
    out.push(...s.events.list);
    s.events.list.length = 0;
  }
  return out;
}
/** The same time passing while it is closed. */
function away({ s }: Rig, ticks: number): ReturnType<typeof settle> {
  s.tick += ticks;
  s.worldTick += ticks;
  const from = s.automation.settledAt || 1_000_000;
  return settle(s, from, from + (ticks * 1000) / 30);
}
const send = (r: Rig, from = A, to = B, item = WHATEVER): Routine => {
  const c = startCaravan(r.s, r.me, r.hand, from, to, [{ item, qty: 1 }]);
  if (typeof c === 'string') throw new Error(c);
  return c;
};

describe('what the towns are short of', () => {
  it('is three goods anybody can grow or make, the same all season, and others the next', () => {
    const { s } = rig();
    for (const { region } of CARAVAN_TOWNS) {
      const seasons = Array.from({ length: 8 }, (_, k) => shortagesOf(s, region, k * SEASON + 1));
      for (const list of seasons) {
        expect(list).toHaveLength(3);
        expect(new Set(list).size).toBe(3);
        expect(list.map((i) => ITEMS[i]!.category)).toEqual(['material', 'material', 'consumable']);
      }
      expect(new Set(seasons.map(String)).size).toBeGreaterThan(4);
      expect(shortagesOf(s, region, SEASON + 1)).toEqual(
        shortagesOf(s, region, 2 * SEASON - 50_000),
      );
    }
  });

  it('pays less than the same thing costs anywhere, and more than the market leaves a seller', () => {
    const { s, me } = rig();
    let gains = 0;
    let rows = 0;
    for (const { region } of CARAVAN_TOWNS)
      for (let k = 0; k < 24; k++) {
        const tick = k * SEASON + 1;
        for (const item of shortagesOf(s, region, tick)) {
          const pay = quoteOf(item, tick);
          const price = seasonPrice(item, SEASONS[k % 4]!);
          expect(pay).toBeGreaterThan(0);
          // Every shop in every land, at its best haggle, and every offer the market makes.
          expect(pay).toBeLessThan(purchaseRange(item)[0]);
          expect(pay).toBeLessThan(cheapestAsk(item, price)!);
          expect(pay).toBeLessThanOrEqual(payMost(item));
          rows++;
          if (pay > netFor(price, 1)) gains++;
        }
      }
    // Worth the road: the towns beat what a listing leaves for nearly everything they are short of.
    expect(gains / rows).toBeGreaterThan(0.8);
    // And when the market dips, so do they.
    const item = shortagesOf(s, 'dawnmeadow')[0]!;
    s.market.prices[item] = Math.ceil(priceOf(s, item) / 2);
    expect(payFor(s, me, item, s.worldTick)).toBeLessThan(cheapestAsk(item, priceOf(s, item))!);
  });
});

describe('the road', () => {
  it('is as long as the way between the ends, and never short', () => {
    for (const a of CARAVAN_TOWNS) {
      expect(endAt(townEnd(a.region))).not.toBeNull();
      for (const b of CARAVAN_TOWNS) {
        if (a === b) continue;
        const t = roadTicks(townEnd(a.region), townEnd(b.region));
        expect(t).toBe(roadTicks(townEnd(b.region), townEnd(a.region)));
        expect(t).toBeGreaterThanOrEqual(C.least);
        expect(t).toBeLessThan(3 * DAY_TICKS);
      }
    }
    expect(roadTicks(A, far.id)).toBeGreaterThan(roadTicks(A, B));
  });
});

describe('a caravan', () => {
  it('loads, sells what the town is short of, comes home and goes again', () => {
    const r = rig();
    const [item] = shortagesOf(r.s, 'whisperwood') as [string];
    const want = wantOf(r.s, 'whisperwood', item);
    chest(r, item, want * 3);
    const c = send(r);
    const t = c.trip!;
    play(r, 60);
    expect(t.leg).toBe('out');
    expect(t.cart.reduce((n, x) => n + x.qty, 0)).toBe(want);
    expect(inChest(r, item)).toBe(want * 2);
    const pay = payFor(r.s, r.me, item, r.s.worldTick);
    const events = play(r, 3 * roadTicks(A, B));
    expect(coinOf(r)).toBe(r.s.ledger.coinEarned.caravan);
    expect(t.earned).toBe(coinOf(r));
    expect(t.earned).toBeGreaterThanOrEqual(want * pay);
    expect(r.s.ledger.carted![item]).toBeGreaterThanOrEqual(want);
    expect(t.trips).toBeGreaterThanOrEqual(1);
    const told = events.map((e) => caravanToast(e, r.me)).filter((x) => x);
    expect(told[0]).toBe(`Your caravan sold its goods in Mossgate for ${want * pay} coin.`);
  });

  it('takes no more than the town buys in the days that pass', () => {
    const r = rig();
    const short = shortagesOf(r.s, 'whisperwood');
    for (const i of short) chest(r, i, 300);
    send(r);
    play(r, 5 * DAY_TICKS, 300);
    // Four days of wants wait at the start, and five more pass.
    const most = short.reduce(
      (n, i) => n + (C.waits + 6) * Math.max(C.dayCoin * 1.5, quoteOf(i, r.s.worldTick)),
      0,
    );
    expect(coinOf(r)).toBeLessThan(most);
    expect(coinOf(r)).toBeGreaterThan(most / 4);
  });

  it('earns the same whether the game is open or closed', () => {
    for (const seed of [11, 12, 13]) {
      const rigs = [rig(seed), rig(seed), rig(seed)];
      for (const r of rigs) {
        for (const i of shortagesOf(r.s, 'whisperwood')) chest(r, i, 200);
        send(r);
      }
      const span = 9 * 3600 * 30;
      play(rigs[0]!, span, 30);
      away(rigs[1]!, span);
      away(rigs[2]!, span / 3);
      play(rigs[2]!, span / 3, 90);
      away(rigs[2]!, span / 3);
      const [a, b, c] = rigs.map((r) => [
        coinOf(r),
        r.s.automation.routines[0]!.trip,
        r.s.automation.wants,
      ]);
      expect(a![0]).toBeGreaterThan(0);
      expect(b).toEqual(a);
      expect(c).toEqual(a);
    }
  });

  it('stands still past the offline limit, and says what it earned', () => {
    const r = rig();
    for (const i of shortagesOf(r.s, 'whisperwood')) chest(r, i, 200);
    send(r);
    const report = away(r, 40 * 3600 * 30);
    expect(report.capped).toBe(true);
    expect(report.workers[0]!.coin).toBe(coinOf(r));
    expect(welcomeLines(report).join(' ')).toContain(`sold for ${coinOf(r)} coin.`);
  });

  it('loads for the season it will get there in', () => {
    const r = rig();
    const next = 2 * SEASON + 1;
    for (const i of [...shortagesOf(r.s, 'whisperwood'), ...shortagesOf(r.s, 'whisperwood', next)])
      chest(r, i, 40);
    r.s.worldTick = 2 * SEASON - 14_400 - 3_000;
    const c = send(r);
    play(r, 60);
    for (const x of c.trip!.cart) expect(shortagesOf(r.s, 'whisperwood', next)).toContain(x.item);
    expect(c.trip!.cart.length).toBeGreaterThan(0);
    play(r, 2 * roadTicks(A, B), 300);
    expect(coinOf(r)).toBeGreaterThan(0);
  });

  it('waits at home with nothing to load, says so, and goes once there is something', () => {
    const r = rig();
    const c = send(r);
    play(r, 60);
    expect([c.state, c.reason, c.trip!.leg]).toEqual(['waitingInputs', 'load', 'home']);
    const row = caravansView(r.s, r.me).rows[0]!;
    expect(row.fix).toBe('Put some of what it takes in your storehouse.');
    const card = routinesView(r.s, r.me).cards.find((x) => x.id === r.hand)!;
    expect(card.stuck).toBe(true);
    expect(card.routine!.road).toBe('Caravan, Hearthford to Mossgate.');
    expect(card.routine!.fix).toBe(row.fix);
    chest(r, shortagesOf(r.s, 'whisperwood')[0]!, 2);
    play(r, 60);
    expect(c.trip!.leg).toBe('out');
    expect(caravansView(r.s, r.me).rows[0]!.where).toMatch(
      /^On the way to Mossgate, about \d+ more/,
    );
  });

  it('stops when the wage runs out, with its goods still in the cart', () => {
    const r = rig();
    chest(r, shortagesOf(r.s, 'whisperwood')[0]!, 2);
    const c = send(r);
    play(r, 60);
    r.s.automation.workers[0]!.paidDay = 0;
    const left = c.trip!.left;
    play(r, 3_000);
    expect(c.state).toBe('unpaid');
    expect(c.trip!.left).toBe(left);
    expect(c.trip!.cart).toHaveLength(1);
  });

  it('called off, gives back what it carried', () => {
    const r = rig();
    const [item] = shortagesOf(r.s, 'whisperwood') as [string];
    chest(r, item, 2);
    const c = send(r);
    play(r, 60);
    expect(inChest(r, item)).toBe(0);
    expect(stopRoutine(r.s, r.me, c.id)).toBe(true);
    expect(countItem(r.s.entities.comps.inventory[r.me]!, item)).toBe(2);
    expect(r.s.automation.routines).toEqual([]);
  });

  it('never sells a good or a marked piece', () => {
    const r = rig();
    const [item] = shortagesOf(r.s, 'whisperwood') as [string];
    const store = r.s.entities.comps.storage[r.me]!;
    fitStorage(r.s, store);
    store.slots[0] = { item, qty: 1, q: 2 };
    store.slots[1] = { item, qty: 1, mark: 'x' } as never;
    const c = send(r);
    play(r, 60);
    expect(c.reason).toBe('load');
    expect(store.slots[0]).toEqual({ item, qty: 1, q: 2 });
  });
});

describe('an outpost at one end', () => {
  const claimed = (): Rig => {
    const r = rig();
    const store = Array.from({ length: 20 }, () => null);
    const built = [{ id: 1, kind: 'store' as const, x: 0, y: 0, tier: 1, ref: 0 }];
    r.s.homestead.claims.push({ id: far.id, set: 0, coin: 5_000, built, store });
    return r;
  };

  it('is sent supplies, which are left in its storehouse for no coin', () => {
    const r = claimed();
    chest(r, 'item.oak_plank', 100);
    const c = startCaravan(r.s, r.me, r.hand, A, far.id, [{ item: 'item.oak_plank', qty: 60 }]);
    expect(typeof c).toBe('object');
    const events = play(r, roadTicks(A, far.id) * 1.6, 300);
    const { store } = r.s.homestead.claims[0]!;
    expect(store.reduce((n, x) => n + (x?.qty ?? 0), 0)).toBe(60);
    expect(inChest(r, 'item.oak_plank')).toBe(40);
    expect(coinOf(r)).toBe(0);
    expect(events.map((e) => caravanToast(e, r.me)).find((x) => x)).toBe(
      `Your caravan reached ${endName(far.id)}.`,
    );
  });

  it('sells what the outpost has, and says where to put more', () => {
    const r = claimed();
    const [item] = shortagesOf(r.s, 'whisperwood') as [string];
    r.s.homestead.claims[0]!.store[0] = { item, qty: 3 };
    const c = send(r, far.id, B);
    play(r, roadTicks(far.id, B) * 2, 300);
    expect(coinOf(r)).toBeGreaterThan(0);
    play(r, roadTicks(far.id, B) * 2, 300);
    expect(c.reason).toBe('load');
    expect(caravansView(r.s, r.me).rows[0]!.fix).toContain(endName(far.id));
  });

  it('needs a storehouse, and is called off when the outpost is given up', () => {
    const r = claimed();
    r.s.homestead.claims[0]!.built = [];
    expect(whyNotCaravan(r.s, r.me, r.hand, far.id, B, [{ item: WHATEVER, qty: 1 }])).toBe('store');
    const other = claimed();
    send(other, far.id, B);
    stopAt(other.s, other.me, far.id);
    expect(other.s.automation.routines).toEqual([]);
  });
});

describe('sending one', () => {
  const why = (r: Rig, from = A, to = B, item = WHATEVER): string | null =>
    whyNotCaravan(r.s, r.me, r.hand, from, to, [{ item, qty: 1 }]);

  it('is refused for a reason, and every reason has words', () => {
    const seen = [
      why(rig(11, { bartering: C.bartering - 1 })),
      why(rig(11, { renown: C.renown - 1 })),
      why(rig(), A, A),
      why(rig(), A, 'town:crown'),
      why(rig(), A, 'o.1,1'),
      why(rig(), A, B, 'item.oak_plank_none'),
      whyNotCaravan(rig().s, rig().me, 99, A, B, [{ item: WHATEVER, qty: 1 }]),
      whyNotCaravan(rig().s, rig().me, rig().hand, A, B, []),
    ];
    expect(seen).toEqual([
      'bartering',
      'renown',
      'same',
      'place',
      'place',
      'load',
      'worker',
      'load',
    ]);
    expect(why(rig())).toBeNull();
    for (const k of Object.keys(CARAVAN_STRINGS.denied)) {
      const line = caravanToast({ type: 'caravanDenied', who: 1, why: k }, 1)!;
      expect(line).toMatch(/^[A-Z].*\.$/);
      expect(line).not.toContain('{');
    }
  });

  it('takes one place at work, and only a hand who is free', () => {
    const r = rig();
    const two = { ...r.s.automation.workers[0]!, id: 50, name: 'Two' };
    r.s.automation.workers.push(two);
    send(r);
    expect(why(r)).toBe('worker');
    expect(whyNotCaravan(r.s, r.me, 50, A, B, [{ item: WHATEVER, qty: 1 }])).toBe('slots');
  });

  it('comes from a command the gate lets through', () => {
    const r = rig();
    const ok = (c: object): boolean => validateCommand({ type: 'work', op: 'caravan', ...c }).ok;
    const good = { worker: r.hand, from: A, to: B, load: [{ item: '*', qty: 1 }] };
    expect(ok(good)).toBe(true);
    for (const load of [
      'x',
      [null],
      [{ item: 1, qty: 1 }],
      [{ item: 'a', qty: -1 }],
      [{ item: 'a', qty: 1.5 }],
    ])
      expect(ok({ ...good, load })).toBe(false);
    expect(ok({ ...good, load: Array.from({ length: 21 }, () => ({ item: 'a', qty: 1 })) })).toBe(
      false,
    );
  });

  it('is put together in steps, and the page shows them', () => {
    const r = rig();
    const { s, me } = r;
    chest(r, 'item.oak_plank', 130);
    expect(endChoices(s, me).map((e) => e.label)).toContain('Port Brine');
    const d = { worker: r.hand, from: A, to: B, load: [] };
    expect(draftWhy(s, me, d)).toBe('Pick something for it to take.');
    const [any] = loadChoices(s, me, d);
    const on = changeLoad([], any!, 1);
    expect(draftWhy(s, me, { ...d, load: on })).toBeNull();
    expect(changeLoad(on, { ...any!, on: 1 }, -1)).toEqual([]);
    resetCaravan();
    expect(typeof caravanPage).toBe('function');
  });
});

describe('the save', () => {
  it('keeps a caravan on the road, and holds its coin to the goods it sold', () => {
    const r = rig();
    for (const i of shortagesOf(r.s, 'whisperwood')) chest(r, i, 40);
    send(r);
    play(r, 2 * DAY_TICKS, 300);
    const { s } = r;
    const back = deserializeState(serializeState(s));
    expect(back.automation).toEqual(s.automation);
    expect(hashState(back)).toBe(hashState(s));
    const plain = plainFor(s);
    const details = (edit: Parameters<typeof tamper>[1]): string =>
      validateSave(tamper(plain, edit))
        .reasons.map((x) => `${x.code} ${x.detail}`)
        .join('; ');
    const clean = details(() => undefined);
    for (const word of ['caravan', 'cart', 'carted', 'ITEMS_EXCEED'])
      expect(clean).not.toContain(word);
    expect(
      details((t, me) => {
        t.ledger.coinEarned.caravan! += 5_000;
        t.entities.comps.avatar[me]!.coin += 5_000;
      }),
    ).toContain('caravans');
    expect(
      details((t) => {
        t.automation.routines[0]!.trip!.cart = [
          { item: shortagesOf(t, 'whisperwood')[0]!, qty: 9 * 99 },
        ];
      }),
    ).toContain('ITEMS_EXCEED_MADE');
  });
});

describe('the names', () => {
  it('has one for every town', () => {
    for (const t of CARAVAN_TOWNS) expect(endName(townEnd(t.region))).not.toBe(t.region);
    expect(WORKERS.slots.max).toBeGreaterThan(0);
  });
});
