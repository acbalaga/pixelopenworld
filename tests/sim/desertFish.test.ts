import { describe, expect, it } from 'vitest';
import { FISHING as F } from '../../src/content/balance/fishing';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { DESERT_DISH_KEYS } from '../../src/content/items/dishes';
import { REGIONS } from '../../src/content/world/regions';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give, spawnNode } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { Dir } from '../../src/sim/kernel/fixed';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { dayPhase } from '../../src/sim/time';
import { playCast } from '../support/reelBot';

/**
 * The Glass Desert's fish (POW-M9-06, regions/07): nine species, from under the salt or out of the wells
 * and the oasis, and Grandmother Carp once per save, after dark, at the well in Mirage's square.
 */

const DESERT_FISH = FISH.filter((f) => f.region === 'glass_desert');
const yields = (node: string): string[] => NODES[node]!.yields.map((y) => y.item);

describe('the table', () => {
  it('has nine and Grandmother Carp, each a tier 7 item', () => {
    expect(DESERT_FISH.filter((f) => !f.legend)).toHaveLength(9);
    expect(DESERT_FISH.filter((f) => f.legend).map((f) => f.item)).toEqual([
      'item.grandmother_carp',
    ]);
    for (const f of DESERT_FISH) {
      expect(ITEMS[f.item], f.item).toBeDefined();
      expect(f.size[0], f.item).toBeLessThan(f.size[1]);
      if (!f.legend) expect(ITEMS[f.item]!.tier, f.item).toBe(7);
    }
  });

  it('keeps them to the two waters of the Glass Desert, each with a fish at any hour', () => {
    const here = [...yields('node.fishing_well'), ...yields('node.fishing_salt_hole')];
    for (const f of DESERT_FISH) {
      if (!f.legend) expect(here, f.item).toContain(f.item);
      for (const n of Object.values(NODES))
        if (n.water && !here.includes(n.yields[0]!.item))
          expect(yields(n.id), `${n.id} gives ${f.item}`).not.toContain(f.item);
    }
    for (const id of ['node.fishing_well', 'node.fishing_salt_hole']) {
      expect(
        NODES[id]!.yields.some((y) => !y.phases && !y.seasons),
        id,
      ).toBe(true);
      expect(REGIONS.find((r) => r.id === 'glass_desert')!.supply.nodes).toContain(id);
    }
  });

  it('cooks into twelve dishes of its own', () => {
    expect(DESERT_DISH_KEYS.size).toBe(12);
  });
});

describe('Grandmother Carp', () => {
  interface Rig {
    s: SimState;
    me: number;
    node: number;
    offset: number;
    tick: (...cmds: Command[]) => void;
  }

  /** The well in Mirage's square after dark, or one out on the sand, for a hand at `points` Fishing. */
  function pool(
    seed: number,
    points: number = F.grandmother.skill,
    phase: 'night' | 'day' = 'night',
    at: { x: number; y: number } = { x: 40, y: 440 },
  ): Rig {
    const s = createDemoState(seed, 0, 'slice');
    s.world = { solidAt: () => 0 };
    s.region = 'glass_desert';
    s.weatherOverride = 'clear';
    const f = feetAt(at.x, at.y);
    const me = createAvatar(s, f.x, f.y);
    const r = { s, me, node: 0, offset: 0 } as Rig;
    let t = 0;
    while (dayPhase(t) !== phase) t += 300;
    // The hour stands still.
    r.tick = (...cmds) => stepWorld(s, me, { commands: cmds, worldTick: t });
    r.tick({ type: 'scheme', scheme: 'classic' });
    const p = s.entities.comps.pos[me]!;
    r.node = spawnNode(s, 'node.fishing_well', Math.round(p.x / 256) + 12, Math.round(p.y / 256));
    r.tick({ type: 'move', dir: Dir.E });
    r.tick({ type: 'move', dir: null });
    for (let i = 0; i < 4; i++) r.tick();
    give(s, me, 'item.rod_yew', 1, 'start');
    s.entities.comps.skills[me]!.points['skill.fishing'] = points;
    return r;
  }

  const bites = (r: Rig, n: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      r.s.entities.comps.node[r.node]!.readyAt = 0;
      r.tick({ type: 'interact' });
      while (r.s.entities.comps.gather[r.me]?.fish?.phase === 'wait') r.tick();
      const f = r.s.entities.comps.gather[r.me]?.fish;
      if (f) out.push(f.item);
      playCast(r.s, r.me, r.tick);
    }
    return out;
  };

  it('bites after dark at the well in the city, not by day, not at any other well, and not below her skill', () => {
    const she = 'item.grandmother_carp';
    expect(bites(pool(41), 60)).toContain(she);
    expect(bites(pool(41, F.grandmother.skill - 1), 60)).not.toContain(she);
    expect(bites(pool(41, F.grandmother.skill, 'day'), 60)).not.toContain(she);
    expect(bites(pool(41, F.grandmother.skill, 'night', { x: 116, y: 274 }), 60)).not.toContain(
      she,
    );
  }, 240_000);

  it('is landed once per save', () => {
    const r = pool(42);
    let landed = false;
    for (let i = 0; i < 300 && !landed; i++) {
      bites(r, 1);
      landed = r.s.fishing.records['item.grandmother_carp'] !== undefined;
    }
    expect(landed).toBe(true);
    expect(r.s.fishing.gnarl).toBe(false);
    r.s.fishing = deserializeState(serializeState(r.s)).fishing;
    expect(bites(r, 60)).not.toContain('item.grandmother_carp');
  }, 300_000);
});
