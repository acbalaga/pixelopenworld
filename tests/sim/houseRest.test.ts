import { describe, expect, it } from 'vitest';
import { STATUSES } from '../../src/content/combat/statuses';
import { HOUSING as H } from '../../src/content/balance/housing';
import { HOUSE_1, INN_ROOM, type Interior } from '../../src/content/world/interiors';
import { createAvatar } from '../../src/sim/avatar';
import { houseRoom } from '../../src/sim/housing';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';

/** Sleeping at home (POW-M6-13): the own-bed and cozy bonuses on a night's Rested. */
const T = 16;

function sleepIn(
  room: Interior,
  owned: number,
  pieces: { piece: string; x: number; y: number }[],
): number {
  const s: SimState = createDemoState(11, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  s.region = 'dawnmeadow';
  s.home.house = owned;
  const me = createAvatar(s, 0, 0);
  s.home.rooms[room.id] = pieces.map((p) => ({ ...p, rot: 0, e: 0 }));
  const pos = s.entities.comps.pos[me]!;
  pos.x = px((room.floorOrigin.x + 1) * T + T / 2);
  pos.y = px((room.floorOrigin.y + 1) * T + T - 2);
  const run = (...commands: Parameters<typeof stepWorld>[2]['commands']): void =>
    void stepWorld(s, me, { commands, worldTick: s.tick + 1 });
  run({ type: 'scheme', scheme: 'classic' });
  run();
  run({ type: 'sleep' });
  const rested = s.entities.comps.statuses[me]!.find((x) => x.id === 'rested');
  return rested ? rested.until - s.tick : 0;
}

describe('own-bed Rested', () => {
  const base = STATUSES.rested.ticks;
  const near = { x: 1, y: 0 };

  it('the inn bed gives a plain night, and a bed at home gives it longer', () => {
    const inn = sleepIn(INN_ROOM, 0, [{ piece: 'straw_bed', ...near }]);
    expect(inn).toBeGreaterThan(base - 5);
    expect(inn).toBeLessThanOrEqual(base);
    const home = sleepIn(HOUSE_1, 1, [{ piece: 'straw_bed', ...near }]);
    expect(home).toBeGreaterThan(Math.floor((base * (100 + H.ownBedRestedPct)) / 100) - 5);
  });

  it('a better bed adds its own share, and a fireplace in the room adds the cozy share', () => {
    const oak = sleepIn(HOUSE_1, 1, [{ piece: 'oak_bed', ...near }]);
    const oakPct = H.ownBedRestedPct + (H.bedRestedPct['oak_bed'] ?? 0);
    expect(oak).toBeGreaterThan(Math.floor((base * (100 + oakPct)) / 100) - 5);
    const cozy = sleepIn(HOUSE_1, 1, [
      { piece: 'oak_bed', ...near },
      { piece: 'fireplace', x: 4, y: -1 },
    ]);
    expect(cozy).toBeGreaterThan(Math.floor((base * (100 + oakPct + H.cozyRestedPct)) / 100) - 5);
  });

  it("someone else's house room gives nothing extra", () => {
    // House 2's room, with house 1 owned.
    const other = sleepIn(HOUSE_1, 2, [{ piece: 'oak_bed', ...near }]);
    expect(other).toBeLessThanOrEqual(base);
    expect(houseRoom(2)).not.toBe(HOUSE_1.id);
  });
});
