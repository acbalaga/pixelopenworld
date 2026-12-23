import { describe, expect, it } from 'vitest';
import { SINGULARS } from '../../src/content/singulars';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { TIME } from '../../src/content/balance/time';
import { FIXTURES } from '../../src/content/world/fixtures';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import {
  AGARIC_GIFTS,
  WHITE_FAWN_FLAG,
  WW_AGARIC_POT,
  WW_FAIRY_RING,
  WW_FAWN_GLADE,
  WW_FAWN_TRACKS,
  WW_RIDDLE_STONE,
  WW_SINGULAR_SITES,
  WW_THIRTEENTH_LANTERN,
  WW_WOOD_CHUNKS,
} from '../../src/content/pois/whisperwoodSingularSites';
import { ITEMS } from '../../src/content/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem } from '../../src/sim/items';
import { spawn, setComp } from '../../src/sim/kernel/entities';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { pointsOf } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { companionSprite, WHITE_DEER_SPRITE } from '../../src/sim/taming';
import { DAY_TICKS } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** Whisperwood's Singulars (POW-M8-10, regions/02-whisperwood section 11). */
function game(): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'whisperwood';
  s.world = { solidAt: () => 0 };
  const f = feetAt(300, 300);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const stand = (s: SimState, me: number, tx: number, ty: number): void => {
  s.entities.comps.pos[me] = feetAt(tx, ty);
};
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const send = (s: SimState, e: SimEvent): void => {
  clearEvents(s.events);
  emit(s.events, e);
  singularsSystem(s);
};
const used = (s: SimState, me: number, id: number, kind: string): void =>
  send(s, { type: 'fixtureUsed', id, who: me, kind });
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Whisperwood Singulars (POW-M8-10)', () => {
  it('are the Mushroom Ring, Twelve Lanterns and the White Fawn, each with its text', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'whisperwood');
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.mushroom_ring',
      'singular.twelve_lanterns',
      'singular.white_fawn',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t, d.id).toBeDefined();
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
    for (const item of [...AGARIC_GIFTS, 'item.agaric_cap', 'item.moth_lantern'])
      expect(ITEMS[item], item).toBeDefined();
  });

  it('The Mushroom Ring: the ring on three foggy nights, nine gifts, the stew, a sleep, the answer', () => {
    const { s, me } = game();
    const ring = spawnFixture(s, WW_FAIRY_RING, 20, 20);
    const pot = spawnFixture(s, WW_AGARIC_POT, 40, 20);
    const stone = spawnFixture(s, WW_RIDDLE_STONE, 60, 20);
    const id = 'singular.mushroom_ring';
    stand(s, me, 20, 21);
    // A clear night does not count.
    s.worldTick = tickOf(1, 'night');
    s.weatherOverride = 'clear';
    used(s, me, ring, WW_FAIRY_RING);
    expect(progress(s, me, id)).toBeUndefined();
    s.weatherOverride = 'fog';
    for (const day of [1, 1, 2, 3]) {
      s.worldTick = tickOf(day, 'night');
      used(s, me, ring, WW_FAIRY_RING);
    }
    expect(progress(s, me, id)?.step).toBe(0);
    // Nine different gifts at her fire. Bread is no gift; a gift twice is one gift; each is taken.
    stand(s, me, 40, 21);
    const drop = (item: string): number => {
      const pickup = spawn(s.entities);
      setComp(s.entities, pickup, 'pickup', { item, qty: 1 } as never);
      send(s, { type: 'itemDropped', who: me, item, qty: 1, pickup } as never);
      return pickup;
    };
    drop('item.bread');
    const first = drop(AGARIC_GIFTS[0]!);
    expect(s.entities.alive[first]).toBe(false);
    drop(AGARIC_GIFTS[0]!);
    for (const g of AGARIC_GIFTS.slice(1, -1)) drop(g);
    expect(progress(s, me, id)?.step).toBe(0);
    drop(AGARIC_GIFTS[AGARIC_GIFTS.length - 1]!);
    expect(progress(s, me, id)?.step).toBe(1);
    used(s, me, pot, WW_AGARIC_POT);
    expect(progress(s, me, id)?.step).toBe(2);
    // A night out far from the ring is not it.
    send(s, { type: 'sleptOutdoors', who: me, wake: null });
    expect(progress(s, me, id)?.step).toBe(2);
    stand(s, me, 20, 21);
    send(s, { type: 'sleptOutdoors', who: me, wake: null });
    expect(progress(s, me, id)?.step).toBe(3);
    s.weatherOverride = 'clear';
    used(s, me, stone, WW_RIDDLE_STONE);
    expect(progress(s, me, id)?.done).toBe(false);
    s.weatherOverride = 'fog';
    used(s, me, stone, WW_RIDDLE_STONE);
    expect(progress(s, me, id)?.done).toBe(true);
    const inv = s.entities.comps.inventory[me]!;
    expect(countItem(inv, 'item.manual_hex')).toBe(1);
    expect(countItem(inv, 'item.agaric_cap')).toBe(1);
  });

  it('Twelve Lanterns: twelve chunks of the wood, all lit at dawn, then the thirteenth at night', () => {
    const { s, me } = game();
    const thirteenth = spawnFixture(s, WW_THIRTEENTH_LANTERN, 80, 40);
    const id = 'singular.twelve_lanterns';
    expect(WW_WOOD_CHUNKS.length).toBeGreaterThanOrEqual(12);
    s.worldTick = tickOf(1, 'dusk');
    const hang = (cx: number, cy: number): void => {
      const x = cx * 32 + 5;
      const y = cy * 32 + 5;
      s.lanterns.push({ region: 'whisperwood', x, y, week: 0 });
      send(s, { type: 'lanternHung', who: me, x, y, hung: s.lanterns.length });
    };
    // A lantern in Mossgate (not the wood) does not count, and two in one chunk are one.
    hang(6, 5);
    const wood = WW_WOOD_CHUNKS.slice(0, 12).map(
      (k) => k.split(',').map(Number) as [number, number],
    );
    hang(...wood[0]!);
    hang(...wood[0]!);
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    for (const c of wood.slice(1)) hang(...c);
    expect(progress(s, me, id)?.step).toBe(0);
    // Dawn comes with all twelve lit.
    s.worldTick = tickOf(1, 'night');
    singularsSystem(s);
    s.worldTick = tickOf(2, 'dawn');
    clearEvents(s.events);
    singularsSystem(s);
    expect(progress(s, me, id)?.step).toBe(1);
    // The thirteenth lantern by day is nothing; at night the moths are there.
    s.worldTick = tickOf(2, 'day');
    used(s, me, thirteenth, WW_THIRTEENTH_LANTERN);
    expect(progress(s, me, id)?.done).toBe(false);
    s.worldTick = tickOf(2, 'night');
    used(s, me, thirteenth, WW_THIRTEENTH_LANTERN);
    expect(progress(s, me, id)?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.moth_lantern')).toBe(1);
  });

  it('Twelve Lanterns: a lantern taken down before dawn keeps it waiting', () => {
    const { s, me } = game();
    const id = 'singular.twelve_lanterns';
    s.worldTick = tickOf(1, 'dusk');
    for (const k of WW_WOOD_CHUNKS.slice(0, 12)) {
      const [cx, cy] = k.split(',').map(Number) as [number, number];
      s.lanterns.push({ region: 'whisperwood', x: cx * 32 + 5, y: cy * 32 + 5, week: 0 });
      send(s, { type: 'lanternHung', who: me, x: cx * 32 + 5, y: cy * 32 + 5, hung: 1 });
    }
    s.lanterns.pop();
    s.worldTick = tickOf(1, 'night');
    singularsSystem(s);
    s.worldTick = tickOf(2, 'dawn');
    singularsSystem(s);
    expect(progress(s, me, id)?.step).toBe(0);
  });

  it('The White Fawn: five days of feeding, no deer hurt, the tracks at dawn, the glade till noon', () => {
    const { s, me } = game();
    const tracks = spawnFixture(s, WW_FAWN_TRACKS, 20, 20);
    const glade = spawnFixture(s, WW_FAWN_GLADE, 40, 20);
    const id = 'singular.white_fawn';
    const feed = (day: number): void => {
      s.worldTick = tickOf(day, 'day');
      send(s, { type: 'tameFailed', who: me, id: 1, kind: 'creature.moss_deer', fled: false });
    };
    for (const d of [1, 2, 3]) feed(d);
    expect(progress(s, me, id)).toBeDefined();
    // A deer hurt: it starts over.
    const deer = spawn(s.entities);
    setComp(s.entities, deer, 'ai', { creature: 'creature.moss_deer' } as never);
    clearEvents(s.events);
    emit(s.events, { type: 'damageDealt', src: me, dst: deer, amount: 3 } as never);
    singularsSystem(s);
    expect(progress(s, me, id)).toBeUndefined();
    for (const d of [4, 5, 6, 7]) feed(d);
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    feed(8);
    expect(progress(s, me, id)?.step).toBe(0);
    s.worldTick = tickOf(9, 'day');
    used(s, me, tracks, WW_FAWN_TRACKS);
    expect(progress(s, me, id)?.step).toBe(0);
    s.worldTick = tickOf(9, 'dawn');
    used(s, me, tracks, WW_FAWN_TRACKS);
    s.weatherOverride = 'fog';
    used(s, me, glade, WW_FAWN_GLADE);
    expect(progress(s, me, id)?.step).toBe(2);
    const before = pointsOf(s, me, 'skill.taming');
    s.worldTick = tickOf(9, 'day');
    used(s, me, glade, WW_FAWN_GLADE);
    expect(progress(s, me, id)?.done).toBe(true);
    const flags = s.entities.comps.journal[me]!.flags;
    expect(flags).toContain(WHITE_FAWN_FLAG);
    expect(flags).toContain('secret.ww_glade');
    expect(pointsOf(s, me, 'skill.taming')).toBeGreaterThan(before);
  });

  it('makes the first Moss Deer owned white, and only it, once the fawn is done', () => {
    const { s, me } = game();
    const deer = (id: number) => ({
      id,
      kind: 'creature.moss_deer',
      name: 'Fern',
      goodDays: 0,
      role: 'ride' as const,
      countedDay: -1,
    });
    s.taming.owned.push(deer(1), deer(2));
    expect(companionSprite(s, s.taming.owned[0]!)).not.toBe(WHITE_DEER_SPRITE);
    s.entities.comps.journal[me]!.flags.push(WHITE_FAWN_FLAG);
    expect(companionSprite(s, s.taming.owned[0]!)).toBe(WHITE_DEER_SPRITE);
    expect(companionSprite(s, s.taming.owned[1]!)).not.toBe(WHITE_DEER_SPRITE);
  });

  it('its sites are fixtures placed in the spec, on open ground', () => {
    const files = bakeRegion(WHISPERWOOD, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `whisperwood/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of WW_SINGULAR_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        WHISPERWOOD.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
      expect.soft(solid(site.x, site.y), `${site.kind} at ${site.x},${site.y}`).toBe(false);
    }
    // The ring is in the old wood and the thirteenth lantern in the deep wood.
    const chunk = (k: string) => {
      const p = WW_SINGULAR_SITES.find((x) => x.kind === k)!;
      return `${Math.floor(p.x / 32)},${Math.floor(p.y / 32)}`;
    };
    expect(WW_WOOD_CHUNKS).toContain(chunk(WW_FAIRY_RING));
    expect(WW_WOOD_CHUNKS).toContain(chunk(WW_THIRTEENTH_LANTERN));
  });
});
