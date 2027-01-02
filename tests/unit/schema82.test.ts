import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState, type SimState } from '../../src/sim/state';

/** Schema 82 to 83 (POW-M12-35): a plan for the land, and the homestead's Waystone among the player's stones. */
describe('schema 82 to 83', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-82.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps the land as it stood, puts its Waystone on the map, plans nothing and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(82);
    const was = JSON.parse(before.sim) as SimState;
    expect(was.homestead.built.map((b) => b.kind)).toEqual(['store', 'plot', 'pen', 'waystone']);
    expect(was.map.waystones).not.toContain('dawnmeadow:homestead');
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.homestead).toEqual(was.homestead);
    expect(now.homestead.plan).toBeUndefined();
    expect(now.map.waystones).toEqual([...was.map.waystones, 'dawnmeadow:homestead']);
    expect(now.ledger).toEqual(was.ledger);
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('adds no stone to a land without one, and never the same stone twice', () => {
    const plain = old();
    const sim = JSON.parse(plain.sim) as SimState;
    sim.homestead.built = sim.homestead.built.filter((b) => b.kind !== 'waystone');
    const bare = migrate({ ...plain, sim: JSON.stringify(sim) });
    expect(deserializeState(bare.sim).map.waystones).toEqual(sim.map.waystones);
    const twice = JSON.parse(plain.sim) as SimState;
    twice.map.waystones.push('dawnmeadow:homestead');
    const same = deserializeState(migrate({ ...plain, sim: JSON.stringify(twice) }).sim);
    expect(same.map.waystones.filter((k) => k === 'dawnmeadow:homestead')).toHaveLength(1);
  });
});
