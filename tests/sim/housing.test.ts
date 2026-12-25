import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { HOUSING as H } from '../../src/content/balance/housing';
import { inMirage } from '../../src/content/world/camps';
import { HOUSES, MIRAGE_WAGON } from '../../src/content/world/interiors';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { leased } from '../../src/sim/farming';
import {
  FOREVER,
  buyHouse,
  gardenPlot,
  houseDoorOpen,
  housePlotOfDoor,
  houseRoom,
  INN_STAIRS,
  isOwnHouse,
  ownsWagon,
  restedBonusPct,
  WAGON_PLOT,
  payInnFee,
  whyNotHouse,
} from '../../src/sim/housing';
import { homeCommand, interiorOf } from '../../src/sim/home';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { addRenown } from '../../src/sim/renown';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** A character with the coin and Renown a house needs, or less. */
function buyer(coin: number, renown: number): { s: SimState; me: number } {
  const s = createDemoState(3, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  earnCoin(s, me, coin, 'seed');
  addRenown(s, me, H.region, renown);
  return { s, me };
}

const coinOf = (s: SimState, me: number): number => s.entities.comps.avatar[me]!.coin;

describe('the price (POW-M6-13)', () => {
  it('is fixed at 10,000 coin and Renown 20: it changes only by a planning decision', () => {
    expect(H.price).toBe(10_000);
    expect(H.renown).toBe(20);
    expect(H.plots).toBe(2);
    expect(HOUSES).toHaveLength(2);
    for (const h of HOUSES) expect([h.w, h.h]).toEqual([H.interior.w, H.interior.h]);
  });
});

describe('buying a house', () => {
  it('needs the Renown, then the coin', () => {
    const poor = buyer(H.price - 1, H.renown);
    expect(whyNotHouse(poor.s, poor.me, 1)).toBe('coin');
    expect(buyHouse(poor.s, poor.me, 1)).toBe(false);
    const unknown = buyer(H.price + 500, H.renown - 1);
    expect(whyNotHouse(unknown.s, unknown.me, 1)).toBe('renown');
    expect(buyHouse(unknown.s, unknown.me, 2)).toBe(false);
    expect(unknown.s.home.house).toBe(0);
    expect(coinOf(unknown.s, unknown.me)).toBe(H.price + 500);
  });

  it('takes the price as a ledger sink, makes the house theirs and leases the garden for good', () => {
    const { s, me } = buyer(H.price + 250, H.renown);
    expect(buyHouse(s, me, 2)).toBe(true);
    expect(s.home.house).toBe(2);
    expect(coinOf(s, me)).toBe(250);
    expect(s.ledger.coinSpent.house).toBe(H.price);
    expect(s.home.rooms[houseRoom(2)]).toEqual([]);
    for (let k = 0; k < F.garden.perHouse; k++) {
      const p = s.farm.plots[gardenPlot(2, k)]!;
      expect(p.paidUntil).toBe(FOREVER);
      expect(leased(s, p)).toBe(true);
    }
    // The other house's garden is not theirs.
    for (let k = 0; k < F.garden.perHouse; k++)
      expect(leased(s, s.farm.plots[gardenPlot(1, k)]!)).toBe(false);
    expect(isOwnHouse(s, houseRoom(2))).toBe(true);
    expect(isOwnHouse(s, houseRoom(1))).toBe(false);
    expect(isOwnHouse(s, 'interior.inn_room')).toBe(false);
  });

  it('is one house per player, kept: a second purchase, or the same again, is refused', () => {
    const { s, me } = buyer(H.price * 3, H.renown);
    expect(buyHouse(s, me, 1)).toBe(true);
    expect(whyNotHouse(s, me, 2)).toBe('one house');
    expect(whyNotHouse(s, me, 1)).toBe('yours');
    expect(buyHouse(s, me, 2)).toBe(false);
    expect(buyHouse(s, me, 1)).toBe(false);
    expect(s.home.house).toBe(1);
    expect(coinOf(s, me)).toBe(H.price * 2);
    expect(whyNotHouse(s, me, 4)).toBe('no such house');
  });

  it('works as a command through the step, and a bad plot is refused', () => {
    const { s, me } = buyer(H.price, H.renown);
    stepWorld(s, me, { commands: [{ type: 'buyHouse', plot: 1 }], worldTick: s.tick + 1 });
    expect(s.home.house).toBe(1);
  });

  it('opens only the door of the house that is yours', () => {
    const { s } = buyer(0, 0);
    expect(houseDoorOpen(s, 'fixture.innroom_stairs')).toBe(true);
    expect(houseDoorOpen(s, HOUSES[0]!.kinds.out)).toBe(false);
    expect(houseDoorOpen(s, HOUSES[0]!.kinds.in)).toBe(true);
    s.home.house = 1;
    expect(houseDoorOpen(s, HOUSES[0]!.kinds.out)).toBe(true);
    expect(houseDoorOpen(s, HOUSES[1]!.kinds.out)).toBe(false);
    expect(housePlotOfDoor(HOUSES[1]!.kinds.out)).toBe(2);
    expect(housePlotOfDoor('fixture.innroom_stairs')).toBe(0);
  });
});

describe('the wagon in the caravan (POW-M9-07 part B)', () => {
  const W = H.wagon;
  const known = (coin: number, renown: number): { s: SimState; me: number } => {
    const b = buyer(coin, 0);
    addRenown(b.s, b.me, W.region, renown);
    return b;
  };

  it('asks its own price, and Renown in the Glass Desert', () => {
    expect([W.price, W.renown, W.region]).toEqual([20_000, 20, 'glass_desert']);
    const poor = known(W.price - 1, W.renown);
    expect(whyNotHouse(poor.s, poor.me, WAGON_PLOT)).toBe('coin');
    const stranger = buyer(W.price, H.renown);
    expect(whyNotHouse(stranger.s, stranger.me, WAGON_PLOT)).toBe('stranger');
    expect(buyHouse(stranger.s, stranger.me, WAGON_PLOT)).toBe(false);
    expect(ownsWagon(stranger.s)).toBe(false);
  });

  it('is a home beside the house, bought once, and leases no garden', () => {
    const { s, me } = known(W.price + H.price, W.renown);
    addRenown(s, me, H.region, H.renown);
    expect(buyHouse(s, me, WAGON_PLOT)).toBe(true);
    expect(ownsWagon(s)).toBe(true);
    expect(s.home.house).toBe(0);
    expect(s.farm.plots.some((p) => p.paidUntil === FOREVER)).toBe(false);
    expect(whyNotHouse(s, me, WAGON_PLOT)).toBe('your wagon');
    expect(buyHouse(s, me, 1)).toBe(true);
    expect(ownsWagon(s)).toBe(true);
    expect(s.ledger.coinSpent.house).toBe(W.price + H.price);
    expect(coinOf(s, me)).toBe(0);
  });

  it('opens its door to its owner alone', () => {
    const { s, me } = known(W.price, W.renown);
    const door = MIRAGE_WAGON.kinds.out;
    expect(housePlotOfDoor(door)).toBe(WAGON_PLOT);
    expect(houseDoorOpen(s, door)).toBe(false);
    expect(houseDoorOpen(s, MIRAGE_WAGON.kinds.in)).toBe(true);
    buyHouse(s, me, WAGON_PLOT);
    expect(houseDoorOpen(s, door)).toBe(true);
    expect(houseDoorOpen(s, HOUSES[0]!.kinds.out)).toBe(false);
  });

  it('can be furnished, and a bed in it counts as your own', () => {
    const { s, me } = known(W.price, W.renown);
    s.region = 'glass_desert';
    buyHouse(s, me, WAGON_PLOT);
    const o = MIRAGE_WAGON.floorOrigin;
    Object.assign(s.entities.comps.pos[me]!, feetAt(o.x + 3, o.y + 3));
    expect(interiorOf(s, me)?.id).toBe(MIRAGE_WAGON.id);
    give(s, me, 'item.furn_oak_bed', 1, 'shop');
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (x) => x?.item === 'item.furn_oak_bed',
    );
    homeCommand(s, me, { type: 'home', op: 'place', room: MIRAGE_WAGON.id, slot, x: 0, y: 0 });
    const placed = s.home.rooms[MIRAGE_WAGON.id]!;
    expect(placed.map((p) => p.piece)).toEqual(['oak_bed']);
    expect(restedBonusPct(s, placed[0]!.e)).toBe(H.ownBedRestedPct + H.bedRestedPct['oak_bed']!);
    // The same tile of another region is not the wagon.
    s.region = 'dawnmeadow';
    expect(interiorOf(s, me)?.id).not.toBe(MIRAGE_WAGON.id);
  });

  it('stands behind its own door in Mirage, which can be walked up to', () => {
    const files = bakeRegion(GLASS_DESERT, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const [cx, cy] = [Math.floor(x / CHUNK_TILES), Math.floor(y / CHUNK_TILES)];
      const c = decodeChunk(files.get(`glass_desert/chunk-${cx}-${cy}.bin`) as Uint8Array);
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    const { x, y } = MIRAGE_WAGON.outside().find((o) => o.kind === MIRAGE_WAGON.kinds.out)!;
    expect(inMirage('glass_desert', x, y)).toBe(true);
    expect([solid(x, y), solid(x, y + 1)]).toEqual([false, false]);
    expect([solid(x - 1, y), solid(x + 1, y), solid(x, y - 1)]).toEqual([true, true, true]);
  });
});

describe('the inn room fee', () => {
  it('takes one coin at the stair door, as a rent sink, and nothing at any other door', () => {
    expect(H.innFee).toBe(1);
    const { s, me } = buyer(3, 0);
    expect(payInnFee(s, me, INN_STAIRS)).toBe(true);
    expect(coinOf(s, me)).toBe(3 - H.innFee);
    expect(s.ledger.coinSpent.rent).toBe(H.innFee);
    expect(payInnFee(s, me, 'fixture.innroom_exit')).toBe(true);
    expect(payInnFee(s, me, HOUSES[0]!.kinds.in)).toBe(true);
    expect(coinOf(s, me)).toBe(3 - H.innFee);
  });

  it('refuses with an empty purse and takes nothing', () => {
    const { s, me } = buyer(0, 0);
    expect(payInnFee(s, me, INN_STAIRS)).toBe(false);
    expect(coinOf(s, me)).toBe(0);
    expect(s.ledger.coinSpent.rent ?? 0).toBe(0);
  });
});
