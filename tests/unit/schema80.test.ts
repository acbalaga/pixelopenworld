import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { foeBars } from '../../src/sim/automation/routine';
import { deserializeState, type SimState } from '../../src/sim/state';

/** Schema 80 to 81 (POW-M11-05, 08): more of what the player has done out in the Unwritten. */
describe('schema 80 to 81', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-80.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps everything out there as it stood, asks nothing of an older claim, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(80);
    const was = JSON.parse(before.sim) as SimState;
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.far).toEqual(was.far);
    expect(now.homestead).toEqual(was.homestead);
    expect(now.homestead.claims).toHaveLength(1);
    expect(foeBars(now, `${now.homestead.claims[0]!.id}:plot`)).toBe(false);
    now.homestead.claims[0]!.land = 'grey_marsh';
    expect(foeBars(now, `${now.homestead.claims[0]!.id}:plot`)).toBe(true);
    now.far!.foes = { grey_marsh: { n: 1, day: 0 } };
    expect(foeBars(now, `${now.homestead.claims[0]!.id}:plot`)).toBe(false);
    expect(validateSave(up).reasons).toEqual([]);
  });
});
