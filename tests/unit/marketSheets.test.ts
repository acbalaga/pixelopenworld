import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAIL } from '../../src/content/balance/mail';
import { MARKET } from '../../src/content/balance/market';
import { REQUEST_BALANCE as RB } from '../../src/content/balance/requests';
import { TIME } from '../../src/content/balance/time';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { validateSave } from '../../src/save/integrity';
import { createAvatar } from '../../src/sim/avatar';
import { letterIds } from '../../src/content/chat/letters/ids';
import { addItem } from '../../src/sim/items';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import { px } from '../../src/sim/kernel/fixed';
import { createStream } from '../../src/sim/kernel/rng';
import { earnCoin } from '../../src/sim/ledger';
import { claimLetter, clearLetters, type Letter } from '../../src/sim/mail';
import {
  boundsFor,
  askCap,
  listItem,
  marketSystem,
  priceOf,
  saleOutlook,
  TRADEABLE,
} from '../../src/sim/market';
import { generateStanding, MAX_STANDING_COIN } from '../../src/sim/requestGen';
import { createDemoState, type SimState } from '../../src/sim/state';
import { mailDone, mailRows, mailWaiting } from '../../src/ui/menu/mailModel';
import {
  cheapestFirst,
  listFrom,
  lotCosts,
  marketEntries,
  nameMatches,
  salesWaiting,
  sellable,
  waitWords,
  type Pick,
} from '../../src/ui/menu/marketModel';
import { MailSheet } from '../../src/ui/dom/mailSheet';
import { MARKET_STRINGS } from '../../src/content/strings/market';
import { MarketSheet } from '../../src/ui/dom/marketSheet';
import { stepWorld } from '../../src/sim/step';
import { plainFor } from '../support/saves';
import { TinyPage, type TinyElement } from '../support/tinyDom';

/** The market, mailbox and board screens (POW-M12-14): what they pick, say and send. */
const DAY = 20_700;
const ORE = 'item.iron_ore';

function world(seed = 3): { s: SimState; me: number } {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.weatherOverride = 'clear';
  const nowMs = DAY * 86_400_000 + 43_200_000;
  s.clock = { nowMs, epochMs: nowMs, tzOffsetMin: 0 };
  const me = createAvatar(s, px(100), px(100));
  s.worldTick = 10 * TIME.hourTicks;
  marketSystem(s);
  return { s, me };
}

const hour = (s: SimState): void => {
  s.worldTick += TIME.hourTicks;
  s.events.list.length = 0;
  marketSystem(s);
};

const ALL: Pick = { sort: 'name', show: 'all', tier: '0', query: '' };

describe('finding things in the market', () => {
  it('finds a name by the start of any of its words', () => {
    expect(nameMatches('Iron Ingot', 'iron')).toBe(true);
    expect(nameMatches('Iron Ingot', 'ing ir')).toBe(true);
    expect(nameMatches('Bog Iron Ingot', 'IRON in')).toBe(true);
    expect(nameMatches('Iron Ingot', 'ron')).toBe(false);
    expect(nameMatches('Iron Ingot', '  ')).toBe(true);
  });

  it('narrows by name, tier, jobs and watched items, and never invents one', () => {
    const { s } = world();
    const all = marketEntries(s, ALL, {});
    expect(all).toHaveLength(TRADEABLE.size);
    const iron = marketEntries(s, { ...ALL, query: 'iron' }, {});
    expect(iron.length).toBeGreaterThan(1);
    expect(iron.length).toBeLessThan(all.length / 10);
    for (const e of marketEntries(s, { ...ALL, tier: '3' }, {}))
      expect(ITEMS[e.item]!.tier).toBe(3);
    const wanted = new Map([[ORE, 4]]);
    expect(marketEntries(s, { ...ALL, show: 'jobs' }, { wanted }).map((e) => e.item)).toEqual([
      ORE,
    ]);
    expect(marketEntries(s, { ...ALL, show: 'watch' }, { watched: [ORE] })).toHaveLength(1);
    expect(marketEntries(s, { ...ALL, show: 'watch' }, {})).toHaveLength(0);
  });
});

describe('buying the cheapest', () => {
  const rows = [
    { key: 'a', each: 14, left: 4 },
    { key: 'b', each: 12, left: 6 },
    { key: 'c', each: 13, left: 2 },
  ];
  it('fills from the cheapest seller up, and stops at the stock', () => {
    expect([...cheapestFirst(rows, 7, 1000)]).toEqual([
      ['b', 6],
      ['c', 1],
    ]);
    expect([...cheapestFirst(rows, 99, 1000).values()].reduce((a, b) => a + b, 0)).toBe(12);
  });
  it('never picks more than the coin pays for', () => {
    const got = cheapestFirst(rows, 99, 100);
    const cost = [...got].reduce((n, [k, q]) => n + rows.find((r) => r.key === k)!.each * q, 0);
    expect(cost).toBeLessThanOrEqual(100);
    expect(cheapestFirst(rows, 1, 11).size).toBe(0);
  });
});

describe('selling', () => {
  it('lists a lot from several stacks, and the costs shown are the costs paid', () => {
    const { s, me } = world();
    earnCoin(s, me, 500, 'seed');
    const inv = s.entities.comps.inventory[me]!;
    addItem(inv, ORE, 46);
    inv.slots[inv.slots.findIndex((x) => x === null)] = { item: ORE, qty: 3, mark: 1 };
    expect(sellable(inv).get(ORE)).toBe(46);
    const lot = listFrom(inv, ORE, 46);
    expect(lot.map((l) => l.qty)).toEqual([20, 20, 6]);
    const price = priceOf(s, ORE);
    const before = s.entities.comps.avatar[me]!.coin;
    for (const l of lot) expect(listItem(s, me, l.slot, l.qty, price)).toBe(true);
    expect(before - s.entities.comps.avatar[me]!.coin).toBe(lotCosts(lot, price).fee);
    expect(sellable(inv).get(ORE)).toBeUndefined();
  });

  it('the time it says a listing takes is the time it takes, near enough', () => {
    for (const pick of ['market', 'most'] as const) {
      let sum = 0;
      let guess = 0;
      const n = 120;
      for (let seed = 1; seed <= n; seed++) {
        const { s, me } = world(seed);
        earnCoin(s, me, 10_000, 'seed');
        addItem(s.entities.comps.inventory[me]!, ORE, 20);
        const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === ORE);
        const price = pick === 'market' ? priceOf(s, ORE) : askCap(s, ORE);
        guess += saleOutlook(s, ORE, price, 20).hours;
        listItem(s, me, slot, 20, price);
        let h = 0;
        while (s.market.listings.length > 0 && h < 72) {
          hour(s);
          h++;
        }
        sum += h;
      }
      expect(Math.abs(sum - guess) / sum, pick).toBeLessThan(0.2);
    }
  });

  it('a dearer price never looks faster', () => {
    const { s } = world();
    const b = boundsFor(ORE)!;
    let last = 0;
    for (let p = b.floor; p <= b.ceil; p++) {
      const h = saleOutlook(s, ORE, p, 20).hours;
      expect(h).toBeGreaterThanOrEqual(last);
      last = h;
    }
  });

  it('says a wait in words', () => {
    expect(waitWords(0)).toBe('1 minute');
    expect(waitWords(12)).toBe('24 minutes');
    expect(waitWords(30)).toBe('1 hour');
    expect(waitWords(72)).toBe('2.5 hours');
  });
});

describe('the mailbox', () => {
  const put = (s: SimState, x: Partial<Letter>): Letter => {
    const l: Letter = {
      id: s.mail.nextId++,
      slot: 3,
      tpl: letterIds('letter')[0]!,
      day: DAY,
      subject: 0,
      item: '',
      qty: 0,
      coin: 0,
      claimed: false,
      read: true,
      ...x,
    };
    s.mail.letters.push(l);
    return l;
  };
  const sale = { item: ORE, qty: 10, coin: 120, market: true as const };

  it('puts the sales of one thing on one day on one row', () => {
    const { s } = world();
    put(s, { ...sale, day: DAY - 1 });
    put(s, { ...sale, slot: 4 });
    put(s, { ...sale, slot: 5, qty: 5, coin: 60 });
    put(s, {});
    const rows = mailRows(s, 'all');
    expect(rows).toHaveLength(3);
    const [letter, today] = rows;
    expect(letter!.kind).toBe('letter');
    expect(today!.ids).toHaveLength(2);
    expect(today!.title).toBe('Sold 15 Iron Ore');
    expect(today!.carries).toBe('180 coin');
    expect(mailRows(s, 'letters')).toHaveLength(1);
    expect(mailRows(s, 'sales')).toHaveLength(2);
  });

  it('take all takes each thing once, and the save still checks out', () => {
    const { s, me } = world();
    earnCoin(s, me, 500, 'seed');
    addItem(s.entities.comps.inventory[me]!, ORE, 10);
    s.ledger.itemsMade.start = { ...s.ledger.itemsMade.start, [ORE]: 10 };
    listItem(
      s,
      me,
      s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === ORE),
      10,
      boundsFor(ORE)!.floor,
    );
    for (let h = 0; h < 200 && s.market.listings.length > 0; h++) hour(s);
    const left = mailWaiting(s);
    expect(left.ids).toHaveLength(1);
    expect(salesWaiting(s.mail).coin).toBeGreaterThan(0);
    const coin = s.entities.comps.avatar[me]!.coin;
    for (const id of [...left.ids, ...left.ids]) claimLetter(s, me, id);
    expect(s.entities.comps.avatar[me]!.coin).toBe(coin + s.ledger.coinEarned.marketSale!);
    expect(mailWaiting(s).ids).toEqual([]);
    expect(clearLetters(s)).toBe(1);
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).not.toContain('MARKET_INCOME');
  });

  it('clear never throws away what is unread, unclaimed or from the last days', () => {
    const { s } = world();
    const old = DAY - MAIL.gapDays;
    const keep = [
      put(s, { read: false, day: old }),
      put(s, { ...sale }),
      put(s, { coin: 20, day: old }),
      // A friend writes again only some days after the last letter, and that is read off this one.
      put(s, { day: old + 1 }),
    ].map((l) => l.id);
    put(s, { day: old });
    put(s, { ...sale, claimed: true });
    put(s, { coin: 20, claimed: true, day: old });
    expect(mailDone(s)).toBe(3);
    expect(clearLetters(s)).toBe(3);
    expect(s.mail.letters.map((l) => l.id)).toEqual(keep);
    expect(clearLetters(s)).toBe(0);
  });

  it('clear is a command the sim accepts', () => {
    expect(validateCommand({ type: 'mail', op: 'clear' })).toEqual({
      ok: true,
      command: { type: 'mail', op: 'clear' },
    });
  });
});

describe("the desert board's dearer goods", () => {
  it('has more than one thing to ask for, within the caps', () => {
    const nodes = Object.keys(NODES);
    const cap = RB.dearBoards['board.mirage']!;
    const asked = new Set<string>();
    for (let day = 0; day < 60; day++)
      for (const def of generateStanding(
        { nodes, creatures: [], outOfStock: [] },
        createStream(day + 1, 'requests'),
        'board.mirage',
        day,
      )) {
        const o = def.solutions[0]!.steps[0]!;
        if (o.kind !== 'deliver') continue;
        asked.add(o.item);
        const value = ITEMS[o.item]!.value;
        expect(value).toBeLessThanOrEqual(cap.ask);
        expect(o.qty === 1 || o.qty * value <= cap.job).toBe(true);
        expect(def.reward.coin).toBeLessThanOrEqual(MAX_STANDING_COIN);
      }
    expect([...asked].some((i) => ITEMS[i]!.value > RB.maxAskValue)).toBe(true);
  });
});

describe('the sheets', () => {
  let page: TinyPage;
  beforeEach(() => {
    page = new TinyPage();
    // A sheet redraws a moment after it sends something. Here the test looks at the sim instead.
    Object.assign(page.window, { setTimeout: () => 1, clearTimeout: () => {} });
    for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
    vi.stubGlobal('CSS', { escape: (k: string) => k });
  });
  afterEach(() => vi.unstubAllGlobals());

  const mount = (s: SimState, me: number) => {
    const pending: Command[] = [];
    const deps = {
      read: () => ({ state: s, who: me }),
      send: (c: Command) => void pending.push(c),
      onOpenChange: (): void => {},
    };
    const root = page.body as unknown as HTMLElement;
    const tick = (): void => {
      stepWorld(s, me, { commands: pending.splice(0), worldTick: s.worldTick });
    };
    return { deps, root, tick, pending };
  };
  const key = (k: string): TinyElement => {
    const e = page.body.querySelector(`[data-key="${k}"]`);
    if (!e) throw new Error(`nothing with key ${k}`);
    return e;
  };

  it('the market draws a page of its long list, and Show more draws the next', () => {
    const { s, me } = world();
    const { deps, root } = mount(s, me);
    const sheet = new MarketSheet(root, deps);
    sheet.open();
    const rows = (): number => page.body.querySelectorAll('.pow-market-pick').length;
    const first = rows();
    expect(first).toBeLessThan(TRADEABLE.size / 4);
    page.body.querySelector('.pow-market-more')!.click();
    expect(rows()).toBe(first * 2);
    sheet.close();
  });

  it('the market lists every stack of a thing with one press', () => {
    const { s, me } = world();
    earnCoin(s, me, 500, 'seed');
    addItem(s.entities.comps.inventory[me]!, ORE, 46);
    const { deps, root, tick } = mount(s, me);
    const sheet = new MarketSheet(root, deps);
    sheet.open();
    key('market-tab-sell').click();
    key(`pick-${ORE}`).click();
    key('trade-go').click();
    tick();
    expect(s.market.listings.map((l) => l.qty)).toEqual([20, 20, 6]);
    expect(s.market.listings.length).toBeLessThanOrEqual(MARKET.maxListings);
    sheet.close();
  });

  it('a listing is priced again from My listings, and never over the most that can be asked', () => {
    const { s, me } = world();
    earnCoin(s, me, 500, 'seed');
    const inv = s.entities.comps.inventory[me]!;
    addItem(inv, ORE, 5);
    const floor = boundsFor(ORE)!.floor;
    listItem(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === ORE),
      5,
      floor,
    );
    const { deps, root, tick } = mount(s, me);
    const sheet = new MarketSheet(root, deps);
    sheet.open();
    key('market-tab-mine').click();
    key(`market-price-${s.market.listings[0]!.id}`).click();
    expect(key('trade-go').disabled).toBe(true);
    const asks = page.body.querySelectorAll('.pow-market-quick');
    asks[asks.length - 1]!.click();
    const coin = s.entities.comps.avatar[me]!.coin;
    key('trade-go').click();
    tick();
    expect(s.market.listings[0]!.price).toBe(askCap(s, ORE));
    expect(s.market.listings[0]!.price).toBeGreaterThan(floor);
    expect(s.entities.comps.avatar[me]!.coin).toBe(coin);
    sheet.close();
  });

  it('a town shows what is wanted today, and only the Hall takes orders', () => {
    for (const [region, hall] of [
      ['whisperwood', false],
      ['saltreach', true],
    ] as const) {
      const { s, me } = world();
      s.region = region;
      const { deps, root } = mount(s, me);
      const sheet = new MarketSheet(root, deps);
      sheet.open();
      key('market-tab-orders').click();
      const said = page.body.textContent ?? '';
      expect(page.body.querySelectorAll('.pow-market-row').length).toBeGreaterThanOrEqual(3);
      expect(said.includes(MARKET_STRINGS.postOrder), region).toBe(hall);
      expect(said.includes(MARKET_STRINGS.hallOnly), region).toBe(!hall);
      sheet.close();
    }
  });

  it('the mailbox takes everything with one press, and marks what was new', () => {
    const { s, me } = world();
    const base = { slot: 3, subject: 0, item: '', qty: 0, claimed: false, read: false };
    for (const coin of [20, 24])
      s.mail.letters.push({
        ...base,
        id: s.mail.nextId++,
        tpl: letterIds('giftCoin')[0]!,
        day: DAY,
        coin,
      });
    const { deps, root, tick } = mount(s, me);
    const sheet = new MailSheet(root, deps);
    sheet.open();
    expect(page.body.querySelectorAll('.pow-mail-new')).toHaveLength(2);
    key('mail-take-all').click();
    tick();
    expect(s.entities.comps.avatar[me]!.coin).toBe(44);
    expect(s.mail.letters.every((l) => l.claimed && l.read)).toBe(true);
    sheet.close();
  });
});
