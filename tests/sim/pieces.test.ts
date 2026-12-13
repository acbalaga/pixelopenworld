import { describe, expect, it } from 'vitest';
import { HOUSING as H } from '../../src/content/balance/housing';
import { HOUSE_1 } from '../../src/content/world/interiors';
import { createAvatar } from '../../src/sim/avatar';
import { DAY_TICKS } from '../../src/sim/farming';
import { countItem } from '../../src/sim/items';
import { px } from '../../src/sim/kernel/fixed';
import { POT_TICKS, placedByEntity, usePiece } from '../../src/sim/pieces';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';

/** Pieces that do something (POW-M6-13): a pot grows a herb, a stand and a tank open a view. */
const T = 16;

function home(): { s: SimState; me: number; tick: () => void } {
  const s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.region = 'dawnmeadow';
  s.home.house = 1;
  const me = createAvatar(s, 0, 0);
  s.home.rooms[HOUSE_1.id] = [
    { piece: 'potted_fern', x: 1, y: 1, rot: 0, e: 0, t: 0 },
    { piece: 'trophy_stand', x: 3, y: 1, rot: 0, e: 0 },
  ];
  const pos = s.entities.comps.pos[me]!;
  pos.x = px((HOUSE_1.floorOrigin.x + 2) * T + T / 2);
  pos.y = px((HOUSE_1.floorOrigin.y + 3) * T + T - 2);
  const tick = (): void => void stepWorld(s, me, { commands: [], worldTick: s.tick + 1 });
  tick();
  tick();
  return { s, me, tick };
}

describe('a planted pot', () => {
  it('grows a herb in potHerbDays, gives it once, and starts over', () => {
    const { s, me } = home();
    expect(POT_TICKS).toBe(H.potHerbDays * DAY_TICKS);
    const pot = s.home.rooms[HOUSE_1.id]![0]!;
    expect(placedByEntity(s, pot.e)).toBe(pot);
    s.events.list.length = 0;
    usePiece(s, me, pot.e);
    expect(s.events.list.some((e) => e.type === 'potGrowing')).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.dewmint')).toBe(0);
    s.tick = POT_TICKS + 5;
    s.events.list.length = 0;
    usePiece(s, me, pot.e);
    expect(s.events.list.some((e) => e.type === 'potHarvested')).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.dewmint')).toBe(1);
    expect(s.ledger.itemsMade['pot']?.['item.dewmint']).toBe(1);
    // Again at once: nothing, it is growing again.
    usePiece(s, me, pot.e);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.dewmint')).toBe(1);
    expect(pot.t).toBe(POT_TICKS + 5);
  });

  it('a trophy stand opens a view and gives nothing', () => {
    const { s, me } = home();
    const stand = s.home.rooms[HOUSE_1.id]![1]!;
    s.events.list.length = 0;
    usePiece(s, me, stand.e);
    expect(s.events.list.some((e) => e.type === 'pieceOpened')).toBe(true);
  });
});
