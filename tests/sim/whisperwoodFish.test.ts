import { describe, expect, it } from 'vitest';
import { FISHING as F } from '../../src/content/balance/fishing';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { REGIONS } from '../../src/content/world/regions';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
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
 * Whisperwood's fish (POW-M8-09 part C, design/14 section 9): eight species on the new `lake` water
 * (Glimmerpool) and on the Hushbrook, and the Fogking once per save.
 */

const WW_FISH = FISH.filter((f) => f.region === 'whisperwood');
const yields = (node: string): string[] => NODES[node]!.yields.map((y) => y.item);

describe('the table', () => {
  it('has the eight of design/13, the Fogking the legend', () => {
    expect(WW_FISH.map((f) => f.item).sort()).toEqual(
      [
        'item.fish_fog_trout',
        'item.fish_glass_minnow',
        'item.fish_grayling',
        'item.fish_lantern',
        'item.fish_mossback',
        'item.fish_root_carp',
        'item.fish_shadow_pike',
        'item.fogking',
      ].sort(),
    );
    expect(WW_FISH.filter((f) => f.legend).map((f) => f.item)).toEqual(['item.fogking']);
    for (const f of WW_FISH) {
      expect(ITEMS[f.item], f.item).toBeDefined();
      expect(f.size[0]).toBeLessThan(f.size[1]);
      if (!f.legend) expect(ITEMS[f.item]!.tier, f.item).toBe(2);
    }
    expect(FISH.find((f) => f.item === 'item.fish_lantern')!.phases).toEqual(['night']);
  });

  it('gives the lake and the Hushbrook their own fish, and keeps them there', () => {
    expect(yields('node.fishing_lake').sort()).toEqual(
      [
        'item.fish_glass_minnow',
        'item.fish_lantern',
        'item.fish_mossback',
        'item.fish_root_carp',
        'item.fish_shadow_pike',
      ].sort(),
    );
    expect(yields('node.fishing_whisperwood').sort()).toEqual(
      ['item.fish_fog_trout', 'item.fish_glass_minnow', 'item.fish_grayling'].sort(),
    );
    for (const f of WW_FISH) {
      expect(yields('node.fishing_spot')).not.toContain(f.item);
      expect(yields('node.fishing_pond')).not.toContain(f.item);
    }
    // Neither water runs dry at any hour.
    for (const node of ['node.fishing_lake', 'node.fishing_whisperwood'])
      expect(
        NODES[node]!.yields.some((y) => !y.phases && !y.seasons && !y.weather),
        node,
      ).toBe(true);
  });

  it("places Glimmerpool's and the Hushbrook's spots and lists both in the region's supply", () => {
    expect(WHISPERWOOD.placements.filter((p) => p.kind === 'node.fishing_lake')).toHaveLength(3);
    expect(
      WHISPERWOOD.placements.filter((p) => p.kind === 'node.fishing_whisperwood'),
    ).toHaveLength(3);
    const supply = REGIONS.find((r) => r.id === 'whisperwood')!.supply.nodes;
    expect(supply).toContain('node.fishing_lake');
    expect(supply).toContain('node.fishing_whisperwood');
  });
});

describe('the Fogking', () => {
  interface Rig {
    s: SimState;
    me: number;
    node: number;
    offset: number;
    tick: (...cmds: Command[]) => void;
  }

  /** A Glimmerpool spot at `phase`, in `weather`, for a hand at `points` Fishing. */
  function lake(
    seed: number,
    points: number = F.fogking.skill,
    phase: 'dawn' | 'day' = 'dawn',
    weather: 'fog' | 'clear' = 'fog',
  ): Rig {
    const s = createDemoState(seed, 0, 'slice');
    s.world = { solidAt: () => 0 };
    s.weatherOverride = weather;
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    const r = { s, me, node: 0, offset: 0 } as Rig;
    r.tick = (...cmds) => stepWorld(s, me, { commands: cmds, worldTick: s.tick + 1 + r.offset });
    r.tick({ type: 'scheme', scheme: 'classic' });
    const p = s.entities.comps.pos[me]!;
    r.node = spawnNode(s, 'node.fishing_lake', Math.round(p.x / 256) + 12, Math.round(p.y / 256));
    r.tick({ type: 'move', dir: Dir.E });
    r.tick({ type: 'move', dir: null });
    for (let i = 0; i < 4; i++) r.tick();
    give(s, me, 'item.rod_yew', 1, 'start');
    s.entities.comps.skills[me]!.points['skill.fishing'] = points;
    let t = 0;
    while (dayPhase(t) !== phase) t += 300;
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

  it('bites on the lake at dawn in fog, not by day, not in clear air, and not below its skill', () => {
    expect(bites(lake(51), 60)).toContain('item.fogking');
    expect(bites(lake(51, F.fogking.skill - 1), 60)).not.toContain('item.fogking');
    expect(bites(lake(51, F.fogking.skill, 'day'), 60)).not.toContain('item.fogking');
    expect(bites(lake(51, F.fogking.skill, 'dawn', 'clear'), 60)).not.toContain('item.fogking');
  }, 120_000);

  it('is landed once per save', () => {
    const r = lake(52);
    let landed = false;
    for (let i = 0; i < 300 && !landed; i++) {
      bites(r, 1);
      landed = r.s.fishing.records['item.fogking'] !== undefined;
    }
    expect(landed).toBe(true);
    expect(r.s.fishing.records['item.fogking']!.n).toBe(1);
    const back = deserializeState(serializeState(r.s));
    r.s.fishing = back.fishing;
    expect(bites(r, 60)).not.toContain('item.fogking');
  }, 300_000);
});
