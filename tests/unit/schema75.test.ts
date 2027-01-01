import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState, serializeState } from '../../src/sim/state';
import { withPairSlot } from '../support/saves';

/** Schema 74 to 75 (POW-M10-09): the shape the player has on. */
describe('schema 74 to 75', () => {
  const old = (): SavePlain =>
    JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-74.json'), 'utf8'),
    ) as SavePlain;

  it('changes nothing but the number, and nobody has a shape on', () => {
    const before = old();
    expect(before.schema).toBe(74);
    const up = migrate(before);
    expect(up).toEqual({ ...before, schema: CURRENT_SCHEMA, sim: withPairSlot(before.sim) });
    expect(validateSave(up).reasons).toEqual([]);
    const s = deserializeState(up.sim);
    expect(s.form).toBeUndefined();
    expect(s.lore?.opened).toEqual([2]);
  });

  it('keeps a shape that is on, and lets go of one that does not exist', () => {
    const s = deserializeState(migrate(old()).sim);
    s.form = { on: 'stone', at: 40 };
    expect(deserializeState(serializeState(s)).form).toEqual({ on: 'stone', at: 40 });
    s.form = { on: 'dragon' as never, at: 40 };
    expect(deserializeState(serializeState(s)).form).toBeUndefined();
  });
});
