import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { mergeTrust, type ReasonCode } from '../../src/save/integrity/reasons';
import { MIGRATIONS, migrate, oldBrineRepair } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { give } from '../../src/sim/items';
import { createDemoState } from '../../src/sim/state';
import { plainFor, tamper } from '../support/saves';

/**
 * The one-time repair of the Old Brine bug (schema 59 to 60): a save the bug flagged FISH_RECORD
 * goes back to Intact, and no other flagged save does.
 */

/** A schema 59 save that landed Old Brine, with its trust set to `reasons`. */
function brineSave(reasons: ReasonCode[], gnarl = true): SavePlain {
  const s = createDemoState(3, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const f = feetAt(20, 20);
  createAvatar(s, f.x, f.y);
  s.tick = 3000;
  const plain = tamper(
    plainFor(s, { playSeconds: 100, createdAt: 1_700_000_000_000 + 3 * 86_400_000 }),
    (st, me) => {
      give(st, me, 'item.old_brine', 1, 'gather');
      st.fishing.records['item.old_brine'] = { n: 1, best: 250, where: 'south_coast' };
      st.fishing.gnarl = gnarl;
    },
  );
  const trust =
    reasons.length === 0
      ? plain.trust
      : mergeTrust(
          undefined,
          reasons.map((code) => ({ code, layer: 'ledger' as const, detail: '' })),
          1_700_000_000_000,
        );
  return { ...plain, schema: 59, trust };
}

describe('the Old Brine repair (schema 60)', () => {
  it('clears a save that the bug flagged, before or after the mark was dropped on load', () => {
    for (const gnarl of [true, false]) {
      const up = migrate(brineSave(['FISH_RECORD'], gnarl));
      expect(up.schema).toBe(CURRENT_SCHEMA);
      expect(up.trust.state).toBe('intact');
      expect(up.trust.reasons).toEqual([]);
      // And the load's own check finds nothing to flag it again.
      expect(validateSave(up).reasons.map((r) => r.code)).not.toContain('FISH_RECORD');
    }
  });

  it('leaves a save flagged for any other reason, or for more than this one, as it is', () => {
    for (const reasons of [['CHAIN_BROKEN'], ['FISH_RECORD', 'CHAIN_BROKEN']] as ReasonCode[][]) {
      const before = brineSave(reasons);
      expect(oldBrineRepair(before)).toEqual(before.trust);
    }
  });

  it('leaves a FISH_RECORD save alone when it holds no Old Brine record, or holds Old Gnarl too', () => {
    const noBrine = brineSave(['FISH_RECORD']);
    const s = JSON.parse(noBrine.sim) as { fishing: { records: Record<string, unknown> } };
    delete s.fishing.records['item.old_brine'];
    const a = { ...noBrine, sim: JSON.stringify(s) };
    expect(oldBrineRepair(a)).toEqual(a.trust);
    s.fishing.records['item.old_brine'] = { n: 1, best: 250, where: 'south_coast' };
    s.fishing.records['item.old_gnarl'] = { n: 1, best: 300, where: 'millbrook_pond' };
    const b = { ...noBrine, sim: JSON.stringify(s) };
    expect(oldBrineRepair(b)).toEqual(b.trust);
  });

  it('leaves an intact save intact', () => {
    const fine = brineSave([]);
    expect(MIGRATIONS[59]!(fine).trust).toEqual(fine.trust);
  });
});
