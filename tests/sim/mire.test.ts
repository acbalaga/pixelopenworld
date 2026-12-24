import { describe, expect, it } from 'vitest';
import { MIRE } from '../../src/content/balance/mire';
import { MOVEMENT } from '../../src/content/balance/movement';
import { TIME } from '../../src/content/balance/time';
import { DIVES, diveKind } from '../../src/content/world/dives';
import { Terrain } from '../../src/content/world/tileset';
import { applyAvatarCommand, createAvatar, feetAt } from '../../src/sim/avatar';
import { dealDamage } from '../../src/sim/combat/fighter';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { diveTicks, isDiving } from '../../src/sim/dive';
import { give } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import { badWaterAt, inWater, lowGroundUnder, rippling, wadePct } from '../../src/sim/mireWater';
import { hasStatus } from '../../src/sim/mods';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { aiSystem } from '../../src/sim/systems/ai';
import { diveSystem } from '../../src/sim/systems/dive';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { mireSystem } from '../../src/sim/systems/mire';
import { movementSystem } from '../../src/sim/systems/movement';
import { minuteOfDay } from '../../src/sim/time';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';

/** Row 10: peat at x 0 to 3, wading at 4 to 11, a bad pool at 12 to 15, low ground at 16 to 19, peat. */
function bog(tx = 1): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'sunken_mire');
  s.region = 'sunken_mire';
  const w = new TileWorld();
  const c = createChunk(0, 0);
  c.collision.fill(Solid.Full);
  for (let x = 0; x < 32; x++) {
    c.collision[10 * 32 + x] = Solid.None;
    c.ground[10 * 32 + x] =
      x < 4 || x > 19
        ? Terrain.Peat
        : x < 12
          ? Terrain.Wade
          : x < 16
            ? Terrain.Murk
            : Terrain.LowBog;
  }
  w.set(c);
  s.world = w;
  const f = feetAt(tx, 10);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const foeAt = (s: SimState, kind: string, tx: number): number =>
  spawnCreature(s, `creature.${kind}`, tx * 16 + 8, 10 * 16 + 14);
const place = (s: SimState, me: number, tx: number): void => {
  Object.assign(s.entities.comps.pos[me]!, feetAt(tx, 10));
};
/** A world tick at a minute of the day. */
const at = (minute: number): number => {
  let t = 0;
  while (minuteOfDay(t) !== minute) t += TIME.ticksPerMinute / 2;
  return t;
};
const hold = (s: SimState, me: number, item: string): number => {
  give(s, me, item, 1, 'start');
  return getComp(s.entities, me, 'inventory')!.slots.findIndex((x) => x?.item === item);
};
const step = (s: SimState): void => {
  clearEvents(s.events);
  s.tick++;
  movementSystem(s);
  mireSystem(s);
};

describe('wading (POW-M9-02)', () => {
  it('slows a walk, refuses a sprint, and leaves dry ground alone', () => {
    const far = (from: number): number => {
      const { s, me } = bog(from);
      applyAvatarCommand(s, me, { type: 'move', dir: 2, full: true });
      const x0 = s.entities.comps.pos[me]!.x;
      for (let i = 0; i < 10; i++) step(s);
      return s.entities.comps.pos[me]!.x - x0;
    };
    expect(far(5) / far(22)).toBeCloseTo(MIRE.wade.speedPct / 100, 1);
    const { s, me } = bog(5);
    applyAvatarCommand(s, me, { type: 'move', dir: 2, full: true });
    for (let i = 0; i < MOVEMENT.sprintHoldTicks + 5; i++) step(s);
    expect(getComp(s.entities, me, 'avatar')!.sprinting).toBe(false);
  });

  it('sends ripples only while moving, and creatures in the water notice them from farther', () => {
    const { s, me } = bog(4);
    expect(inWater(s, me)).toBe(true);
    expect(rippling(s, me)).toBe(false);
    s.entities.comps.vel[me] = { x: 300, y: 0 };
    expect(rippling(s, me)).toBe(true);
    // A creature just past its notice range: still water keeps the secret, ripples tell.
    const seen = (moving: boolean, foeTile: number): boolean => {
      const r = bog(4);
      const id = foeAt(r.s, 'mire_hound', foeTile);
      if (moving) r.s.entities.comps.vel[r.me] = { x: 300, y: 0 };
      for (let i = 0; i < 20; i++) {
        r.s.tick++;
        aiSystem(r.s);
        if (getComp(r.s.entities, id, 'ai')!.target !== null) return true;
      }
      return false;
    };
    expect(seen(false, 11)).toBe(false);
    expect(seen(true, 11)).toBe(true);
  });
});

describe('bad water (POW-M9-02)', () => {
  it('stands in its pools always and over low ground only after dark, creeping in', () => {
    const { s } = bog();
    s.worldTick = at(20);
    expect(badWaterAt(s, 13, 10)).toBe(true);
    expect(badWaterAt(s, 17, 10)).toBe(false);
    s.worldTick = at(42);
    expect(badWaterAt(s, 17, 10)).toBe(true);
    // Halfway through dusk some of the low ground is under and some is not.
    let under = 0;
    for (let x = 0; x < 200; x++) if (lowGroundUnder(at(36), x, 3)) under++;
    expect(under).toBeGreaterThan(60);
    expect(under).toBeLessThan(140);
  });

  it('poisons whoever stands in it, and not in waxed waders or on an antidote', () => {
    const run = (prep: (s: SimState, me: number) => void): { hp: number; sick: boolean } => {
      const { s, me } = bog(13);
      s.tick = 1;
      prep(s, me);
      const pools = getComp(s.entities, me, 'pools')!;
      const before = pools.hp;
      for (let i = 0; i < 90; i++) step(s);
      return { hp: before - pools.hp, sick: hasStatus(s, me, 'poisoned') };
    };
    expect(run(() => {})).toMatchObject({ sick: true });
    expect(run(() => {}).hp).toBeGreaterThan(0);
    const waders = run((s, me) => {
      getComp(s.entities, me, 'inventory')!.equipment.legs = {
        item: 'item.waders_waxed',
        qty: 1,
        quality: 0,
      } as never;
    });
    expect(waders).toEqual({ hp: 0, sick: false });
    const antidote = run((s, me) => {
      const slot = hold(s, me, 'item.antidote');
      applyAvatarCommand(s, me, { type: 'use', slot });
    });
    expect(antidote).toEqual({ hp: 0, sick: false });
  });

  it('is cleared for a day by a cleanser, which is kept with no bad water near, and saved', () => {
    const { s, me } = bog(1);
    const slot = hold(s, me, 'item.pool_cleanser');
    applyAvatarCommand(s, me, { type: 'use', slot });
    expect(getComp(s.entities, me, 'inventory')!.slots[slot]?.qty).toBe(1);
    place(s, me, 11);
    applyAvatarCommand(s, me, { type: 'use', slot });
    expect(getComp(s.entities, me, 'inventory')!.slots[slot]).toBeNull();
    expect(badWaterAt(s, 13, 10)).toBe(false);
    const back = deserializeState(serializeState(s));
    expect(back.mire).toEqual(s.mire);
    s.worldTick += MIRE.bad.clearMinutes * TIME.ticksPerMinute + 1;
    expect(badWaterAt(s, 13, 10)).toBe(true);
  });
});

describe('stilts (POW-M9-02)', () => {
  it('walk above the water at full speed, keep the hands busy, and end at a blow', () => {
    const { s, me } = bog(13);
    const slot = hold(s, me, 'item.stilts');
    applyAvatarCommand(s, me, { type: 'use', slot });
    expect(s.stilts).toBe(me);
    expect(wadePct(s, me)).toBe(100);
    s.entities.comps.vel[me] = { x: 300, y: 0 };
    expect(rippling(s, me)).toBe(false);
    for (let i = 0; i < 60; i++) step(s);
    expect(hasStatus(s, me, 'poisoned')).toBe(false);
    applyAvatarCommand(s, me, { type: 'attack', heavy: false } as never);
    applyAvatarCommand(s, me, { type: 'dodge' } as never);
    expect(getComp(s.entities, me, 'fighter')!.state).toBe('idle');
    // Not used up, and a load finds them on foot.
    expect(getComp(s.entities, me, 'inventory')!.slots[slot]?.item).toBe('item.stilts');
    expect(deserializeState(serializeState(s)).stilts).toBeUndefined();
    const foe = foeAt(s, 'mire_hound', 14);
    dealDamage(s, me, {
      src: foe,
      power: 5,
      mult: 100,
      rank: 0,
      element: null,
      heavy: false,
      knock: 0,
      stagger: 0,
      from: { x: 0, y: 0 },
      tag: 'claw',
    } as never);
    expect(s.stilts).toBeUndefined();
  });
});

describe('diving (POW-M9-02)', () => {
  const dive = (sta: number): { s: SimState; me: number; ticks: number } => {
    const { s, me } = bog(22);
    const d = DIVES.find((x) => x.id === 'bell')!;
    spawnFixture(s, diveKind('bell', 'a'), 23, 10);
    s.entities.comps.avatar[me]!.facing = 2;
    const pools = getComp(s.entities, me, 'pools')!;
    pools.sta = Math.round((pools.staMax * sta) / 100);
    applyAvatarCommand(s, me, { type: 'interact' });
    expect(isDiving(s, me)).toBe(true);
    const tiles = Math.round(Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y));
    let ticks = 0;
    while (s.dive && ticks < 2000) {
      clearEvents(s.events);
      s.tick++;
      ticks++;
      diveSystem(s);
    }
    expect(diveTicks(tiles, 0)).toBeGreaterThan(30);
    return { s, me, ticks };
  };

  it('comes up at the other hole on a full bar', () => {
    const { s, me } = dive(100);
    const d = DIVES.find((x) => x.id === 'bell')!;
    const p = getComp(s.entities, me, 'pos')!;
    expect([Math.floor(p.x / 4096), Math.floor(p.y / 4096)]).toEqual([d.b.x, d.b.y]);
    expect(getComp(s.entities, me, 'pools')!.sta).toBeGreaterThan(0);
  });

  it('comes back up where it began, unhurt, when the breath runs out', () => {
    const { s, me } = dive(5);
    const p = getComp(s.entities, me, 'pos')!;
    expect(Math.floor(p.x / 4096)).toBe(22);
    const pools = getComp(s.entities, me, 'pools')!;
    expect(pools.hp).toBe(pools.hpMax);
    expect(pools.sta).toBe(0);
  });

  it('ends where the diver is when something else carries them off', () => {
    const { s, me } = bog(22);
    spawnFixture(s, diveKind('bell', 'a'), 23, 10);
    s.entities.comps.avatar[me]!.facing = 2;
    applyAvatarCommand(s, me, { type: 'interact' });
    expect(isDiving(s, me)).toBe(true);
    const p = getComp(s.entities, me, 'pos')!;
    p.x = 60 * 4096;
    p.y = 60 * 4096;
    for (let i = 0; i < 200; i++) diveSystem(s);
    expect(s.dive).toBeUndefined();
    expect([p.x, p.y]).toEqual([60 * 4096, 60 * 4096]);
  });
});
