import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOMESTEAD as HS } from '../../src/content/balance/housing';
import { ITEMS_BALANCE } from '../../src/content/balance/items';
import { compartmentTakes } from '../../src/content/furniture/storage';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import type { SavePlain } from '../../src/save/types';
import type { Built } from '../../src/sim/homesteadState';
import {
  createDemoState,
  deserializeState,
  type ItemStack,
  type SimState,
} from '../../src/sim/state';
import {
  freeSlots,
  layoutStorage,
  overFull,
  partOf,
  putAway,
  roomFor,
  slotsOf,
  splitStorage,
  storageCaps,
  type StorageCaps,
} from '../../src/sim/storage';
import type { Storage } from '../../src/sim/state';

/** Filtered storage (POW-M7-15): compartments, their filters and the split of an older chest. */

const base = ITEMS_BALANCE.storage.slots;

function withPieces(...pieces: string[]): SimState {
  const s = createDemoState(1, 0, 'slice');
  const room = (s.home.rooms['interior.inn_room'] ??= []);
  pieces.forEach((piece, i) => room.push({ piece, x: i, y: 0, rot: 0, e: 0 }));
  return s;
}

function fresh(caps: StorageCaps): Storage {
  const store: Storage = { slots: [], parts: [] };
  layoutStorage(store, caps);
  return store;
}

const where = (store: Storage, item: string): string[] =>
  store.slots.flatMap((s, i) => (s?.item === item ? [partOf(store, i)] : []));

describe('the filters', () => {
  it('the seed box takes seeds and nothing else', () => {
    expect(compartmentTakes('seeds', 'item.seed_turnip')).toBe(true);
    expect(compartmentTakes('seeds', 'item.turnip')).toBe(false);
    expect(compartmentTakes('seeds', 'item.copper_ore')).toBe(false);
  });
  it('the pantry takes food and cooking ingredients', () => {
    expect(compartmentTakes('pantry', 'item.turnip')).toBe(true);
    expect(compartmentTakes('pantry', 'item.raw_meat')).toBe(true);
    expect(compartmentTakes('pantry', 'item.salt')).toBe(true);
    expect(compartmentTakes('pantry', 'item.seed_turnip')).toBe(false);
    expect(compartmentTakes('pantry', 'item.copper_ore')).toBe(false);
    expect(compartmentTakes('pantry', 'item.outfit_leather')).toBe(false);
  });
  it('the wardrobe takes armor', () => {
    expect(compartmentTakes('wardrobe', 'item.outfit_leather')).toBe(true);
    expect(compartmentTakes('wardrobe', 'item.turnip')).toBe(false);
    expect(compartmentTakes('wardrobe', 'item.copper_ore')).toBe(false);
  });
  it('general takes anything, an unknown item included', () => {
    for (const item of ['item.copper_ore', 'item.turnip', 'item.no_such_thing'])
      expect(compartmentTakes('general', item)).toBe(true);
    expect(compartmentTakes('pantry', 'item.no_such_thing')).toBe(false);
  });
});

describe('the sizes', () => {
  it('general is the square chest and the inn room chest; the others start at none', () => {
    expect(storageCaps(createDemoState(1, 0, 'slice'))).toEqual({
      general: base + 8,
      pantry: 0,
      wardrobe: 0,
      seeds: 0,
    });
  });
  it('each piece adds its slots to its compartment, and the storehouse adds to general', () => {
    const s = withPieces('pantry', 'pantry', 'seed_box', 'wardrobe', 'big_chest');
    s.homestead.built.push({ id: 1, kind: 'store', x: 0, y: 0, tier: 1 } as Built);
    expect(storageCaps(s)).toEqual({
      general: base + 8 + 16 + (HS.tierStoreSlots[0] ?? 0),
      pantry: 20,
      wardrobe: 12,
      seeds: 10,
    });
  });
});

describe('putting away', () => {
  const caps: StorageCaps = { general: 4, pantry: 2, wardrobe: 1, seeds: 1 };

  it('food goes to the pantry, a seed to the seed box, armor to the wardrobe, ore to general', () => {
    const store = fresh(caps);
    for (const item of [
      'item.raw_meat',
      'item.seed_turnip',
      'item.outfit_leather',
      'item.copper_ore',
    ])
      expect(putAway(store, caps, { item, qty: 1 })).toBe(0);
    expect(where(store, 'item.raw_meat')).toEqual(['pantry']);
    expect(where(store, 'item.seed_turnip')).toEqual(['seeds']);
    expect(where(store, 'item.outfit_leather')).toEqual(['wardrobe']);
    expect(where(store, 'item.copper_ore')).toEqual(['general']);
  });
  it('a full pantry spills into general', () => {
    const store = fresh(caps);
    expect(putAway(store, caps, { item: 'item.raw_meat', qty: 60 })).toBe(0);
    expect(where(store, 'item.raw_meat')).toEqual(['general', 'pantry', 'pantry']);
  });
  it('with no seed box, a seed goes to general', () => {
    const none = { ...caps, seeds: 0 };
    const store = fresh(none);
    putAway(store, none, { item: 'item.seed_turnip', qty: 3 });
    expect(where(store, 'item.seed_turnip')).toEqual(['general']);
  });
  it('an over-full compartment lets items out but not in', () => {
    const store = fresh(caps);
    putAway(store, caps, { item: 'item.raw_meat', qty: 40 });
    // The pantry is taken up: its two slots hold meat, so they stay, over a size of none.
    const less = { ...caps, pantry: 0 };
    layoutStorage(store, less);
    expect(slotsOf(store, 'pantry')).toHaveLength(2);
    expect(overFull(store, less, 'pantry')).toBe(true);
    expect(roomFor(store, less, 'item.raw_meat')).toBe(4 * 20);
    putAway(store, less, { item: 'item.raw_meat', qty: 5 });
    expect(where(store, 'item.raw_meat')).toEqual(['general', 'pantry', 'pantry']);
    // Taking one out leaves an empty slot past the size, which the next layout drops.
    const i = slotsOf(store, 'pantry')[0]!;
    store.slots[i] = null;
    layoutStorage(store, less);
    expect(slotsOf(store, 'pantry')).toHaveLength(1);
    expect(freeSlots(store, less)).toBe(3 + 1 + 1);
  });
});

describe('the split of an older chest', () => {
  it('keeps every stack, each in the first compartment with room, else general', () => {
    const caps: StorageCaps = { general: 3, pantry: 1, wardrobe: 0, seeds: 1 };
    const old: (ItemStack | null)[] = [
      { item: 'item.raw_meat', qty: 20 },
      null,
      { item: 'item.raw_meat', qty: 7 },
      { item: 'item.seed_turnip', qty: 4 },
      { item: 'item.outfit_leather', qty: 1, dur: 30 },
      { item: 'item.copper_ore', qty: 20 },
      { item: 'item.copper_ore', qty: 20 },
    ];
    const out = splitStorage({ slots: old }, caps);
    expect(where(out, 'item.raw_meat')).toEqual(['general', 'pantry']);
    expect(where(out, 'item.seed_turnip')).toEqual(['seeds']);
    // General is over its size: the ore and the outfit stay, nothing is dropped.
    expect(slotsOf(out, 'general').length).toBe(4);
    expect(overFull(out, caps, 'general')).toBe(true);
    const kept = out.slots.filter((s): s is ItemStack => s !== null);
    expect(kept).toEqual(expect.arrayContaining(old.filter((s): s is ItemStack => s !== null)));
    expect(kept).toHaveLength(6);
  });
});

describe('the save, filtered storage', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-53.json'), 'utf8'),
  ) as { plain: SavePlain; storage: ItemStack[] };

  it('schema 53 to 54 keeps every item by id, quality and quantity, split by the filters', async () => {
    expect(f.plain.schema).toBe(53);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 54);
    expect(up.schema).toBe(54);
    // The fixture's items were put in by hand, so the ledger never made them; the rest holds.
    expect(validateSave(up).reasons.filter((r) => r.code !== 'ITEMS_EXCEED_MADE')).toEqual([]);
    const s = deserializeState(up.sim);
    const store = s.entities.comps.storage.find((x) => x) as Storage;
    const key = (x: ItemStack): string => `${x.item}|${x.q ?? 0}|${x.qty}|${x.dur ?? ''}`;
    const kept = store.slots
      .filter((x): x is ItemStack => x !== null)
      .map(key)
      .sort();
    expect(kept).toEqual(f.storage.map(key).sort());
    // The inn room has a pantry and a wardrobe, and no seed box.
    expect(where(store, 'item.outfit_leather')).toEqual(['wardrobe']);
    expect(where(store, 'item.turnip')).toEqual(['pantry']);
    expect(where(store, 'item.salt')).toEqual(['pantry']);
    expect(where(store, 'item.seed_turnip')).toEqual(['general']);
    expect(where(store, 'item.copper_ore')).toEqual(['general']);
    const meat = where(store, 'item.raw_meat');
    expect(meat.filter((c) => c === 'pantry')).toHaveLength(8);
    expect(meat.filter((c) => c === 'general')).toHaveLength(4);
  });
});
