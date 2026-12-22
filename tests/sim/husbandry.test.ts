import { describe, expect, it } from 'vitest';
import { HUSBANDRY as H } from '../../src/content/balance/husbandry';
import { DIALOGUES, SHOPS } from '../support/content';
import {
  ANIMALS,
  ANIMAL_BY_ID,
  ANIMAL_ITEMS,
  FEED_ITEMS,
  eats,
} from '../../src/content/husbandry/animals';
import { ITEMS } from '../../src/content/items';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { DAY_TICKS, fertilize, lease, till } from '../../src/sim/farming';
import {
  PEN_WEEK_TICKS,
  buyAnimal,
  clean,
  collect,
  dayProgress,
  dayStart,
  feed,
  heartsOf,
  leasePens,
  moodFactorPct,
  penAtTile,
  penFor,
  settlePen,
  touch,
  waterPen,
  type Animal,
} from '../../src/sim/husbandry';
import { validateCommand } from '../../src/sim/kernel/commands';
import { countItem, give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc, talk } from '../../src/sim/systems/npcs';
import { dayIndex } from '../../src/sim/time';

const OPEN = { solidAt: (): number => 0 };

/** A keeper: an avatar with coin, a can, both pens leased for four weeks, at the start of a day. */
function keeper(o: { seed?: number; points?: number } = {}): { s: SimState; me: number } {
  const s = createDemoState(o.seed ?? 3, 0, 'slice');
  s.world = OPEN;
  s.weatherOverride = 'clear';
  s.worldTick = dayStart(10) + 100;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  s.entities.comps.skills[me]!.points['skill.husbandry'] = o.points ?? 0;
  earnCoin(s, me, 5000, 'seed');
  give(s, me, 'item.watering_can', 1, 'shop');
  expect(leasePens(s, me, H.pens, H.lease.maxWeeks)).toBe(true);
  return { s, me };
}

/** Buys `n` animals of a kind and fills both troughs to the brim. */
function stock(s: SimState, me: number, kind: string, n: number, feedItem: string): number {
  for (let i = 0; i < n; i++) expect(buyAnimal(s, me, kind)).toBe(true);
  const pen = s.husbandry.pens.findIndex((p) => p.kind === kind);
  give(s, me, feedItem, 200, 'shop');
  expect(feed(s, me, pen)).toBe(true);
  expect(waterPen(s, me, pen)).toBe(true);
  return pen;
}

/** Moves the world clock on by `days` in-game days. */
const later = (s: SimState, days: number): void => {
  s.worldTick += Math.round(days * DAY_TICKS);
};

/** Goods that come at once from an animal of this kind. */
const batch = (kind: string): number => ANIMAL_BY_ID[kind]!.batch;

describe('the animals (design/13 section 3)', () => {
  it('are the eight of the table, each sold by its person, eating its feed', () => {
    expect(ANIMALS.map((a) => a.id)).toEqual([
      'animal.hen',
      'animal.duck',
      'animal.rabbit',
      'animal.sheep',
      'animal.goat',
      'animal.cow',
      'animal.pig',
      'animal.silkmoth',
    ]);
    const sellers = Object.fromEntries(ANIMALS.map((a) => [a.id, a.seller]));
    expect(sellers['animal.duck']).toBe('npc.fisher');
    expect(sellers['animal.cow']).toBe('npc.miller');
    expect(sellers['animal.silkmoth']).toBe('npc.outfitter');
    expect(eats('animal.sheep', 'item.hay')).toBe(true);
    expect(eats('animal.sheep', 'item.wheat')).toBe(false);
    expect(eats('animal.hen', 'item.seed_turnip')).toBe(true);
    expect(eats('animal.silkmoth', 'item.mulberry_leaf')).toBe(true);
    for (const items of Object.values(FEED_ITEMS))
      for (const i of items) expect(ITEMS[i], i).toBeDefined();
    for (const i of ANIMAL_ITEMS) expect(ITEMS[i], i).toBeDefined();
  });

  it('every seller has a door to its animals, every choice has words, and feed is on sale', () => {
    for (const npc of ['npc.farmer', 'npc.fisher', 'npc.miller', 'npc.outfitter']) {
      const node = DIALOGUES[npc]!.nodes['animals']!;
      const kinds = node.choices!.flatMap((c) =>
        (c.do ?? []).flatMap((e) => ('buyAnimal' in e ? [e.buyAnimal] : [])),
      );
      expect(kinds.sort()).toEqual(
        ANIMALS.filter((a) => a.seller === npc)
          .map((a) => a.id)
          .sort(),
      );
      for (const c of node.choices!) expect(DIALOGUE_STRINGS[c.text], c.text).toBeTruthy();
    }
    const sold = (shop: string, item: string): boolean =>
      SHOPS[shop]!.stock.some((x) => x.item === item);
    expect(sold('shop.aldo', 'item.hay') && sold('shop.tamsin', 'item.hay')).toBe(true);
    expect(sold('shop.mara', 'item.mulberry_leaf')).toBe(true);
  });
});

describe('the output formula (13 section 3)', () => {
  it('moodFactor is 0.5 at mood 0, rises in a straight line to 1 at mood 60, and stays there', () => {
    expect(moodFactorPct(0)).toBe(50);
    expect(moodFactorPct(30)).toBe(75);
    expect(moodFactorPct(60)).toBe(100);
    expect(moodFactorPct(100)).toBe(100);
  });

  it('one fed day adds the whole good over its days, times the mood, across mood 0, 30, 60, 100', () => {
    const hen = ANIMAL_BY_ID['animal.hen']!;
    const sheep = ANIMAL_BY_ID['animal.sheep']!;
    expect([0, 30, 60, 100].map((m) => dayProgress(hen, m, 0))).toEqual([500, 750, 1000, 1000]);
    // Wool comes every two days.
    expect([0, 30, 60, 100].map((m) => dayProgress(sheep, m, 0))).toEqual([250, 375, 500, 500]);
    // The pig's bond bonus makes its truffle come every two days instead of three.
    const pig = ANIMAL_BY_ID['animal.pig']!;
    expect(dayProgress(pig, 60, 0)).toBe(333);
    expect(dayProgress(pig, 60, H.bonusHearts)).toBe(500);
  });

  it('a fed hen at mood 60 or more lays one clutch a day; an unfed one lays nothing that day', () => {
    for (const mood of [0, 30, 60, 100]) {
      const { s, me } = keeper();
      const pen = stock(s, me, 'animal.hen', 1, 'item.wheat');
      const a = s.husbandry.pens[pen]!.animals[0]!;
      a.mood = mood;
      const fed = s.husbandry.pens[pen]!;
      later(s, 1);
      settlePen(s, me, pen);
      const eggs = fed.ready.reduce((n, g) => n + g.n, 0);
      // Mood 0 (below the floor only by an edit) and 30 give part of a clutch; 60 and 100 a whole one.
      expect(eggs, `mood ${mood}`).toBe(mood >= 60 ? batch('animal.hen') : 0);
      expect(a.progress, `mood ${mood}`).toBe(
        mood >= 60 ? 0 : dayProgress(ANIMAL_BY_ID['animal.hen']!, mood, 0),
      );
    }
    const { s, me } = keeper();
    buyAnimal(s, me, 'animal.hen');
    const pen = s.husbandry.pens.findIndex((p) => p.kind === 'animal.hen');
    s.husbandry.pens[pen]!.animals[0]!.mood = 100;
    later(s, 1);
    settlePen(s, me, pen);
    expect(s.husbandry.pens[pen]!.ready).toEqual([]);
    expect(s.husbandry.pens[pen]!.animals[0]!.progress).toBe(0);
  });
});

describe('offline and online give the same pen (world clock rule)', () => {
  for (const days of [1, 7, 30]) {
    it(`over ${days} days, one jump and many small steps settle to the same pen`, () => {
      const make = (): { s: SimState; me: number } => {
        const k = keeper();
        stock(k.s, k.me, 'animal.hen', 4, 'item.wheat');
        stock(k.s, k.me, 'animal.goat', 3, 'item.hay');
        k.s.husbandry.pens[0]!.animals[1]!.mood = 90;
        k.s.husbandry.pens[1]!.animals[0]!.goodDays = 11;
        return k;
      };
      const jumped = make();
      const stepped = make();
      const end = jumped.s.worldTick + days * DAY_TICKS + 1234;
      jumped.s.worldTick = end;
      settlePen(jumped.s, jumped.me, 0);
      settlePen(jumped.s, jumped.me, 1);
      // Read every few in-game hours, as an open game does.
      while (stepped.s.worldTick < end) {
        stepped.s.worldTick = Math.min(end, stepped.s.worldTick + Math.floor(DAY_TICKS / 7));
        settlePen(stepped.s, stepped.me, 0);
        settlePen(stepped.s, stepped.me, 1);
      }
      expect(stepped.s.husbandry).toEqual(jumped.s.husbandry);
    });
  }

  it('the sim stepping tick by tick across a day boundary matches a jump', () => {
    const a = keeper();
    const b = keeper();
    for (const k of [a, b]) stock(k.s, k.me, 'animal.cow', 2, 'item.hay');
    const end = dayStart(dayIndex(a.s.worldTick) + 1) + 40;
    while (a.s.worldTick < end)
      stepWorld(a.s, a.me, { commands: [{ type: 'interact' }], worldTick: a.s.worldTick + 1 });
    b.s.worldTick = end;
    for (const k of [a, b]) settlePen(k.s, k.me, 0);
    expect(a.s.husbandry.pens[0]!.animals).toEqual(b.s.husbandry.pens[0]!.animals);
    expect(a.s.husbandry.pens[0]!.ready).toEqual(b.s.husbandry.pens[0]!.ready);
  });
});

describe('neglect lowers output only (design/05)', () => {
  it('no state of neglect removes or harms an animal, and mood never falls below the floor', () => {
    const { s, me } = keeper();
    // Fed for a week, then nothing at all for a month: no feed, no water, no petting, and the
    // lease runs out on the way.
    stock(s, me, 'animal.sheep', 4, 'item.hay');
    const pen = s.husbandry.pens[0]!;
    const names = pen.animals.map((a) => a.name);
    let low = 100;
    for (let d = 0; d < 60; d++) {
      later(s, 1);
      settlePen(s, me, 0);
      for (const a of pen.animals) low = Math.min(low, a.mood);
    }
    expect(pen.animals.map((a) => a.name)).toEqual(names);
    expect(pen.animals).toHaveLength(4);
    expect(low).toBe(H.mood.floor);
    expect(pen.kind).toBe('animal.sheep');
  });

  it('a lapsed lease pauses the pen: nothing eats, mood holds, and goods can still be collected', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.hen', 2, 'item.wheat');
    const p = s.husbandry.pens[0]!;
    later(s, 3);
    settlePen(s, me, 0);
    const ready = p.ready.reduce((n, g) => n + g.n, 0);
    expect(ready).toBeGreaterThan(0);
    s.worldTick = p.paidUntil + 5 * DAY_TICKS;
    settlePen(s, me, 0);
    const held = structuredClone(p);
    later(s, 10);
    settlePen(s, me, 0);
    expect(p.animals).toEqual(held.animals);
    expect(p.feed).toBe(held.feed);
    expect(touch(s, me, 0, 0, 'pet')).toBe(false);
    expect(collect(s, me, 0)).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.egg')).toBeGreaterThan(0);
  });

  it('Gentle Hand (Husbandry 15) halves the daily fall', () => {
    const fall = (points: number): number => {
      const { s, me } = keeper({ points });
      buyAnimal(s, me, 'animal.cow');
      const a = s.husbandry.pens[0]!.animals[0]!;
      a.mood = 90;
      later(s, 1);
      settlePen(s, me, 0);
      return 90 - a.mood;
    };
    // Unfed: the unfed loss plus the daily fall.
    expect(fall(0)).toBe(H.mood.unfedDay + H.mood.decay);
    expect(fall(H.gentleHandAt)).toBe(H.mood.unfedDay + H.mood.decay / 2);
  });
});

describe('bond and the bond bonus', () => {
  it('hearts come from good days, and petting and brushing raise mood once a day each', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.goat', 1, 'item.hay');
    const a = s.husbandry.pens[0]!.animals[0]!;
    expect(touch(s, me, 0, 0, 'pet')).toBe(true);
    expect(touch(s, me, 0, 0, 'pet')).toBe(false);
    expect(touch(s, me, 0, 0, 'brush')).toBe(true);
    expect(a.mood).toBe(H.mood.start + H.mood.pet + H.mood.brush);
    const hearts = (n: number): number => heartsOf({ ...a, goodDays: n } as Animal);
    expect([0, 2, 3, 7, 12, 18, 25, 99].map(hearts)).toEqual([0, 0, 1, 2, 3, 4, 5, 5]);
    later(s, 1);
    expect(touch(s, me, 0, 0, 'pet')).toBe(true);
  });

  it('a cow at three hearts sometimes gives a large milk beside its milk; never more than two batches a day', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.cow', 4, 'item.hay');
    for (const a of s.husbandry.pens[0]!.animals) {
      a.goodDays = 12;
      a.mood = 100;
    }
    for (let d = 0; d < 6; d++) {
      later(s, 1);
      settlePen(s, me, 0);
    }
    const p = s.husbandry.pens[0]!;
    const made = p.ready.reduce((n, g) => n + g.n, 0);
    expect(p.ready.find((g) => g.item === 'item.milk')?.n).toBe(4 * 6 * batch('animal.cow'));
    expect(p.ready.find((g) => g.item === 'item.milk_large')?.n).toBeGreaterThan(0);
    expect(made).toBeLessThanOrEqual(4 * 6 * 2 * batch('animal.cow'));
  });

  it('rabbits at three hearts give Fine wool', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.rabbit', 1, 'item.cabbage');
    const a = s.husbandry.pens[0]!.animals[0]!;
    a.goodDays = 12;
    a.mood = 100;
    later(s, 2);
    settlePen(s, me, 0);
    expect(s.husbandry.pens[0]!.ready).toEqual([
      { item: 'item.rabbit_wool', q: 1, n: batch('animal.rabbit') },
    ]);
  });
});

describe('pens, the lease and buying', () => {
  it('Edda leases pens by the week, a choice shows only when it can be paid, and the pen lease is a coin sink', () => {
    const s = createDemoState(4, 0, 'slice');
    s.world = OPEN;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    spawnNpc(s, 'npc.reeve', 21, 20);
    earnCoin(s, me, 2 * 2 * H.lease.weekly, 'seed');
    const node = DIALOGUES['npc.reeve']!.nodes['penweeks_2']!;
    for (const c of node.choices!) expect(DIALOGUE_STRINGS[c.text], c.text).toBeTruthy();
    const two = node.choices!.findIndex((c) => c.text === 'dlg.reeve.c_penlease_2_2');
    const three = node.choices!.findIndex((c) => c.text === 'dlg.reeve.c_penlease_2_3');
    talk(s, me, { npc: 'npc.reeve', node: 'penweeks_2', choice: three });
    expect(s.husbandry.pens[0]!.paidUntil).toBe(0);
    talk(s, me, { npc: 'npc.reeve', node: 'penweeks_2', choice: two });
    expect(s.entities.comps.avatar[me]!.coin).toBe(0);
    for (const p of s.husbandry.pens.slice(0, H.pens))
      expect(p.paidUntil).toBe(s.worldTick + 2 * PEN_WEEK_TICKS);
    expect(s.ledger.coinSpent.lease).toBe(2 * 2 * H.lease.weekly);
  });

  it('an animal goes to a pen of its kind, then an empty one; four to a pen; two kinds at band 0', () => {
    const { s, me } = keeper();
    for (let i = 0; i < 4; i++) expect(buyAnimal(s, me, 'animal.hen')).toBe(true);
    expect(penFor(s, 'animal.hen').why).toBe('full');
    expect(buyAnimal(s, me, 'animal.hen')).toBe(false);
    expect(buyAnimal(s, me, 'animal.pig')).toBe(true);
    expect(s.husbandry.pens.slice(0, H.pens).map((p) => p.kind)).toEqual([
      'animal.hen',
      'animal.pig',
    ]);
    expect(penFor(s, 'animal.cow').why).toBe('kinds');
    const paid = H.perPen * ANIMAL_BY_ID['animal.hen']!.price + ANIMAL_BY_ID['animal.pig']!.price;
    expect(s.ledger.coinSpent.animal).toBe(paid);
  });

  it('nothing is bought without a leased pen, and nothing is paid', () => {
    const s = createDemoState(5, 0, 'slice');
    s.world = OPEN;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    earnCoin(s, me, 500, 'seed');
    expect(buyAnimal(s, me, 'animal.hen')).toBe(false);
    expect(s.entities.comps.avatar[me]!.coin).toBe(500);
  });

  it('the trough takes only what the kind eats, up to seven days a head; water comes from the can', () => {
    const { s, me } = keeper();
    buyAnimal(s, me, 'animal.sheep');
    buyAnimal(s, me, 'animal.sheep');
    expect(feed(s, me, 0)).toBe(false);
    give(s, me, 'item.wheat', 5, 'shop');
    expect(feed(s, me, 0)).toBe(false);
    give(s, me, 'item.hay', 40, 'shop');
    expect(feed(s, me, 0)).toBe(true);
    expect(s.husbandry.pens[0]!.feed).toBe(2 * H.troughDays);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.hay')).toBe(40 - 2 * H.troughDays);
    const can = s.farm.water;
    expect(waterPen(s, me, 0)).toBe(true);
    expect(s.farm.water).toBe(can - 1);
    expect(s.husbandry.pens[0]!.water).toBe(2 * H.troughDays);
  });

  it('cleaning a pen, once a day, gives manure, and manure fertilizes a plot like compost', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.pig', 1, 'item.potato');
    expect(clean(s, me, 0)).toBe(true);
    expect(clean(s, me, 0)).toBe(false);
    const inv = s.entities.comps.inventory[me]!;
    expect(countItem(inv, 'item.manure')).toBe(H.manurePerClean);
    give(s, me, 'item.hoe', 1, 'shop');
    lease(s, me, 1, 1);
    till(s, me, 0);
    const soil = s.farm.plots[0]!.soil;
    expect(fertilize(s, me, 0)).toBe(true);
    expect(s.farm.plots[0]!.soil).toBe(soil + 1);
    expect(countItem(inv, 'item.manure')).toBe(0);
  });

  it('collecting gives the goods from the animal source, counts them, and pays tend XP', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.hen', 2, 'item.wheat');
    later(s, 2);
    s.husbandry.pens[0]!.animals.forEach((a) => (a.mood = 100));
    later(s, 1);
    // Through the command, so the skills system sees the tend in the same step.
    stepWorld(s, me, {
      commands: [{ type: 'pen', op: 'collect', pen: 0 }],
      worldTick: s.worldTick,
    });
    const eggs = countItem(s.entities.comps.inventory[me]!, 'item.egg');
    expect(eggs).toBeGreaterThan(0);
    expect(s.ledger.itemsMade.animal?.['item.egg']).toBe(eggs);
    expect(s.ledger.animalGoods).toBeGreaterThanOrEqual(eggs);
    expect(collect(s, me, 0)).toBe(false);
    expect(s.ledger.xpEarned['skill.husbandry'] ?? 0).toBeGreaterThan(0);
  });

  it('the context button in a pen collects what waits, or opens the sheet', () => {
    const { s, me } = keeper();
    stock(s, me, 'animal.hen', 1, 'item.wheat');
    spawnFixture(s, 'fixture.pen_0', 20, 17);
    s.entities.comps.avatar[me]!.facing = 0;
    const press = (): string[] => {
      stepWorld(s, me, { commands: [{ type: 'interact' }], worldTick: s.worldTick });
      return s.events.list.map((e) => e.type);
    };
    // Nothing waits yet: the sheet opens.
    expect(press()).toContain('penOpened');
    s.husbandry.pens[0]!.animals[0]!.mood = 100;
    later(s, 1);
    expect(press()).toContain('goodsCollected');
    expect(countItem(s.entities.comps.inventory[me]!, 'item.egg')).toBe(batch('animal.hen'));
  });
});

describe('reaching a pen', () => {
  it('its inside and its fence ring count, so a pen can be tended from outside, facing in', () => {
    const s = createDemoState(6, 0, 'slice');
    s.world = OPEN;
    spawnFixture(s, 'fixture.pen_1', 10, 10);
    // Inside is 10..14 by 10..13; the fence ring is one tile around it.
    expect(penAtTile(s, 10, 10)).toBe(1);
    expect(penAtTile(s, 14, 13)).toBe(1);
    expect(penAtTile(s, 9, 9)).toBe(1);
    expect(penAtTile(s, 15, 14)).toBe(1);
    expect(penAtTile(s, 16, 12)).toBe(-1);
    expect(penAtTile(s, 12, 15)).toBe(-1);
  });
});

describe('pen commands', () => {
  it('validate their op, pen, slot and a plain name', () => {
    expect(validateCommand({ type: 'pen', op: 'feed', pen: 0 }).ok).toBe(true);
    expect(validateCommand({ type: 'pen', op: 'pet', pen: 1, slot: 3 }).ok).toBe(true);
    expect(validateCommand({ type: 'pen', op: 'pet', pen: 1 }).ok).toBe(false);
    expect(validateCommand({ type: 'pen', op: 'eat', pen: 0 }).ok).toBe(false);
    expect(validateCommand({ type: 'pen', op: 'name', pen: 0, slot: 0, name: 'Dot' }).ok).toBe(
      true,
    );
    for (const name of ['', '<b>x</b>', 'A'.repeat(H.nameMax + 1), '1abc'])
      expect(validateCommand({ type: 'pen', op: 'name', pen: 0, slot: 0, name }).ok, name).toBe(
        false,
      );
  });

  it('a name set by command is kept', () => {
    const { s, me } = keeper();
    buyAnimal(s, me, 'animal.duck');
    stepWorld(s, me, {
      commands: [{ type: 'pen', op: 'name', pen: 0, slot: 0, name: "Mrs O'Dell" }],
      worldTick: s.worldTick,
    });
    expect(s.husbandry.pens[0]!.animals[0]!.name).toBe("Mrs O'Dell");
  });
});

/** Keeps `DAY_TICKS` and `dayStart` agreeing, since pens and plots read both. */
it('a day of the pens is a day of the field', () => {
  expect(dayStart(5) - dayStart(4)).toBe(DAY_TICKS);
  expect(dayIndex(dayStart(7))).toBe(7);
});
