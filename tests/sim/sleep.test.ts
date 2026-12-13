import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { STATUSES } from '../../src/content/combat/statuses';
import { createAvatar, applyAvatarCommand, feetAt } from '../../src/sim/avatar';
import { put, storeOf } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { startRoutine } from '../../src/sim/automation/routine';
import { automationSystem } from '../../src/sim/automation/system';
import { isAsleep, msToDawn, startSleep, wake } from '../../src/sim/automation/sleep';
import { getComp } from '../../src/sim/kernel/entities';
import { settle } from '../../src/sim/settle';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { createDemoState, type SimState } from '../../src/sim/state';

const KEY = 'gather:node.copper_vein';
const HOUR = 3_600_000;
const T0 = 1_000_000_000_000;

function rig(withWorker = true): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  spawnFixture(s, 'fixture.bed', 20, 21);
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  s.clock = { nowMs: T0, epochMs: T0 - 5 * 86_400_000, tzOffsetMin: 0 };
  getComp(s.entities, me, 'skills')!.points['skill.mining'] = 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  if (withWorker) {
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
    a.settledAt = T0;
  }
  return { s, me };
}

const restedTicks = (s: SimState, me: number): number => {
  const st = getComp(s.entities, me, 'statuses')?.find((x) => x.id === 'rested');
  return st ? st.until - s.tick : 0;
};

describe('chosen sleep', () => {
  it('needs a bed in reach and the real clock', () => {
    const { s, me } = rig();
    expect(startSleep(s, me, 1)).toBe(true);
    const far = rig();
    far.s.entities.comps.pos[far.me]!.x += 500 * 256;
    expect(startSleep(far.s, far.me, 1)).toBe(false);
    const noClock = rig();
    delete noClock.s.clock;
    expect(startSleep(noClock.s, noClock.me, 1)).toBe(false);
  });

  it('holds every input but waking, and the Routines do not step online', () => {
    const { s, me } = rig();
    startSleep(s, me, 8);
    expect(isAsleep(s)).toBe(true);
    applyAvatarCommand(s, me, { type: 'move', dir: 2 });
    expect(getComp(s.entities, me, 'avatar')!.intent).toBeNull();
    const r = s.automation.routines[0]!;
    const at = r.at;
    s.tick += 30 * 60;
    automationSystem(s);
    expect(r.at).toBe(at);
  });

  it('a sleeping span settles exactly like the same offline gap', () => {
    const a = rig();
    startSleep(a.s, a.me, 4);
    a.s.clock!.nowMs = T0 + 4 * HOUR;
    wake(a.s, a.me);
    const b = rig();
    settle(b.s, T0, T0 + 4 * HOUR);
    const made = (s: SimState): number =>
      Object.values(s.ledger.itemsMade.routine ?? {}).reduce((n, x) => n + x, 0);
    expect(made(a.s)).toBeGreaterThan(0);
    expect(made(a.s)).toBe(made(b.s));
  });

  it('Rested is full at the chosen time and scaled by the share slept when woken early', () => {
    const full = rig(false);
    startSleep(full.s, full.me, 4);
    full.s.clock!.nowMs = T0 + 4 * HOUR;
    wake(full.s, full.me);
    const early = rig(false);
    startSleep(early.s, early.me, 4);
    early.s.clock!.nowMs = T0 + 1 * HOUR;
    wake(early.s, early.me);
    expect(restedTicks(full.s, full.me)).toBeGreaterThanOrEqual(STATUSES.rested.ticks);
    expect(restedTicks(early.s, early.me)).toBe(Math.floor(restedTicks(full.s, full.me) / 4));
    expect(isAsleep(early.s)).toBe(false);
  });

  it('until dawn ends at the next dawn on the world clock, in real time', () => {
    const { s } = rig(false);
    const ms = msToDawn(s);
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(48 * 60_000);
  });
});
