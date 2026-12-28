import { describe, expect, it } from 'vitest';
import { FISHING as F } from '../../src/content/balance/fishing';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { REGIONS } from '../../src/content/world/regions';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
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
import { dayPhase, seasonOf } from '../../src/sim/time';
import { playCast } from '../support/reelBot';

/**
 * Ironvale's fish (POW-M8-08 part A, design/13 section 4): eight species, the hot springs' new
 * water and the region's own streams, and the Furnace Koi once per save.
 */

const IRONVALE_FISH = FISH.filter((f) => f.region === 'ironvale' || f.water.includes('hot_spring'));
const yields = (node: string): string[] => NODES[node]!.yields.map((y) => y.item);

describe('the table', () => {
  it('has the eight of design/13 and the two of POW-M9-10C, the Furnace Koi the legend', () => {
    expect(IRONVALE_FISH.map((f) => f.item).sort()).toEqual(
      [
        'item.fish_cave',
        'item.fish_char',
        'item.fish_ember_carp',
        'item.fish_ice_perch',
        'item.fish_mountain_trout',
        'item.fish_pit_lamprey',
        'item.fish_stonefish',
        'item.fish_tin_dace',
        'item.fish_sulfur_eel',
        'item.furnace_koi',
      ].sort(),
    );
    expect(IRONVALE_FISH.filter((f) => f.legend).map((f) => f.item)).toEqual(['item.furnace_koi']);
    for (const f of IRONVALE_FISH) {
      expect(ITEMS[f.item], f.item).toBeDefined();
      expect(f.size[0]).toBeLessThan(f.size[1]);
      if (!f.legend) expect(ITEMS[f.item]!.tier, f.item).toBe(4);
    }
    expect(FISH.find((f) => f.item === 'item.fish_ice_perch')!.seasons).toEqual(['winter']);
  });

  it('gives the hot springs their two fish, and the region spot its seven, and keeps them there', () => {
    expect(yields('node.fishing_hot_spring').sort()).toEqual(
      ['item.fish_ember_carp', 'item.fish_sulfur_eel'].sort(),
    );
    expect(yields('node.fishing_ironvale').sort()).toEqual(
      [
        'item.fish_cave',
        'item.fish_char',
        'item.fish_ice_perch',
        'item.fish_mountain_trout',
        'item.fish_pit_lamprey',
        'item.fish_stonefish',
        'item.fish_tin_dace',
      ].sort(),
    );
    // Dawnmeadow's river gives none of Ironvale's stream fish.
    for (const f of IRONVALE_FISH) expect(yields('node.fishing_spot')).not.toContain(f.item);
    // A hot spring never runs dry.
    expect(NODES['node.fishing_hot_spring']!.yields.some((y) => !y.phases && !y.seasons)).toBe(
      true,
    );
  });

  it("places Cinderwell's spots and lists both waters in the region's supply", () => {
    const spots = IRONVALE.placements.filter((p) => p.kind === 'node.fishing_hot_spring');
    expect(spots).toHaveLength(3);
    const supply = REGIONS.find((r) => r.id === 'ironvale')!.supply.nodes;
    expect(supply).toContain('node.fishing_hot_spring');
    expect(supply).toContain('node.fishing_ironvale');
  });
});

describe('the Furnace Koi', () => {
  interface Rig {
    s: SimState;
    me: number;
    node: number;
    offset: number;
    tick: (...cmds: Command[]) => void;
  }

  /** A hot spring spot, at dawn in winter, for a hand at `points` Fishing. */
  function spring(seed: number, points: number = F.koi.skill, phase: 'dawn' | 'day' = 'dawn'): Rig {
    const s = createDemoState(seed, 0, 'slice');
    s.world = { solidAt: () => 0 };
    s.weatherOverride = 'clear';
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    const r = { s, me, node: 0, offset: 0 } as Rig;
    r.tick = (...cmds) => stepWorld(s, me, { commands: cmds, worldTick: s.tick + 1 + r.offset });
    r.tick({ type: 'scheme', scheme: 'classic' });
    const p = s.entities.comps.pos[me]!;
    r.node = spawnNode(
      s,
      'node.fishing_hot_spring',
      Math.round(p.x / 256) + 12,
      Math.round(p.y / 256),
    );
    r.tick({ type: 'move', dir: Dir.E });
    r.tick({ type: 'move', dir: null });
    for (let i = 0; i < 4; i++) r.tick();
    give(s, me, 'item.rod_yew', 1, 'start');
    s.entities.comps.skills[me]!.points['skill.fishing'] = points;
    let t = 0;
    while (!(seasonOf(t) === 'winter' && dayPhase(t) === phase)) t += 300;
    r.offset = t - s.tick;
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

  it('bites at a hot spring at dawn in winter, not by day, and not below its skill', () => {
    expect(bites(spring(41), 60)).toContain('item.furnace_koi');
    expect(bites(spring(41, F.koi.skill - 1), 60)).not.toContain('item.furnace_koi');
    expect(bites(spring(41, F.koi.skill, 'day'), 60)).not.toContain('item.furnace_koi');
  }, 120_000);

  // Landing her must not mark Old Gnarl as landed: that fix is its own PR (285); once it merges, this
  // branch takes it and this test checks `r.s.fishing.gnarl` stays false too.
  it('is landed once per save', () => {
    const r = spring(42);
    let landed = false;
    for (let i = 0; i < 300 && !landed; i++) {
      bites(r, 1);
      landed = r.s.fishing.records['item.furnace_koi'] !== undefined;
    }
    expect(landed).toBe(true);
    expect(r.s.fishing.records['item.furnace_koi']!.n).toBe(1);
    const back = deserializeState(serializeState(r.s));
    r.s.fishing = back.fishing;
    expect(bites(r, 60)).not.toContain('item.furnace_koi');
  }, 300_000);
});
