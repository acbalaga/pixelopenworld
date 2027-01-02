import { describe, expect, it } from 'vitest';
import { FARMING } from '../../src/content/balance/farming';
import { HOMESTEAD as HS } from '../../src/content/balance/housing';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { HOMESTEAD_STRINGS } from '../../src/content/strings/homestead';
import { validateSave } from '../../src/save/integrity';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { build, footprint, grantDeed, placeHomestead, whyNotBuild } from '../../src/sim/homestead';
import { bringHomeWorks } from '../../src/sim/homeHook';
import { homeCommand, whyNotMove, whyNotTakeDown } from '../../src/sim/homeWorks';
import { countItem, give, removeItem } from '../../src/sim/items';
import { validateCommand, type Command } from '../../src/sim/kernel/commands';
import { query } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import { earnCoin } from '../../src/sim/ledger';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { overlap } from '../../src/sim/systems/box';
import { plainFor } from '../support/saves';

/** Planning the land, and moving and taking down what stands on it (POW-M12-35). */
bringHomeWorks(homeCommand);
const S = HS.site;
const ITEMS = [
  'item.oak_plank',
  'item.iron_ingot',
  'item.clay',
  'item.leather',
  'item.quartz',
  'item.rune_dust',
];

interface Rig {
  s: SimState;
  me: number;
  /** Sends one homestead command through the sim and answers why it was refused, or null. */
  ask: (c: Record<string, unknown>) => string | null;
}

function rig(coin = 20_000, stock = 60): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'dawnmeadow';
  const at = feetAt(S.x + 20, S.y + 20);
  const me = createAvatar(s, at.x, at.y);
  earnCoin(s, me, coin, 'seed');
  for (const i of ITEMS) give(s, me, i, stock, 'seed');
  s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
  grantDeed(s, me);
  const ask: Rig['ask'] = (c) => {
    const v = validateCommand({ type: 'homestead', ...c });
    if (!v.ok) throw new Error(v.reason);
    clearEvents(s.events);
    stepWorld(s, me, { commands: [v.command as Command], worldTick: s.tick });
    const no = s.events.list.find((e) => e.type === 'homeDenied');
    return no && no.type === 'homeDenied' ? no.why : null;
  };
  return { s, me, ask };
}
const kindsAt = (s: SimState, kind: string): number =>
  query(s.entities, 'fixture').filter((id) => s.entities.comps.fixture[id]?.kind === kind).length;
const held = (r: Rig, item: string): number => countItem(r.s.entities.comps.inventory[r.me]!, item);
const walkTo = (r: Rig, x: number, y: number): void => {
  Object.assign(r.s.entities.comps.pos[r.me]!, feetAt(x, y));
};

describe('a plan', () => {
  it('is made from anywhere, costs nothing, and is built from the land', () => {
    const r = rig();
    walkTo(r, 100, 100);
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    const at = { site: 'homestead', x: S.x + 10, y: S.y + 10 };
    expect(r.ask({ op: 'plan', kind: 'store', ...at })).toBeNull();
    expect(r.s.homestead.plan).toEqual([{ kind: 'store', ...at }]);
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin);
    expect(r.ask({ op: 'buildPlan', ...at })).toBe('stand');
    walkTo(r, S.x + 20, S.y + 20);
    expect(r.ask({ op: 'buildPlan', ...at })).toBeNull();
    expect(r.s.homestead.built.map((b) => b.kind)).toEqual(['store']);
    // What stands is no longer planned, and a save with no plan holds no word of one.
    expect(r.s.homestead).not.toHaveProperty('plan');
  });

  it('keeps to the limits, the spots and the stations as a build does', () => {
    const r = rig();
    const at = { site: 'homestead', x: S.x + 10, y: S.y + 10 };
    expect(r.ask({ op: 'plan', kind: 'store', ...at })).toBeNull();
    expect(r.ask({ op: 'plan', kind: 'store', ...at, x: S.x + 20 })).toBe('cap');
    expect(r.ask({ op: 'plan', kind: 'plot', ...at })).toBe('blocked');
    expect(r.ask({ op: 'plan', kind: 'plot', ...at, x: S.x + S.w })).toBe('site');
    expect(r.ask({ op: 'plan', kind: 'workshop', ...at, x: S.x + 20 })).toBe('station');
    expect(r.ask({ op: 'plan', kind: 'plot', site: 'nowhere', x: 1, y: 1 })).toBe('deed');
    expect(r.ask({ op: 'unplan', ...at })).toBeNull();
    expect(r.s.homestead).not.toHaveProperty('plan');
  });

  it('gives way to what is built over it', () => {
    const r = rig();
    r.ask({ op: 'plan', kind: 'store', site: 'homestead', x: S.x + 10, y: S.y + 10 });
    expect(build(r.s, r.me, 'plot', S.x + 9, S.y + 9)).toBe(true);
    expect(r.s.homestead).not.toHaveProperty('plan');
  });

  it('lays out a start that fits, with a way round everything, once', () => {
    const r = rig();
    expect(r.ask({ op: 'layOut', site: 'homestead' })).toBeNull();
    const plan = r.s.homestead.plan!;
    expect(plan.map((p) => p.kind).sort()).toEqual(
      ['pen', 'plot', 'plot', 'plot', 'plot', 'store', 'waystone', 'workshop'].sort(),
    );
    const rects = plan.map((p) => ({ kind: p.kind, r: footprint(p) }));
    for (const [i, a] of rects.entries())
      for (const b of rects.slice(i + 1)) {
        expect(overlap(a.r, b.r), `${a.kind} on ${b.kind}`).toBe(false);
        // The plots make one bed. Everything else has a tile to walk on between.
        const wide = { x: a.r.x - 1, y: a.r.y - 1, w: a.r.w + 2, h: a.r.h + 2 };
        if (a.kind !== 'plot' || b.kind !== 'plot') expect(overlap(wide, b.r)).toBe(false);
      }
    expect(r.ask({ op: 'layOut', site: 'homestead' })).toBe('laidOut');
    for (const p of [...plan])
      expect(r.ask({ op: 'buildPlan', site: p.site, x: p.x, y: p.y })).toBeNull();
    expect(r.s.homestead.built).toHaveLength(8);
  });

  it('comes through a save, and a plan of one thing never buys two', () => {
    const r = rig(6_000, 20);
    r.ask({ op: 'layOut', site: 'homestead' });
    const again = deserializeState(serializeState(r.s));
    expect(again.homestead.plan).toEqual(r.s.homestead.plan);
    expect(validateSave(plainFor(r.s)).reasons).toEqual([]);
    const p = r.s.homestead.plan!.find((x) => x.kind === 'store')!;
    r.ask({ op: 'buildPlan', site: p.site, x: p.x, y: p.y });
    r.ask({ op: 'buildPlan', site: p.site, x: p.x, y: p.y });
    expect(r.s.homestead.built).toHaveLength(1);
  });
});

describe('moving', () => {
  it('is free, takes the crop along, and frees the ground it stood on', () => {
    const r = rig();
    build(r.s, r.me, 'plot', S.x + 10, S.y + 10);
    const [b] = r.s.homestead.built;
    const plot = r.s.farm.plots[b!.ref]!;
    plot.soil = 3;
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    expect(r.ask({ op: 'move', id: b!.id, x: S.x + 30, y: S.y + 30 })).toBeNull();
    expect(b).toMatchObject({ x: S.x + 30, y: S.y + 30 });
    expect(r.s.farm.plots[b!.ref]).toBe(plot);
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin);
    const kind = `fixture.home_plot_${b!.ref - FARMING.homestead.first}`;
    expect(kindsAt(r.s, kind)).toBe(1);
    expect(whyNotBuild(r.s, r.me, 'store', S.x + 10, S.y + 10)).toBeNull();
    placeHomestead(r.s, null);
    expect(kindsAt(r.s, kind)).toBe(1);
  });

  it('says why not: off the land, onto another, from elsewhere, and never the Waystone', () => {
    const r = rig();
    build(r.s, r.me, 'store', S.x + 10, S.y + 10);
    build(r.s, r.me, 'plot', S.x + 20, S.y + 10);
    build(r.s, r.me, 'waystone', HS.waystoneAt.x, HS.waystoneAt.y);
    const [store, , stone] = r.s.homestead.built;
    expect(whyNotMove(r.s, r.me, store!.id, S.x + 20, S.y + 10)).toBe('blocked');
    expect(whyNotMove(r.s, r.me, store!.id, S.x - 4, S.y)).toBe('site');
    // One step over, on part of its own old ground, is fine.
    expect(whyNotMove(r.s, r.me, store!.id, S.x + 11, S.y + 10)).toBeNull();
    expect(whyNotMove(r.s, r.me, stone!.id, S.x + 30, S.y + 30)).toBe('fixed');
    walkTo(r, 100, 100);
    expect(whyNotMove(r.s, r.me, store!.id, S.x + 11, S.y + 10)).toBe('stand');
  });
});

describe('taking down', () => {
  it('gives the materials of every tier back and keeps the coin, and the books still close', () => {
    const r = rig(6_000, 20);
    build(r.s, r.me, 'plot', S.x + 10, S.y + 10);
    const [b] = r.s.homestead.built;
    r.ask({ op: 'upgrade', id: b!.id });
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    expect(r.ask({ op: 'takeDown', id: b!.id })).toBeNull();
    expect(r.s.homestead.built).toEqual([]);
    for (const i of ITEMS) expect(held(r, i), i).toBe(20);
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin);
    const [one, two] = HS.kinds.plot.tiers;
    expect(r.s.homestead.gone).toBe(one!.coin + two!.coin);
    expect(validateSave(plainFor(r.s)).reasons).toEqual([]);
  });

  it('never loses a crop, goods or an animal', () => {
    const r = rig();
    build(r.s, r.me, 'plot', S.x + 10, S.y + 10);
    build(r.s, r.me, 'pen', S.x + 20, S.y + 10);
    build(r.s, r.me, 'store', S.x + 40, S.y + 10);
    const [plot, pen, store] = r.s.homestead.built;
    r.s.farm.plots[plot!.ref]!.crop = { kind: 'crop.wheat' } as never;
    expect(whyNotTakeDown(r.s, r.me, plot!.id)).toBe('growing');
    expect(whyNotTakeDown(r.s, r.me, store!.id)).toBe('keeps');
    const kind = ANIMALS[0]!;
    const home = r.s.husbandry.pens[pen!.ref]!;
    home.kind = kind.id;
    home.ready.push({ item: 'item.egg', qty: 1 } as never);
    expect(whyNotTakeDown(r.s, r.me, pen!.id)).toBe('reap');
    home.ready.length = 0;
    home.animals.push({
      ...{ kind: kind.id, name: 'Dot', mood: 50, goodDays: 0, progress: 0 },
      ...{ fedAt: -1, pettedAt: -1, brushedAt: -1 },
    });
    const coin = r.s.entities.comps.avatar[r.me]!.coin;
    expect(r.ask({ op: 'takeDown', id: pen!.id })).toBeNull();
    // No other pen of its kind: it goes back to its seller for what it cost.
    expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin + kind.price);
    expect(r.s.husbandry.pens[pen!.ref]!.animals).toEqual([]);
  });

  it('has words for every refusal', () => {
    for (const why of [
      'stone',
      'fixed',
      'stand',
      'keeps',
      'growing',
      'reap',
      'companions',
      'laidOut',
    ])
      expect(HOMESTEAD_STRINGS.denied[why], why).toBeTruthy();
  });
});

describe('paying for a build', () => {
  it('takes materials from the bag first and the chest for the rest', () => {
    const r = rig();
    const need = HS.kinds.store.tiers[0]!.items['item.oak_plank']!;
    removeItem(
      r.s.entities.comps.inventory[r.me]!,
      'item.oak_plank',
      held(r, 'item.oak_plank') - 2,
    );
    expect(whyNotBuild(r.s, r.me, 'store', S.x + 10, S.y + 10)).toBe('items');
    r.s.entities.comps.storage[r.me]!.slots[0] = { item: 'item.oak_plank', qty: need };
    expect(build(r.s, r.me, 'store', S.x + 10, S.y + 10)).toBe(true);
    expect(held(r, 'item.oak_plank')).toBe(0);
    expect(r.s.entities.comps.storage[r.me]!.slots[0]).toEqual({ item: 'item.oak_plank', qty: 2 });
  });
});

describe('the player in the way', () => {
  it('is never shut inside a building, and stands on a plot as they like', () => {
    const r = rig();
    const at = [S.x + 20, S.y + 20] as const;
    expect(whyNotBuild(r.s, r.me, 'store', ...at)).toBe('here');
    expect(whyNotBuild(r.s, r.me, 'store', at[0] - 1, at[1] - 1)).toBe('here');
    expect(whyNotBuild(r.s, r.me, 'store', at[0] + 2, at[1])).toBeNull();
    expect(whyNotBuild(r.s, r.me, 'plot', ...at)).toBeNull();
    build(r.s, r.me, 'store', S.x + 10, S.y + 10);
    expect(whyNotMove(r.s, r.me, r.s.homestead.built[0]!.id, ...at)).toBe('here');
  });
});

describe('the Waystone', () => {
  it("is one of the player's stones the moment it stands", () => {
    const r = rig();
    expect(build(r.s, r.me, 'waystone', HS.waystoneAt.x, HS.waystoneAt.y)).toBe(true);
    expect(r.s.map.waystones).toContain('dawnmeadow:homestead');
    expect(whyNotBuild(r.s, r.me, 'plot', HS.waystoneAt.x, HS.waystoneAt.y)).not.toBeNull();
  });
});
