import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { newLore } from '../../src/sim/lore';
import { deserializeState, serializeState } from '../../src/sim/state';
import { withPairSlot } from '../support/saves';

/** Schema 73 to 74 (POW-M10-05 to 08): the player's own piles, and what came of them. */
describe('schema 73 to 74', () => {
  const old = (): SavePlain =>
    JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-73.json'), 'utf8'),
    ) as SavePlain;

  it('keeps what was found and written down, with no piles and nothing answered', () => {
    const before = old();
    expect(before.schema).toBe(73);
    const up = migrate(before);
    expect(up).toEqual({ ...before, schema: CURRENT_SCHEMA, sim: withPairSlot(before.sim) });
    expect(validateSave(up).reasons).toEqual([]);
    expect(deserializeState(up.sim).lore).toEqual({
      ...newLore(),
      found: [
        { id: 'dm_f02', day: 3 },
        { id: 'dm_f05', day: 4 },
      ],
      key: { e: 't' },
    });
  });

  it('carries every new part through a save, and lets go of what does not exist', () => {
    const s = deserializeState(migrate(old()).sim);
    s.lore = {
      ...s.lore!,
      board: [{ cards: ['dm_f02', 'dm_f02', 'iv_f01', 'dm_f05'], tag: 2 }],
      opened: [3, 9, 3],
      been: [3],
      half: { mira: [4, 5] },
      told: { 7: 12 },
      keeper: { answer: 'rest', day: 20.5, from: 4 },
    };
    expect(deserializeState(serializeState(s)).lore).toMatchObject({
      board: [{ cards: ['dm_f02', 'dm_f05'], tag: 2 }],
      opened: [3],
      been: [3],
      half: { mira: [4, 5] },
      told: { 7: 12 },
      keeper: { answer: 'rest', day: 20.5, from: 1 },
    });
  });
});
