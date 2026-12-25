import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAGIC } from '../../src/content/balance/magic';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState, serializeState } from '../../src/sim/state';

describe('schema 66 to 67', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-66.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('gives a saved mage in silk the deeper Focus pool, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(66);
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

describe('schema 68 to 69', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-68.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('gives a staff its Orb, and the spell it had lent the first button a free one', () => {
    const before = old();
    expect(before.schema).toBe(68);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(was.entities.comps.combatant[me]!.weapon).toBe('staff');
    expect(was.entities.comps.fighter[me]!.slots).toEqual([
      'technique.ember_bolt',
      null,
      'technique.tide_splash',
      null,
    ]);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    const slots = ['technique.staff_orb', 'technique.ember_bolt', 'technique.tide_splash', null];
    expect(now.entities.comps.fighter[me]!.slots).toEqual(slots);
    const sets = now.entities.comps.loadouts[me]!;
    expect(sets.sets[sets.active].slots).toEqual(slots);
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('puts no spell on two buttons', () => {
    const before = old();
    const raw = deserializeState(before.sim);
    const me = raw.entities.comps.avatar.findIndex((a) => a);
    const f = raw.entities.comps.fighter[me]!;
    f.slots = ['technique.ember_bolt', 'technique.ember_bolt', null, null];
    const now = deserializeState(migrate({ ...before, sim: serializeState(raw) }).sim);
    expect(now.entities.comps.fighter[me]!.slots).toEqual([
      'technique.staff_orb',
      'technique.ember_bolt',
      null,
      null,
    ]);
  });
});
