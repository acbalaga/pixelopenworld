import { dealDamage } from '../../src/sim/combat/fighter';
import { spawn } from '../../src/sim/kernel/entities';
import type { SimState } from '../../src/sim/state';

/** Lands one plain blow on a unit, from nobody in particular, and says what it took. */
export function hitUnit(s: SimState, dst: number, o: { power: number; elem?: string }): number {
  const pools = s.entities.comps.pools[dst]!;
  pools.hpMax = pools.hp = 100_000;
  const src = spawn(s.entities);
  dealDamage(s, dst, {
    src,
    from: { x: 0, y: 0 },
    power: o.power,
    rank: 0,
    mult: 100,
    stagger: 0,
    knock: 0,
    element: 100,
    heavy: false,
    tag: 'creature',
    ...(o.elem ? { elem: o.elem } : {}),
  });
  return 100_000 - pools.hp;
}
