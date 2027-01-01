import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { newFarState } from '../../src/sim/farState';
import { deserializeState, serializeState } from '../../src/sim/state';
import { withPairSlot } from '../support/saves';

/** Schema 76 to 77 (POW-M11-04): what is remembered of the Unwritten. */
describe('schema 76 to 77', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-76.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('changes nothing but the number, and nobody has been out there', () => {
    const before = old();
    expect(before.schema).toBe(76);
    const up = migrate(before);
    expect(up).toEqual({ ...before, schema: CURRENT_SCHEMA, sim: withPairSlot(before.sim) });
    expect(validateSave(up).reasons).toEqual([]);
    expect(deserializeState(up.sim).far).toBeUndefined();
  });

  it('keeps what was done out there, and saves nothing for somebody who has done nothing', () => {
    const s = deserializeState(migrate(old()).sim);
    s.far = newFarState();
    expect(deserializeState(serializeState(s)).far).toBeUndefined();
    s.far.seen.push('o.3,-2');
    s.far.furthest = 61;
    expect(deserializeState(serializeState(s)).far).toEqual(s.far);
  });
});
