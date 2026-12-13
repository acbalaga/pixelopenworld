import { describe, expect, it } from 'vitest';
import { AUTOMATION as A, WORKERS as W } from '../../src/content/balance/automation';
import { CLAIMS } from '../../src/content/world/claims';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { workCommand } from '../../src/sim/automation/commands';
import { claimAt } from '../../src/sim/automation/crate';
import { storeOf } from '../../src/sim/automation/places';
import { addItem } from '../../src/sim/items';
import { validateCommand } from '../../src/sim/kernel/commands';
import { getComp } from '../../src/sim/kernel/entities';
import { collectAll } from '../../src/sim/settle/collect';
import { createDemoState, type SimState } from '../../src/sim/state';

const Q = CLAIMS['quarry']!;

function rig(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(Q.x0 + 2, Q.y0 + 2);
  const me = createAvatar(s, f.x, f.y);
  s.automation.claims['quarry'] = { id: 'quarry', crate: [] };
  return { s, me };
}

const stand = (s: SimState, me: number, tx: number, ty: number): void => {
  const p = getComp(s.entities, me, 'pos')!;
  const f = feetAt(tx, ty);
  p.x = f.x;
  p.y = f.y;
};

const slotOf = (s: SimState, me: number, item: string): number =>
  getComp(s.entities, me, 'inventory')!.slots.findIndex((x) => x?.item === item);

describe('a claim crate stocked by hand (POW-M7-20)', () => {
  it('is reached only from inside a claim you own', () => {
    const { s, me } = rig();
    expect(claimAt(s, me)).toBe('quarry');
    stand(s, me, Q.x1, Q.y1);
    expect(claimAt(s, me)).toBe('quarry');
    stand(s, me, Q.x1 + 1, Q.y1);
    expect(claimAt(s, me)).toBeNull();
    // A claim that is not bought has no crate to reach.
    const g = CLAIMS['grove']!;
    stand(s, me, g.x0, g.y0);
    expect(claimAt(s, me)).toBeNull();
  });

  it('a stack goes in whole, keeping its wear, and comes back out', () => {
    const { s, me } = rig();
    const inv = getComp(s.entities, me, 'inventory')!;
    addItem(inv, 'item.pick_copper', 1);
    inv.slots[slotOf(s, me, 'item.pick_copper')]!.dur = 12;
    addItem(inv, 'item.coal', 7);
    workCommand(s, me, {
      type: 'work',
      op: 'crate',
      place: 'claim:quarry',
      dir: 'in',
      slot: slotOf(s, me, 'item.pick_copper'),
    });
    workCommand(s, me, {
      type: 'work',
      op: 'crate',
      place: 'claim:quarry',
      dir: 'in',
      slot: slotOf(s, me, 'item.coal'),
    });
    const crate = storeOf(s, me, 'claim:quarry')!;
    expect(crate.filter(Boolean)).toEqual([
      { item: 'item.pick_copper', qty: 1, dur: 12 },
      { item: 'item.coal', qty: 7 },
    ]);
    expect(slotOf(s, me, 'item.pick_copper')).toBe(-1);
    workCommand(s, me, { type: 'work', op: 'crate', place: 'claim:quarry', dir: 'out', slot: 1 });
    expect(slotOf(s, me, 'item.coal')).toBeGreaterThanOrEqual(0);
    expect(crate[1]).toBeNull();
  });

  it('does nothing from outside the claim or for a crate slot that is empty', () => {
    const { s, me } = rig();
    const inv = getComp(s.entities, me, 'inventory')!;
    addItem(inv, 'item.coal', 3);
    stand(s, me, Q.x0 - 1, Q.y0);
    const slot = slotOf(s, me, 'item.coal');
    workCommand(s, me, { type: 'work', op: 'crate', place: 'claim:quarry', dir: 'in', slot });
    expect(storeOf(s, me, 'claim:quarry')!.filter(Boolean)).toEqual([]);
    stand(s, me, Q.x0, Q.y0);
    workCommand(s, me, { type: 'work', op: 'crate', place: 'claim:quarry', dir: 'out', slot: 4 });
    expect(slotOf(s, me, 'item.coal')).toBe(slot);
  });

  it('the command parses with its direction and slot, and rejects bad ones', () => {
    const ok = validateCommand({
      type: 'work',
      op: 'crate',
      place: 'claim:quarry',
      dir: 'in',
      slot: 3,
    });
    expect(ok).toEqual({
      ok: true,
      command: { type: 'work', op: 'crate', place: 'claim:quarry', dir: 'in', slot: 3 },
    });
    expect(validateCommand({ type: 'work', op: 'crate', dir: 'up', slot: 3 }).ok).toBe(false);
    expect(validateCommand({ type: 'work', op: 'crate', dir: 'in', slot: -1 }).ok).toBe(false);
  });

  it('collecting leaves the tools, fuel and feed the workers there use', () => {
    const { s, me } = rig();
    const a = s.automation;
    a.workers.push({ id: a.next++, kind: 'golem', name: 'G', level: 0, paidDay: 0, fuel: 0 });
    a.routines.push({
      id: 1,
      worker: a.workers[0]!.id,
      activity: 'gather:node.copper_vein',
      place: 'claim:quarry',
      state: 'running',
      at: 0,
      since: 0,
      banked: 0,
      made: 0,
      xpAcc: 0,
      wearAcc: 0,
    });
    const crate = storeOf(s, me, 'claim:quarry')!;
    crate[0] = { item: 'item.pick_copper', qty: 1 };
    crate[1] = { item: W.golem.fuelItem, qty: 5 };
    crate[2] = { item: 'item.copper_ore', qty: 9 };
    collectAll(s, me);
    expect(crate.filter(Boolean).map((x) => x!.item)).toEqual([
      'item.pick_copper',
      W.golem.fuelItem,
    ]);
    expect(A.claim.crateSlots).toBe(crate.length);
  });
});
