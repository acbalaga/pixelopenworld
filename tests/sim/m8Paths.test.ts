import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { M8_REGIONAL_BOSSES, PATHS_BALANCE as B } from '../../src/content/balance/paths';
import { DEED_LIST, DEEDS } from '../../src/content/paths/deeds';
import { PATH_LIST, PATHS } from '../../src/content/paths';
import { PATH_STRINGS } from '../../src/content/strings/paths';
import { TRIALS } from '../../src/content/skills';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { isKeeper } from '../../src/sim/friendship';
import type { SimEvent } from '../../src/sim/kernel/events';
import { activeMods, applyMods, modAdd, modPct } from '../../src/sim/mods';
import { createDemoState, type SimState } from '../../src/sim/state';
import { swimDrain, swimDrainTicks } from '../../src/sim/swim';
import { lowestOfWeek } from '../../src/sim/tide';
import { weekOf } from '../../src/sim/time';
import { DEED_WATCHERS, WATCHED_EVENTS } from '../../src/sim/systems/deedWatch';
import { deedValue, deedsSystem, pathsSystem } from '../../src/sim/systems/deeds';

/**
 * The M8 Paths (POW-M8-09 part D, design/14 section 6): sixteen Paths in eight opposite pairs, the
 * counters behind them, and one Path of each pair earned and worn with its gift in effect.
 */

const M8 = [
  'path.sea_legs',
  'path.deep_delver',
  'path.tidewatcher',
  'path.stormchaser',
  'path.shaftmaster',
  'path.hand_miner',
  'path.oathsworn',
  'path.union_hand',
  'path.market_maker',
  'path.hard_bargainer',
  'path.fogwalker',
  'path.lamplighter',
  'path.bossbreaker',
  'path.peacemaker',
  'path.strong_stroke',
  'path.cragfoot',
];

/** Every `type: '...'` an `emit(` in the sim sends. */
function emittedTypes(): Set<string> {
  const out = new Set<string>();
  const walk = (dir: string): void => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith('.ts'))
        for (const m of readFileSync(p, 'utf8').matchAll(/emit\([^,]+,\s*\{\s*type:\s*'(\w+)'/g))
          out.add(m[1]!);
    }
  };
  walk('src/sim');
  return out;
}

interface Rig {
  s: SimState;
  me: number;
}
function rig(world: Record<string, unknown> = {}): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (): number => 0, ...world } as never;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  return { s, me };
}
const deeds = (r: Rig) => r.s.entities.comps.deeds[r.me]!;
const paths = (r: Rig) => r.s.entities.comps.paths[r.me]!;
/** Runs the deed system over the events given, as the end of a tick would. */
function tick(r: Rig, ...evs: SimEvent[]): void {
  r.s.events.list.length = 0;
  r.s.events.list.push(...evs);
  deedsSystem(r.s);
  r.s.events.list.length = 0;
}
/** Sets a deed to its requirement and runs the Path system. */
function grant(r: Rig, id: string): void {
  for (const [d, n] of Object.entries(PATHS[id]!.requires.deeds ?? {})) {
    const def = DEEDS[d]!;
    const names = def.kind === 'distinct' || def.store === 'distinct';
    if (names) deeds(r).distinct[d] = Array.from({ length: n }, (_, i) => `x${i}`);
    else deeds(r).counts[d] = n;
  }
  pathsSystem(r.s);
}

describe('the M8 Paths: data (POW-M8-09D)', () => {
  it('are sixteen, standard, in eight pairs that point back, with words for each', () => {
    for (const id of M8) {
      const p = PATHS[id];
      expect(p, id).toBeDefined();
      expect(p!.hidden).toBe(false);
      expect(M8).toContain(p!.opposite);
      expect(PATHS[p!.opposite]!.opposite).toBe(id);
      for (const k of [p!.nameKey, p!.titleKey, p!.addressKey, p!.giftKey, p!.hintKey])
        expect(PATH_STRINGS[k], k).toBeTruthy();
      expect(PATH_STRINGS[p!.hintKey]).not.toMatch(/\d/);
    }
    expect(PATH_LIST).toHaveLength(32);
  });

  it('name no event that nothing emits, and every watched deed has a watcher', () => {
    const sent = emittedTypes();
    for (const d of DEED_LIST) {
      const ms = d.on === undefined ? [] : Array.isArray(d.on) ? d.on : [d.on];
      for (const m of ms) expect(sent.has(m.type), `${d.id}: ${m.type}`).toBe(true);
      if (d.reset) expect(sent.has(d.reset.type), d.id).toBe(true);
      if (d.kind === 'watch') expect(DEED_WATCHERS, d.id).toContain(d.watch);
    }
    for (const t of WATCHED_EVENTS) expect(sent.has(t), t).toBe(true);
  });

  it('count only the three M8 regional bosses', () => {
    expect(M8_REGIONAL_BOSSES).toHaveLength(3);
    const r = rig();
    for (const boss of ['boss.veiled_stag', 'boss.old_coil', 'boss.mothwife'])
      tick(r, { type: 'bossResolved', id: 9, boss, how: 'fight' });
    expect(deedValue(deeds(r), 'deed.bosses_fought')).toBe(2);
    expect(deedValue(deeds(r), 'deed.bosses_spared')).toBe(0);
  });
});

describe('one Path of each pair, earned from what really happens, gift in effect (POW-M8-09D)', () => {
  it('Sea Legs: time aboard and under way counts; boats go faster', () => {
    const r = rig();
    r.s.boats.aboard = 'cutter';
    r.s.entities.comps.vel[r.me] = { x: 100, y: 0 } as never;
    tick(r);
    tick(r);
    expect(deedValue(deeds(r), 'deed.sail_ticks')).toBe(2);
    r.s.entities.comps.vel[r.me] = { x: 0, y: 0 } as never;
    tick(r);
    expect(deedValue(deeds(r), 'deed.sail_ticks')).toBe(2);
    tick(r, { type: 'boatBuilt', who: r.me, tier: 'cutter' });
    grant(r, 'path.sea_legs');
    expect(paths(r).worn).toContain('path.sea_legs');
    expect(modPct(activeMods(r.s, r.me), 'boatSpeedPct')).toBe(B.seaLegs.boatSpeedPct);
  });

  it('Tidewatcher: dry flats at the week lowest low name that week; the map gets a forecast', () => {
    const r = rig({ tideBandAt: (): number => 99 });
    r.s.worldTick = lowestOfWeek(5);
    tick(r);
    expect(deeds(r).distinct['deed.lowest_tides']).toEqual([String(weekOf(r.s.worldTick))]);
    // Away from the low, nothing.
    r.s.worldTick = lowestOfWeek(6) + 3 * 3600;
    tick(r);
    expect(deedValue(deeds(r), 'deed.lowest_tides')).toBe(1);
    grant(r, 'path.tidewatcher');
    expect(modAdd(activeMods(r.s, r.me), 'tideForecast')).toBe(B.tidewatcher.forecast);
  });

  it('Hand Miner: ore by hand counts only with no Routine running; the vein sweet spot widens', () => {
    const r = rig();
    const ore = {
      type: 'gathered',
      id: r.me,
      tag: 'mining',
      item: 'item.iron_ore',
      tier: 2,
      qty: 3,
    } as const;
    tick(r, ore);
    expect(deedValue(deeds(r), 'deed.hand_ore')).toBe(3);
    r.s.automation.routines.push({ state: 'running' } as never);
    tick(r, ore);
    expect(deedValue(deeds(r), 'deed.hand_ore')).toBe(3);
    r.s.automation.routines.length = 0;
    grant(r, 'path.hand_miner');
    const mods = activeMods(r.s, r.me);
    expect(modAdd(mods, 'sweetWindowTicks', 'mining')).toBe(B.handMiner.sweetTicks);
    expect(modAdd(mods, 'sweetWindowTicks', 'foraging')).toBe(0);
  });

  it('Oathsworn: a muster answered counts; raid pay rises', () => {
    const r = rig();
    tick(r, { type: 'raidMustered', site: 'x', muster: 'y' });
    expect(deedValue(deeds(r), 'deed.musters')).toBe(1);
    grant(r, 'path.oathsworn');
    expect(applyMods(100, 'raidPayPct', activeMods(r.s, r.me))).toBe(120);
  });

  it("Market Maker: a Traveler order filled counts, and only the avatar's", () => {
    const r = rig();
    const fill = { type: 'orderFilled', item: 'item.iron_ore', qty: 1, coin: 5, slot: 1 } as const;
    tick(r, { ...fill, who: r.me }, { ...fill, who: r.me + 9 });
    expect(deedValue(deeds(r), 'deed.orders_filled')).toBe(1);
    grant(r, 'path.market_maker');
    expect(modPct(activeMods(r.s, r.me), 'orderPremiumPct')).toBe(B.marketMaker.premiumPct);
  });

  it('Lamplighter: lanterns hung count; hung lanterns light farther', () => {
    const r = rig();
    tick(r, { type: 'lanternHung', who: r.me, x: 1, y: 1, hung: 1 });
    expect(deedValue(deeds(r), 'deed.lanterns_hung')).toBe(1);
    grant(r, 'path.lamplighter');
    expect(modPct(activeMods(r.s, r.me), 'lanternRadiusPct')).toBe(B.lamplighter.radiusPct);
  });

  it('Peacemaker: bosses settled without a fight count; keepers warm twice as fast', () => {
    const r = rig();
    tick(r, { type: 'bossResolved', id: 9, boss: 'boss.old_coil', how: 'objective' });
    expect(deedValue(deeds(r), 'deed.bosses_spared')).toBe(1);
    grant(r, 'path.peacemaker');
    expect(modPct(activeMods(r.s, r.me), 'keeperFriendPct')).toBe(B.peacemaker.keeperFriendPct);
    const keeper = Object.values(TRIALS).find((t) => t.skill === 'skill.husbandry')!.giver;
    expect('npc' in keeper && isKeeper(keeper.npc)).toBe(true);
    expect(isKeeper('npc.nobody')).toBe(false);
  });

  it('Cragfoot: ledges climbed count; a climb costs half; Strong Stroke halves the swim drain', () => {
    const r = rig();
    tick(r, { type: 'climbed', who: r.me, id: 3 });
    expect(deedValue(deeds(r), 'deed.ledges')).toBe(1);
    grant(r, 'path.cragfoot');
    expect(applyMods(40, 'climbStaPct', activeMods(r.s, r.me))).toBe(20);
    // Half the drain: the same bar spread over twice the ticks.
    const bar = swimDrainTicks(0);
    let full = 0;
    let half = 0;
    for (let k = 0; k < bar * 2; k++) {
      full += swimDrain(1000, 0, k);
      half += swimDrain(1000, 0, k, B.strongStroke.swimDrainPct);
    }
    expect(full).toBe(2000);
    expect(half).toBe(1000);
  });
});
