import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACCESSORIES } from '../../src/content/balance/accessories';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState } from '../../src/sim/state';
import { tamper } from '../support/saves';

/** Schema 78 to 79 (POW-M12-20): a second slot for an accessory. */
describe('schema 78 to 79', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-78.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps what was worn, adds an empty slot and the Health of the belt, and flags nothing', () => {
    const before = old();
    expect(before.schema).toBe(78);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    const eq = now.entities.comps.inventory[me]!.equipment;
    expect(eq.accessory).toEqual(was.entities.comps.inventory[me]!.equipment.accessory);
    expect(eq.accessory!.item).toBe('item.band_iron');
    expect(eq.accessory2).toBeNull();
    expect(now.entities.comps.pools[me]!.hpMax).toBe(
      was.entities.comps.pools[me]!.hpMax + ACCESSORIES.belt.hpMax[2],
    );
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('takes two kinds worn at once, and flags two of one kind', () => {
    const up = migrate(old());
    const wear = (item: string): string[] =>
      validateSave(
        tamper(up, (s, me) => {
          const inv = s.entities.comps.inventory[me]!;
          const at = inv.slots.findIndex((x) => x?.item === 'item.ring_copper');
          inv.equipment.accessory2 = { ...inv.slots[at]!, item, qty: 1 };
          inv.slots[at] = null;
        }),
      ).reasons.map((r) => r.code);
    expect(wear('item.ring_copper')).toEqual([]);
    expect(wear('item.band_iron')).toContain('EQUIP_SLOT');
  });
});
