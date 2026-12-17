import { describe, expect, it } from 'vitest';
import { FISHING as F } from '../../src/content/balance/fishing';
import { TIDE_FISHING } from '../../src/content/balance/tide';
import { FISH, FISH_BY_ITEM } from '../../src/content/fishing/fish';
import { give, spawnNode } from '../../src/sim/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import type { Command } from '../../src/sim/kernel/commands';
import { Dir } from '../../src/sim/kernel/fixed';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { castWait } from '../../src/sim/fishing';
import { stepWorld } from '../../src/sim/step';
import { dayPhase } from '../../src/sim/time';
import { TIDE_HALF_TICKS, tideFishingBitePct, tideState } from '../../src/sim/tide';
import { playCast } from '../support/reelBot';

/** Old Brine (POW-M8-06 part A): the sea's legend, once per save, and the tide's pull on the bite. */
const OPEN = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
  node: number;
  offset: number;
  tick: (...cmds: Command[]) => void;
}

function sea(seed: number, phaseWanted: string, weather: 'storm' | 'clear', skill: number): Rig {
  const s = createDemoState(seed, 0, 'slice');
  s.world = OPEN;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const r = { s, me, node: 0, offset: 0 } as Rig;
  r.tick = (...cmds) => stepWorld(s, me, { commands: cmds, worldTick: s.tick + 1 + r.offset });
  r.tick({ type: 'scheme', scheme: 'classic' });
  const p = s.entities.comps.pos[me]!;
  r.node = spawnNode(s, 'node.fishing_sea', Math.round(p.x / 256) + 12, Math.round(p.y / 256));
  r.tick({ type: 'move', dir: Dir.E });
  r.tick({ type: 'move', dir: null });
  for (let i = 0; i < 4; i++) r.tick();
  s.weatherOverride = weather;
  give(s, me, 'item.rod_yew', 1, 'start');
  s.entities.comps.skills[me]!.points['skill.fishing'] = skill;
  let t = 0;
  while (dayPhase(t) !== phaseWanted) t += 300;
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

describe('the sixteen fish of the sea', () => {
  it('make sixteen species in the sea table: six from part C, nine ordinary, Old Brine', () => {
    const seaFish = FISH.filter((f) => f.water.includes('sea'));
    expect(seaFish).toHaveLength(16);
    expect(seaFish.filter((f) => f.legend)).toHaveLength(1);
    for (const f of seaFish) expect(f.size[0]).toBeLessThan(f.size[1]);
  });

  it('keep tuna to storms, moonfish and octopus to the night, and Old Brine out of every ordinary table', () => {
    expect(FISH_BY_ITEM['item.fish_tuna']!.weather).toEqual(['storm']);
    expect(FISH_BY_ITEM['item.fish_moonfish']!.phases).toEqual(['night']);
    expect(FISH_BY_ITEM['item.fish_octopus']!.phases).toEqual(['night']);
    expect(FISH_BY_ITEM['item.old_brine']!.weight).toBe(0);
  });
});

describe('Old Brine', () => {
  it('bites on a stormy night at sea for Fishing 40, and not by day, in clear weather or below 40', () => {
    expect(bites(sea(41, 'night', 'storm', F.brine.skill), 60)).toContain('item.old_brine');
    expect(bites(sea(41, 'night', 'storm', 20), 60)).not.toContain('item.old_brine');
    expect(bites(sea(41, 'night', 'clear', F.brine.skill), 60)).not.toContain('item.old_brine');
    expect(bites(sea(41, 'day', 'storm', F.brine.skill), 60)).not.toContain('item.old_brine');
  }, 180_000);

  it('lands once per save, and a reload keeps the mark', () => {
    const r = sea(42, 'night', 'storm', F.brine.skill);
    let landed = false;
    for (let i = 0; i < 300 && !landed; i++) {
      bites(r, 1);
      landed = r.s.fishing.records['item.old_brine'] !== undefined;
    }
    expect(landed).toBe(true);
    expect(r.s.fishing.records['item.old_brine']!.n).toBe(1);
    const back = deserializeState(serializeState(r.s));
    expect(back.fishing.records['item.old_brine']!.n).toBe(1);
    expect(hashState(back)).toBe(hashState(r.s));
    r.s.fishing = back.fishing;
    expect(bites(r, 80)).not.toContain('item.old_brine');
    expect(r.s.fishing.records['item.old_brine']!.n).toBe(1);
  }, 300_000);
});

describe('the tide and the bite', () => {
  it('shortens the wait in the sea by the tide state, most near high water, never in fresh water', () => {
    const v = TIDE_FISHING.fishingBitePct;
    expect(v.high).toBeGreaterThan(v.rising);
    expect(v.rising).toBeGreaterThan(0);
    expect(v.low).toBe(0);
    const at = (tick: number, water?: string): number => {
      const s = createDemoState(7, 0, 'slice');
      const me = createAvatar(s, 0, 0);
      s.worldTick = tick;
      return castWait(s, me, water).wait;
    };
    // The same seed rolls the same base wait, so only the tide differs.
    let highTick = TIDE_HALF_TICKS;
    while (tideState(highTick) !== 'high') highTick += TIDE_HALF_TICKS * 2;
    expect(tideFishingBitePct(highTick)).toBe(v.high);
    expect(at(highTick, 'sea')).toBeLessThan(at(highTick));
    let lowTick = 0;
    while (tideState(lowTick) !== 'low') lowTick += TIDE_HALF_TICKS * 2;
    expect(at(lowTick, 'sea')).toBe(at(lowTick));
  });
});
