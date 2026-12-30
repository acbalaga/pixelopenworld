import { describe, expect, it } from 'vitest';
import { FAR, FAR_GROUND } from '../../src/content/balance/unwritten';
import { STATIONS } from '../../src/content/items/stations';
import { TILESET } from '../../src/content/world/tileset';
import { FAR_VENT_KIND } from '../../src/content/world/unwritten/fixtures';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { farLight } from '../../src/render/farSights';
import { stationOf } from '../../src/sim/crafting';
import { inTallGrass } from '../../src/sim/far';
import { getComp } from '../../src/sim/kernel/entities';
import { deserializeState, serializeState } from '../../src/sim/state';
import { DAY_TICKS } from '../../src/sim/time';
import { farChunk } from '../../src/sim/world/far';
import { landAt, trackStray } from '../../src/sim/world/far/place';
import { nearestOutpost } from '../../src/sim/world/far/outposts';
import { FarBot } from '../support/farBot';

const from = farLanding(FAR_WAYS[0]!);

describe('the ground of the Unwritten (design/17, Six lands)', () => {
  /** A tile of tall grass with more of it to the south. */
  const grass = (() => {
    for (let r = 2; r < 200; r++)
      for (const [cx, cy] of [
        [Math.floor(from.x / 32) - r, Math.floor(from.y / 32)],
        [Math.floor(from.x / 32) - r, Math.floor(from.y / 32) - 9],
      ] as const) {
        if (landAt(cx * 32 + 16, cy * 32 + 16) !== 'long_grass') continue;
        const c = farChunk(cx, cy);
        const tall = (x: number, y: number): boolean =>
          TILESET[(c.object[y * 32 + x] ?? 0) - 1]?.startsWith('tile.long_grass_') ?? false;
        for (let y = 4; y < 28; y++)
          for (let x = 4; x < 28; x++)
            if (tall(x, y) && tall(x, y + 1)) return { x: cx * 32 + x, y: cy * 32 + y };
      }
    throw new Error('no grass');
  })();

  it('is cut by a swing, hides nobody where it was cut, and has grown back in a day', () => {
    const bot = new FarBot(grass);
    expect(inTallGrass(bot.s, bot.me)).toBe(true);
    getComp(bot.s.entities, bot.me, 'avatar')!.facing = 4;
    getComp(bot.s.entities, bot.me, 'fighter')!.scheme = 'classic';
    bot.tick({ type: 'attack' });
    bot.wait(2);
    expect(inTallGrass(bot.s, bot.me)).toBe(false);
    const cut = bot.s.far!.cut!;
    expect(Object.keys(cut)).toContain(`${grass.x},${grass.y + 1}`);

    const again = deserializeState(serializeState(bot.s));
    expect(again.far!.cut).toEqual(cut);

    bot.s.worldTick += DAY_TICKS;
    bot.wait(31);
    expect(bot.s.far?.cut).toBeUndefined();
    expect(inTallGrass(bot.s, bot.me)).toBe(true);
  });

  it('is laid flat by a roll, which is there for every thumb', () => {
    const bot = new FarBot(grass);
    bot.tick({ type: 'dodge', dir: 4 });
    bot.wait(12);
    expect(Object.keys(bot.s.far!.cut!)).toContain(`${grass.x},${grass.y + 1}`);
  });

  it('remembers no more cut grass than a save has room for', () => {
    const bot = new FarBot(grass);
    const later = bot.s.worldTick + DAY_TICKS;
    bot.s.far = {
      ...{ done: {}, furthest: 0, seen: [], read: [] },
      cut: Object.fromEntries(Array.from({ length: 900 }, (_, i) => [`${i},0`, later + i])),
    };
    bot.wait(31);
    expect(Object.keys(bot.s.far.cut!)).toHaveLength(FAR_GROUND.cutKept);
    expect(bot.s.far.cut!['899,0']).toBeDefined();
  });

  it('cooks what a pot does on a steam vent', () => {
    let at: { x: number; y: number } | null = null;
    for (let i = 0; i < 4000 && !at; i++) {
      const [cx, cy] = [
        Math.floor(from.x / 32) - 2 - (i % 60),
        Math.floor(from.y / 32) - Math.floor(i / 60),
      ];
      const v = farChunk(cx, cy).objects.find((o) => o.kind === FAR_VENT_KIND);
      if (v) at = { x: cx * 32 + v.x, y: cy * 32 + v.y };
    }
    const bot = new FarBot({ x: at!.x, y: at!.y + 1 });
    getComp(bot.s.entities, bot.me, 'avatar')!.facing = 0;
    bot.wait(1);
    expect(stationOf(bot.s, bot.me)).toBe(STATIONS['camp_pot']);
  });
});

describe('the ways out (design/17)', () => {
  it('end their old tracks at an outpost', () => {
    for (const way of FAR_WAYS) {
      const l = farLanding(way);
      const n = FAR.track.length;
      const off = trackStray(way, n);
      const end = way.dir.x
        ? { x: l.x + way.dir.x * n, y: l.y + off }
        : { x: l.x + off, y: l.y + way.dir.y * n };
      const o = nearestOutpost(end.x, end.y)!;
      expect(Math.max(Math.abs(o.x - end.x), Math.abs(o.y - end.y)), way.id).toBeLessThan(32);
    }
  });

  it('are hinted at by a light past the cliffs that moves and one past the palace that does not', () => {
    expect(farLight('frostspine', 0)).not.toEqual(farLight('frostspine', 3000));
    expect(farLight('crown', 0)).toEqual(farLight('crown', 3000));
    expect(farLight('dawnmeadow', 0)).toBeNull();
  });
});
