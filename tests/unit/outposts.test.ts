import { describe, expect, it } from 'vitest';
import { FARMING } from '../../src/content/balance/farming';
import { HOMESTEAD as HS, OUTPOST as OP } from '../../src/content/balance/housing';
import { HUSBANDRY } from '../../src/content/balance/husbandry';
import { FAR_STONE } from '../../src/content/balance/unwritten';
import { FAR_FIXTURE } from '../../src/content/world/unwritten/finds';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { stoneKey } from '../../src/content/world/waystones';
import { validateSave } from '../../src/save/integrity';
import { foeBars, placeFits } from '../../src/sim/automation/routine';
import { ACTIVITIES } from '../../src/content/automation/activities';
import { putAt, roomAt, storeOf } from '../../src/sim/automation/places';
import { clearChunk } from '../../src/sim/far/clear';
import { clears, outpostHere, whyNotClaim, whyNotGiveUp } from '../../src/sim/far/claims';
import { newFarState } from '../../src/sim/farState';
import { footprint, whyNotBuild } from '../../src/sim/homestead';
import { validateCommand } from '../../src/sim/kernel/commands';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { countItem, give, outpostStore } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { builtAs, claimArea, claimSite, siteAt, siteOfPlace, workPlace } from '../../src/sim/sites';
import { deserializeState, hashState, serializeState } from '../../src/sim/state';
import { farChunk } from '../../src/sim/world/far';
import { outpostOfCell, type Outpost } from '../../src/sim/world/far/outposts';
import { outpostsView } from '../../src/ui/menu/outpostModel';
import { stoneName } from '../../src/sim/waystoneAt';
import { homesteadToast, penName, plotName } from '../../src/ui/menu/homesteadModel';
import { Solid, tileIndex } from '../../src/sim/world/chunk';
import { FarBot } from '../support/farBot';
import { plainFor, tamper } from '../support/saves';

/** Claiming, building on and giving up an outpost (POW-M11-06B). */
const outposts: Outpost[] = [];
for (let oy = -8; oy < 8; oy++)
  for (let ox = -8; ox < 8; ox++) {
    const o = outpostOfCell(ox, oy);
    if (o) outposts.push(o);
  }
/** Those with nothing living beside the Waystone. */
const quiet = outposts.filter(
  (o) =>
    !farChunk(o.cx, o.cy).objects.some(
      (p) =>
        p.kind.startsWith('spawner.') &&
        Math.max(Math.abs(p.x + o.cx * 32 - o.x), Math.abs(p.y + o.cy * 32 - o.y)) <= 6,
    ),
);

/** Somebody rich beside a mended Waystone. */
function at(o: Outpost, coin = 60_000, mended = true): { bot: FarBot; events: SimEvent[] } {
  const bot = new FarBot({ x: o.x, y: o.y + 2 });
  const { s, me } = bot;
  const events: SimEvent[] = [];
  bot.heard = (e) => events.push(e);
  const inv = getComp(s.entities, me, 'inventory')!;
  inv.slots.push(...Array.from({ length: 60 }, () => null));
  if (mended) {
    for (const i of FAR_STONE.mends) give(s, me, i.item, i.qty, 'start');
    bot.use(FAR_FIXTURE.stone);
    expect(s.map.waystones).toContain(stoneKey(UNWRITTEN, o.id));
  }
  earnCoin(s, me, coin, 'seed');
  return { bot, events };
}
const home = (bot: FarBot, op: 'claim' | 'giveUp'): void => bot.tick({ type: 'homestead', op });
const coinOf = (bot: FarBot): number => getComp(bot.s.entities, bot.me, 'avatar')!.coin;
const bag = (bot: FarBot, item: string): number =>
  countItem(getComp(bot.s.entities, bot.me, 'inventory')!, item);

/** What a structure asks for, given to the player. */
function stock(bot: FarBot, times = 3): void {
  for (const k of ['plot', 'pen', 'store', 'workshop'] as const)
    for (const t of HS.kinds[k].tiers)
      for (const [item, n] of Object.entries(t.items)) give(bot.s, bot.me, item, n * times, 'seed');
}

/** The first tile of the land a structure can go on now. */
function spot(bot: FarBot, kind: string, station?: string): { x: number; y: number } {
  const o = outpostHere(bot.s, bot.me)!;
  const a = claimArea(o.id)!;
  for (let y = a.y; y < a.y + a.h; y++)
    for (let x = a.x; x < a.x + a.w; x++)
      if (whyNotBuild(bot.s, bot.me, kind, x, y, station) === null) return { x, y };
  throw new Error(`${o.id}: no room for a ${kind}`);
}
const build = (bot: FarBot, kind: string, station?: string): void => {
  const n = siteAt(bot.s, bot.tile.x, bot.tile.y)!.built.length;
  bot.tick({
    ...{ type: 'homestead', op: 'build', kind },
    ...spot(bot, kind, station),
    ...(station ? { station } : {}),
  });
  expect(siteAt(bot.s, bot.tile.x, bot.tile.y)!.built).toHaveLength(n + 1);
};

describe('claiming an outpost', () => {
  it('asks for a mended Waystone, standing there, and the coin', () => {
    const o = quiet[0]!;
    const poor = at(o, 4_999, false);
    expect(whyNotClaim(poor.bot.s, poor.bot.me)).toBe('broken');
    home(poor.bot, 'claim');
    expect(poor.bot.s.homestead.claims).toEqual([]);
    const { bot, events } = at(o, 4_999);
    const had = coinOf(bot);
    expect(had).toBeLessThan(5_000 + 1_000);
    getComp(bot.s.entities, bot.me, 'avatar')!.coin = 4_999;
    home(bot, 'claim');
    expect(events).toContainEqual({ type: 'homeDenied', who: bot.me, why: 'coin' });
    bot.move({ x: o.x + 64, y: o.y });
    expect(whyNotClaim(bot.s, bot.me)).toBe('far');
  });

  it('costs more each time, holds three, and gives each its own plots and pen', () => {
    const { bot } = at(quiet[0]!);
    const { s, me } = bot;
    const spent: number[] = [];
    for (const o of quiet.slice(0, 4)) {
      bot.move({ x: o.x, y: o.y + 2 });
      const key = stoneKey(UNWRITTEN, o.id);
      if (!s.map.waystones.includes(key)) s.map.waystones.push(key);
      const was = coinOf(bot);
      home(bot, 'claim');
      spent.push(was - coinOf(bot));
    }
    expect(spent).toEqual([5_000, 10_000, 20_000, 0]);
    expect(whyNotClaim(s, me)).toBe('claims');
    const sites = s.homestead.claims.map((c) => claimSite(c)!);
    const plots = sites.flatMap((x) =>
      Array.from({ length: x.plots.n }, (_, k) => x.plots.first + k),
    );
    expect(new Set(plots).size).toBe(FARMING.outpost.plots);
    expect(Math.min(...plots)).toBe(FARMING.outpost.first);
    expect(Math.max(...plots)).toBe(s.farm.plots.length - 1);
    expect(new Set(sites.map((x) => x.pens.first)).size).toBe(HUSBANDRY.outpost.count);
  });

  it('clears the ground inside the edge, and the same again when the land comes back', () => {
    for (const o of outposts) {
      const c = farChunk(o.cx, o.cy);
      const edge = [...c.collision].filter(
        (_, i) => i % 32 < OP.margin || i % 32 >= 32 - OP.margin,
      );
      clearChunk(c);
      const once = JSON.stringify([[...c.ground], [...c.collision], c.objects]);
      for (let y = OP.margin; y < 32 - OP.margin; y++)
        for (let x = OP.margin; x < 32 - OP.margin; x++)
          expect(c.collision[tileIndex(x, y)]).toBe(Solid.None);
      expect(
        [...c.collision].filter((_, i) => i % 32 < OP.margin || i % 32 >= 32 - OP.margin),
      ).toEqual(edge);
      expect(c.objects.some((p) => /^(spawner|node)\./.test(p.kind))).toBe(false);
      expect(c.objects.some((p) => p.kind === FAR_FIXTURE.stone)).toBe(true);
      clearChunk(c);
      expect(JSON.stringify([[...c.ground], [...c.collision], c.objects])).toBe(once);
    }
  });

  it('puts away what lived there, and a chunk made again comes back clear', () => {
    const o = outposts.find((x) => !quiet.includes(x))!;
    const { bot } = at(o, 60_000, false);
    const { s } = bot;
    s.map.waystones.push(stoneKey(UNWRITTEN, o.id));
    home(bot, 'claim');
    bot.wait(40);
    const a = claimArea(o.id)!;
    const near = (id: number): boolean => {
      const t = bot.tileOf(id);
      return t.x >= a.x && t.y >= a.y && t.x < a.x + a.w && t.y < a.y + a.h;
    };
    expect(query(s.entities, 'node', 'pos').filter(near)).toEqual([]);
    expect(query(s.entities, 'ai', 'pos').filter(near)).toEqual([]);
    const c = farChunk(o.cx, o.cy);
    clears(s, c);
    expect(c.objects.some((p) => p.kind.startsWith('spawner.'))).toBe(false);
    const other = farChunk(o.cx + 1, o.cy);
    const was = JSON.stringify(other.objects);
    clears(s, other);
    expect(JSON.stringify(other.objects)).toBe(was);
  });
});

describe('building on one', () => {
  it('has room for everything it may hold, at every outpost', () => {
    for (const o of quiet.slice(0, 12)) {
      const { bot } = at(o, 200_000, false);
      bot.s.map.waystones.push(stoneKey(UNWRITTEN, o.id));
      home(bot, 'claim');
      stock(bot, 10);
      build(bot, 'pen');
      build(bot, 'workshop', 'fixture.anvil');
      build(bot, 'store');
      for (let k = 0; k < OP.most.plot; k++) build(bot, 'plot');
      const { built } = bot.s.homestead.claims[0]!;
      expect(built).toHaveLength(11);
      // Nothing stands on anything, and the cap holds.
      built.forEach((b, i) => {
        const f = footprint(b);
        for (const x of built.slice(0, i)) {
          const g = footprint(x);
          expect(f.x < g.x + g.w && g.x < f.x + f.w && f.y < g.y + g.h && g.y < f.y + f.h).toBe(
            false,
          );
        }
      });
      const a = claimArea(o.id)!;
      expect(whyNotBuild(bot.s, bot.me, 'plot', a.x, a.y)).toBe('cap');
      expect(whyNotBuild(bot.s, bot.me, 'stable', a.x, a.y)).toBe('cap');
    }
  });

  it('stands its plots, grows on them and keeps its storehouse to itself', () => {
    const { bot } = at(quiet[1]!);
    const { s, me } = bot;
    home(bot, 'claim');
    stock(bot);
    build(bot, 'plot');
    build(bot, 'store');
    bot.wait(5);
    const c = s.homestead.claims[0]!;
    const plot = c.built.find((b) => b.kind === 'plot')!;
    expect(builtAs(s, 'plot', plot.ref)).toBe(plot);
    expect(bot.fixtures('fixture.far_plot_0')).toHaveLength(1);
    expect(s.farm.plots[plot.ref]!.paidUntil).toBeGreaterThan(s.worldTick);
    const chest = bot.fixtures('fixture.far_store');
    expect(chest).toHaveLength(1);
    // Put something in: it is in the outpost's storehouse and not in the chest of the towns.
    bot.use('fixture.far_store');
    expect(outpostStore(s, me)).toBe(c.store);
    const inv = getComp(s.entities, me, 'inventory')!;
    const slot = inv.slots.findIndex((x) => x !== null);
    const { item, qty } = inv.slots[slot]!;
    const held = JSON.stringify(getComp(s.entities, me, 'storage')!.slots);
    bot.tick({ type: 'store', dir: 'in', slot });
    expect(c.store.find((x) => x?.item === item)?.qty).toBe(qty);
    expect(JSON.stringify(getComp(s.entities, me, 'storage')!.slots)).toBe(held);
    const before = bag(bot, item);
    bot.tick({ type: 'store', dir: 'out', slot: c.store.findIndex((x) => x?.item === item) });
    expect(bag(bot, item)).toBe(before + qty);
  });

  it('is a place for Routines once it has a storehouse, which is where they work from', () => {
    const { bot } = at(quiet[1]!);
    const { s, me } = bot;
    home(bot, 'claim');
    stock(bot);
    build(bot, 'plot');
    const id = s.homestead.claims[0]!.id;
    const place = workPlace(id, 'plot');
    const farm = Object.values(ACTIVITIES).find((a) => a.place === 'homestead:plot')!;
    expect(placeFits(s, farm, place)).toBe(false);
    build(bot, 'store');
    expect(placeFits(s, farm, place)).toBe(true);
    expect(placeFits(s, farm, 'homestead:plot')).toBe(false);
    expect(placeFits(s, farm, workPlace(id, 'pen'))).toBe(false);
    expect(siteOfPlace(s, place)?.site.id).toBe(id);
    expect(storeOf(s, me, place)).toBe(s.homestead.claims[0]!.store);
    const { store } = s.homestead.claims[0]!;
    expect(roomAt(s, me, place, store, 'item.oak_plank')).toBeGreaterThan(0);
    putAt(s, me, place, store, 'item.oak_plank', 3);
    expect(s.homestead.claims[0]!.store.find((x) => x)?.qty).toBe(3);
  });

  it('has workers once the great foe of its land is settled, and says so until then', () => {
    const { bot } = at(quiet[1]!);
    const { s, me } = bot;
    home(bot, 'claim');
    stock(bot);
    build(bot, 'store');
    const c = s.homestead.claims[0]!;
    const row = (): string => JSON.stringify(outpostsView(s, me).rows[0]);
    const before = row();
    expect(foeBars(s, workPlace(c.id, 'plot'))).toBe(true);
    s.far = { ...newFarState(), foes: { [c.land!]: { n: 0, day: 0 } } };
    expect(foeBars(s, workPlace(c.id, 'plot'))).toBe(true);
    s.far.foes = { [c.land!]: { n: 1, day: 0 } };
    expect(foeBars(s, workPlace(c.id, 'plot'))).toBe(false);
    expect(foeBars(s, 'homestead:plot')).toBe(false);
    expect(row()).not.toBe(before);
  });
});

describe('giving one up', () => {
  it('brings back every material and everything kept there, and not the coin', () => {
    const { bot, events } = at(quiet[2]!);
    const { s, me } = bot;
    home(bot, 'claim');
    stock(bot);
    const had = Object.fromEntries(
      [
        ...new Set(getComp(s.entities, me, 'inventory')!.slots.flatMap((x) => (x ? [x.item] : []))),
      ].map((i) => [i, bag(bot, i)]),
    );
    build(bot, 'plot');
    build(bot, 'store');
    build(bot, 'workshop', 'fixture.loom');
    bot.tick({ type: 'homestead', op: 'upgrade', id: s.homestead.claims[0]!.built[0]!.id });
    expect(s.homestead.claims[0]!.built[0]!.tier).toBe(2);
    give(s, me, 'item.herb_tea', 2, 'seed');
    const c = s.homestead.claims[0]!;
    const inv = getComp(s.entities, me, 'inventory')!;
    const k = inv.slots.findIndex((x) => x?.item === 'item.herb_tea');
    c.store[0] = inv.slots[k]!;
    inv.slots[k] = null;
    const coin = coinOf(bot);
    const first = c.built.find((b) => b.kind === 'plot')!.ref;
    home(bot, 'giveUp');
    expect(s.homestead.claims).toEqual([]);
    expect(events).toContainEqual({ type: 'outpostLeft', who: me, outpost: c.id });
    for (const [item, n] of Object.entries(had)) expect([item, bag(bot, item)]).toEqual([item, n]);
    expect(bag(bot, 'item.herb_tea')).toBe(2);
    expect(coinOf(bot)).toBe(coin);
    expect(s.farm.plots[first]!.paidUntil).toBe(0);
    expect(bot.fixtures('fixture.far_store')).toEqual([]);
    expect(bot.fixtures('fixture.home_post')).toEqual([]);
    expect(s.homestead.gone).toBe(s.ledger.coinSpent.homestead);
    // The next claim costs what the first did.
    expect(whyNotClaim(s, me)).toBeNull();
  });

  it('waits while something is ripe, and says so', () => {
    const { bot } = at(quiet[2]!);
    const { s, me } = bot;
    home(bot, 'claim');
    stock(bot);
    build(bot, 'pen');
    const pen = s.husbandry.pens[s.homestead.claims[0]!.built[0]!.ref]!;
    pen.ready.push({ item: 'item.egg', n: 1, t: 0 } as never);
    expect(whyNotGiveUp(s, me)).toBe('reap');
    home(bot, 'giveUp');
    expect(s.homestead.claims).toHaveLength(1);
    expect(outpostsView(s, me).rows[0]!.leave!.why).toContain('ready');
  });
});

describe('the save', () => {
  const played = (): { bot: FarBot } => {
    const { bot } = at(quiet[3]!, 5_500);
    home(bot, 'claim');
    return { bot };
  };

  it('keeps a claim, and holds it to what was paid', () => {
    const { bot } = played();
    const { s } = bot;
    const back = deserializeState(serializeState(s));
    expect(back.homestead).toEqual(s.homestead);
    expect(hashState(back)).toBe(hashState(s));
    const plain = plainFor(s);
    const codes = (edit: Parameters<typeof tamper>[1]): string[] =>
      validateSave(tamper(plain, edit)).reasons.map((r) => r.code);
    const clean = codes(() => undefined);
    expect(clean).not.toContain('HOMESTEAD_UNPAID');
    const C = (t: typeof s) => t.homestead.claims[0]!;
    const bad: Parameters<typeof tamper>[1][] = [
      (t) => (C(t).coin = 1),
      (t) => (t.homestead.claims = []),
      (t) => (C(t).id = 'o.999,999x'),
      (t) => (t.map.waystones = []),
      (t) => C(t).store.push(null),
      (t) => (t.farm.plots[FARMING.outpost.first]!.paidUntil = 999_999),
      (t) => (t.ledger.coinSpent.homestead = 1),
    ];
    for (const edit of bad) expect(codes(edit)).toContain('HOMESTEAD_UNPAID');
  });
});

describe('what the player is told', () => {
  it('offers the claim where they stand, then what can be built, in words', () => {
    const o = quiet[1]!;
    const { bot, events } = at(o);
    const { s, me } = bot;
    const before = outpostsView(s, me);
    expect(before.held).toBe('0 of 3 held.');
    expect(before.offer?.label).toBe('Claim it for 5000 coin');
    expect(before.offer?.why).toBeNull();
    home(bot, 'claim');
    const now = outpostsView(s, me);
    expect(now.offer).toBeNull();
    expect(now.rows).toHaveLength(1);
    expect(now.rows[0]!.here).toBe(true);
    expect(now.rows[0]!.leave!.warn).toContain('5000 in all');
    expect(now.rows[0]!.site!.options.map((x) => x.kind)).not.toContain('stable');
    const told = events.map((e) => homesteadToast(s, e, me)).filter((t) => t);
    expect(told[0]).toContain('is yours');
    bot.move({ x: o.x + 96, y: o.y });
    const away = outpostsView(s, me).rows[0]!;
    expect(away.here).toBe(false);
    expect(away.site).toBeNull();
    for (const w of ['far', 'broken', 'claims', 'coin', 'yours', 'reap'])
      expect(homesteadToast(s, { type: 'homeDenied', who: me, why: w }, me)).toMatch(/^[A-Z].*\.$/);
  });

  it('names a pen and a plot by where they are', () => {
    const o = quiet[1]!;
    const { bot } = at(o);
    const { s } = bot;
    home(bot, 'claim');
    const name = stoneName(UNWRITTEN, o.id)!;
    expect(penName(s, HUSBANDRY.outpost.first)).toBe(`the pen at ${name}`);
    expect(penName(s, 2)).toBe('pen 3');
    expect(plotName(s, FARMING.outpost.first + 1)).toBe(`${name}, plot 2`);
    expect(plotName(s, FARMING.homestead.first)).toBe('Homestead plot 1');
  });

  it('takes the commands a hand can send, and no others', () => {
    const ok = (c: unknown): boolean => validateCommand(c).ok;
    expect(ok({ type: 'homestead', op: 'claim' })).toBe(true);
    expect(ok({ type: 'homestead', op: 'giveUp' })).toBe(true);
    expect(ok({ type: 'homestead', op: 'sell' })).toBe(false);
    expect(ok({ type: 'homestead', op: 'build', kind: 'plot', x: 300_000, y: 262_144 })).toBe(true);
    expect(ok({ type: 'homestead', op: 'build', kind: 'plot', x: -1, y: 0 })).toBe(false);
  });
});
