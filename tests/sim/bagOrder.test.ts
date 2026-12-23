import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { BAG_ORDER, tidyBag } from '../../src/sim/bagOrder';
import { validateCommand } from '../../src/sim/kernel/commands';
import { takesControl } from '../../src/sim/patrol/drive';
import { stackSize } from '../../src/sim/stacks';
import { createDemoState, type ItemStack } from '../../src/sim/state';

function bag(stacks: (ItemStack | null)[]) {
  const s = createDemoState(3, 0, 'slice');
  const me = createAvatar(s, feetAt(30, 30).x, feetAt(30, 30).y, 'Sim_1');
  const inv = s.entities.comps.inventory[me]!;
  const n = Math.max(inv.slots.length, stacks.length);
  inv.slots.splice(0, inv.slots.length, ...Array.from({ length: n }, (_, i) => stacks[i] ?? null));
  return { s, me, inv };
}
/** What a bag holds, whatever the order: units by everything that tells two stacks apart. */
const sums = (slots: readonly (ItemStack | null)[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const s of slots)
    if (s) {
      const { qty, ...rest } = s;
      const k = JSON.stringify(rest, Object.keys(rest).sort());
      out[k] = (out[k] ?? 0) + qty;
    }
  return out;
};

describe('tidying the Bag (POW-M8-29)', () => {
  const one = (f: (typeof BAG_ORDER)[number]) =>
    Object.values(ITEMS).filter((i) => (i.bag ?? 'other') === f)!;

  it('joins stacks, groups them by kind, and leaves the empty slots at the end', () => {
    const mat = one('materials').find((i) => stackSize(i.id) >= 20)!.id;
    const gear = one('gear')[0]!.id;
    const food = one('food')[0]!.id;
    const { s, me, inv } = bag([
      { item: mat, qty: 7 },
      null,
      { item: food, qty: 1 },
      { item: mat, qty: 5 },
      { item: gear, qty: 1 },
    ]);
    const n = inv.slots.length;
    expect(tidyBag(s, me)).toBe(true);
    expect(inv.slots.slice(0, 4)).toEqual([
      { item: gear, qty: 1 },
      { item: food, qty: 1 },
      { item: mat, qty: 12 },
      null,
    ]);
    expect(inv.slots).toHaveLength(n);
  });

  it('never makes, loses or changes anything, over many mixed bags', () => {
    const ids = Object.keys(ITEMS);
    let seed = 7;
    const next = (k: number): number => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % k;
    for (let run = 0; run < 200; run++) {
      const stacks = Array.from({ length: 24 }, (): ItemStack | null => {
        if (next(4) === 0) return null;
        const item = ids[next(ids.length)]!;
        const st: ItemStack = { item, qty: 1 + next(Math.max(1, stackSize(item))) };
        if (ITEMS[item]!.quality && next(3) === 0) st.q = (1 + next(3)) as 1 | 2 | 3;
        return st;
      });
      const { s, me, inv } = bag(stacks);
      const before = sums(inv.slots);
      const len = inv.slots.length;
      expect(tidyBag(s, me)).toBe(true);
      expect(sums(inv.slots)).toEqual(before);
      expect(inv.slots).toHaveLength(len);
      const once = structuredClone(inv.slots);
      tidyBag(s, me);
      expect(inv.slots).toEqual(once);
    }
  });

  it('follows the weapon the other loadout left in the Bag', () => {
    const sword = 'item.sword_iron';
    const food = one('food')[0]!.id;
    const { s, me, inv } = bag([{ item: food, qty: 1 }, null, null, { item: sword, qty: 1, q: 1 }]);
    const ld = s.entities.comps.loadouts[me]!;
    ld.sets[1].main = 3;
    ld.sets[1].off = 1;
    tidyBag(s, me);
    expect(inv.slots[ld.sets[1].main!]).toEqual({ item: sword, qty: 1, q: 1 });
    // The slot named for the shield was empty: nothing there to follow.
    expect(ld.sets[1].off).toBeNull();
  });

  it('is a command with nothing in it, and does not stop Patrol or Tactics', () => {
    expect(validateCommand({ type: 'tidyBag', junk: 1 })).toEqual({
      ok: true,
      command: { type: 'tidyBag' },
    });
    expect(takesControl([{ type: 'tidyBag' }, { type: 'tactics', rules: [] }])).toBe(false);
    expect(takesControl([{ type: 'attack' }])).toBe(true);
  });
});
