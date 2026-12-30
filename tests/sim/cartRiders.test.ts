import { describe, expect, it } from 'vitest';
import { RAILS_BALANCE } from '../../src/content/balance/rails';
import { railLever } from '../../src/content/world/rails/ironvale';
import { railsOf, type RailNet } from '../../src/content/world/rails/network';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp } from '../../src/sim/kernel/entities';
import { hasStatus } from '../../src/sim/mods';
import { createDemoState, type SimState } from '../../src/sim/state';
import { cartRiderSystem, ridingCart, seatCreature } from '../../src/sim/systems/cartRiders';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import '../support/content';

/**
 * Cart riders (POW-M8-08 part B1): a rider follows the levers as set, takes the thrown branch, and
 * is thrown off at a buffer, stunned.
 */

const NET = railsOf('ironvale') as RailNet;
const trackBetween = (a: string, b: string): number =>
  NET.tracks.findIndex((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a));

function rig(): SimState {
  const s = createDemoState(5, 0, 'slice');
  s.region = 'ironvale';
  s.world = { solidAt: () => 0 };
  return s;
}

/** Seats a Tunnel Rat at node `from` on the track to `to`, heading for `to`. */
function ride(s: SimState, from: string, to: string): number {
  const track = trackBetween(from, to);
  const t = NET.tracks[track]!;
  const dir = t.a === from ? 1 : -1;
  const len = (t.tiles.length - 1) * 16 * 256;
  const id = spawnCreature(
    s,
    'creature.tunnel_rat',
    t.tiles[0]!.x * 16 + 8,
    t.tiles[0]!.y * 16 + 14,
  );
  seatCreature(s, id, track, dir > 0 ? 0 : len, dir);
  return id;
}

/** Runs until the rider leaves the first track, or is thrown. Returns the track it is on then. */
function untilNext(s: SimState, id: number): number | null {
  const first = s.cartRiders?.[id]?.track;
  for (let i = 0; i < 30 * 120; i++) {
    cartRiderSystem(s);
    const r = s.cartRiders?.[id];
    if (!r) return null;
    if (r.track !== first) return r.track;
  }
  return first ?? null;
}

describe('cart riders', () => {
  it('follow the levers as set at a junction', () => {
    const s = rig();
    const id = ride(s, 'junction_halt', 'main_junction');
    expect(ridingCart(s, id)).toBe(true);
    expect(untilNext(s, id)).toBe(trackBetween('main_junction', 'quarry_junction'));
  });

  it('take the other branch when the lever ahead is thrown', () => {
    const s = rig();
    const lever = NET.nodes['main_junction']!.lever!;
    const f = spawnFixture(s, railLever('main_junction'), lever.x, lever.y);
    getComp(s.entities, f, 'fixture')!.open = true;
    const id = ride(s, 'junction_halt', 'main_junction');
    expect(untilNext(s, id)).toBe(trackBetween('main_junction', 'copper_junction'));
  });

  it('are thrown off at a buffer, stunned', () => {
    const s = rig();
    const into = NET.tracks.find((t) => t.a === 'iron_door' || t.b === 'iron_door')!;
    const from = into.a === 'iron_door' ? into.b : into.a;
    const id = ride(s, from, 'iron_door');
    for (let i = 0; i < 30 * 120 && ridingCart(s, id); i++) cartRiderSystem(s);
    expect(ridingCart(s, id)).toBe(false);
    expect(hasStatus(s, id, 'dazed')).toBe(true);
    expect(hasStatus(s, id, 'rooted')).toBe(true);
    expect(RAILS_BALANCE.rider.stunTicks).toBeGreaterThan(0);
  });
});
