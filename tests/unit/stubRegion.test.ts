import { afterEach, describe, expect, it } from 'vitest';
import { registerPack, resetRegistry } from '../../src/content/registry';
import { registerBootPacks } from '../support/packs';
import { PACK } from '../fixtures/regions/stub/pack';

/** The stub region fixture (POW-M8-00) is a pack of the size the acceptance measures with. */
describe('the stub region fixture', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  it('has 20 creatures, 25 requests and 15 people, and registers beside the real packs', () => {
    expect(Object.keys(PACK.creatures.defs)).toHaveLength(20);
    expect(Object.keys(PACK.requests)).toHaveLength(25);
    expect(Object.keys(PACK.people.defs)).toHaveLength(15);
    expect(Object.keys(PACK.dialogue.npcs)).toHaveLength(15);
    expect(() => registerPack(PACK)).not.toThrow();
  });
});
