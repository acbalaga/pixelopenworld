import { describe, expect, it } from 'vitest';
import { RAILS_BALANCE } from '../../src/content/balance/rails';
import { SWITCHYARD_BUILT } from '../../src/content/world/dungeons/ironvale';
import { railLever } from '../../src/content/world/rails/ironvale';
import { railsOf, type RailNet } from '../../src/content/world/rails/network';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp, query } from '../../src/sim/kernel/entities';
import { hasStatus } from '../../src/sim/mods';
import { clearStatus } from '../../src/sim/statuses';
import { createDemoState, type SimState } from '../../src/sim/state';
import { cartRiderSystem, ridingCart } from '../../src/sim/systems/cartRiders';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { stepWorld } from '../../src/sim/step';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/**
 * Clatterjaw (POW-M8-08 part B1): it charges along the yard's ring at whoever is near. Left as the
 * levers lie, the charge runs round the ring and spends itself. With the lever ahead thrown, it runs
 * down the spur into the buffer: stunned, open, a third of its Health gone, and three crashes bring
 * it down. The other way: the brake line's three parts and Tinkering 25 at the brake house.
 */

const NET = railsOf('ironvale') as RailNet;
const yard = (x: number, y: number) => SWITCHYARD_BUILT.regionTile('s5', { x, y });

/** Clatterjaw on the yard's south track, and the avatar west along it, in its sight. */
function rig(): { s: SimState; me: number; cj: number } {
  const s = createDemoState(7, 0, 'slice');
  s.region = 'ironvale';
  s.world = { solidAt: () => 0 };
  const at = yard(13, 14);
  const cj = spawnCreature(s, 'creature.clatterjaw', at.x * 16 + 8, at.y * 16 + 14);
  const f = feetAt(yard(8, 14).x, yard(8, 14).y);
  const me = createAvatar(s, f.x, f.y);
  getComp(s.entities, cj, 'ai')!.target = me;
  return { s, me, cj };
}

/** Runs the riders until Clatterjaw has set off and its ride has ended. */
function charge(s: SimState, cj: number): void {
  for (let i = 0; i < 30 && !ridingCart(s, cj); i++) {
    s.tick++;
    cartRiderSystem(s);
  }
  expect(ridingCart(s, cj)).toBe(true);
  for (let i = 0; i < 30 * 60 && ridingCart(s, cj); i++) {
    s.tick++;
    cartRiderSystem(s);
  }
}

const throwLever = (s: SimState, node: string): void => {
  const t = NET.nodes[node]!.lever!;
  const f = spawnFixture(s, railLever(node), t.x, t.y);
  getComp(s.entities, f, 'fixture')!.open = true;
};

describe('Clatterjaw', () => {
  it('runs round the ring and steps off when the levers are left as they lie', () => {
    const { s, cj } = rig();
    const hp = getComp(s.entities, cj, 'pools')!.hp;
    charge(s, cj);
    expect(hasStatus(s, cj, 'dazed')).toBe(false);
    expect(getComp(s.entities, cj, 'pools')!.hp).toBe(hp);
  });

  it('crashes at the spur buffer when the lever ahead is thrown: stunned, open, a third gone', () => {
    const { s, cj } = rig();
    throwLever(s, 'sy_yard_nw');
    const pools = getComp(s.entities, cj, 'pools')!;
    const full = pools.hpMax;
    charge(s, cj);
    expect(hasStatus(s, cj, 'dazed')).toBe(true);
    expect(getComp(s.entities, cj, 'fighter')!.state).toBe('stagger');
    expect(full - pools.hp).toBe(Math.ceil((full * RAILS_BALANCE.rider.crashPct) / 100));
  });

  it('falls to three crashes', () => {
    const { s, cj, me } = rig();
    throwLever(s, 'sy_yard_nw');
    for (let n = 0; n < 3; n++) {
      // Back on the south track, rested, and after the player again.
      const at = yard(13, 14);
      const p = getComp(s.entities, cj, 'pos')!;
      p.x = (at.x * 16 + 8) * 256;
      p.y = (at.y * 16 + 14) * 256;
      clearStatus(s, cj, 'dazed');
      clearStatus(s, cj, 'rooted');
      clearStatus(s, cj, 'staggered');
      getComp(s.entities, cj, 'fighter')!.state = 'idle';
      s.tick += RAILS_BALANCE.rider.chargeGapTicks;
      getComp(s.entities, cj, 'ai')!.target = me;
      charge(s, cj);
    }
    expect(getComp(s.entities, cj, 'pools')!.hp).toBe(0);
  });

  it('stops for good when the brake line is mended: the same reward, another title', () => {
    const bot = new DungeonBot(SWITCHYARD_BUILT, { room: 's5', at: { x: 13, y: 12 } });
    for (const part of ['a', 'b', 'c']) {
      const id = bot.fixtures(`fixture.sy_brake_part_${part}`)[0]!;
      getComp(bot.s.entities, id, 'fixture')!.open = true;
    }
    for (let i = 0; i < 60 && !query(bot.s.entities, 'boss').length; i++) bot.tick();
    bot.wait(5);
    const [boss] = query(bot.s.entities, 'boss');
    expect(getComp(bot.s.entities, boss!, 'boss')!.done).toEqual(['part_a', 'part_b', 'part_c']);
    // Untouched by any blow, it is gone once the brake is mended: the objective way.
    bot.play(['learn tinkering 25', 'use sy_brake']);
    for (let i = 0; i < 10; i++) bot.tick();
    expect(bot.s.entities.alive[boss!]).not.toBe(true);
  });
});

describe('riders in the Switchyard', () => {
  it('board the cart under them as soon as they are made', () => {
    const bot = new DungeonBot(SWITCHYARD_BUILT, { room: 's4', at: { x: 9, y: 8 } });
    let riders = 0;
    // Stepped without the walker's own tick, which puts every creature down.
    for (let i = 0; i < 30 * 30 && riders === 0; i++) {
      stepWorld(bot.s, bot.me, { commands: [], worldTick: bot.s.worldTick + 1 } as never);
      riders = Object.keys(bot.s.cartRiders ?? {}).length;
    }
    expect(riders).toBeGreaterThan(0);
  });
});
