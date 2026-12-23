import { describe, expect, it } from 'vitest';
import { RECIPES } from '../../src/content/items/recipes';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState, deserializeState } from '../../src/sim/state';

import { plainFor, tamper } from '../support/saves';

/**
 * Schema 61 to 62 (POW-M8-10): an avatar made before tiers 2 to 4 came in learns the start recipes
 * it lacks, so an old save can refine the cobalt, black pine and larch it gathers.
 */
const START = Object.values(RECIPES)
  .filter((r) => r.learn === 'start')
  .map((r) => r.id);
const LATER = Object.values(RECIPES)
  .filter((r) => r.learn === 'start' && r.tier >= 2)
  .map((r) => r.id);

/** A schema 61 save whose avatar knows only the tier 1 start recipes. */
function oldSave(): SavePlain {
  const s = createDemoState(3, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const f = feetAt(20, 20);
  createAvatar(s, f.x, f.y);
  s.tick = 3000;
  const plain = tamper(
    plainFor(s, { playSeconds: 100, createdAt: 1_700_000_000_000 }),
    (st, me) => {
      const inv = st.entities.comps.inventory[me];
      if (inv) inv.recipes = inv.recipes.filter((id) => !LATER.includes(id));
    },
  );
  return { ...plain, schema: 61 };
}

const known = (p: SavePlain): string[] => {
  const s = deserializeState(p.sim);
  return s.entities.comps.inventory.flatMap((inv) => inv?.recipes ?? []);
};

describe('old saves learn the newer start recipes (schema 62)', () => {
  it('covers tier 2 to 4 refining, among them cobalt ingots and larch planks', () => {
    expect(LATER).toEqual(expect.arrayContaining(['recipe.larch_plank']));
    expect(LATER.length).toBeGreaterThan(0);
  });

  it('gives an old avatar every start recipe it lacked, once, and flags nothing', () => {
    const before = oldSave();
    expect(known(before)).not.toEqual(expect.arrayContaining(LATER));
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const after = known(up);
    expect(after).toEqual(expect.arrayContaining(START));
    expect(new Set(after).size).toBe(after.length);
    expect(up.trust.state).toBe(before.trust.state);
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('leaves an avatar that knew them all as it was', () => {
    const s = createDemoState(3, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    const f = feetAt(20, 20);
    createAvatar(s, f.x, f.y);
    const plain = {
      ...plainFor(s, { playSeconds: 100, createdAt: 1_700_000_000_000 }),
      schema: 61,
    };
    expect(known(migrate(plain))).toEqual(known(plain));
  });
});
