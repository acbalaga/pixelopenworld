import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OFF_HAND_RECIPES } from '../../src/content/items/offHand';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';

/** Old saves and the off-hand pieces (POW-M9-23). */
describe('schema 70 to 71', () => {
  it('gives a saved mage in silk the Health of the cloth and the new recipes, and flags nothing', () => {
    const before = (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-70.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;
    expect(before.schema).toBe(70);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(was.entities.comps.inventory[me]!.equipment.body!.item).toBe('item.robe_silk');
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.entities.comps.pools[me]!.hpMax).toBeGreaterThan(
      was.entities.comps.pools[me]!.hpMax,
    );
    const known = now.entities.comps.inventory[me]!.recipes;
    for (const r of OFF_HAND_RECIPES.filter((x) => x.learn === 'start'))
      expect(known).toContain(r.id);
    expect(validateSave(up).reasons).toEqual([]);
  });
});
