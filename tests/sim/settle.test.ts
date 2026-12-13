import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { put, storeOf } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { advanceRoutine, startRoutine } from '../../src/sim/automation/routine';
import { capTicks, settle } from '../../src/sim/settle';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';

const KEY = 'gather:node.copper_vein';
const MIN = 60_000;
const HOUR = 60 * MIN;
const T0 = 1_000_000_000_000;

function rig(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  getComp(s.entities, me, 'skills')!.points['skill.mining'] = 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  const a = s.automation;
  a.claims['quarry'] = { id: 'quarry', crate: [] };
  a.workers.push({ id: a.next++, kind: 'hand', name: 'Test', level: 0, paidDay: 99999 });
  a.proof[KEY] = 50;
  for (let w = 0; w < 4; w++) {
    s.tick = w * A.rate.windowTicks + 10;
    for (let i = 0; i < 6; i++) recordManual(s, me, KEY, { units: 1, proof: false });
  }
  s.tick = 5 * A.rate.windowTicks;
  recordManual(s, me, KEY, { units: 1, proof: false });
  put(storeOf(s, me, 'claim:quarry')!, 'item.pick_copper', 1);
  s.tick = 10_000_000;
  s.worldTick = s.tick;
  startRoutine(s, me, a.workers[0]!.id, KEY, 'claim:quarry');
  a.routines[0]!.at = s.tick;
  a.settledAt = T0;
  return { s, me };
}

describe('settlement', () => {
  it('a 5 minute gap settles and a 3 day gap stops at the cap', () => {
    const a = rig();
    const short = settle(a.s, T0, T0 + 5 * MIN);
    expect(short.capped).toBe(false);
    expect(short.workers[0]!.units).toBeGreaterThan(0);
    const b = rig();
    const long = settle(b.s, T0, T0 + 72 * HOUR);
    expect(long.capped).toBe(true);
    expect(b.s.automation.routines[0]!.state).toBe('idleAtCap');
    // Exactly the cap's worth, at half efficiency: the same as 8 hours.
    const c = rig();
    const eight = settle(c.s, T0, T0 + 8 * HOUR);
    expect(long.workers[0]!.units).toBe(eight.workers[0]!.units);
  });

  it('settling the same gap twice yields nothing the second time', () => {
    const { s } = rig();
    const first = settle(s, T0, T0 + 2 * HOUR);
    const again = settle(s, T0, T0 + 2 * HOUR);
    expect(first.workers[0]!.units).toBeGreaterThan(0);
    expect(again.workers).toEqual([]);
    expect(again.awayMs).toBe(0);
  });

  it('a clock that went backwards yields zero and keeps the key', () => {
    const { s } = rig();
    const r = settle(s, T0, T0 - HOUR);
    expect(r.workers).toEqual([]);
    expect(s.automation.settledAt).toBe(T0);
  });

  it('two hours offline differ from two hours online by the efficiency share only', () => {
    const on = rig();
    const off = rig();
    const span = 2 * 3600 * 30;
    const online = advanceRoutine(
      on.s,
      on.me,
      on.s.automation.routines[0]!,
      on.s.tick - span,
      on.s.tick,
    );
    const offline = settle(off.s, T0, T0 + 2 * HOUR).workers[0]!.units;
    expect(Math.abs(offline - online.units / 2)).toBeLessThanOrEqual(1);
  });

  it('a tier 2 store raises the cap to 10 hours and tier 3 to 12', () => {
    const { s } = rig();
    expect(capTicks(s)).toBe(8 * A.hourTicks);
    s.homestead.built.push({ id: 1, kind: 'store', tier: 2, x: 0, y: 0, ref: 0 } as never);
    expect(capTicks(s)).toBe(10 * A.hourTicks);
    s.homestead.built[0]!.tier = 3;
    expect(capTicks(s)).toBe(12 * A.hourTicks);
  });
});
