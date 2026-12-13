import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { HOUSING as H } from '../../src/content/balance/housing';
import { HOUSE_1 } from '../../src/content/world/interiors';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { SaveManager } from '../../src/save/manager';
import { MemoryStorage } from '../../src/save/storage';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import { leased } from '../../src/sim/farming';
import { recordCraft } from '../../src/sim/ledger';
import { buyHouse, gardenPlot } from '../../src/sim/housing';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { px } from '../../src/sim/kernel/fixed';
import { addRenown } from '../../src/sim/renown';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { LOOK, plainFor } from '../support/saves';

/** The house and the save (POW-M6-13): schema 41 to 42, a furnished layout through every path. */
const T = 16;

/** A character who bought house 1 and furnished it by the real commands. */
function furnished(): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.region = 'dawnmeadow';
  const me = createAvatar(s, 0, 0);
  addRenown(s, me, H.region, H.renown);
  earnCoin(s, me, H.price + 500, 'seed');
  expect(buyHouse(s, me, 1)).toBe(true);
  // Renown is checked against the requests done in `tests/unit/integrity.test.ts`. Here the test is
  // the house, so the scaffolding Renown is taken off again.
  s.entities.comps.journal[me]!.renown = {};
  const pos = s.entities.comps.pos[me]!;
  pos.x = px((HOUSE_1.floorOrigin.x + 3) * T + T / 2);
  pos.y = px((HOUSE_1.floorOrigin.y + 4) * T + T - 2);
  const send = (...commands: Parameters<typeof stepWorld>[2]['commands']): void =>
    void stepWorld(s, me, { commands, worldTick: s.tick + 1 });
  send({ type: 'scheme', scheme: 'classic' });
  let n = 0;
  for (const [piece, x, y] of [
    ['oak_bed', 0, 0],
    ['bookshelf', 3, 0],
    ['rug_green', 3, 2],
    ['potted_sunwort', 6, 3],
  ] as const) {
    give(s, me, `item.furn_${piece}`, 1, 'craft');
    recordCraft(s, `recipe.furn_${piece}`);
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (q) => q?.item === `item.furn_${piece}`,
    );
    send({ type: 'home', op: 'place', room: HOUSE_1.id, slot, x, y, rot: 0 });
    n++;
  }
  expect(s.home.rooms[HOUSE_1.id]).toHaveLength(n);
  s.tick = 21_000;
  return { s, me };
}

describe('a furnished house and the save (POW-M6-13)', () => {
  it('survives a reload: the same pieces in the same places', () => {
    const { s } = furnished();
    const text = serializeState(s);
    const back = deserializeState(text, { solidAt: (): number => 0 });
    expect(back.home).toEqual(s.home);
    expect(back.home.house).toBe(1);
    expect(serializeState(back)).toBe(text);
  });

  it('survives a save, a load, and an export and import to a new device', async () => {
    const { s } = furnished();
    const mgr = new SaveManager({
      codec: new JsonCodec(),
      storage: new MemoryStorage(),
      now: () => 1_700_000_000_000,
      newId: () => 'ee'.repeat(16),
    });
    await mgr.commit({ sim: s, look: LOOK, playSeconds: 400 });
    const got = await mgr.load();
    expect(got).not.toBeNull();
    const back = deserializeState(got!.plain.sim);
    expect(back.home.rooms[HOUSE_1.id]).toEqual(s.home.rooms[HOUSE_1.id]);
    // The garden is leased for good and the plot sits on the loaded farm.
    for (let k = 0; k < F.garden.perHouse; k++)
      expect(leased(back, back.farm.plots[gardenPlot(1, k)]!)).toBe(true);
    // Import on a second device: the same bytes in, the same layout out.
    const other = new SaveManager({
      codec: new JsonCodec(),
      storage: new MemoryStorage(),
      now: () => 1_700_000_000_000,
      newId: () => 'ee'.repeat(16),
    });
    await other.importSave(got!.plain);
    const again = await other.load();
    expect(hashState(deserializeState(again!.plain.sim))).toBe(hashState(back));
  });

  it('an honest furnished house passes every integrity layer', () => {
    const { s } = furnished();
    const plain: SavePlain = plainFor(s, {
      playSeconds: 700,
      createdAt: 1_700_000_000_000 + 9 * 86_400_000,
    });
    expect(validateSave(plain).reasons).toEqual([]);
  });
});

describe('schema 41 to 42 (POW-M6-13)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-41.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };
  const decode = (): Promise<SavePlain> =>
    new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));

  it('gives an old save no house, four unleased gardens and nothing else changes', async () => {
    expect(f.plain.schema).toBe(41);
    expect(JSON.parse(f.plain.sim).home).not.toHaveProperty('house');
    const at42 = migrate(await decode(), MIGRATIONS, 42);
    expect(at42.schema).toBe(42);
    const s = deserializeState(at42.sim);
    expect(s.home.house).toBe(0);
    expect(s.home.visit).toBeNull();
    expect(s.farm.plots).toHaveLength(
      F.plots + F.millbrook.plots + F.garden.plots + F.homestead.plots,
    );
    for (let k = 0; k < F.garden.plots; k++)
      expect(s.farm.plots[F.garden.first + k]!.paidUntil).toBe(0);
    s.farm.plots.length = F.plots + F.millbrook.plots;
    delete (s.home as { house?: number }).house;
    delete (s.home as { nextVisit?: number }).nextVisit;
    delete (s.home as { visit?: unknown }).visit;
    delete (s as { shop?: unknown }).shop;
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const now = migrate(await decode());
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });
});
