import { describe, expect, it } from 'vitest';
import { CRAFTING as C } from '../../src/content/balance/crafting';
import { NODES, RECIPES } from '../../src/content/items/recipes';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem, give, spawnNode } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';

const OPEN = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
  run: (n: number) => void;
}

/** An avatar at tile (20, 20) facing south, with a loom one tile south when asked. */
function rig(loom: boolean): Rig {
  const s = createDemoState(7, 0);
  s.world = OPEN;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const r: Rig = {
    s,
    me,
    events: [],
    tick: (...cmds) => {
      stepWorld(s, me, { commands: cmds });
      r.events.push(...s.events.list);
    },
    run: (n) => {
      for (let i = 0; i < n; i++) r.tick();
    },
  };
  r.tick({ type: 'scheme', scheme: 'classic' });
  if (loom) spawnFixture(s, 'fixture.loom', 20, 21);
  r.tick({ type: 'move', dir: 4 });
  r.tick({ type: 'move', dir: null });
  r.run(6);
  r.events.length = 0;
  return r;
}
const inv = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
const ofType = <T extends SimEvent['type']>(evs: SimEvent[], t: T) =>
  evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === t);

describe('hay from the meadow (POW-M6-33)', () => {
  it('is a tier 1 sickle node that yields hay and respawns in half an in-game day', () => {
    const n = NODES['node.hay_meadow']!;
    expect(n).toMatchObject({ tag: 'foraging', tier: 1, tool: 'sickle' });
    expect(n.yields).toEqual([{ item: 'item.hay', weight: 1 }]);
    expect(n.respawn).toBe(24 * 1800);
  });

  it('a sickle works it, hay comes from the gather source, and the node is spent until its respawn', () => {
    const r = rig(false);
    give(r.s, r.me, 'item.sickle_copper', 1, 'seed');
    const p = r.s.entities.comps.pos[r.me]!;
    const node = spawnNode(r.s, 'node.hay_meadow', p.x / 256, p.y / 256 + 10);
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(1);
    r.tick({ type: 'interact' });
    r.run(10);
    const done = ofType(r.events, 'gatherResolved')[0]!;
    expect(done.item).toBe('item.hay');
    expect(countItem(inv(r), 'item.hay')).toBe(done.qty);
    expect(r.s.ledger.itemsMade.gather?.['item.hay']).toBe(done.qty);
    const ready = r.s.entities.comps.node[node]!.readyAt;
    expect(ready - r.s.tick).toBeLessThanOrEqual(NODES['node.hay_meadow']!.respawn);
    expect(ready).toBeGreaterThan(r.s.tick);
    r.events.length = 0;
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(0);
  });

  it('can still be worked without a sickle (it only helps)', () => {
    const r = rig(false);
    const p = r.s.entities.comps.pos[r.me]!;
    spawnNode(r.s, 'node.hay_meadow', p.x / 256, p.y / 256 + 10);
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(1);
  });
});

describe('rabbit wool to thread (POW-M6-33)', () => {
  it('the recipe is two rabbit wool for two thread spools at a loom', () => {
    expect(RECIPES['recipe.thread_spool']).toMatchObject({
      craft: 'tailoring',
      result: 'item.thread_spool',
      qty: 2,
      ingredients: [{ item: 'item.rabbit_wool', qty: 2 }],
    });
  });

  it('crafting it at a loom turns 2 rabbit wool into 2 thread spools', () => {
    const r = rig(true);
    give(r.s, r.me, 'item.rabbit_wool', 2, 'seed');
    r.tick({ type: 'craft', items: ['item.rabbit_wool', 'item.rabbit_wool'] });
    expect(ofType(r.events, 'craftStarted')[0]).toMatchObject({ station: 'fixture.loom' });
    const path = C.paths.tailoring as readonly (readonly [number, number])[];
    // Trace the whole line, one sample a tick, the way the tailoring test does.
    const segs = path.slice(1).map((b, i) => ({ a: path[i]!, b }));
    const lens = segs.map((s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]));
    const total = lens.reduce((x, y) => x + y, 0);
    for (let i = 0; i < 90; i++) {
      let d = (i / 89) * total;
      let k = 0;
      while (k < segs.length - 1 && d > lens[k]!) d -= lens[k++]!;
      const s = segs[k]!;
      const t = d / lens[k]!;
      r.tick({
        type: 'craftPoint',
        x: s.a[0] + (s.b[0] - s.a[0]) * t,
        y: s.a[1] + (s.b[1] - s.a[1]) * t,
      });
    }
    r.run(20);
    expect(ofType(r.events, 'crafted')[0]).toMatchObject({ item: 'item.thread_spool' });
    expect(countItem(inv(r), 'item.thread_spool')).toBe(2);
    expect(countItem(inv(r), 'item.rabbit_wool')).toBe(0);
  });
});
