import { describe, expect, it } from 'vitest';
import { emptyRecord, takesOver } from '../../src/platform/input/actions';
import { PATROL_STRINGS as PS } from '../../src/content/strings/patrol';
import { createDemoState } from '../../src/sim/state';
import { patrolNotice } from '../../src/ui/menu/patrolModel';

// POW-M7-06: the words a Patrol refusal or stop puts on screen.
describe('Patrol notices', () => {
  const s = createDemoState(1, 0, 'slice');

  it('says why a start was refused', () => {
    for (const why of ['boss', 'weapon', 'tactics'] as const)
      expect(patrolNotice(s, { type: 'patrolRefused', who: 0, why })).toBe(PS.refused[why]);
  });

  it('counts hand kills only for the bestiary', () => {
    s.ledger.kills['creature.meadow_hare'] = 12;
    s.automation.patrol.autoKills['creature.meadow_hare'] = 3;
    const t = patrolNotice(s, {
      type: 'patrolRefused',
      who: 0,
      why: 'bestiary',
      creature: 'creature.meadow_hare',
    });
    expect(t).toContain('9 of 10');
  });

  it('says why it stopped', () => {
    expect(patrolNotice(s, { type: 'patrolStopped', who: 0, why: 'input' })).toBe(
      'Patrol stopped. You took over.',
    );
  });
});

describe('what takes control back from Patrol', () => {
  it('a move or a button does, opening or closing the Menu or the bag does not', () => {
    expect(takesOver(emptyRecord())).toBe(false);
    expect(takesOver({ ...emptyRecord(), menu: true })).toBe(false);
    expect(takesOver({ ...emptyRecord(), bag: true })).toBe(false);
    expect(takesOver({ ...emptyRecord(), moveDir: 2 })).toBe(true);
    expect(takesOver({ ...emptyRecord(), attack: true })).toBe(true);
    expect(takesOver({ ...emptyRecord(), menu: true, context: true })).toBe(true);
  });
});
