import { describe, expect, it } from 'vitest';
import { GUST, MOVER } from '../../src/content/balance/dungeons';
import { FIXTURES, type FixtureDef } from '../../src/content/world/fixtures';
import { createAvatar } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { blowing, gustSystem } from '../../src/sim/systems/gust';
import { moverSystem } from '../../src/sim/systems/mover';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';

const TEST: Record<string, FixtureDef> = {
  'fixture.t_gust': {
    kind: 'fixture.t_gust',
    type: 'gust',
    size: 8,
    gust: { dir: 2, w: 8, h: 1 },
  },
  'fixture.t_cross': {
    kind: 'fixture.t_cross',
    type: 'gust',
    size: 8,
    gust: { dir: 2, w: 2, h: 1, crossing: { dx: 5, dy: 0 } },
  },
  'fixture.t_break': { kind: 'fixture.t_break', type: 'decor', size: 12, shelter: true },
  'fixture.t_plank': {
    kind: 'fixture.t_plank',
    type: 'mover',
    mover: {
      w: 2,
      h: 1,
      path: [
        [0, 0],
        [6, 0],
      ],
      stopsOn: 'fixture.t_stop',
      ticksPerTile: 4,
      pauseTicks: 5,
    },
  },
  'fixture.t_stop': { kind: 'fixture.t_stop', type: 'switch', latch: true, size: 8 },
};
Object.assign(FIXTURES, TEST);

function game(rock: Array<[number, number]> = []): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  const w = new TileWorld();
  const c = createChunk(0, 0);
  c.collision.fill(Solid.Full);
  for (let y = 1; y <= 20; y++) for (let x = 1; x <= 30; x++) c.collision[y * 32 + x] = Solid.None;
  for (const [x, y] of rock) c.collision[y * 32 + x] = Solid.Full;
  w.set(c);
  s.world = w;
  const me = createAvatar(s, px(11 * 16 + 8), px(10 * 16 + 15));
  return { s, me };
}
const xOf = (s: SimState, id: number): number => getComp(s.entities, id, 'pos')!.x / 256 / 16;
/** Runs the system over a whole beat at a given start tick. */
function run(s: SimState, from: number, n: number, sys: (s: SimState) => void): void {
  for (let i = 0; i < n; i++) {
    s.worldTick = from + i;
    sys(s);
    s.events.list.length = 0;
  }
}
const PUSH_AT = GUST.periodTicks * 3; // the start of a beat: t = 0

describe('gust', () => {
  it('pushes a unit in its lane along its direction, on the beat only', () => {
    const { s, me } = game();
    spawnFixture(s, 'fixture.t_gust', 10, 10);
    const x0 = xOf(s, me);
    run(s, PUSH_AT + GUST.blowTicks, GUST.periodTicks - GUST.blowTicks - 1, gustSystem);
    expect(xOf(s, me)).toBe(x0); // between beats nothing moves
    run(s, PUSH_AT, GUST.blowTicks, gustSystem);
    expect(xOf(s, me)).toBeGreaterThan(x0 + 1);
    expect(blowing(0)).toBe(true);
    expect(blowing(GUST.blowTicks)).toBe(false);
  });

  it('shows its flags a beat ahead, and not while the air is still', () => {
    const { s } = game();
    const id = spawnFixture(s, 'fixture.t_gust', 10, 10);
    run(s, PUSH_AT - GUST.warnTicks - 5, 1, gustSystem);
    expect(getComp(s.entities, id, 'fixture')!.open).toBe(false);
    run(s, PUSH_AT - GUST.warnTicks + 2, 1, gustSystem);
    expect(getComp(s.entities, id, 'fixture')!.open).toBe(true);
    run(s, PUSH_AT + GUST.blowTicks + 5, 1, gustSystem);
    expect(getComp(s.entities, id, 'fixture')!.open).toBe(false);
  });

  it('is blocked by rock and by a shelter fixture upwind of the unit', () => {
    const rocky = game([[10, 10]]);
    spawnFixture(rocky.s, 'fixture.t_gust', 9, 10);
    const a = xOf(rocky.s, rocky.me);
    run(rocky.s, PUSH_AT, GUST.blowTicks, gustSystem);
    expect(xOf(rocky.s, rocky.me)).toBe(a);

    const { s, me } = game();
    spawnFixture(s, 'fixture.t_gust', 9, 10);
    spawnFixture(s, 'fixture.t_break', 10, 10);
    const b = xOf(s, me);
    run(s, PUSH_AT, GUST.blowTicks, gustSystem);
    expect(xOf(s, me)).toBe(b);
  });

  it('is cancelled for one beat by a Gale technique cast in the lane', () => {
    const { s, me } = game();
    spawnFixture(s, 'fixture.t_gust', 10, 10);
    const x0 = xOf(s, me);
    // Cast in the warning, the beat before the push.
    s.worldTick = PUSH_AT - 10;
    emit(s.events, { type: 'techniqueUsed', who: me, technique: 'technique.gale_gust' });
    gustSystem(s);
    s.events.list.length = 0;
    run(s, PUSH_AT, GUST.blowTicks, gustSystem);
    expect(xOf(s, me)).toBe(x0);
    // The next beat blows as ever.
    run(s, PUSH_AT + GUST.periodTicks, GUST.blowTicks, gustSystem);
    expect(xOf(s, me)).toBeGreaterThan(x0 + 1);
  });

  it('a crossing lands the avatar on the far side on the beat', () => {
    const { s, me } = game();
    spawnFixture(s, 'fixture.t_cross', 10, 10);
    const x0 = Math.floor(xOf(s, me));
    run(s, PUSH_AT - 20, 20, gustSystem);
    expect(Math.floor(xOf(s, me))).toBe(x0);
    run(s, PUSH_AT, 1, gustSystem);
    expect(Math.floor(xOf(s, me))).toBe(x0 + 5);
  });
});

describe('mover', () => {
  const tick = (s: SimState, n: number): void => run(s, 0, n, moverSystem);

  it('carries a unit standing on it along its path', () => {
    const { s, me } = game();
    const plank = spawnFixture(s, 'fixture.t_plank', 10, 10);
    const p = getComp(s.entities, me, 'pos')!;
    p.x = px(10 * 16 + 8);
    const x0 = xOf(s, me);
    tick(s, 4 * 6 + 2);
    expect(xOf(s, plank)).toBeGreaterThan(10.9);
    expect(xOf(s, me) - x0).toBeCloseTo(xOf(s, plank) - 10.5, 1);
    // Paused at the end, then it comes back with the rider.
    tick(s, 4 * 6 + MOVER.pauseTicks);
    expect(xOf(s, plank)).toBeLessThan(16.5);
  });

  it('leaves a unit that is not on it where it is', () => {
    const { s, me } = game();
    spawnFixture(s, 'fixture.t_plank', 10, 12);
    const x0 = xOf(s, me);
    tick(s, 30);
    expect(xOf(s, me)).toBe(x0);
  });

  it('stops on its switch', () => {
    const { s } = game();
    const plank = spawnFixture(s, 'fixture.t_plank', 10, 10);
    const sw = spawnFixture(s, 'fixture.t_stop', 3, 3);
    tick(s, 10);
    const held = xOf(s, plank);
    getComp(s.entities, sw, 'fixture')!.open = true;
    tick(s, 30);
    expect(xOf(s, plank)).toBe(held);
    getComp(s.entities, sw, 'fixture')!.open = false;
    tick(s, 10);
    expect(xOf(s, plank)).toBeGreaterThan(held);
  });

  it('never crushes: a blocked mover waits, and goes on when it is clear', () => {
    const { s, me } = game();
    const plank = spawnFixture(s, 'fixture.t_plank', 10, 10);
    // Standing in the lane ahead (not on the platform), the avatar is in the way.
    const p = getComp(s.entities, me, 'pos')!;
    p.x = px(13 * 16 + 8);
    p.y = px(10 * 16 + 15);
    tick(s, 60);
    expect(xOf(s, plank)).toBeLessThan(12.2);
    expect(getComp(s.entities, me, 'pos')!.x).toBe(px(13 * 16 + 8));
    p.y = px(14 * 16 + 15);
    tick(s, 12);
    expect(xOf(s, plank)).toBeGreaterThan(14);
  });
});
