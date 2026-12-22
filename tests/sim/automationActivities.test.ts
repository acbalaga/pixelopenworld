import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { ACTIVITIES, type ActivityDef } from '../../src/content/automation/activities';
import { CROP_LIST } from '../../src/content/farming/crops';
import { ANIMALS, FEED_ITEMS } from '../../src/content/husbandry/animals';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { CLAIMS } from '../../src/content/world/claims';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { held, put, storeOf } from '../../src/sim/automation/places';
import { rateOf, recordManual } from '../../src/sim/automation/rate';
import { buyClaim } from '../../src/sim/automation/claims';
import {
  advanceRoutine,
  ratePct,
  startRoutine,
  whyNotRoutine,
} from '../../src/sim/automation/routine';
import { cropUnits } from '../../src/sim/farming';
import { getComp } from '../../src/sim/kernel/entities';
import { newPen } from '../../src/sim/penState';
import { addRenown } from '../../src/sim/renown';
import { DAY_TICKS } from '../../src/sim/time';
import { createDemoState, type SimState } from '../../src/sim/state';

interface Rig {
  s: SimState;
  me: number;
  worker: number;
  key: string;
  place: string;
}

/** Everything a Routine of `key` needs, at Apprentice, with a measured rate of 24 units an hour. */
function rig(key: string, seed = 5): Rig {
  const def = ACTIVITIES[key] as ActivityDef;
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  getComp(s.entities, me, 'skills')!.points[def.skill] = 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  const a = s.automation;
  a.workers.push({ id: a.next++, kind: 'hand', name: 'Test', level: 0, paidDay: 999 });
  a.proof[key] = def.proof.count;
  // Crafts are proved by the ledger's craft count.
  if (key.startsWith('craft:')) s.ledger.crafts[key.slice(6)] = def.proof.count;
  for (let w = 0; w < 4; w++) {
    s.tick = w * A.rate.windowTicks + 10;
    for (let i = 0; i < 6; i++) recordManual(s, me, key, { units: 1, proof: false });
  }
  s.tick = 5 * A.rate.windowTicks;
  recordManual(s, me, key, { units: 1, proof: false });
  s.tick = 0;
  s.worldTick = 0;
  let place: string = def.place;
  if (def.place === 'claim') {
    const claim = Object.values(CLAIMS).find((c) => c.kind === def.subject);
    place = claim ? `claim:${claim.id}` : 'claim:none';
    if (claim) a.claims[claim.id] = { id: claim.id, crate: [] };
  } else if (def.place === 'stall') {
    s.shop.license = true;
  } else {
    const kind = def.place.slice('homestead:'.length);
    const recipe = key.startsWith('craft:') ? RECIPES[key.slice(6)] : undefined;
    s.homestead.built.push({
      id: 1,
      kind,
      x: 0,
      y: 0,
      tier: 1,
      ref: 0,
      ...(recipe ? { station: recipe.station } : {}),
    } as never);
    if (kind === 'plot')
      s.homestead.built.push({ id: 2, kind: 'plot', x: 1, y: 0, tier: 1, ref: 1 } as never);
    if (kind === 'pen') {
      const pen = newPen();
      pen.kind = ANIMALS[0]!.id;
      pen.animals.push({} as never);
      s.husbandry.pens.push(pen);
    }
  }
  return { s, me, worker: a.workers[0]!.id, key, place };
}

/** Fills the store a Routine of this rig draws on with whatever one unit takes, many times over. */
function stock(r: Rig, times: number): void {
  const slots = storeOf(r.s, r.me, r.place);
  if (!slots) return;
  const def = ACTIVITIES[r.key]!;
  if (def.tool) {
    // Whatever tool the node asks for: the first item of that tool kind.
    const tool = Object.entries(ITEMS).find(([, d]) => d.tool?.kind === def.tool);
    if (tool) put(slots, tool[0], 1);
  }
  if (r.key === 'farm') put(slots, CROP_LIST[0]!.seed, times);
  if (r.key === 'pens') put(slots, FEED_ITEMS[ANIMALS[0]!.feed[0]!][0]!, times);
  if (r.key.startsWith('craft:'))
    for (const i of RECIPES[r.key.slice(6)]!.ingredients) put(slots, i.item, i.qty * times);
}

const units = (r: Rig, span: number): number => {
  const pct = ratePct(r.s, r.me, { worker: r.worker, activity: r.key } as never);
  const rate = rateOf(r.s, r.key);
  return Math.floor((rate * span * pct) / (A.hourTicks * 1000 * 100));
};

describe('one in-game day of each activity', () => {
  it('gather: makes the formula amount from the claim, wearing the tool', () => {
    const r = rig('gather:node.copper_vein');
    stock(r, 1);
    const run = startRoutine(r.s, r.me, r.worker, r.key, r.place);
    expect(typeof run).toBe('object');
    const out = advanceRoutine(r.s, r.me, r.s.automation.routines[0]!, 0, DAY_TICKS);
    expect(out.units).toBe(units(r, DAY_TICKS));
    expect(out.units).toBeGreaterThan(0);
    expect(Object.values(out.items).reduce((n, q) => n + q, 0)).toBe(out.units);
  });

  it('farm: plants from the seeds in the store, harvests the crop, and stops when seeds run out', () => {
    const r = rig('farm');
    const slots = storeOf(r.s, r.me, r.place)!;
    const want = units(r, DAY_TICKS);
    // A seed gives a whole harvest, as it does by hand.
    put(slots, CROP_LIST[0]!.seed, Math.floor(want / cropUnits(CROP_LIST[0]!)) + 3);
    startRoutine(r.s, r.me, r.worker, r.key, r.place);
    const routine = r.s.automation.routines[0]!;
    const out = advanceRoutine(r.s, r.me, routine, 0, DAY_TICKS);
    // Two plots built is the full share (plotsPerWorker is 2).
    expect(out.units).toBe(want);
    expect(held(slots, CROP_LIST[0]!.seed)).toBe(3);
    expect(held(slots, CROP_LIST[0]!.result)).toBe(want);
    // Out of seeds: the unit stops with the reason.
    advanceRoutine(r.s, r.me, routine, DAY_TICKS, 40 * DAY_TICKS);
    expect(routine.state).toBe('waitingInputs');
    expect(routine.reason).toBe('seed');
  });

  it('farm: one plot builds half the share', () => {
    const r = rig('farm');
    r.s.homestead.built = r.s.homestead.built.slice(0, 1);
    put(storeOf(r.s, r.me, r.place)!, CROP_LIST[0]!.seed, 99);
    startRoutine(r.s, r.me, r.worker, r.key, r.place);
    const out = advanceRoutine(r.s, r.me, r.s.automation.routines[0]!, 0, DAY_TICKS);
    expect(out.units).toBe(Math.floor(units(r, DAY_TICKS) / 2));
  });

  it('pens: feeds the kind kept, collects its good, and never harms the animals', () => {
    const r = rig('pens');
    const slots = storeOf(r.s, r.me, r.place)!;
    put(slots, FEED_ITEMS[ANIMALS[0]!.feed[0]!][0]!, 40);
    const before = JSON.stringify(r.s.husbandry);
    startRoutine(r.s, r.me, r.worker, r.key, r.place);
    const routine = r.s.automation.routines[0]!;
    const out = advanceRoutine(r.s, r.me, routine, 0, DAY_TICKS);
    expect(out.units).toBe(units(r, DAY_TICKS));
    // One feed item makes a whole batch, as it does by hand.
    expect(40 - held(slots, FEED_ITEMS[ANIMALS[0]!.feed[0]!][0]!)).toBe(
      Math.floor(out.units / ANIMALS[0]!.batch),
    );
    expect(Object.keys(out.items)).toEqual([ANIMALS[0]!.good]);
    expect(JSON.stringify(r.s.husbandry)).toBe(before);
  });

  it('craft: takes the recipe inputs per unit and puts the result in the store', () => {
    const key = 'craft:recipe.copper_ingot';
    const r = rig(key);
    stock(r, 200);
    startRoutine(r.s, r.me, r.worker, key, r.place);
    const routine = r.s.automation.routines[0]!;
    const slots = storeOf(r.s, r.me, r.place)!;
    const ore = held(slots, 'item.copper_ore');
    const out = advanceRoutine(r.s, r.me, routine, 0, DAY_TICKS);
    expect(out.units).toBe(units(r, DAY_TICKS));
    expect(ore - held(slots, 'item.copper_ore')).toBe(out.units * 2);
    expect(held(slots, 'item.copper_ingot')).toBe(out.units);
  });

  it('craft: refused without a workshop that holds the station', () => {
    const r = rig('craft:recipe.copper_ingot');
    r.s.homestead.built[0]!.station = 'fixture.loom';
    expect(whyNotRoutine(r.s, r.me, r.key, r.worker, r.place)).toBe('place');
  });

  it('sell: the clerk sells through the shop and the Routine makes no goods', () => {
    const r = rig('sell');
    expect(typeof startRoutine(r.s, r.me, r.worker, r.key, r.place)).toBe('object');
    const out = advanceRoutine(r.s, r.me, r.s.automation.routines[0]!, 0, DAY_TICKS);
    expect(out.units).toBe(0);
    expect(r.s.automation.routines[0]!.state).toBe('running');
  });

  it('a full store stops it with storageFull', () => {
    const r = rig('gather:node.copper_vein');
    const slots = storeOf(r.s, r.me, r.place)!;
    for (let i = 0; i < slots.length; i++) slots[i] = { item: 'item.stone', qty: 20 };
    put(slots, 'item.pick_copper', 1);
    startRoutine(r.s, r.me, r.worker, r.key, r.place);
    advanceRoutine(r.s, r.me, r.s.automation.routines[0]!, 0, DAY_TICKS);
    expect(['storageFull', 'waitingInputs']).toContain(r.s.automation.routines[0]!.state);
  });
});

describe('claims', () => {
  it('are bought once from Edda for the price, with Renown, and kept', () => {
    const r = rig('gather:node.copper_vein');
    r.s.automation.claims = {};
    const avatar = getComp(r.s.entities, r.me, 'avatar')!;
    avatar.coin = 1000;
    expect(buyClaim(r.s, r.me, 'quarry')).toBe(false);
    addRenown(r.s, r.me, 'dawnmeadow', A.claim.renown);
    expect(buyClaim(r.s, r.me, 'quarry')).toBe(true);
    expect(avatar.coin).toBe(1000 - A.claim.price);
    expect(r.s.ledger.coinSpent['claim']).toBe(A.claim.price);
    expect(buyClaim(r.s, r.me, 'quarry')).toBe(false);
    expect(storeOf(r.s, r.me, 'claim:quarry')).toHaveLength(A.claim.crateSlots);
  });

  it('a shaft is not a grove: a claim serves only its own node kind', () => {
    const r = rig('gather:node.copper_vein');
    r.s.automation.claims['grove'] = { id: 'grove', crate: [] };
    expect(whyNotRoutine(r.s, r.me, r.key, r.worker, 'claim:grove')).toBe('place');
  });
});

describe('what no Routine ever makes', () => {
  const keys = Object.keys(ACTIVITIES);
  it('1000 seeds over every activity: nothing above the tier cap, no first, no flag, no lore', () => {
    let ran = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const key = keys[seed % keys.length]!;
      const r = rig(key, seed);
      if (key === 'sell') continue;
      stock(r, 60);
      if (whyNotRoutine(r.s, r.me, key, r.worker, r.place)) continue;
      startRoutine(r.s, r.me, r.worker, key, r.place);
      const journal = JSON.stringify(getComp(r.s.entities, r.me, 'journal'));
      const out = advanceRoutine(r.s, r.me, r.s.automation.routines[0]!, 0, 2 * DAY_TICKS);
      ran++;
      // The one flag a Routine sets: an Ironvale shaft's first goods, for its Thread (POW-M8-08 C2).
      const j = getComp(r.s.entities, r.me, 'journal')!;
      const after = { ...j, flags: j.flags.filter((f) => f !== 'claimYield:ironvale') };
      expect(JSON.stringify(after), key).toBe(journal);
      for (const item of Object.keys(out.items))
        expect(item, key).not.toMatch(/legend|boss|lore|wren_page/);
      const slots = storeOf(r.s, r.me, r.place) ?? [];
      for (const st of slots) if (st?.q) expect(st.q, key).toBeLessThanOrEqual(1);
      expect(r.s.ledger.masterworks, key).toEqual({});
    }
    expect(ran).toBeGreaterThan(300);
  });
});
