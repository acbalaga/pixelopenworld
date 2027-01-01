import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { validateSave } from '../../src/save/integrity';
import { COUNT_SLACK, HAND_UNITS_MAX } from '../../src/save/integrity/bounds';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { put, storeOf } from '../../src/sim/automation/places';
import { perKilohour, recordManual } from '../../src/sim/automation/rate';
import { startRoutine } from '../../src/sim/automation/routine';
import { getComp } from '../../src/sim/kernel/entities';
import { madeItems } from '../../src/sim/ledger';
import { settle } from '../../src/sim/settle';
import { createDemoState, type SimState } from '../../src/sim/state';
import { plainFor } from '../support/saves';

const KEY = 'gather:node.copper_vein';
const HOUR = 3_600_000;

/** A save with one hand mining at the quarry that has been settled for 8 hours. */
function session(): SimState {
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
  madeItems(s, 'gather', 'item.copper_ore', 25);
  recordManual(s, me, KEY, { units: 1, proof: false });
  put(storeOf(s, me, 'claim:quarry')!, 'item.pick_copper', 1);
  s.tick = 10_000_000;
  startRoutine(s, me, a.workers[0]!.id, KEY, 'claim:quarry');
  a.settledAt = 1;
  settle(s, 1, 1 + 8 * HOUR);
  return s;
}

const codes = (s: SimState): string[] =>
  validateSave(plainFor(s, { playSeconds: 400_000 }))
    .reasons.map((r) => r.code)
    .filter((c) => c.startsWith('ROUTINE_'));

describe('Routine integrity rules', () => {
  it('an honest automated session raises none', () => {
    const s = session();
    expect((s.ledger.itemsMade.routine ?? {})['item.copper_ore'] ?? 0).toBeGreaterThan(0);
    expect(codes(s)).toEqual([]);
  });

  it('an edited measured rate is flagged', () => {
    const s = session();
    // 25 by hand in all, so no window ever held more.
    s.automation.rates[KEY]!.rate = perKilohour(25);
    expect(codes(s)).toEqual([]);
    s.automation.rates[KEY]!.rate = perKilohour(25) + 1;
    expect(codes(s)).toEqual(['ROUTINE_RATE_CEILING']);
    // And however much was made in all, no window holds more than a hand can do.
    madeItems(s, 'gather', 'item.copper_ore', 50_000);
    s.automation.rates[KEY]!.rate = perKilohour(HAND_UNITS_MAX['gather']!) + 1;
    expect(codes(s)).toContain('ROUTINE_RATE_CEILING');
  });

  it('routine output beyond the worker time on record is flagged, just inside it is not', () => {
    const s = session();
    const allowed =
      (1 + A.integrity.margin) *
        (s.automation.active / A.hourTicks) *
        (perKilohour(HAND_UNITS_MAX['gather']!) / 1000) *
        (A.expertMaxRate / 100) +
      COUNT_SLACK;
    s.ledger.itemsMade.routine = { 'item.copper_ore': Math.floor(allowed) };
    expect(codes(s)).not.toContain('ROUTINE_OUTPUT_EXCEEDS');
    s.ledger.itemsMade.routine = { 'item.copper_ore': Math.ceil(allowed * 1.2) + 1 };
    expect(codes(s)).toContain('ROUTINE_OUTPUT_EXCEEDS');
  });

  it('a worker added by hand beyond the slots is flagged', () => {
    const s = session();
    const base = s.automation.routines[0]!;
    s.automation.routines.push({ ...base, id: 900, worker: 901 });
    expect(codes(s)).toContain('ROUTINE_WORKERS');
  });
});
