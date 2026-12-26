import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { FIXTURES } from '../../src/content/world/fixtures';
import { fxRoom } from '../../src/render/dungeonFx';

/** Every drawn room of every dungeon (POW-M8-12), read as a player on a phone would find it. */
const ROOMS = ALL_BUILT_DUNGEONS.flatMap((d) =>
  d.spec.rooms.flatMap((r, i) => {
    const fx = fxRoom(d.roomId(r.id));
    return fx ? [{ name: `${d.def.id} ${r.id}`, d, r, fx, stamp: d.stamps[i]! }] : [];
  }),
);

describe('drawn dungeon rooms', () => {
  it('have no floor walled off from the rest, but for what a gate, a drop or water keeps', () => {
    for (const { name, r, fx, stamp } of ROOMS) {
      // Nobody walks on the far side of a glass (POW-M9-07).
      if (r.extra?.mirror) continue;
      const dives = (stamp.objects ?? []).flatMap((o) => {
        const dive = FIXTURES[o.kind]?.dive;
        return dive ? [{ x: o.x, y: o.y, pair: dive.pair }] : [];
      });
      const wall = (x: number, y: number): boolean => {
        const c = fx.map[y]?.[x] ?? '#';
        // A drop and a pool can be crossed by some means. Rock and furniture cannot.
        return c !== '~' && c !== '_' && fx.solid.has(c);
      };
      const open = fx.map.flatMap((row, y) =>
        [...row].flatMap((_c, x) => (wall(x, y) ? [] : [{ x, y }])),
      );
      const seen = new Set<string>();
      const queue = [open[0]!];
      while (queue.length) {
        const { x, y } = queue.pop()!;
        const k = `${x},${y}`;
        if (seen.has(k) || wall(x, y)) continue;
        seen.add(k);
        queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
        // Down one dive hole and up its other end (POW-M9-02).
        const end = dives.find((h) => h.x === x && h.y === y);
        const pair = end && dives.find((h) => h !== end && h.pair === end.pair);
        if (pair) queue.push(pair);
      }
      // A pool or a pit may be set in the rock on its own.
      const lost = open.filter(
        (t) => !seen.has(`${t.x},${t.y}`) && !'~_'.includes(fx.map[t.y]![t.x]!),
      );
      expect(lost, `${name} walled off`).toEqual([]);
    }
  });

  it('are closed all round, and no wider than a phone sees unless a boss needs the floor', () => {
    for (const { name, d, r, fx } of ROOMS) {
      const w = fx.map[0]!.length;
      const h = fx.map.length;
      // An arch drawn in the back wall is wall (the top of the Mirror Stair, POW-M9-08).
      const wall = (c: string): string => (r.keys?.[c] === '=tile.cave_arch' ? '#' : c);
      for (let x = 0; x < w; x++)
        expect(wall(fx.map[0]![x]!) + wall(fx.map[h - 1]![x]!), name).toBe('##');
      for (const row of fx.map) expect(row[0]! + row[w - 1]!, name).toBe('##');
      // The Sleeper's hall is the widest there is (POW-M9-09).
      expect(Math.max(w, h), name).toBeLessThanOrEqual(d.def.region === 'undercroft' ? 34 : 30);
      // Two tiles of nothing between any two rooms, however the grid they are laid out on is cut.
      for (const o of ROOMS) {
        if (o.fx === fx || o.d !== d) continue;
        const apart = Math.max(
          o.fx.x0 - fx.x0 - w,
          fx.x0 - o.fx.x0 - o.fx.map[0]!.length,
          o.fx.y0 - fx.y0 - h,
          fx.y0 - o.fx.y0 - o.fx.map.length,
        );
        expect(apart, `${name} and ${o.name}`).toBeGreaterThanOrEqual(2);
      }
      const fight =
        (r.objects ?? []).length > 0 ||
        Object.values(r.keys ?? {}).some((k) => /(^|@)spawner\./.test(k));
      // The Undercroft is drawn wider than a phone sees, as the open land is: the dark is the edge down there.
      if (!fight && d.def.region !== 'undercroft') expect(w, name).toBeLessThanOrEqual(16);
    }
  });

  it('never share a look between two dungeons', () => {
    const themes = ALL_BUILT_DUNGEONS.flatMap((d) => (d.spec.theme ? [d.spec.theme] : []));
    expect(new Set(themes).size).toBe(themes.length);
  });
});
