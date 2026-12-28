import { describe, expect, it } from 'vitest';
import '../support/content';
import { DESERT } from '../../src/content/balance/desert';
import { TIME } from '../../src/content/balance/time';
import {
  GD_BELL_POST,
  GD_CHAIR,
  GD_FULL_JAR,
  GD_MIRAGE_TRAVELER,
  GD_SECOND_CHAIR,
  GD_SINGULAR_SITES,
} from '../../src/content/pois/glassDesertSingularSites';
import { SINGULARS } from '../../src/content/singulars';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { CAMP_WELL, CAMPS } from '../../src/content/world/camps';
import { FIXTURES } from '../../src/content/world/fixtures';
import { GLASS_DESERT_MIRAGES } from '../../src/content/world/regions/glass_desert/mirages';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { sandstormStart } from '../../src/content/world/weather';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { isPresent } from '../../src/sim/fixturePresent';
import { addItem, countItem } from '../../src/sim/items';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { desertSystem } from '../../src/sim/systems/desert';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { DAY_TICKS } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** The Glass Desert's hidden quests (POW-M9-07 part B, regions/07 section 11). */
function game(x = 250, y = 90): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'glass_desert';
  s.world = { solidAt: () => 0 };
  s.weatherOverride = 'clear';
  const f = feetAt(x, y);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const send = (s: SimState, ...evs: SimEvent[]): void => {
  for (const e of evs) {
    clearEvents(s.events);
    s.tick++;
    emit(s.events, e);
    singularsSystem(s);
  }
};
const used = (s: SimState, me: number, id: number, kind: string): void =>
  send(s, { type: 'fixtureUsed', id, who: me, kind });
const bagOf = (s: SimState, me: number) => s.entities.comps.inventory[me]!;
const go = (s: SimState, me: number, x: number, y: number): void =>
  void Object.assign(s.entities.comps.pos[me]!, feetAt(x, y));
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Glass Desert hidden quests', () => {
  it('are four, each with its text, and none says how it starts', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'glass_desert');
    // With those that end in a shape (POW-M10-09, tests/sim/forms).
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.empty_chair',
      'singular.lone_lamp',
      'singular.thirsty_mirage',
      'singular.three_wells',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
  });

  it('The Empty Chair: three dusks alone, and then not', () => {
    const { s, me } = game();
    const id = 'singular.empty_chair';
    const chair = spawnFixture(s, GD_CHAIR, 250, 91);
    const second = spawnFixture(s, GD_SECOND_CHAIR, 248, 91);
    const company = (): boolean => isPresent(s, me, FIXTURES[GD_SECOND_CHAIR]!);
    s.worldTick = tickOf(1, 'day');
    used(s, me, chair, GD_CHAIR);
    for (const day of [1, 1, 2]) {
      s.worldTick = tickOf(day, 'dusk');
      used(s, me, chair, GD_CHAIR);
    }
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    expect(company()).toBe(false);
    s.worldTick = tickOf(5, 'dusk');
    used(s, me, chair, GD_CHAIR);
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    expect(company()).toBe(true);
    s.worldTick = tickOf(6, 'dusk');
    used(s, me, second, GD_SECOND_CHAIR);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.paper_parasol')).toBe(1);
    expect(DESERT.sun.worn['item.paper_parasol']).toBeGreaterThan(0);
  });

  it('The Thirsty Mirage: a bowl on three clear days, and a jar comes back', () => {
    const { s, me } = game();
    const id = 'singular.thirsty_mirage';
    spawnFixture(s, GD_MIRAGE_TRAVELER, 250, 84);
    const jar = spawnFixture(s, GD_FULL_JAR, 250, 85);
    const there = (): boolean => isPresent(s, me, FIXTURES[GD_FULL_JAR]!);
    const drop = (): void => {
      expect(countItem(bagOf(s, me), 'item.water_bowl')).toBe(0);
      send(s, { type: 'itemDropped', who: me, item: 'item.water_bowl', qty: 1 } as SimEvent);
    };
    s.worldTick = tickOf(1, 'night');
    drop();
    for (const day of [2, 2, 3]) {
      s.worldTick = tickOf(day, 'day');
      drop();
    }
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    expect(there()).toBe(false);
    s.worldTick = tickOf(4, 'day');
    drop();
    expect(progress(s, me, id)).toMatchObject({ step: 0 });
    expect(there()).toBe(true);
    used(s, me, jar, GD_FULL_JAR);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(there(), 'one jar is enough').toBe(false);
    expect(countItem(bagOf(s, me), 'item.mirage_bead')).toBe(1);
  });

  it('The Three Wells: a night at each, in any order, and never the same one twice', () => {
    const { s, me } = game();
    const id = 'singular.three_wells';
    for (const c of CAMPS) spawnFixture(s, 'fixture.gd_well', c.x + CAMP_WELL.x, c.y + CAMP_WELL.y);
    const bell = spawnFixture(s, GD_BELL_POST, 20, 20);
    const sleepAt = (k: number): void => {
      const c = CAMPS[k]!;
      go(s, me, c.x + CAMP_WELL.x + 3, c.y + CAMP_WELL.y + 3);
      send(s, { type: 'sleptOutdoors', who: me, wake: null });
    };
    sleepAt(2);
    sleepAt(0);
    sleepAt(2);
    go(s, me, 300, 300);
    send(s, { type: 'sleptOutdoors', who: me, wake: null });
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    sleepAt(1);
    expect(progress(s, me, id)).toMatchObject({ step: 0 });
    used(s, me, bell, GD_BELL_POST);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.camel_bell')).toBe(1);
  });

  it('the camel bell rings some hours before a sandstorm, and only from the bag', () => {
    const { s, me } = game();
    delete s.weatherOverride;
    let day = 0;
    let start: number | null = null;
    while (start === null && day < 60) start = sandstormStart('glass_desert', s.seed, ++day);
    expect(start).not.toBeNull();
    const at =
      day * DAY_TICKS +
      (start! - DESERT.storm.charmMinutes - TIME.startMinute) * TIME.ticksPerMinute;
    const rings = (): number => {
      let n = 0;
      for (let t = at - 2; t <= at + 2; t++) {
        clearEvents(s.events);
        s.worldTick = t;
        s.tick = t;
        desertSystem(s);
        n += s.events.list.filter((e) => e.type === 'charmBell').length;
      }
      return n;
    };
    expect(rings()).toBe(0);
    addItem(bagOf(s, me), 'item.camel_bell', 1);
    expect(rings()).toBe(1);
  });

  it('stand on open ground, the jars where the wanderers stood and a bell at each well', () => {
    const files = bakeRegion(GLASS_DESERT, STAMPS);
    for (const v of GD_SINGULAR_SITES) {
      const c = decodeChunk(
        files.get(
          `glass_desert/chunk-${Math.floor(v.x / CHUNK_TILES)}-${Math.floor(v.y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      expect
        .soft(c.collision[(v.y % CHUNK_TILES) * CHUNK_TILES + (v.x % CHUNK_TILES)], v.kind)
        .toBe(0);
    }
    const travelers = GLASS_DESERT_MIRAGES.filter((m) => m.kind === GD_MIRAGE_TRAVELER);
    expect(travelers.length).toBeGreaterThan(3);
    for (const t of travelers)
      expect(
        GD_SINGULAR_SITES.some(
          (v) => v.kind === GD_FULL_JAR && Math.hypot(v.x - t.x, v.y - t.y) < 3,
        ),
        `${t.x}, ${t.y}`,
      ).toBe(true);
    expect(GD_SINGULAR_SITES.filter((v) => v.kind === GD_BELL_POST)).toHaveLength(CAMPS.length);
  });
});
