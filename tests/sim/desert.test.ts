import { describe, expect, it } from 'vitest';
import { DESERT } from '../../src/content/balance/desert';
import { FROST } from '../../src/content/balance/frost';
import { FISHING as F } from '../../src/content/balance/fishing';
import { TIME } from '../../src/content/balance/time';
import {
  CAMP_RING,
  CAMPS,
  campGate,
  campOn,
  inMirage,
  MIRAGE_AT,
  onLand,
} from '../../src/content/world/camps';
import { SAND_HATCHES } from '../../src/content/world/desertFixtures';
import { FIXTURES } from '../../src/content/world/fixtures';
import { shadowAt, sunPct } from '../../src/content/world/shade';
import { Terrain, tilesetId } from '../../src/content/world/tileset';
import { sandSet, sandstormStart } from '../../src/content/world/weather';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import {
  desertExposure,
  drinkSkin,
  dunePct,
  glassPct,
  isHot,
  useWell,
  wayShut,
} from '../../src/sim/desert';
import { isPresent } from '../../src/sim/fixturePresent';
import { equip, give } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { clearEvents } from '../../src/sim/kernel/events';
import {
  createDemoState,
  deserializeState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { coldSystem } from '../../src/sim/systems/cold';
import { desertSystem } from '../../src/sim/systems/desert';
import { travelCost } from '../../src/sim/systems/waystones';
import { currentWeather, dayIndex, minuteOfDay } from '../../src/sim/time';
import { Solid } from '../../src/sim/world/chunk';

/** The Glass Desert's rules (POW-M9-06, regions/07): sun, shade, storms, sand and the moving city. */
const S = DESERT.sun;
/** Dunes, the red canyons and the glass, by tile. */
const DUNES = { x: 200, y: 300 };
const CANYONS = { x: 144, y: 64 };
const GLASS = { x: 326, y: 110 };

const at = (minute: number): number => {
  let t = 0;
  while (minuteOfDay(t) !== minute) t += TIME.ticksPerMinute / 2;
  return t;
};
const NOON = at(19);
const NIGHT = at(42);
const DAY_TICKS = 48 * TIME.ticksPerMinute;

function rig(
  spot = DUNES,
  ground: (x: number, y: number) => number = () => Terrain.Sand,
  objects: (x: number, y: number) => number = () => 0,
): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  s.region = 'glass_desert';
  s.world = {
    solidAt: () => Solid.None,
    terrainAt: (x: number, y: number) => ground(x, y),
    objectAt: (x: number, y: number) => objects(x, y),
  };
  s.weatherOverride = 'clear';
  s.worldTick = NOON;
  const f = feetAt(spot.x, spot.y);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const step = (s: SimState, n = 1): string[] => {
  const seen: string[] = [];
  for (let i = 0; i < n; i++) {
    clearEvents(s.events);
    s.tick++;
    desertSystem(s);
    coldSystem(s);
    for (const e of s.events.list) seen.push('step' in e ? `${e.type}.${e.step}` : e.type);
  }
  return seen;
};

describe('the sun', () => {
  it('fills the gauge by the ground and the hour, and the sky can help or hurt', () => {
    const by = (spot: { x: number; y: number }, change?: (s: SimState) => void): number => {
      const { s, me } = rig(spot);
      change?.(s);
      return desertExposure(s, me);
    };
    expect(sunPct(19)).toBe(100);
    expect(by(DUNES)).toBe(S.exposure.a);
    expect(by(CANYONS)).toBe(S.exposure.b);
    expect(by(GLASS)).toBe(S.exposure.c);
    expect(by(DUNES, (s) => (s.weatherOverride = 'heat'))).toBeGreaterThan(S.exposure.a);
    expect(by(DUNES, (s) => (s.weatherOverride = 'fog'))).toBeLessThan(S.exposure.a);
    expect(by(DUNES, (s) => (s.worldTick = at(5)))).toBeLessThan(S.exposure.a);
    // After dark it is the cold instead, and the gauge says which.
    expect(by(DUNES, (s) => (s.worldTick = NIGHT))).toBe(S.night.a);
    expect(isHot(rig().s)).toBe(true);
    const night = rig();
    night.s.worldTick = NIGHT;
    expect(isHot(night.s)).toBe(false);
  });

  it('gives no trouble in the city, and none in shade', () => {
    const city = rig({ x: MIRAGE_AT.x + 40, y: MIRAGE_AT.y + 40 });
    expect(desertExposure(city.s, city.me)).toBe(0);
    // A tall rock one tile to the south at noon.
    const rock = tilesetId('tile.red_cliff');
    const p = rig(DUNES, undefined, (x, y) => (x === DUNES.x && y === DUNES.y + 1 ? rock : 0));
    expect(desertExposure(p.s, p.me)).toBe(0);
    p.s.frost.cold = 300;
    step(p.s, 60);
    expect(p.s.frost.cold).toBeLessThan(300);
  });

  it('is slow enough to walk from shade to shade, and full it drains Health without a quick death', () => {
    const { s, me } = rig();
    const seen: string[] = [];
    let n = 0;
    while (s.frost.cold < FROST.cold.full) {
      seen.push(...step(s));
      n++;
    }
    expect(n / 30).toBeGreaterThan(60);
    expect(seen).toContain('cold.half');
    expect(seen).toContain('cold.full');
    const pools = getComp(s.entities, me, 'pools')!;
    const hp = pools.hp;
    step(s, 600);
    expect(pools.hp).toBeLessThan(hp);
    expect(pools.hp).toBeGreaterThan(hp / 2);
  });

  it('is kept off by a cloak of shade, all of it on the dunes', () => {
    const { s, me } = rig();
    give(s, me, 'item.cloak_shade', 1, 'start');
    const inv = getComp(s.entities, me, 'inventory')!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === 'item.cloak_shade'),
    );
    step(s, 300);
    const cloaked = s.frost.cold;
    const bare = rig();
    step(bare.s, 300);
    expect(cloaked).toBeLessThan(bare.s.frost.cold);
  });
});

describe('water', () => {
  it('a well cools and fills a skin, and the skin gives four drinks', () => {
    const { s, me } = rig();
    s.frost.cold = 900;
    useWell(s, me);
    expect(s.frost.cold).toBe(400);
    expect(s.frost.skin).toBe(0);
    give(s, me, 'item.water_skin', 1, 'start');
    useWell(s, me);
    expect(s.frost.skin).toBe(S.skinDrinks);
    expect(drinkSkin(s, me)).toBe(false);
    for (let i = 0; i < S.skinDrinks; i++) {
      s.frost.cold = 800;
      expect(drinkSkin(s, me)).toBe(true);
    }
    s.frost.cold = 800;
    expect(drinkSkin(s, me)).toBe(false);
    expect(deserializeState(serializeState(s)).frost.skin).toBe(0);
  });
});

describe('shade', () => {
  it('falls west in the morning, east in the evening, always north, and not at all at night', () => {
    expect(shadowAt(6)!.x).toBeLessThan(0);
    expect(shadowAt(32)!.x).toBeGreaterThan(0);
    for (const m of [6, 19, 32]) expect(shadowAt(m)!.y).toBeLessThan(0);
    expect(shadowAt(42)).toBeNull();
  });
});

describe('the city that moves', () => {
  it('stands at each well on its own days, all seven of the week', () => {
    expect(CAMPS.flatMap((c) => c.days).sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (let d = 0; d < 14; d++) expect(campOn(d)).toBe(campOn(d + 7));
  });

  it('is as far to travel to as the well it is at, from the sand and from inside', () => {
    const day = 0;
    const gate = campGate(campOn(day));
    expect(onLand('glass_desert', { x: 40, y: 429 }, day)).toEqual(gate);
    expect(onLand('glass_desert', DUNES, day)).toEqual(DUNES);
    const near = rig({ x: gate.x + 3, y: gate.y + 8 });
    near.s.worldTick = at(19);
    const far = rig(GLASS);
    far.s.worldTick = near.s.worldTick;
    expect(travelCost(near.s, near.me, 'mirage')).toBeLessThan(travelCost(far.s, far.me, 'mirage'));
  });

  it('moves at dawn: a sleeper in its way wakes clear of it, and whoever is inside goes too', () => {
    // The first dawn on which it changes wells.
    let d = 1;
    while (campOn(d) === campOn(d - 1)) d++;
    let dawn = 0;
    while (dayIndex(dawn) < d) dawn += 1;
    const to = campOn(d);
    const { s, me } = rig({ x: to.x + CAMP_RING.x + 4, y: to.y + CAMP_RING.y + 3 });
    s.worldTick = dawn;
    const inside = createAvatar(s, ...(Object.values(feetAt(40, 440)) as [number, number]));
    step(s);
    const y = Math.floor((getComp(s.entities, me, 'pos')!.y / 256 - 1) / 16);
    expect(y).toBeGreaterThanOrEqual(to.y + CAMP_RING.y + CAMP_RING.h);
    const moved = s.events.list.filter((e) => e.type === 'campMoved');
    expect(moved).toContainEqual({ type: 'campMoved', who: me, to: to.id, inside: false });
    expect(moved).toContainEqual({ type: 'campMoved', who: inside, to: to.id, inside: true });
  });

  it('shows its gate and its wagons only at the well it is at', () => {
    const { s, me } = rig();
    for (let d = 0; d < 7; d++) {
      s.worldTick = NOON + d * DAY_TICKS;
      const here = CAMPS.filter((c) => isPresent(s, me, FIXTURES[`fixture.mirage_gate_${c.id}`]!));
      expect(here).toEqual([campOn(dayIndex(s.worldTick))]);
    }
  });
});

describe('sandstorms', () => {
  it('come on some days, always warned of, and lean on whoever is out in them', () => {
    const days = Array.from({ length: 200 }, (_, d) => sandstormStart('glass_desert', 7, d));
    const n = days.filter((x) => x !== null).length;
    expect(n).toBeGreaterThan(20);
    expect(n).toBeLessThan(120);
    const d = days.findIndex((x) => x !== null);
    const { s, me } = rig();
    delete s.weatherOverride;
    const start = days[d]!;
    let t = 0;
    while (dayIndex(t) < d || minuteOfDay(t) < start - DESERT.storm.warnMinutes) t++;
    s.worldTick = t;
    expect(step(s)).toContain('stormWarning');
    s.worldTick = t + DESERT.storm.warnMinutes * TIME.ticksPerMinute + 30;
    expect(currentWeather(s)).toBe('sandstorm');
    const x = getComp(s.entities, me, 'pos')!.x;
    step(s, 60);
    expect(getComp(s.entities, me, 'pos')!.x).toBeLessThan(x);
  });

  it('change which hatches the sand has left bare, and every hatch has its turn', () => {
    const seen = new Set<number>();
    for (let d = 0; d < 60; d++) seen.add(sandSet('glass_desert', 7, d, 47));
    expect([...seen].sort()).toEqual([0, 1, 2]);
    const { s, me } = rig();
    for (const h of SAND_HATCHES)
      expect(isPresent(s, me, FIXTURES[`fixture.gd_hatch_${h.id}`]!), h.id).toBe(
        h.sand === sandSet('glass_desert', s.seed, dayIndex(s.worldTick), minuteOfDay(s.worldTick)),
      );
  });
});

describe('sand and glass', () => {
  it('soft sand slows boots and not a camel, and glass carries a run', () => {
    const { s, me } = rig(DUNES, () => Terrain.Dune);
    expect(dunePct(s, me)).toBe(DESERT.duneWalk);
    s.taming.owned.push({ id: 1, kind: 'creature.saltback_camel' } as never);
    s.taming.active = 1;
    s.taming.mounted = true;
    expect(dunePct(s, me)).toBe(100);
    const g = rig(GLASS, () => Terrain.Glass);
    expect(glassPct(g.s, g.me)).toBe(100);
    getComp(g.s.entities, g.me, 'avatar')!.sprinting = true;
    expect(glassPct(g.s, g.me)).toBe(DESERT.glassNotice);
  });

  it('the ford asks for an ox, Taming and a dry day, and the glide for Gale and a wind', () => {
    const { s, me } = rig();
    expect(wayShut(s, me, 'ford')).toBe('ox');
    s.taming.owned.push({ id: 1, kind: 'creature.fen_ox' } as never);
    s.taming.active = 1;
    s.taming.mounted = true;
    expect(wayShut(s, me, 'ford')).toBe('taming');
    getComp(s.entities, me, 'skills')!.points['skill.taming'] = 50;
    expect(wayShut(s, me, 'ford')).toBeNull();
    s.weatherOverride = 'rain';
    expect(wayShut(s, me, 'ford')).toBe('wet');
    expect(wayShut(s, me, 'glide')).toBe('gale');
    getComp(s.entities, me, 'skills')!.points['skill.gale'] = 50;
    expect(wayShut(s, me, 'glide')).toBe('still');
    s.weatherOverride = 'snow';
    expect(wayShut(s, me, 'glide')).toBeNull();
  });
});

describe('mirages', () => {
  it('are nothing to touch, and only there by day', () => {
    const inside = inMirage('glass_desert', 40, 440);
    expect(inside).toBe(true);
    for (const k of ['well', 'chest', 'traveler', 'palms']) {
      const def = FIXTURES[`fixture.gd_mirage_${k}`]!;
      expect(def.type).toBe('decor');
      expect(def.size).toBe(0);
      const { s, me } = rig();
      expect(isPresent(s, me, def)).toBe(true);
      s.worldTick = NIGHT;
      expect(isPresent(s, me, def)).toBe(false);
    }
  });
});

it('Grandmother Carp asks for a hand like no other', () => {
  expect(F.grandmother.skill).toBeGreaterThan(F.winterKing.skill);
});
