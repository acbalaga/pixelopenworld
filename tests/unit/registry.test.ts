import { afterEach, describe, expect, it } from 'vitest';
import {
  DAWNMEADOW_PACK,
  PACKS,
  SLICE_PACK,
  WHISPERWOOD_PACK,
  registerBootPacks,
} from '../support/packs';
import {
  creatureDef,
  creatureTable,
  findCreature,
  findPlace,
  findRoamer,
  hasPack,
  registerPack,
  registeredRegions,
  resetRegistry,
  type RegionPack,
} from '../../src/content/registry';

/** A pack with nothing in it, to build test packs from. */
const empty = (region: string): RegionPack => ({
  region,
  creatures: { defs: {}, bosses: {}, roamers: {}, feeds: {} },
  spawners: {},
  requests: {},
  threads: [],
  people: { defs: {}, friends: [], partnerGifts: {} },
  places: { defs: {}, spots: {} },
  pois: { defs: {}, secrets: [] },
  dialogue: { npcs: {}, shops: {}, dialogues: {} },
  chat: { rumors: [], mapRumors: {} },
  strings: { requests: {}, dialogue: {} },
});

describe('the content registry (POW-M8-00)', () => {
  // The other tests need the boot packs back as setup left them.
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  it('throws on a lookup before the pack is registered, naming the id and its region', () => {
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    expect(() => findCreature('creature.thornling')).toThrow(/creature\.thornling/);
    expect(() => findCreature('creature.thornling')).toThrow(/whisperwood/);
    expect(() => creatureDef('creature.fogcap')).toThrow(
      'content: creature "creature.fogcap" is in region "whisperwood", whose pack is not registered',
    );
    registerPack(WHISPERWOOD_PACK);
    expect(findCreature('creature.thornling')?.id).toBe('creature.thornling');
  });

  it('throws on a read before any pack is registered, and never answers with a default', () => {
    resetRegistry();
    expect(() => creatureTable()).toThrow(/before any region pack/);
    expect(() => findPlace('millbrook.fields')).toThrow(/millbrook\.fields.*dawnmeadow/);
  });

  it('answers undefined for an id no region has, and throws for it from a strict lookup', () => {
    expect(findCreature('creature.nothing')).toBeUndefined();
    expect(() => creatureDef('creature.nothing')).toThrow(/creature\.nothing/);
    // A creature of a loaded region that walks no route simply has no roamer entry.
    expect(findRoamer('creature.training_dummy')).toBeUndefined();
  });

  it('fails a pack that defines an id another pack defines, and registers nothing of it', () => {
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    const thief: RegionPack = {
      ...empty('thieves'),
      creatures: {
        ...empty('thieves').creatures,
        defs: {
          'creature.new_one': { ...creatureDef('creature.mossling'), id: 'creature.new_one' },
          'creature.mossling': creatureDef('creature.mossling'),
        },
      },
    };
    expect(() => registerPack(thief)).toThrow(
      /pack "thieves" not registered: .*creature "creature\.mossling" is in both "dawnmeadow" and "thieves"/,
    );
    expect(hasPack('thieves')).toBe(false);
    expect(findCreature('creature.new_one')).toBeUndefined();
    expect(registeredRegions()).toEqual(['dawnmeadow']);
  });

  it('fails a pack whose list content repeats an id of another pack', () => {
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    const rumor = DAWNMEADOW_PACK.chat.rumors[0]!;
    const echo: RegionPack = { ...empty('echo'), chat: { rumors: [rumor], mapRumors: {} } };
    expect(() => registerPack(echo)).toThrow(/rumor ".*" is in both "dawnmeadow" and "echo"/);
    expect(hasPack('echo')).toBe(false);
  });

  it('registers the same region twice as a no-op', () => {
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    const before = Object.keys(creatureTable()).length;
    expect(() => registerPack(DAWNMEADOW_PACK)).not.toThrow();
    expect(() => registerBootPacks()).not.toThrow();
    expect(registeredRegions()).toEqual([
      'dawnmeadow',
      'whisperwood',
      'saltreach',
      'ironvale',
      'sunken_mire',
      'frostspine',
      'glass_desert',
      'crown',
      'undercroft',
      'unwritten',
      'slice',
    ]);
    registerPack(DAWNMEADOW_PACK);
    expect(Object.keys(creatureTable()).length).toBeGreaterThan(before);
  });

  it('keeps the boot packs apart: no id is in two of them', () => {
    resetRegistry();
    for (const p of PACKS) expect(() => registerPack(p)).not.toThrow();
    expect(PACKS.map((p) => p.region)).toEqual([
      'dawnmeadow',
      'whisperwood',
      'saltreach',
      'ironvale',
      'sunken_mire',
      'frostspine',
      'glass_desert',
      'crown',
      'undercroft',
      'unwritten',
      'slice',
    ]);
    expect(SLICE_PACK.rooms?.length).toBeGreaterThan(0);
  });
});
