import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { ROUTINES_STRINGS as R } from '../../src/content/strings/routines';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { put, storeOf } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { startRoutine } from '../../src/sim/automation/routine';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState } from '../../src/sim/state';
import { WORKERS as W } from '../../src/content/balance/automation';
import {
  capBarOf,
  choicesFor,
  crateOf,
  golemOf,
  routinesView,
} from '../../src/ui/menu/routinesModel';
import { CLAIMS } from '../../src/content/world/claims';

const KEY = 'gather:node.copper_vein';

function rig() {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  getComp(s.entities, me, 'skills')!.points['skill.mining'] = 15;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  const a = s.automation;
  a.claims['quarry'] = { id: 'quarry', crate: [] };
  a.workers.push({ id: a.next++, kind: 'hand', name: 'Gwenna', level: 0, paidDay: 5 });
  a.proof[KEY] = 50;
  for (let w = 0; w < 4; w++) {
    s.tick = w * A.rate.windowTicks + 10;
    for (let i = 0; i < 6; i++) recordManual(s, me, KEY, { units: 1, proof: false });
  }
  s.tick = 5 * A.rate.windowTicks;
  recordManual(s, me, KEY, { units: 1, proof: false });
  put(storeOf(s, me, 'claim:quarry')!, 'item.pick_copper', 1);
  return { s, me, worker: a.workers[0]!.id };
}

describe('the Routines tab model', () => {
  it('lists a card per worker, with the work, the place, the pace and the status in words', () => {
    const r = rig();
    startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    const v = routinesView(r.s, r.me);
    expect(v.cards).toHaveLength(1);
    expect(v.cards[0]!.routine).toMatchObject({ what: 'Copper vein', where: 'quarry' });
    expect(v.cards[0]!.routine!.perHour).toMatch(/\d+ an hour/);
    expect(v.slots).toBe(R.slots.replace('{used}', '1').replace('{total}', '1'));
  });

  it('offers what can be started and greys the rest with the missing requirement in words', () => {
    const r = rig();
    const choices = choicesFor(r.s, r.me, r.worker);
    const ready = choices.find((c) => c.activity === KEY)!;
    expect(ready.missing).toBeNull();
    expect(ready.places.map((p) => p.place)).toEqual(['claim:quarry']);
    // Farming is at rank 0: not offered at all. Mining's other nodes lack proof.
    const grey = choices.filter((c) => c.missing !== null);
    for (const g of grey) expect(g.missing!.length).toBeGreaterThan(10);
    expect(choices.some((c) => c.activity === 'farm')).toBe(false);
  });

  it('has no em dash in any word it shows', () => {
    expect(JSON.stringify(R)).not.toContain('—');
  });
});

describe('the offline cap bar (POW-M7-20)', () => {
  const HOUR = 3_600_000;
  it('is empty with no time away this session', () => {
    expect(capBarOf(8, null)).toMatchObject({ pct: 0, text: null });
  });
  it('fills by the last time away against the cap, in words too', () => {
    const half = capBarOf(8, 4 * HOUR);
    expect(half.pct).toBe(50);
    expect(half.text).toBe('Last time away: 4 of 8 hours worked.');
    expect(capBarOf(10, 2.5 * HOUR).text).toBe('Last time away: 2.5 of 10 hours worked.');
  });
  it('stops at full and says the limit stopped the work', () => {
    const over = capBarOf(8, 20 * HOUR);
    expect(over.pct).toBe(100);
    expect(over.text).toBe('Last time away: 20 hours. Work stopped at the 8 hour limit.');
  });
  it('shows on the tab view, labelled with the cap', () => {
    const r = rig();
    const v = routinesView(r.s, r.me, 2 * HOUR);
    expect(v.capBar.pct).toBe(25);
    expect(v.capBar.label).toContain('8 hour');
  });
});

describe('joining a golem from the tab (POW-M7-20)', () => {
  it('is not shown with no golem part in the bag', () => {
    const r = rig();
    expect(golemOf(r.s, r.me)).toBeNull();
  });
  it('names the missing parts and the rank in words', () => {
    const r = rig();
    put(getComp(r.s.entities, r.me, 'inventory')!.slots, W.golemParts[0]!, 1);
    const g = golemOf(r.s, r.me)!;
    expect(g.why).toBe('Needs Golem Limbs, Golem Core and Tinkering at rank 15.');
  });
  it('asks for the tinker bench once the parts and the rank are there', () => {
    const r = rig();
    const inv = getComp(r.s.entities, r.me, 'inventory')!;
    for (const id of W.golemParts) put(inv.slots, id, 1);
    getComp(r.s.entities, r.me, 'skills')!.points['skill.tinkering'] = W.golem.tinkering;
    expect(golemOf(r.s, r.me)!.why).toBe(R.golemBench);
    expect(routinesView(r.s, r.me).golem).toEqual({ why: R.golemBench });
  });
});

describe('a claim crate in the tab (POW-M7-20)', () => {
  it('shows only inside a claim, with the crate and the bag in words', () => {
    const r = rig();
    expect(crateOf(r.s, r.me)).toBeNull();
    const q = CLAIMS['quarry']!;
    const p = getComp(r.s.entities, r.me, 'pos')!;
    const f = feetAt(q.x0 + 1, q.y0 + 1);
    p.x = f.x;
    p.y = f.y;
    getComp(r.s.entities, r.me, 'inventory')!.slots[2] = { item: 'item.coal', qty: 4 };
    const v = crateOf(r.s, r.me)!;
    expect(v.title).toBe('The crate at Stonecrop shaft');
    expect(v.place).toBe('claim:quarry');
    expect(v.stored).toEqual([{ slot: 0, label: 'Copper Pick' }]);
    expect(v.bag).toContainEqual({ slot: 2, label: 'Coal (4)' });
    expect(routinesView(r.s, r.me).crate).toEqual(v);
  });

  it('says what a stalled Routine needs in plain words', () => {
    const r = rig();
    startRoutine(r.s, r.me, r.worker, KEY, 'claim:quarry');
    const ro = r.s.automation.routines[0]!;
    ro.state = 'waitingInputs';
    ro.reason = 'tool:pick';
    expect(routinesView(r.s, r.me).cards[0]!.routine!.status).toBe('Waiting: needs a pick.');
    ro.reason = 'item.grub';
    expect(routinesView(r.s, r.me).cards[0]!.routine!.status).toBe('Waiting: needs Fat Grub.');
  });
});
