import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANTERN_BALANCE } from '../../src/content/balance/lanterns';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { tilesetId } from '../../src/content/world/tileset';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { JsonCodec } from '../../src/save/codec';
import type { SavePlain } from '../../src/save/types';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import { Dir } from '../../src/sim/kernel/fixed';
import { applyItemCommand } from '../../src/sim/items';
import {
  HANGING_LANTERN,
  MOTH_LANTERN,
  lanternAhead,
  liveLanterns,
  takeDownLantern,
  trunkAt,
  weekOf,
} from '../../src/sim/lanterns';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import { DAY_TICKS } from '../../src/sim/time';
import { createChunk } from '../../src/sim/world/chunk';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';

const TRUNK = tilesetId('tile.tree_oak_0_trunk');

/** A state on one chunk with trunks in row 10 (x 0 to 31), the avatar facing east at (x, 10). */
function wood() {
  const s = createDemoState(7, 0, 'whisperwood');
  s.region = 'whisperwood';
  s.world = { solidAt: () => 0 };
  const grid = new TileWorld();
  const c = createChunk(0, 0);
  for (let x = 1; x < 32; x += 2) c.object[10 * 32 + x] = TRUNK;
  grid.set(c);
  s.stream = newStream(grid, false);
  s.stream.pending = false;
  const f = feetAt(0, 10);
  const me = createAvatar(s, f.x, f.y);
  s.entities.comps.avatar[me]!.facing = Dir.E;
  s.entities.comps.inventory[me]!.slots[0] = { item: HANGING_LANTERN, qty: 12 };
  s.entities.comps.inventory[me]!.slots[1] = { item: HANGING_LANTERN, qty: 12 };
  /** Stands the avatar on tile (x, 10), facing the trunk at (x + 1, 10). */
  const stand = (x: number): void => {
    const p = feetAt(x, 10);
    s.entities.comps.pos[me]!.x = p.x;
    s.entities.comps.pos[me]!.y = p.y;
  };
  return { s, me, stand };
}
const hang = (s: ReturnType<typeof wood>['s'], me: number, slot = 0): void =>
  applyItemCommand(s, me, { type: 'use', slot } as never);
const qty = (s: ReturnType<typeof wood>['s'], me: number): number =>
  s.entities.comps.inventory[me]!.slots.reduce(
    (n, x) => n + (x?.item === HANGING_LANTERN ? x.qty : 0),
    0,
  );

describe('hanging lanterns (POW-M8-02 part B)', () => {
  it('is a tier 1 Tinkering item', () => {
    expect(ITEMS[HANGING_LANTERN]?.gadget).toBe('hang');
    const r = RECIPES['recipe.hanging_lantern'];
    expect(r?.craft).toBe('tinkering');
    expect(r?.tier).toBe(1);
  });

  it('hangs on a tree trunk ahead, once per trunk, and not on open ground', () => {
    const { s, me, stand } = wood();
    stand(0);
    expect(trunkAt(s, 1, 10)).toBe(true);
    hang(s, me);
    expect(liveLanterns(s)).toEqual([{ region: 'whisperwood', x: 1, y: 10, week: weekOf(0) }]);
    expect(qty(s, me)).toBe(23);
    hang(s, me);
    expect(liveLanterns(s)).toHaveLength(1);
    stand(1); // facing (2, 10): no trunk there.
    hang(s, me);
    expect(liveLanterns(s)).toHaveLength(1);
    expect(qty(s, me)).toBe(23);
  });

  it('hangs at most 12 at once', () => {
    const { s, me, stand } = wood();
    for (let x = 0; x < 30; x += 2) {
      stand(x);
      hang(s, me);
    }
    expect(LANTERN_BALANCE.maxHung).toBe(12);
    expect(liveLanterns(s)).toHaveLength(12);
    expect(qty(s, me)).toBe(24 - 12);
  });

  it('is gone when the next week begins, and the slot frees up', () => {
    const { s, me, stand } = wood();
    stand(0);
    hang(s, me);
    const week = weekOf(s.worldTick);
    // The last tick of the week: still hung.
    let t = 0;
    while (weekOf(t + DAY_TICKS) === week) t += DAY_TICKS;
    while (weekOf(t + 1) === week) t++;
    s.worldTick = t;
    expect(liveLanterns(s)).toHaveLength(1);
    s.worldTick = t + 1;
    expect(liveLanterns(s)).toEqual([]);
    expect(lanternAhead(s, me)).toBeNull();
    // Gone, not given back.
    expect(qty(s, me)).toBe(23);
    hang(s, me);
    expect(s.lanterns).toEqual([{ region: 'whisperwood', x: 1, y: 10, week: week + 1 }]);
  });

  it('comes down into the bag with the context button', () => {
    const { s, me, stand } = wood();
    stand(0);
    hang(s, me);
    expect(lanternAhead(s, me)).not.toBeNull();
    applyAvatarCommand(s, me, { type: 'interact' } as never);
    expect(liveLanterns(s)).toEqual([]);
    expect(qty(s, me)).toBe(24);
    expect(takeDownLantern(s, me)).toBe(false);
  });

  it('keeps each region to its own lanterns, all under one limit', () => {
    const { s, me, stand } = wood();
    stand(0);
    hang(s, me);
    s.region = 'dawnmeadow';
    expect(liveLanterns(s)).toEqual([]);
    expect(liveLanterns(s, 'whisperwood')).toHaveLength(1);
  });

  it('survives a save and load', () => {
    const { s, me, stand } = wood();
    stand(0);
    hang(s, me);
    const back = deserializeState(serializeState(s));
    expect(back.lanterns).toEqual(s.lanterns);
  });
});

describe('the Moth Lantern (POW-M8-10)', () => {
  it('hangs like the others, stays past the week, and comes down as itself', () => {
    const { s, me, stand } = wood();
    expect(ITEMS[MOTH_LANTERN]?.gadget).toBe('hang');
    s.entities.comps.inventory[me]!.slots[2] = { item: MOTH_LANTERN, qty: 1 };
    stand(0);
    hang(s, me, 2);
    expect(s.lanterns).toEqual([
      { region: 'whisperwood', x: 1, y: 10, week: weekOf(0), moth: true },
    ]);
    // A week on, it still hangs.
    let t = 0;
    while (weekOf(t) === weekOf(0)) t += DAY_TICKS;
    s.worldTick = t;
    expect(liveLanterns(s)).toHaveLength(1);
    // It survives a save, and comes back down as the Moth Lantern.
    expect(deserializeState(serializeState(s)).lanterns).toEqual(s.lanterns);
    expect(takeDownLantern(s, me)).toBe(true);
    expect(s.entities.comps.inventory[me]!.slots.some((x) => x?.item === MOTH_LANTERN)).toBe(true);
  });
});

describe('the save, hung lanterns', () => {
  it('schema 54 to 55 starts with none hung', async () => {
    const f = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-54.json'), 'utf8'),
    ) as { plain: SavePlain };
    expect(f.plain.schema).toBe(54);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 55);
    expect(up.schema).toBe(55);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('lanterns');
    expect(deserializeState(up.sim).lanterns).toEqual([]);
  });
});
