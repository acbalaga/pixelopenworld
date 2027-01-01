import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { TOTAL_PLOTS } from '../../src/sim/farmState';
import { TOTAL_PENS } from '../../src/sim/penState';
import { deserializeState, type SimState } from '../../src/sim/state';

/** Schema 79 to 80 (POW-M11-06B, 09): claims in the Unwritten, and what towns still want. */
describe('schema 79 to 80', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-79.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps a homestead as it stood, adds empty claims, plots and pens, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(79);
    const was = JSON.parse(before.sim) as SimState;
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.homestead).toEqual({ ...was.homestead, claims: [], gone: 0 });
    expect(now.homestead.built.map((b) => b.kind)).toEqual(['plot', 'pen', 'workshop']);
    expect(now.automation).toEqual({ ...was.automation, wants: {} });
    expect(now.farm.plots.slice(0, was.farm.plots.length)).toEqual(was.farm.plots);
    expect(now.farm.plots).toHaveLength(TOTAL_PLOTS);
    expect(now.husbandry.pens.slice(0, was.husbandry.pens.length)).toEqual(was.husbandry.pens);
    expect(now.husbandry.pens).toHaveLength(TOTAL_PENS);
    expect(was.farm.plots.length).toBeLessThan(TOTAL_PLOTS);
    expect(now.farm.plots.slice(was.farm.plots.length).every((p) => p.paidUntil <= 0)).toBe(true);
    expect(validateSave(up).reasons).toEqual([]);
  });
});
