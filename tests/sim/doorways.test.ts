import { describe, expect, it } from 'vitest';
import { WORLD_TUNABLES as W } from '../../src/content/balance/world';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { FIXTURES } from '../../src/content/world/fixtures';
import { arriveAt } from '../../src/sim/doorstep';
import { destroy, getComp, query } from '../../src/sim/kernel/entities';
import type { Direction } from '../../src/sim/kernel/fixed';
import { deserializeState, serializeState } from '../../src/sim/state';
import { lineTiles } from '../../tools/bake-world/carve';
import { newStream } from '../../src/sim/world/stream';
import '../support/content';
import {
  DOOR_REGIONS,
  DoorWalker,
  ground,
  middle,
  sides,
  walkBack,
  walkInto,
  wayBack,
  type Way,
} from '../support/doorWalk';

/**
 * Every way on in the world, walked with the stick (POW-M8-32, owner playtest 2026-12-24: "if I move
 * slightly I move to and from different locations"). A new door, lift or crossing is in here as
 * soon as a region places it.
 */

const wayOf = (region: string, kind: string): Way => {
  const w = ground(region).ways.find((o) => o.kind === kind);
  if (!w) throw new Error(`${kind} does not stand in ${region}`);
  return w;
};

describe.each(DOOR_REGIONS)('the ways of %s', (region) => {
  const ways = ground(region).ways;

  it('can all be walked into, and none sends the avatar back for a nudge or a held stick', () => {
    expect(ways.length).toBeGreaterThan(0);
    for (const w of ways) {
      const from = sides(w);
      let entered = 0;
      for (const d of from) {
        const g = walkInto(w, d);
        if (!g) continue;
        entered++;
        const id = `${w.kind} heading ${d}`;
        const back = wayBack(w);
        const reset = g.mark();
        // Three taps of the stick, each way of the compass. They land alike from every side.
        for (let tap = 0; tap < 8 && entered === 1; tap++) {
          reset();
          g.tick(null);
          for (let n = 0; n < 3; n++) {
            g.hold(tap as Direction, 4);
            g.hold(null, 3);
          }
          expect(g.passed, `${id}, tapping ${tap}`).toEqual([w.kind]);
        }
        // The stick never let go: on through the next room is fine, back again is not.
        reset();
        g.hold(d, 90);
        expect(new Set(g.passed).size, `${id}, held: ${g.passed.join(' ')}`).toBe(g.passed.length);
        if (back) expect(g.passed, `${id}, held`).not.toContain(back);
      }
      expect(entered, `${w.kind} at ${w.x}, ${w.y}`).toBeGreaterThan(0);
    }
  }, 120_000);

  it('all let someone who turns round go straight back', () => {
    for (const w of ways) {
      const back = wayBack(w);
      const g = walkInto(w, sides(w)[0]!);
      if (!back || !g) continue;
      const home = wayOf(g.s.region!, back);
      g.tick(null);
      // The old rope line comes down under an ice wall: up that first, to its ledge (POW-M9-08).
      if (w.kind === 'fixture.cross_rope_line_crown')
        for (let i = 0; i < 240 && g.pos.y > (home.y + 1) * 4096; i++) g.tick(0);
      expect(walkBack(g, home), `${w.kind}, back by ${back}`).toBe(true);
      expect(g.passed).toEqual([w.kind, back]);
    }
  }, 60_000);

  it('hold the avatar at their edge while they are shut, never past it', () => {
    for (const w of ways) {
      const back = wayBack(w);
      const g = walkInto(w, sides(w)[0]!);
      if (!back || !g || w.type === 'cross') continue;
      const m = middle(wayOf(region, back));
      // Toward the way back, as if the stick had been held that way on arrival.
      const dx = m.x - g.pos.x;
      const dy = m.y - g.pos.y;
      const d: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 6) : dy > 0 ? 4 : 0;
      if (Math.min(Math.abs(dx), Math.abs(dy)) > W.portalRadius * 256) continue;
      const step = g.s.doorsteps![g.me]!;
      step.heading = d;
      step.fresh = false;
      g.hold(d, 60);
      expect(g.passed, back).toEqual([w.kind]);
      const gap = Math.max(Math.abs(m.x - g.pos.x), Math.abs(m.y - g.pos.y)) / 256;
      expect(gap, back).toBeGreaterThan(W.portalRadius);
      expect(gap, back).toBeLessThan(W.portalRadius + 8);
    }
  }, 60_000);
});

describe('the older ways from Dawnmeadow to Whisperwood (POW-M8-35)', () => {
  const ROUTES = [
    ['the Fernside climb', 'fernside', { x: 346, y: 112 }],
    ['Thornwall Pass', 'thornwall', { x: 380, y: 144 }],
    ['the badger tunnels', 'sett', { x: 380, y: 208 }],
  ] as const;

  it.each(ROUTES)('%s: one passage straight into the wood, and one home', (_name, id, at) => {
    const out = `fixture.cross_${id}_dawnmeadow`;
    const home = `fixture.cross_${id}_whisperwood`;
    const way = wayOf('dawnmeadow', out);
    const g = walkInto(way, sides(way)[0]!)!;
    expect(g.s.region).toBe('whisperwood');
    expect([Math.floor(g.pos.x / 4096), Math.floor((g.pos.y - 1) / 4096)]).toEqual([at.x, at.y]);
    // West, into the wood, a good way.
    g.hold(null, 5);
    g.hold(6, 60);
    expect(g.passed).toEqual([out]);
    // And home by the same arch, to stand beside the way out.
    expect(walkBack(g, wayOf('whisperwood', home), 300)).toBe(true);
    expect(g.s.region).toBe('dawnmeadow');
    g.hold(null, 30);
    expect(g.passed).toEqual([out, home]);
  });

  it('are all open: nothing in the way out asks for the Warden', () => {
    for (const [, id] of ROUTES) {
      const f = FIXTURES[`fixture.cross_${id}_dawnmeadow`]!;
      expect(f.unlockedBy).toBeUndefined();
      expect(f.flagGate).toBeUndefined();
    }
  });
});

describe('the wood road (POW-M8-33)', () => {
  const { nodes, edges } = DAWNMEADOW.roads;
  const ROAD = ['hearth_w', 'wlink', 'fernside', 'wood_fork', 'wood_cut', 'wood_end'];
  type Tile = { x: number; y: number };
  /** The middle of the road through `points`, a tile in every three. */
  const along = (points: readonly Tile[]): Tile[] =>
    points.flatMap((p, i) =>
      lineTiles(points[i - 1] ?? p, p).filter((_t, n, all) => n % 3 === 0 || n === all.length - 1),
    );
  /** Walks the avatar down the road by the eight ways of the stick, until it crosses. The ticks. */
  const walk = (g: DoorWalker, points: readonly Tile[]): number => {
    const { region } = g.s;
    let ticks = 0;
    for (const p of along(points)) {
      const m = middle(p);
      while (g.s.region === region && Math.hypot(m.x - g.pos.x, m.y - g.pos.y) > 10 * 256) {
        const turn = Math.round(Math.atan2(m.x - g.pos.x, m.y - g.pos.y) / (Math.PI / 4));
        g.tick(((12 - turn) % 8) as Direction);
        if (++ticks > 6000) throw new Error(`stuck at ${g.pos.x / 4096}, ${g.pos.y / 4096}`);
      }
    }
    return ticks;
  };

  it('takes a new character from the west gate to Whisperwood on foot, and home again', () => {
    expect(edges.some((e) => e.a === 'wood_mouth' && e.b === 'wood_end')).toBe(true);
    // Nobody beaten, no skill, nothing opened.
    const g = new DoorWalker('dawnmeadow', middle(nodes['hearth_w']!));
    getComp(g.s.entities, g.me, 'journal')!.flags.length = 0;
    const out = walk(
      g,
      ROAD.map((id) => nodes[id]!),
    );
    expect(g.s.region).toBe('whisperwood');
    expect(g.passed).toEqual(['fixture.cross_wood_road_dawnmeadow']);
    // Under a minute at a walk (30 ticks a second).
    expect(out).toBeLessThan(60 * 30);
    // On to the Eaves milestone, where every way in meets, and back the same way.
    g.hold(null, 5);
    const wood = ['a4', 't4', 't1', 'eaves'].map((id) => WHISPERWOOD.roads.nodes[id]!);
    walk(g, wood.slice(1));
    expect(g.passed).toHaveLength(1);
    walk(g, wood.reverse());
    expect(g.s.region).toBe('dawnmeadow');
  });

  it('leads on from anywhere across its end, both ways', () => {
    for (const [region, dir, x] of [
      ['dawnmeadow', 6, 3],
      ['whisperwood', 2, 380],
    ] as const)
      for (let off = -32; off <= 32; off += 2) {
        const m = middle({ x, y: 171 });
        const g = new DoorWalker(region, { x: m.x, y: m.y + off * 256 });
        expect(g.through(dir, 60), `${region}, ${off} px off the middle`).toBe(true);
      }
  });

  it('stands for a save made beside its end before there was a road', () => {
    const g = new DoorWalker('dawnmeadow', middle({ x: 20, y: 171 }));
    const isNew = (id: number): boolean =>
      getComp(g.s.entities, id, 'fixture')!.kind.startsWith('fixture.cross_wood_road');
    for (const id of query(g.s.entities, 'fixture').filter(isNew)) destroy(g.s.entities, id);
    const before = query(g.s.entities, 'fixture').length;
    const s = deserializeState(serializeState(g.s), g.s.world);
    s.region = 'dawnmeadow';
    s.stream = newStream(ground('dawnmeadow').grid, false);
    g.s = s;
    g.tick(null);
    // The five crossings are placed, and nothing that stood there already is placed twice.
    expect(query(s.entities, 'fixture').filter(isNew)).toHaveLength(5);
    expect(query(s.entities, 'fixture')).toHaveLength(before + 5);
    expect(g.through(6, 300)).toBe(true);
    expect(g.s.region).toBe('whisperwood');
  });
});

describe('a doorstep', () => {
  const door = (): { w: Way; back: Way } => {
    const w = wayOf('dawnmeadow', 'fixture.m1_mouth');
    return { w, back: wayOf('dawnmeadow', wayBack(w)!) };
  };

  it('ends once the avatar has walked clear, and the door works at a touch again', () => {
    const { w, back } = door();
    const g = walkInto(w, 0)!;
    expect(g.s.doorsteps?.[g.me]).toBeDefined();
    g.hold(0, 25);
    expect(g.s.doorsteps?.[g.me]).toBeUndefined();
    const m = middle(back);
    let ticks = 0;
    while (g.passed.length === 1 && ticks++ < 60) {
      g.tick(4);
      const inIt = Math.abs(g.pos.y - m.y) <= W.portalRadius * 256;
      if (inIt) expect(g.passed.length).toBe(2);
    }
    expect(g.passed).toEqual([w.kind, back.kind]);
  });

  it('is not saved, and a load starts one, so a save by a doorway stays on its side', () => {
    const { w, back } = door();
    const g = walkInto(w, 0)!;
    expect(serializeState(g.s)).not.toContain('doorstep');
    // Saved standing in the doorway itself.
    Object.assign(g.pos, middle(back));
    const s = deserializeState(serializeState(g.s), g.s.world);
    s.region = 'dawnmeadow';
    s.stream = g.s.stream!;
    s.stream.adopted = false;
    g.s = s;
    g.passed.length = 0;
    g.hold(null, 30);
    g.hold(0, 40);
    expect(g.passed).toEqual([]);
    // And it lets them out by the same door when they turn round.
    expect(walkBack(g, back)).toBe(true);
  });

  it('starts wherever the avatar is set down, so a crossing by a wake point waits too', () => {
    const w = wayOf('whisperwood', 'fixture.cross_thornwall_whisperwood');
    const m = middle(w);
    const g = new DoorWalker('whisperwood', { x: m.x - 32 * 256, y: m.y });
    arriveAt(g.s, g.me);
    g.hold(2, 6);
    g.hold(null, 5);
    expect(g.passed).toEqual([]);
    expect(FIXTURES[w.kind]?.cross?.region).toBe('dawnmeadow');
    expect(getComp(g.s.entities, g.me, 'avatar')?.intent).toBeNull();
  });
});
