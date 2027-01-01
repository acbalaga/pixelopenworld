import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { validateSave } from '../../src/save/integrity';
import { newLore } from '../../src/sim/lore';
import { deserializeState, serializeState } from '../../src/sim/state';
import { withPairSlot } from '../support/saves';

/** Schema 72 to 73 (POW-M10-02): what was found of old writing. The fixture is what the game wrote before. */
describe('schema 72 to 73', () => {
  const old = (): SavePlain =>
    JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-72.json'), 'utf8'),
    ) as SavePlain;

  it('changes nothing but the number, and finds nothing wrong', () => {
    const before = old();
    expect(before.schema).toBe(72);
    const up = migrate(before);
    expect(up).toEqual({ ...before, schema: CURRENT_SCHEMA, sim: withPairSlot(before.sim) });
    expect(validateSave(up).reasons).toEqual([]);
    expect(deserializeState(up.sim).lore).toBeUndefined();
  });

  it('keeps what was found, and lets go of what does not exist', () => {
    const s = deserializeState(migrate(old()).sim);
    s.lore = {
      ...newLore(),
      found: [
        { id: 'dm_f02', day: 3 },
        { id: 'dm_f02', day: 4 },
        { id: 'zz_f99', day: 4 },
      ],
      key: { e: 't', '!': 'a' },
    };
    expect(deserializeState(serializeState(s)).lore).toMatchObject({
      found: [{ id: 'dm_f02', day: 3 }],
      key: { e: 't' },
    });
  });
});
