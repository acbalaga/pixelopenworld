import { describe, expect, it } from 'vitest';
import { MINES_BALANCE } from '../../src/content/balance/mines';
import { mineRoomsOf } from '../../src/content/world/mines/registry';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import type { SimEvent } from '../../src/sim/kernel/events';
import { pointsOf, xpToNext } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { skillsSystem } from '../../src/sim/systems/skills';

/**
 * Claimable shafts give a little Delving XP (owner's yes, 2026-12-22): the first entry of each room
 * of an Ironvale shaft pays `MINES_BALANCE.shaftRoomXp`, once. A room that is not a shaft's pays
 * nothing this way.
 */

function feed(s: SimState, ...evs: SimEvent[]): void {
  s.events.list.length = 0;
  s.events.list.push(...evs);
  skillsSystem(s);
}
function earned(s: SimState, me: number): number {
  let n = s.entities.comps.skills[me]!.xp['skill.delving'] ?? 0;
  for (let p = 0; p < pointsOf(s, me, 'skill.delving'); p++) n += xpToNext(p);
  return n;
}

describe('Delving XP in the claimable shafts', () => {
  it('pays the first entry of each shaft room once, and nothing for other rooms', () => {
    const s = createDemoState(5, 0, 'ironvale');
    s.world = { solidAt: (): number => 0 };
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    const rooms = mineRoomsOf('ironvale');
    expect(rooms.length).toBeGreaterThan(6);
    const [a, b] = [rooms[0]!.id, rooms[1]!.id];
    feed(s, { type: 'roomChanged', who: me, from: 'none', to: a });
    expect(earned(s, me)).toBe(MINES_BALANCE.shaftRoomXp);
    feed(s, { type: 'roomChanged', who: me, from: a, to: 'none' });
    feed(s, { type: 'roomChanged', who: me, from: 'none', to: a });
    expect(earned(s, me)).toBe(MINES_BALANCE.shaftRoomXp);
    feed(s, { type: 'roomChanged', who: me, from: a, to: b });
    expect(earned(s, me)).toBe(2 * MINES_BALANCE.shaftRoomXp);
    // Someone else's entry pays the avatar nothing.
    feed(s, { type: 'roomChanged', who: me + 9, from: 'none', to: rooms[2]!.id });
    expect(earned(s, me)).toBe(2 * MINES_BALANCE.shaftRoomXp);
  });
});
