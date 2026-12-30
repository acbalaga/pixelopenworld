import { emit } from '../../src/sim/kernel/events';
import type { Command } from '../../src/sim/kernel/commands';
import { isAlive, query, setComp } from '../../src/sim/kernel/entities';
import { tick, type TickInput } from '../../src/sim/kernel/scheduler';
import { DEMO_BOX, type SimState } from '../../src/sim/state';
import { dirStep } from '../../src/sim/kernel/fixed';

/** The smallest system there is, for the kernel's own tests: entities drift and bounce off a box. */
function driftSystem(state: SimState): void {
  const { pos, vel } = state.entities.comps;
  for (const id of query(state.entities, 'pos', 'vel')) {
    const p = pos[id];
    const v = vel[id];
    if (!p || !v) continue;
    p.x += v.x;
    p.y += v.y;
    if (p.x < 0 || p.x > DEMO_BOX.x) {
      v.x = -v.x;
      p.x = Math.min(Math.max(p.x, 0), DEMO_BOX.x);
      emit(state.events, { type: 'bounce', id, axis: 'x' });
    }
    if (p.y < 0 || p.y > DEMO_BOX.y) {
      v.y = -v.y;
      p.y = Math.min(Math.max(p.y, 0), DEMO_BOX.y);
      emit(state.events, { type: 'bounce', id, axis: 'y' });
    }
  }
}

/** `move` sets the velocity of entity 0. */
function handle(state: SimState, c: Command): void {
  if (c.type === 'move' && isAlive(state.entities, 0)) {
    const s = c.dir === null ? { x: 0, y: 0 } : dirStep(c.dir);
    setComp(state.entities, 0, 'vel', { x: s.x * 128, y: s.y * 128 });
  }
}

/** Advances a drift world one tick. Returns the number of rejected commands. */
export const step = (state: SimState, input: TickInput): number =>
  tick(state, [driftSystem], input, handle);
