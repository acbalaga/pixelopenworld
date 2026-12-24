import { describe, expect, it } from 'vitest';
import { FISHING as F } from '../../src/content/balance/fishing';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { FROST_DISH_KEYS } from '../../src/content/items/dishes';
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
 * Frostspine's fish (POW-M9-04, regions/06 section 10): nine species, through the ice or out of the
 * meltwater, and the Winter King once per save, in a blizzard.
 */

const FROST_FISH = FISH.filter((f) => f.region === 'frostspine');
const yields = (node: string): string[] => NODES[node]!.yields.map((y) => y.item);

describe('the table', () => {
  it('has nine and the Winter King, each a tier 6 item', () => {
    expect(FROST_FISH.filter((f) => !f.legend)).toHaveLength(9);
    expect(FROST_FISH.filter((f) => f.legend).map((f) => f.item)).toEqual(['item.the_winter_king']);
    for (const f of FROST_FISH) {
      expect(ITEMS[f.item], f.item).toBeDefined();
      expect(f.size[0], f.item).toBeLessThan(f.size[1]);
      if (!f.legend) expect(ITEMS[f.item]!.tier, f.item).toBe(6);
    }
  });

  it('keeps them to the two waters of Frostspine, each with a fish at any hour', () => {
    const here = [...yields('node.fishing_meltwater'), ...yields('node.fishing_ice_hole')];
    for (const f of FROST_FISH) {
      if (!f.legend) expect(here, f.item).toContain(f.item);
      for (const n of Object.values(NODES))
        if (n.water && !here.includes(n.yields[0]!.item))
          expect(yields(n.id), `${n.id} gives ${f.item}`).not.toContain(f.item);
    }
    for (const id of ['node.fishing_meltwater', 'node.fishing_ice_hole']) {
      expect(
        NODES[id]!.yields.some((y) => !y.phases && !y.seasons),
        id,
      ).toBe(true);
      expect(REGIONS.find((r) => r.id === 'frostspine')!.supply.nodes).toContain(id);
    }
  });

  it('cooks into twelve dishes of its own', () => {
    expect(FROST_DISH_KEYS.size).toBe(12);
  });
});

describe('the Winter King', () => {
  interface Rig {
    s: SimState;
    me: number;
    node: number;
    offset: number;
    tick: (...cmds: Command[]) => void;
  }

  /** A hole in the ice by day, for a hand at `points` Fishing. */
  function pool(
    seed: number,
    points: number = F.winterKing.skill,
    weather: 'blizzard' | 'snow' = 'blizzard',
  ): Rig {
    const s = createDemoState(seed, 0, 'slice');
    s.world = { solidAt: () => 0 };
    s.weatherOverride = weather;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    const r = { s, me, node: 0, offset: 0 } as Rig;
    let t = 0;
    while (dayPhase(t) !== 'day') t += 300;
    // The day stands still: this is about the weather, not the clock.
    r.tick = (...cmds) => stepWorld(s, me, { commands: cmds, worldTick: t });
    r.tick({ type: 'scheme', scheme: 'classic' });
    const p = s.entities.comps.pos[me]!;
    r.node = spawnNode(
      s,
      'node.fishing_ice_hole',
      Math.round(p.x / 256) + 12,
      Math.round(p.y / 256),
    );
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

  it('bites through the ice in a blizzard, not in plain snow, and not below his skill', () => {
    expect(bites(pool(41), 60)).toContain('item.the_winter_king');
    expect(bites(pool(41, F.winterKing.skill - 1), 60)).not.toContain('item.the_winter_king');
    expect(bites(pool(41, F.winterKing.skill, 'snow'), 60)).not.toContain('item.the_winter_king');
  }, 120_000);

  it('is landed once per save', () => {
    const r = pool(42);
    let landed = false;
    for (let i = 0; i < 300 && !landed; i++) {
      bites(r, 1);
      landed = r.s.fishing.records['item.the_winter_king'] !== undefined;
    }
    expect(landed).toBe(true);
    expect(r.s.fishing.gnarl).toBe(false);
    r.s.fishing = deserializeState(serializeState(r.s)).fishing;
    expect(bites(r, 60)).not.toContain('item.the_winter_king');
  }, 300_000);
});
