import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { newAutomation, newPatrol } from '../../src/sim/automationState';
import { deserializeState, hashState, serializeState } from '../../src/sim/state';
import { withoutClaims } from '../support/saves';

/** Automation and the save (POW-M7-02): schema 47 saves gain an empty automation section. */
describe('the save', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-47.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('schema 47 to 48 gives an old save no proof, rates, workers or Routines', async () => {
    expect(f.plain.schema).toBe(47);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('automation');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at48 = migrate(plain, MIGRATIONS, 48);
    expect(at48.schema).toBe(48);
    const s = deserializeState(at48.sim);
    expect(s.automation).toEqual(newAutomation());
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('round-trips a populated section', () => {
    const plain = JSON.parse(f.plain.sim) as object;
    const s = deserializeState(JSON.stringify(plain));
    s.automation.proof['farm'] = 12;
    s.automation.rates['farm'] = {
      windows: [{ u: 5, x: 40, w: 3 }],
      cw: 4,
      cu: 2,
      cx: 0,
      xpMark: 9,
      rate: 60_000,
      xpPerKilo: 8000,
      q: [0, 1],
    };
    const back = deserializeState(serializeState(s));
    expect(back.automation).toEqual(s.automation);
    expect(hashState(back)).toBe(hashState(s));
  });
});

/** Workers and the save (POW-M7-03): a schema 48 save's clerk becomes a hand on `sell`. */
describe('the save, clerk to worker', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-48.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('schema 48 to 49 turns a paid clerk into a hand on sell, with the same paid days', async () => {
    expect(f.plain.schema).toBe(48);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const s = deserializeState(migrate(plain, MIGRATIONS, 49).sim);
    expect(s.automation.workers).toHaveLength(1);
    expect(s.automation.workers[0]).toMatchObject({ role: 'clerk', kind: 'hand', paidDay: 9 });
    expect(s.automation.routines).toHaveLength(1);
    expect(s.automation.routines[0]).toMatchObject({ activity: 'sell', place: 'stall' });
    expect(s.shop.clerk).toBe(9);
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });
});

/** The worker time counter and the save (POW-M7-08): schema 49 saves start it at zero. */
describe('the save, worker time', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-49.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string; automation: Record<string, unknown> };

  it('schema 49 to 50 keeps workers and proof and starts the counter at zero', async () => {
    expect(f.plain.schema).toBe(49);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const s = deserializeState(migrate(plain, MIGRATIONS, 50).sim);
    expect(s.automation).toEqual({
      ...f.automation,
      active: 0,
      sleep: null,
      tactics: { rules: [] },
      patrol: newPatrol(),
      wants: {},
    });
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });
});

/** A chosen sleep and the save (POW-M7-14): schema 50 saves are awake. */
describe('the save, sleep', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-50.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string; automation: Record<string, unknown> };

  it('schema 50 to 51 keeps workers and starts awake', async () => {
    expect(f.plain.schema).toBe(50);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const s = deserializeState(migrate(plain, MIGRATIONS, 51).sim);
    expect(s.automation).toEqual({
      ...f.automation,
      active: 0,
      sleep: null,
      tactics: { rules: [] },
      patrol: newPatrol(),
      wants: {},
    });
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });
});

/** The Tactics set and the save (POW-M7-05): schema 51 saves have none. */
describe('the save, tactics', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-51.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string; automation: Record<string, unknown> };

  it('schema 51 to 52 keeps automation and starts with an empty set', async () => {
    expect(f.plain.schema).toBe(51);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const s = deserializeState(migrate(plain, MIGRATIONS, 52).sim);
    expect(s.automation).toEqual({
      ...f.automation,
      tactics: { rules: [] },
      patrol: newPatrol(),
      wants: {},
    });
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });

  it('a saved set comes back from a save', () => {
    const s = deserializeState(serializeState(deserializeState(f.plain.sim)));
    s.automation.tactics = { rules: [{ when: 'selfHpBelow', value: 40, act: 'eat' }] };
    const back = deserializeState(serializeState(s));
    expect(back.automation.tactics.rules).toEqual([{ when: 'selfHpBelow', value: 40, act: 'eat' }]);
  });
});

/** Patrol and the save (POW-M7-06): schema 52 saves are not patrolling and have no Patrol kills. */
describe('the save, patrol', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-52.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string; automation: Record<string, unknown> };

  it('schema 52 to 53 keeps automation and starts with Patrol off', async () => {
    expect(f.plain.schema).toBe(52);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const s = deserializeState(migrate(plain, MIGRATIONS, 53).sim);
    expect(s.automation).toEqual({ ...f.automation, patrol: newPatrol(), wants: {} });
    delete (s as { automation?: unknown }).automation;
    expect(hashState(withoutClaims(s))).toBe(f.expectedHash);
  });

  it('a running Patrol and its kills come back from a save', () => {
    const s = deserializeState(serializeState(deserializeState(f.plain.sim)));
    s.automation.patrol = {
      ...newPatrol(),
      zone: 'commons',
      autoKills: { 'creature.mossling': 4 },
    };
    s.automation.patrol.ticks = 900;
    const back = deserializeState(serializeState(s));
    expect(back.automation.patrol.zone).toBe('commons');
    expect(back.automation.patrol.autoKills).toEqual({ 'creature.mossling': 4 });
    expect(back.automation.patrol.ticks).toBe(900);
  });
});
