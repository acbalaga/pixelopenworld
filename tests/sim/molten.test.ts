import { describe, expect, it } from 'vitest';
import { MINES_BALANCE } from '../../src/content/balance/mines';
import type { RoomDef } from '../../src/content/world/fixtures';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { heatShare } from '../../src/sim/heat';
import { getComp } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { moltenSystem } from '../../src/sim/systems/molten';
import { poolsSystem } from '../../src/sim/systems/pools';
import { feetTile } from '../../src/sim/tide';
import '../support/content';

/**
 * Heat rooms and molten flows (POW-M8-08 part B2a): a hot room drains Stamina, less for each piece
 * of heat cloth; a flow blocks, crusts over for its time under Tide or its valve, melts again, and
 * moves and burns a unit left on it without killing it.
 */

const M = MINES_BALANCE.molten;
const H = MINES_BALANCE.heat;

interface Rig {
  s: SimState;
  me: number;
  flow: number;
}

/** A flow at tile (20, 20) and the avatar `far` tiles west of it. */
function rig(kind = 'fixture.molten', far = 3): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(20 - far, 20);
  const me = createAvatar(s, f.x, f.y);
  const flow = spawnFixture(s, kind, 20, 20);
  s.events.list.length = 0;
  return { s, me, flow };
}

const crusted = (r: Rig): boolean => getComp(r.s.entities, r.flow, 'fixture')!.open === true;
const solid = (r: Rig): boolean => getComp(r.s.entities, r.flow, 'body')!.solid;
const hp = (r: Rig, id: number): number => getComp(r.s.entities, id, 'pools')!.hp;
function tick(r: Rig, n = 1): void {
  for (let i = 0; i < n; i++) {
    r.s.worldTick++;
    r.s.tick++;
    moltenSystem(r.s);
    r.s.events.list.length = 0;
  }
}
function place(r: Rig, id: number, tx: number, ty: number): void {
  const f = feetAt(tx, ty);
  const p = getComp(r.s.entities, id, 'pos')!;
  p.x = f.x;
  p.y = f.y;
}

describe('a molten flow', () => {
  it('blocks the way while it runs', () => {
    const r = rig();
    tick(r);
    expect(crusted(r)).toBe(false);
    expect(solid(r)).toBe(true);
  });

  it('crusts over under a Tide technique cast near it, for its time, then melts again', () => {
    const r = rig('fixture.molten', 2);
    emit(r.s.events, { type: 'techniqueUsed', who: r.me, technique: 'technique.tide_splash' });
    moltenSystem(r.s);
    r.s.events.list.length = 0;
    expect(crusted(r)).toBe(true);
    expect(solid(r)).toBe(false);
    tick(r, M.crustTicks - 2);
    expect(crusted(r)).toBe(true);
    tick(r, 3);
    expect(crusted(r)).toBe(false);
    expect(solid(r)).toBe(true);
  });

  it('is not crusted by a Tide cast out of reach, or by any other technique', () => {
    const far = rig('fixture.molten', 8);
    emit(far.s.events, { type: 'techniqueUsed', who: far.me, technique: 'technique.tide_splash' });
    moltenSystem(far.s);
    expect(crusted(far)).toBe(false);
    const other = rig('fixture.molten', 2);
    emit(other.s.events, {
      type: 'techniqueUsed',
      who: other.me,
      technique: 'technique.ember_flame_ring',
    });
    moltenSystem(other.s);
    expect(crusted(other)).toBe(false);
  });

  it('crusts when its valve is turned, and the valve springs back to be used again', () => {
    const r = rig('fixture.molten_valved');
    const valve = spawnFixture(r.s, 'fixture.steam_valve', 15, 18);
    getComp(r.s.entities, valve, 'fixture')!.open = true;
    tick(r);
    expect(crusted(r)).toBe(true);
    expect(getComp(r.s.entities, valve, 'fixture')!.open).toBe(false);
    // A plain flow does not answer to a valve.
    const plain = rig();
    const v2 = spawnFixture(plain.s, 'fixture.steam_valve', 15, 18);
    getComp(plain.s.entities, v2, 'fixture')!.open = true;
    tick(plain);
    expect(crusted(plain)).toBe(false);
  });

  it('moves a unit left on the crust when it melts, and burns it, never below 1 Health', () => {
    const r = rig('fixture.molten', 2);
    emit(r.s.events, { type: 'techniqueUsed', who: r.me, technique: 'technique.tide_splash' });
    moltenSystem(r.s);
    r.s.events.list.length = 0;
    place(r, r.me, 20, 20);
    getComp(r.s.entities, r.me, 'pools')!.hp = 10;
    tick(r, M.crustTicks + 1);
    expect(crusted(r)).toBe(false);
    const t = feetTile(getComp(r.s.entities, r.me, 'pos')!);
    expect(t).not.toEqual({ x: 20, y: 20 });
    expect(Math.max(Math.abs(t.x - 20), Math.abs(t.y - 20))).toBe(1);
    expect(hp(r, r.me)).toBe(1);
  });

  it('does not burn a unit again at the edge in the tick its crust melts', () => {
    const r = rig('fixture.molten', 2);
    // Only the four sides are open ground: the throw lands 16 px from the flow, inside its edge.
    r.s.world = {
      solidAt: (x: number, y: number) => (Math.abs(x - 20) === 1 && Math.abs(y - 20) === 1 ? 1 : 0),
    };
    emit(r.s.events, { type: 'techniqueUsed', who: r.me, technique: 'technique.tide_splash' });
    moltenSystem(r.s);
    r.s.events.list.length = 0;
    place(r, r.me, 20, 20);
    getComp(r.s.entities, r.me, 'pools')!.hp = 25;
    // The melt falls on an edge-burn beat (the crust's time is a whole number of beats).
    expect(M.crustTicks % M.burnEvery).toBe(0);
    tick(r, M.crustTicks);
    expect(crusted(r)).toBe(false);
    expect(hp(r, r.me)).toBe(1);
  });

  it('burns the avatar at its edge, and not a creature of the forge', () => {
    const r = rig('fixture.molten', 1);
    const before = hp(r, r.me);
    const c = spawnCreature(r.s, 'creature.ember_sprite', 21 * 16 + 8, 20 * 16 + 14);
    const cBefore = hp(r, c);
    tick(r, M.burnEvery);
    expect(hp(r, r.me)).toBe(before - M.burn);
    expect(hp(r, c)).toBe(cBefore);
    // Far from it, nothing.
    const far = rig('fixture.molten', 4);
    const fBefore = hp(far, far.me);
    tick(far, M.burnEvery);
    expect(hp(far, far.me)).toBe(fBefore);
  });
});

describe('a hot room', () => {
  const HOT: RoomDef[] = [{ id: 'forge', x0: 0, y0: 0, x1: 40, y1: 40, hot: true }];
  const COOL: RoomDef[] = [{ id: 'hall', x0: 0, y0: 0, x1: 40, y1: 40 }];
  const wear = (r: Rig, slot: 'head' | 'body' | 'legs', item: string): void => {
    r.s.entities.comps.inventory[r.me]!.equipment[slot] = { item, qty: 1 } as never;
  };
  const sta = (r: Rig): number => getComp(r.s.entities, r.me, 'pools')!.sta;
  /** Runs the pools system for one heat beat. */
  function beat(r: Rig, rooms: RoomDef[]): void {
    for (let i = 0; i < H.everyTicks; i++) {
      r.s.tick++;
      poolsSystem(r.s, rooms);
    }
  }

  it('drains Stamina on its beat, and never touches Health', () => {
    const r = rig();
    const before = sta(r);
    const hpBefore = hp(r, r.me);
    beat(r, HOT);
    expect(sta(r)).toBe(before - H.drain);
    expect(hp(r, r.me)).toBe(hpBefore);
  });

  it('gives no Stamina back, and never drains below zero', () => {
    const r = rig();
    getComp(r.s.entities, r.me, 'pools')!.sta = 5;
    getComp(r.s.entities, r.me, 'pools')!.lastSpend = -1000;
    beat(r, HOT);
    expect(sta(r)).toBe(0);
    beat(r, COOL);
    expect(sta(r)).toBeGreaterThan(0);
  });

  it('drains a third less for each piece of heat cloth, and not at all in the full set', () => {
    const r = rig();
    expect(heatShare(r.s, r.me, HOT)).toBe(1);
    wear(r, 'head', 'item.hood_heat');
    expect(heatShare(r.s, r.me, HOT)).toBeCloseTo(2 / 3);
    const before = sta(r);
    beat(r, HOT);
    expect(sta(r)).toBe(before - Math.round((H.drain * 2) / 3));
    wear(r, 'body', 'item.robe_heat');
    wear(r, 'legs', 'item.skirt_heat');
    expect(heatShare(r.s, r.me, HOT)).toBe(0);
    expect(heatShare(r.s, r.me, COOL)).toBe(0);
  });

  it('is felt only by the avatar', () => {
    const r = rig();
    const c = spawnCreature(r.s, 'creature.ember_sprite', 10 * 16 + 8, 10 * 16 + 14);
    expect(heatShare(r.s, c, HOT)).toBe(0);
    expect(getComp(r.s.entities, c, 'pos')!.x / SUBPX).toBeGreaterThan(0);
  });
});
