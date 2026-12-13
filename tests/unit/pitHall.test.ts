import { describe, expect, it } from 'vitest';
import { PIT_DUELS } from '../../src/content/balance/pit';
import { PIT } from '../../src/content/balance/travelers';
import { DUNGEON_SPAWNS } from '../../src/content/regions/dawnmeadow/creatures/dungeonSpawners';
import { ROOMS, roomAt } from '../../src/content/world/rooms';
import { BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { HOUSES, INTERIORS, PIT_HALL, WORLD_INTERIORS } from '../../src/content/world/interiors';
import { FIXTURES } from '../../src/content/world/fixtures';
import { createAvatar } from '../../src/sim/avatar';
import { px } from '../../src/sim/kernel/fixed';
import { playerInPit } from '../../src/sim/pitBouts';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import { hallActive, ledgeSpot, floorSpot } from '../../src/sim/travelers/hall';
import { addFlag } from '../../src/sim/travelers/pit';
import { tilesetId } from '../../src/content/world/tileset';

/** The Pit hall (POW-M6-21): a room of its own at the ring's edge, not a dungeon, not a house. */
describe('the Pit hall', () => {
  it('is a room the world builds, but neither a dungeon nor a house', () => {
    expect(WORLD_INTERIORS).toContain(PIT_HALL);
    expect(INTERIORS).not.toContain(PIT_HALL);
    expect(HOUSES).not.toContain(PIT_HALL);
    expect(BUILT_DUNGEONS.some((d) => d.rooms().some((r) => r.id === PIT_HALL.roomId))).toBe(false);
    expect(ROOMS.length).toBeGreaterThan(0);
    // The dungeon counts are as they were: the hall adds none.
    expect(BUILT_DUNGEONS.length).toBe(16);
  });

  it('has no creature, no spawner and no party activity', () => {
    expect(DUNGEON_SPAWNS.some((s) => s.includes('hall') || s.includes('pit'))).toBe(false);
    const kinds = PIT_HALL.fixtures().map((f) => f.kind);
    expect(kinds.every((k) => k.startsWith('fixture.pithall_'))).toBe(true);
    expect(kinds.some((k) => k.includes('spawner'))).toBe(false);
  });

  it('is about two and a half times the ring, with ledges on three sides for sixteen', () => {
    const ring = 9 * 6;
    expect(PIT_HALL.w * PIT_HALL.h).toBeGreaterThan(ring * 2);
    expect(PIT_HALL.w * PIT_HALL.h).toBeLessThan(ring * 3.2);
    const spots = new Set<string>();
    for (let n = 0; n < PIT_DUELS.hallSpectators; n++) {
      const s = ledgeSpot(n);
      expect(s, `ledge ${n}`).not.toBeNull();
      spots.add(`${s!.x},${s!.y}`);
    }
    expect(spots.size).toBe(PIT_DUELS.hallSpectators);
    expect(ledgeSpot(PIT_DUELS.hallSpectators)).toBeNull();
    expect(floorSpot(0)).not.toBeNull();
  });

  it('shows an arch from both sides', () => {
    const rows = PIT_HALL.stamps[0]!.layers.object ?? [];
    const exit = { x: PIT_HALL.door.x + 1, y: PIT_HALL.h };
    const near = [
      [0, 0],
      [0, 1],
      [0, -1],
      [-1, 0],
      [1, 0],
    ].some(([dx, dy]) => rows[exit.y + dy!]?.[exit.x + dx!] === 'A');
    expect(near, 'an arch inside').toBe(true);
    expect(tilesetId('tile.cave_arch')).toBeGreaterThan(0);
    expect(FIXTURES[PIT_HALL.kinds.out]?.type).toBe('portal');
    expect(FIXTURES[PIT_HALL.kinds.in]?.type).toBe('portal');
    expect(PIT_HALL.outside().map((o) => o.kind)).toContain(PIT_HALL.kinds.out);
  });

  it('stays reachable and the player stays in it after a reload with the Pit open', () => {
    const s = createDemoState(3, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    s.region = 'dawnmeadow';
    createAvatar(
      s,
      px((PIT_HALL.floorOrigin.x + 5) * 16 + 8),
      px((PIT_HALL.floorOrigin.y + 10) * 16 + 14),
    );
    addFlag(s, PIT.flags.open);
    expect(hallActive(s)).toBe(true);
    expect(playerInPit(s)).toBe(true);
    const back = deserializeState(serializeState(s), { solidAt: (): number => 0 });
    back.region = 'dawnmeadow';
    expect(hallActive(back)).toBe(true);
    expect(playerInPit(back)).toBe(true);
    const door = PIT_HALL.outside()[0]!;
    expect(roomAt(door.x, door.y, 'dawnmeadow')?.id).not.toBe(PIT_HALL.roomId);
  });
});
