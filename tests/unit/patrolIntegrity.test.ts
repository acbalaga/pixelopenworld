import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { settle } from '../../src/sim/settle';
import { createDemoState, type SimState } from '../../src/sim/state';
import { plainFor, T0 } from '../support/saves';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/**
 * Three days of an honest Patrol in the commons: each evening it is started, the game closes for
 * the night, and the next morning the bag is emptied (sold) before it is started again.
 */
function threeDays(): SimState {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'dawnmeadow';
  const me = createAvatar(s, feetAt(24, 24).x, feetAt(24, 24).y);
  const inv = getComp(s.entities, me, 'inventory')!;
  for (let d = 0; d < 3; d++) {
    s.automation.patrol.zone = 'commons';
    s.automation.patrol.stop = null;
    const from = T0 + d * DAY;
    s.automation.settledAt = from;
    settle(s, from, from + 10 * HOUR);
    for (let i = 0; i < inv.slots.length; i++) inv.slots[i] = null;
  }
  return s;
}

const save = (s: SimState) => plainFor(s, { playSeconds: s.tick / 30, createdAt: T0 + 3 * DAY });
const codes = (s: SimState): string[] => validateSave(save(s)).reasons.map((r) => r.code);

describe('Patrol integrity rules (POW-M7-06)', () => {
  it('an honest 3 day Patrol save has zero flags', () => {
    const s = threeDays();
    expect(Object.values(s.automation.patrol.autoKills).reduce((a, b) => a + b, 0)).toBeGreaterThan(
      300,
    );
    expect(validateSave(save(s)).reasons).toEqual([]);
  });

  it('Patrol loot edited up 20% is flagged', () => {
    const s = threeDays();
    const made = s.ledger.itemsMade.patrol!;
    for (const k of Object.keys(made)) made[k] = Math.ceil(made[k]! * 1.2);
    expect(codes(s)).toContain('PATROL_LOOT_EXCEEDS');
  });

  it('a drop outside the common loot, with the patrol source, is flagged', () => {
    const s = threeDays();
    s.ledger.itemsMade.patrol!['item.essence_stone'] = 1;
    expect(codes(s)).toContain('ITEM_SOURCE_LOCKED');
  });

  it('Patrol kills beyond its hours, or hours beyond the time lived, are flagged', () => {
    const s = threeDays();
    s.automation.patrol.autoKills['creature.meadow_hare'] =
      (s.automation.patrol.autoKills['creature.meadow_hare'] ?? 0) + 100_000;
    s.ledger.kills['creature.meadow_hare'] =
      (s.ledger.kills['creature.meadow_hare'] ?? 0) + 100_000;
    expect(codes(s)).toContain('PATROL_KILLS_EXCEED');
    const t = threeDays();
    t.automation.patrol.ticks += 10 * 24 * 108_000;
    expect(codes(t)).toContain('PATROL_KILLS_EXCEED');
  });
});
