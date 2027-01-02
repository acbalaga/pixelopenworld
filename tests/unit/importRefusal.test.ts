import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { packValue, unpackValue } from '../../src/save/binary';
import { exportBytes, planImport } from '../../src/save/exportImport';
import { migrate } from '../../src/save/migrations';
import { unplayable } from '../../src/save/playable';
import { packs } from '../../src/platform/world/packs';
import { loadCommitted } from '../../src/save/seal/registry';
import type { SealSource } from '../../src/save/seal/source';
import type { SavePlain } from '../../src/save/types';
import { canonical } from '../../src/sim/state';
import { LOOK, honestPlain, honestState, plainFor } from '../support/saves';

/**
 * A backup file can come from anyone (POW-M12-13). One the game could not start on is refused before
 * it replaces the save on the device, and no honest file ever is.
 */

const source = async (): Promise<SealSource> => {
  const v1 = (await loadCommitted(1))!;
  return { current: 1, fragments: async (v) => (v === 1 ? v1 : null) };
};
const LANDS = ['dawnmeadow', 'whisperwood', 'saltreach'];
const open = async (plain: SavePlain, hasLand = (r: string) => LANDS.includes(r)) => {
  const src = await source();
  return planImport(await exportBytes(plain, src), src, () => 0, undefined, hasLand);
};
const FIXTURES = new URL('../fixtures/saves/', import.meta.url);

describe('a backup file the game could not start on', () => {
  it('is refused when it stands in a land this build does not have', async () => {
    const s = honestState();
    s.place = 'nowhere';
    await expect(open(plainFor(s))).rejects.toMatchObject({ code: 'unplayable' });
    s.place = 'saltreach';
    await expect(open(plainFor(s))).resolves.toBeDefined();
  });

  it('is refused when its land is a word every object answers to', async () => {
    const s = honestState();
    for (const word of ['constructor', 'valueOf']) {
      s.place = word;
      const file = open(plainFor(s), (r) => packs.has(r));
      await expect(file, word).rejects.toMatchObject({ code: 'unplayable' });
    }
    s.place = 'saltreach';
    await expect(open(plainFor(s), (r) => packs.has(r))).resolves.toBeDefined();
  });

  it.each([
    ['more things than could ever be counted', { entities: { capacity: 1e308 } }],
    ['a count that is not one', { entities: { capacity: 2.5 } }],
    ['a list of Travelers that only says how long it is', { travelers: { length: 1e9 } }],
  ])('is refused, and at once, for %s', async (_what, part) => {
    const plain = honestPlain();
    const sim = JSON.parse(plain.sim) as { entities: object };
    const more = 'entities' in part ? part.entities : {};
    const broken = { ...sim, ...part, entities: { ...sim.entities, ...more } };
    // Old files are brought up to date first, so each goes through as today's and as an early one.
    for (const schema of [plain.schema, 6])
      await expect(
        open({ ...plain, schema, sim: canonical(broken) }),
        `schema ${schema}`,
      ).rejects.toMatchObject({ code: 'unplayable' });
  });

  it.each([
    ['a hair style nobody has', { hair: 'nope' }],
    ['a name every object answers to', { skin: 'constructor' }],
    ['a part that is not a name', { topColor: 7 }],
    ['an eye past the last one', { eyes: 9999 }],
    ['half a pair of colors', { ownColors: ['blue'] }],
    ['no body', { body: undefined }],
  ])('is refused for a look with %s', async (_what, part) => {
    const plain = honestPlain();
    const look: Record<string, unknown> = { ...LOOK, ...part };
    if (look.body === undefined) delete look.body;
    await expect(open({ ...plain, look: look as never })).rejects.toMatchObject({
      code: 'unplayable',
    });
  });

  it('is refused for a clock or a mark that is not one', () => {
    const plain = honestPlain();
    expect(unplayable(plain)).toBeNull();
    expect(unplayable({ ...plain, time: { ...plain.time, epoch: Infinity } })).toBe('clock: epoch');
    expect(unplayable({ ...plain, playSeconds: NaN })).toBe('dates');
    expect(unplayable({ ...plain, trust: { state: 'intact' } as never })).toBe('trust');
    expect(unplayable({ ...plain, look: null as never })).toBe('no look');
  });

  it('never carries a key that would swap an object for another', () => {
    const evil = JSON.parse('{"a":1,"__proto__":{"b":2}}') as unknown;
    expect(() => unpackValue(packValue(evil))).toThrow('bad key');
    expect(unpackValue(packValue({ a: 1, constructor: 2 }))).toEqual({ a: 1, constructor: 2 });
  });

  it('is never an honest save, from any version', () => {
    const files = readdirSync(FIXTURES).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThan(70);
    for (const f of files) {
      const raw = JSON.parse(readFileSync(new URL(f, FIXTURES), 'utf8')) as SavePlain & {
        plain?: SavePlain;
      };
      expect(unplayable(migrate(raw.plain ?? raw)), f).toBeNull();
    }
  });
});
