import { describe, expect, it } from 'vitest';
import { MINES_BALANCE } from '../../src/content/balance/mines';
import { FORGE_OF_ASH_BUILT } from '../../src/content/world/dungeons/ironvale';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { getComp } from '../../src/sim/kernel/entities';
import { hasStatus } from '../../src/sim/mods';
import { applyStatus, clearStatus } from '../../src/sim/statuses';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { moltenSystem } from '../../src/sim/systems/molten';
import '../support/content';

/**
 * The Slag Golem (POW-M8-08 part B2a): hot, it turns most of a blow; wet from a quench tub it
 * charged past (or a Tide hit), it is slowed and cracks, taking more than a whole blow.
 */

function rig(): { s: SimState; me: number; golem: number } {
  const s = createDemoState(7, 0, 'slice');
  s.region = 'ironvale';
  s.world = { solidAt: () => 0 };
  const golem = spawnCreature(s, 'creature.slag_golem', 20 * 16 + 8, 20 * 16 + 14);
  const f = feetAt(14, 20);
  const me = createAvatar(s, f.x, f.y);
  return { s, me, golem };
}

const blow = (me: number) => ({
  src: me,
  from: { x: 14 * 16 + 8, y: 20 * 16 + 8 },
  power: 200,
  rank: 10,
  mult: 100,
  stagger: 0,
  knock: 0,
  element: 100,
  heavy: false,
  tag: 'skill.swords',
});

/** Health lost to one blow. */
function lost(r: ReturnType<typeof rig>): number {
  const pools = getComp(r.s.entities, r.golem, 'pools')!;
  const was = pools.hp;
  dealDamage(r.s, r.golem, blow(r.me));
  return was - pools.hp;
}

describe('the Slag Golem', () => {
  it('turns most of a blow while hot, and cracks while wet', () => {
    const hot = lost(rig());
    const r = rig();
    applyStatus(r.s, r.golem, 'wet');
    const wet = lost(r);
    expect(hot).toBeGreaterThan(0);
    const ratio = wet / hot;
    const want = MINES_BALANCE.slag.quenchedTakePct / MINES_BALANCE.slag.hotTakePct;
    expect(ratio).toBeGreaterThan(want * 0.8);
    expect(ratio).toBeLessThan(want * 1.2);
  });

  it('is wetted and slowed by passing a quench tub, and not from across the pit', () => {
    const near = rig();
    spawnFixture(near.s, 'fixture.fa_quench_tub', 21, 20);
    moltenSystem(near.s);
    expect(hasStatus(near.s, near.golem, 'wet')).toBe(true);
    expect(hasStatus(near.s, near.golem, 'chilled')).toBe(true);
    const far = rig();
    spawnFixture(far.s, 'fixture.fa_quench_tub', 30, 20);
    moltenSystem(far.s);
    expect(hasStatus(far.s, far.golem, 'wet')).toBe(false);
  });

  it('loses its chill with its wet: dried out, it is fast again', () => {
    const r = rig();
    applyStatus(r.s, r.golem, 'wet');
    moltenSystem(r.s);
    expect(hasStatus(r.s, r.golem, 'chilled')).toBe(true);
    clearStatus(r.s, r.golem, 'wet');
    moltenSystem(r.s);
    expect(hasStatus(r.s, r.golem, 'chilled')).toBe(false);
  });

  it("keeps a player's Chilled when it dries: only its own chill goes with the wet", () => {
    const r = rig();
    // Gale on wet: the player's reaction chills it; the golem then dries out.
    applyStatus(r.s, r.golem, 'chilled', 999);
    moltenSystem(r.s);
    expect(hasStatus(r.s, r.golem, 'chilled')).toBe(true);
    applyStatus(r.s, r.golem, 'wet');
    moltenSystem(r.s);
    clearStatus(r.s, r.golem, 'wet');
    moltenSystem(r.s);
    expect(hasStatus(r.s, r.golem, 'chilled')).toBe(true);
  });

  it('has three quench tubs on the rim of its pit', () => {
    const pour = FORGE_OF_ASH_BUILT.stamps.find((st) => st.id.endsWith('f5'))!;
    const tubs = (pour.objects ?? []).filter((o) => o.kind === 'fixture.fa_quench_tub');
    expect(tubs).toHaveLength(3);
  });
});
