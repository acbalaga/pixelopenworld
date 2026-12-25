import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import {
  LODGE_HALL_POST,
  LODGE_INNER_HALL,
  LODGE_OATH_DOOR,
} from '../../src/content/world/stamps/whisperwood';
import { createAvatar } from '../../src/sim/avatar';
import { atOwnHall, hallOf } from '../../src/sim/guild';
import { getComp } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { interactFixture, spawnFixture } from '../../src/sim/systems/fixtures';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

function at(kind: string): { s: SimState; me: number; id: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const me = createAvatar(s, px(10 * 16 + 8), px(11 * 16 + 16));
  getComp(s.entities, me, 'avatar')!.facing = 0;
  const id = spawnFixture(s, kind, 10, 10);
  return { s, me, id };
}

describe("the Wardens' inner hall (POW-M8-03C3)", () => {
  it('keeps its door shut to a stranger', () => {
    const { s, me, id } = at('fixture.ww_oath_door');
    expect(getComp(s.entities, id, 'body')!.solid).toBe(true);
    interactFixture(s, me);
    expect(getComp(s.entities, id, 'fixture')!.open).toBeFalsy();
    expect(s.events.list.some((e) => e.type === 'doorLocked')).toBe(true);
  });

  it("opens for good once Ysolde's night watch is done", () => {
    const { s, me, id } = at('fixture.ww_oath_door');
    const j = getComp(s.entities, me, 'journal')!;
    j.requests['request.oath_watch'] = { state: 'ready' } as (typeof j.requests)[string];
    interactFixture(s, me);
    expect(getComp(s.entities, id, 'fixture')!.open).toBeFalsy();
    j.requests['request.oath_watch']!.state = 'done';
    interactFixture(s, me);
    expect(getComp(s.entities, id, 'fixture')!.open).toBe(true);
    expect(getComp(s.entities, id, 'body')!.solid).toBe(false);
    expect(s.events.list.some((e) => e.type === 'doorOpened')).toBe(true);
  });

  it('opens for a Warden who joined without the oath, and for no other guild', () => {
    const other = at('fixture.ww_oath_door');
    other.s.guild.id = 4;
    interactFixture(other.s, other.me);
    expect(getComp(other.s.entities, other.id, 'fixture')!.open).toBeFalsy();
    const warden = at('fixture.ww_oath_door');
    warden.s.guild.id = 10;
    interactFixture(warden.s, warden.me);
    expect(getComp(warden.s.entities, warden.id, 'fixture')!.open).toBe(true);
  });

  it("holds the Wardens of the Fog's own hall post, and a Warden's stash is there", () => {
    expect(hallOf(10)).toBe(10);
    // Guild 1, the Iron Oath, has its own hall since POW-M8-08 part C1, and guild 3, the Folded Map,
    // since POW-M9-07 part B; guild 8 still has none.
    expect(hallOf(3)).toBe(3);
    expect(hallOf(8)).toBe(0);
    expect(FIXTURES['fixture.guild_hall_wardens']).toMatchObject({ type: 'guildHall', hall: 10 });
    const { s, me } = at('fixture.guild_hall_wardens');
    s.guild.id = 10;
    expect(atOwnHall(s, me)).toBe(true);
  });

  it('is walled all round in the baked map but for its door, with the post on open floor', () => {
    const files = bakeRegion(WHISPERWOOD, STAMPS);
    const lodge = WHISPERWOOD.placements.find((p) => p.stamp === 'wardens_lodge')!;
    const solid = (sx: number, sy: number): boolean => {
      const x = lodge.x + sx;
      const y = lodge.y + sy;
      const c = decodeChunk(
        files.get(
          `whisperwood/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== Solid.None;
    };
    const { x, y, w, h } = LODGE_INNER_HALL;
    for (let i = x; i < x + w; i++) {
      expect(solid(i, y), `top ${i}`).toBe(true);
      expect(solid(i, y + h - 1), `bottom ${i}`).toBe(i !== LODGE_OATH_DOOR.x);
    }
    for (let j = y; j < y + h; j++) {
      expect(solid(x, j)).toBe(true);
      expect(solid(x + w - 1, j)).toBe(true);
    }
    expect(solid(LODGE_HALL_POST.x, LODGE_HALL_POST.y)).toBe(false);
    // Outside the door is open ground, so the door can be reached.
    expect(solid(LODGE_OATH_DOOR.x, LODGE_OATH_DOOR.y + 1)).toBe(false);
  });
});
