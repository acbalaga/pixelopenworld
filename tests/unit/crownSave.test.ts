import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { registerPack, resetRegistry } from '../../src/content/registry';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate, travelRepair } from '../../src/save/migrations';
import { needsEveryRegion } from '../../src/save/regions';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { deserializeState, serializeState } from '../../src/sim/state';
import { DAWNMEADOW_PACK, registerBootPacks } from '../support/packs';

/** Schema 69 to 70 (POW-M9-08): the Crown, and saves the fault of #333 flagged get their mark cleared. */
const old = (): SavePlain =>
  (
    JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-69.json'), 'utf8'),
    ) as { plain: SavePlain }
  ).plain;

afterEach(() => registerBootPacks());

describe('schema 69 to 70', () => {
  it('clears the mark an honest traveled save was given, and finds nothing wrong with it', () => {
    const before = old();
    expect(before.schema).toBe(69);
    expect(before.trust).toMatchObject({ state: 'flagged', reasons: ['MALFORMED_STATE'] });
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(up.trust).toEqual({ state: 'intact', reasons: [], flaggedAt: null });
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing the player has', () => {
    const before = old();
    const was = deserializeState(before.sim);
    const now = deserializeState(migrate(before, MIGRATIONS, 70).sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(now.entities.comps.inventory[me]!.slots).toEqual(
      was.entities.comps.inventory[me]!.slots,
    );
    expect(now.entities.comps.avatar[me]!.coin).toBe(was.entities.comps.avatar[me]!.coin);
    expect(now.visited).toEqual(was.visited);
  });

  it('is what that fault did: the save reads as broken with only home loaded', () => {
    const s = migrate(old());
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    const codes = validateSave(s).reasons.map((r) => r.code);
    expect(codes.length).toBeGreaterThan(0);
    // Every reason it gave is one the repair knows.
    const flagged: SavePlain = {
      ...old(),
      trust: { state: 'flagged', reasons: [...new Set(codes)], flaggedAt: 1 },
    };
    expect(travelRepair(flagged).state).toBe('intact');
  });

  it('clears a mark for sales that only the shops of another region could have paid', () => {
    const sold = old();
    sold.trust = { state: 'flagged', reasons: ['MALFORMED_STATE', 'SALE_RATE'], flaggedAt: 1 };
    expect(travelRepair(sold)).toEqual({ state: 'intact', reasons: [], flaggedAt: null });
  });

  it('keeps the mark of a save that never left home, or has any other reason', () => {
    const home = old();
    const s = deserializeState(home.sim);
    delete s.visited;
    home.sim = serializeState(s);
    expect(needsEveryRegion(home)).toBe(false);
    expect(travelRepair(home)).toEqual(home.trust);
    const other = old();
    other.trust = {
      state: 'flagged',
      reasons: ['MALFORMED_STATE', 'COIN_RECONCILE'],
      flaggedAt: 1,
    };
    expect(travelRepair(other)).toEqual(other.trust);
    const fine = old();
    fine.trust = { state: 'intact', reasons: [], flaggedAt: null };
    expect(travelRepair(fine)).toEqual(fine.trust);
  });

  it('does not hide a save that is still wrong: the check straight after finds it again', () => {
    const bad = old();
    const s = deserializeState(bad.sim);
    const me = s.entities.comps.avatar.findIndex((a) => a);
    s.entities.comps.avatar[me]!.coin += 100_000;
    bad.sim = serializeState(s);
    const up = migrate(bad);
    expect(up.trust.state).toBe('intact');
    expect(validateSave(up).ok).toBe(false);
  });
});
