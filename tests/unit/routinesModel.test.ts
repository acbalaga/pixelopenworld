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
import { choicesFor, routinesView } from '../../src/ui/menu/routinesModel';

const KEY = 'gather:node.copper_vein';

function rig() {
  const s = createDemoState(5, 0);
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
