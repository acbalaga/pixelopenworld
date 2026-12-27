import { describe, expect, it } from 'vitest';
import { NODES, RECIPES } from '../../src/content/items/recipes';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give, learnRecipe, spawnNode } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { Dir } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';

/** Hay cut by hand, and rabbit wool spun to thread (POW-M6-33). */

const OPEN = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...cmds: Command[]) => void;
  run: (n: number) => void;
}

function rig(): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = OPEN;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const r: Rig = {
    s,
    me,
    events: [],
    tick: (...cmds) => {
      stepWorld(s, me, { commands: cmds, worldTick: r.s.worldTick + 1 });
      r.events.push(...s.events.list);
    },
    run: (n) => {
      for (let i = 0; i < n; i++) r.tick();
    },
  };
  r.tick({ type: 'scheme', scheme: 'classic' });
  return r;
}

const ofType = <T extends SimEvent['type']>(evs: SimEvent[], t: T) =>
  evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === t);
const held = (r: Rig, item: string): number =>
  r.s.entities.comps.inventory[r.me]!.slots.filter((x) => x?.item === item).reduce(
    (n, x) => n + x!.qty,
    0,
  );

describe('hay from the meadow', () => {
  it('is a tier 1 foraging node worked with a sickle, and respawns in half an in-game day', () => {
    const def = NODES['node.hay_meadow']!;
    expect(def).toMatchObject({ tag: 'foraging', tier: 1, tool: 'sickle', workAnim: 'work_reach' });
    expect(def.yields).toEqual([{ item: 'item.hay', weight: 1 }]);
    expect(def.respawn).toBe(24 * 30 * 60);
  });

  it('an avatar with a sickle gets hay from the gather source, and the node is spent until it respawns', () => {
    const r = rig();
    give(r.s, r.me, 'item.sickle_copper', 1, 'start');
    const p = r.s.entities.comps.pos[r.me]!;
    const node = spawnNode(
      r.s,
      'node.hay_meadow',
      Math.round(p.x / 256) + 12,
      Math.round(p.y / 256),
    );
    r.tick({ type: 'move', dir: Dir.E });
    r.tick({ type: 'move', dir: null });
    r.run(4);
    r.events.length = 0;
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(1);
    for (let i = 0; i < 400 && r.s.entities.comps.gather[r.me]; i++) r.tick();
    const done = ofType(r.events, 'gatherResolved').at(-1)!;
    expect(done.qty).toBeGreaterThanOrEqual(1);
    expect(held(r, 'item.hay')).toBe(done.qty);
    expect(r.s.ledger.itemsMade.gather?.['item.hay']).toBe(done.qty);
    // Spent: the same press does nothing until the node's respawn has passed on the world clock.
    const readyAt = r.s.entities.comps.node[node]!.readyAt;
    expect(readyAt - r.s.worldTick).toBeGreaterThan(24 * 30 * 60 - 600);
    r.events.length = 0;
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(0);
    r.s.worldTick = readyAt;
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(1);
  });

  it('can be worked without a sickle too, as every tool node can', () => {
    const r = rig();
    const p = r.s.entities.comps.pos[r.me]!;
    spawnNode(r.s, 'node.hay_meadow', Math.round(p.x / 256) + 12, Math.round(p.y / 256));
    r.tick({ type: 'move', dir: Dir.E });
    r.tick({ type: 'move', dir: null });
    r.run(4);
    r.events.length = 0;
    r.tick({ type: 'interact' });
    expect(ofType(r.events, 'gatherStarted')).toHaveLength(1);
  });
});

describe('rabbit wool to thread', () => {
  it('the recipe is new, makes two thread spools from two rabbit wool, and is bought', () => {
    const rec = RECIPES['recipe.thread_spool']!;
    expect(rec).toMatchObject({
      craft: 'tailoring',
      station: 'fixture.loom',
      qty: 2,
      learn: 'experiment',
    });
    expect(rec.ingredients).toEqual([{ item: 'item.rabbit_wool', qty: 2 }]);
    expect(Object.values(RECIPES).filter((x) => x.result === 'item.thread_spool')).toHaveLength(1);
  });

  it('crafting it at a loom turns 2 rabbit wool into 2 thread spools', () => {
    const r = rig();
    spawnFixture(r.s, 'fixture.loom', 20, 21);
    r.tick({ type: 'move', dir: 4 });
    r.tick({ type: 'move', dir: null });
    r.run(6);
    give(r.s, r.me, 'item.rabbit_wool', 2, 'start');
    learnRecipe(r.s, r.me, 'recipe.thread_spool');
    r.events.length = 0;
    r.tick({ type: 'craft', items: ['item.rabbit_wool', 'item.rabbit_wool'] });
    expect(ofType(r.events, 'craftStarted')).toHaveLength(1);
    for (let i = 0; i < 400 && r.s.entities.comps.craft[r.me]; i++) r.tick();
    expect(ofType(r.events, 'crafted')).toHaveLength(1);
    expect(held(r, 'item.rabbit_wool')).toBe(0);
    expect(held(r, 'item.thread_spool')).toBe(2);
  });
});
