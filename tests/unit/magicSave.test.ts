import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAGIC } from '../../src/content/balance/magic';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';

describe('schema 65 to 66', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-65.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('gives a saved mage in silk the deeper Focus pool, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(65);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(was.entities.comps.inventory[me]!.equipment.body!.item).toBe('item.robe_silk');
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.entities.comps.pools[me]!.focMax - was.entities.comps.pools[me]!.focMax).toBe(
      MAGIC.cloth.focMax[2] + MAGIC.charm.focMax[3],
    );
    expect(now.entities.comps.inventory[me]!.recipes).toContain('recipe.wand_oak');
    expect(validateSave(up).reasons).toEqual([]);
  });
});
