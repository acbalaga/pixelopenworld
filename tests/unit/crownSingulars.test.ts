import { describe, expect, it } from 'vitest';
import '../support/content';
import { CROWN as B } from '../../src/content/balance/crown';
import { TIME } from '../../src/content/balance/time';
import {
  CR_BALL_CHAIR,
  CR_DANCING_SHOES,
  CR_SILENT_BELL,
  CR_SINGULAR_SITES,
} from '../../src/content/pois/crownSingularSites';
import { SINGULARS } from '../../src/content/singulars';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { DRIFT_STONES } from '../../src/content/world/drift';
import { FIXTURES } from '../../src/content/world/fixtures';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { isPresent } from '../../src/sim/fixturePresent';
import { addItem, countItem, equip } from '../../src/sim/items';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { driftOf } from '../../src/sim/stones';
import { fallSystem } from '../../src/sim/systems/stones';
import { DAY_TICKS } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** The Crown's hidden quests (POW-M9-08, regions/08 section 11). */
function game(x = 191, y = 140): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'crown';
  s.world = { solidAt: () => 0 };
  s.weatherOverride = 'clear';
  const f = feetAt(x, y);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const send = (s: SimState, e: SimEvent): void => {
  clearEvents(s.events);
  s.tick++;
  emit(s.events, e);
  singularsSystem(s);
};
const used = (s: SimState, me: number, id: number, kind: string): void =>
  send(s, { type: 'fixtureUsed', id, who: me, kind });
const bagOf = (s: SimState, me: number) => s.entities.comps.inventory[me]!;
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Crown hidden quests', () => {
  it('are four, each with its text, and none says how it starts', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'crown');
    // With those that end in a shape (POW-M10-09, tests/sim/forms).
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.four_bells',
      'singular.last_dance',
      'singular.small_weather',
      'singular.wrong_hour',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
  });

  it('the last dance: three dusks in a chair, and a pair of shoes', () => {
    const { s, me } = game();
    const id = 'singular.last_dance';
    const chair = spawnFixture(s, CR_BALL_CHAIR, 191, 141);
    const shoes = spawnFixture(s, CR_DANCING_SHOES, 192, 141);
    const there = (): boolean => isPresent(s, me, FIXTURES[CR_DANCING_SHOES]!);
    s.worldTick = tickOf(1, 'day');
    used(s, me, chair, CR_BALL_CHAIR);
    for (const day of [1, 1, 2]) {
      s.worldTick = tickOf(day, 'dusk');
      used(s, me, chair, CR_BALL_CHAIR);
    }
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    expect(there()).toBe(false);
    s.worldTick = tickOf(4, 'dusk');
    used(s, me, chair, CR_BALL_CHAIR);
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    expect(there()).toBe(true);
    used(s, me, shoes, CR_DANCING_SHOES);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(there(), 'one pair').toBe(false);
    expect(countItem(bagOf(s, me), 'item.dancing_shoes')).toBe(1);
  });

  it('small weather: a Cloudling fed on three days, and once more in a storm', () => {
    const { s, me } = game();
    const id = 'singular.small_weather';
    const feed = (kind = 'creature.cloudling'): void =>
      send(s, { type: 'creatureFed', id: 1, who: me, kind, item: 'item.cloudcress' } as SimEvent);
    for (const day of [1, 1, 2]) {
      s.worldTick = tickOf(day, 'day');
      feed();
    }
    s.worldTick = tickOf(3, 'day');
    feed('creature.gilt_pheasant');
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    feed();
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    feed();
    expect(progress(s, me, id)!.done, 'under a clear sky').toBe(false);
    s.weatherOverride = 'storm';
    feed();
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.weather_jar')).toBe(1);
  });

  it('four bells: all of them in one night, and any one at dawn', () => {
    const { s, me } = game();
    const id = 'singular.four_bells';
    const bells = [0, 1, 2, 3].map((i) => spawnFixture(s, CR_SILENT_BELL, 180 + i * 4, 141));
    s.worldTick = tickOf(1, 'night');
    for (const b of bells.slice(0, 3)) used(s, me, b, CR_SILENT_BELL);
    s.worldTick = tickOf(2, 'night');
    used(s, me, bells[3]!, CR_SILENT_BELL);
    expect(progress(s, me, id)?.step ?? -1, 'over two nights').toBe(-1);
    for (const b of bells.slice(0, 3)) used(s, me, b, CR_SILENT_BELL);
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    used(s, me, bells[0]!, CR_SILENT_BELL);
    expect(progress(s, me, id)!.done, 'still night').toBe(false);
    s.worldTick = tickOf(3, 'dawn');
    used(s, me, bells[0]!, CR_SILENT_BELL);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.glass_bell')).toBe(1);
  });

  it('the shoes take half the sting out of a fall', () => {
    const cost = (worn: boolean): number => {
      const { s, me } = game();
      const e = DRIFT_STONES[0]!;
      Object.assign(s.entities.comps.pos[me]!, feetAt(e.a.x + 8, e.a.y + 12));
      if (worn) {
        addItem(bagOf(s, me), 'item.dancing_shoes', 1);
        const slot = bagOf(s, me).slots.findIndex((x) => x?.item === 'item.dancing_shoes');
        equip(s, me, slot);
        expect(Object.values(bagOf(s, me).equipment).map((x) => x?.item)).toContain(
          'item.dancing_shoes',
        );
      }
      const hp = s.entities.comps.pools[me]!.hp;
      const d = driftOf(s);
      d.edge = { ...s.entities.comps.pos[me]! };
      d.fall = B.drift.fallTicks;
      fallSystem(s);
      return hp - s.entities.comps.pools[me]!.hp;
    };
    expect(cost(false)).toBeGreaterThan(0);
    expect(cost(true)).toBeLessThanOrEqual(Math.ceil(cost(false) / 2));
  });

  it('the jar drinks a strike that was meant for whoever carries it', () => {
    const hurt = (jar: boolean): number => {
      const { s, me } = game();
      if (jar) addItem(bagOf(s, me), B.storm.jar, 1);
      const p = s.entities.comps.pos[me]!;
      const hp = s.entities.comps.pools[me]!.hp;
      s.bolt = { x: p.x / 256, y: p.y / 256, at: s.tick, drawn: false };
      fallSystem(s);
      expect(s.events.list.some((e) => e.type === 'boltStruck')).toBe(true);
      return hp - s.entities.comps.pools[me]!.hp;
    };
    expect(hurt(false)).toBeGreaterThan(0);
    expect(hurt(true)).toBe(0);
  });

  it('stand on open ground', () => {
    const files = bakeRegion(CROWN, STAMPS);
    for (const v of CR_SINGULAR_SITES) {
      const c = decodeChunk(
        files.get(
          `crown/chunk-${Math.floor(v.x / CHUNK_TILES)}-${Math.floor(v.y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      expect
        .soft(c.collision[(v.y % CHUNK_TILES) * CHUNK_TILES + (v.x % CHUNK_TILES)], v.kind)
        .toBe(0);
    }
    expect(CR_SINGULAR_SITES.filter((v) => v.kind === CR_SILENT_BELL)).toHaveLength(4);
  });
});
