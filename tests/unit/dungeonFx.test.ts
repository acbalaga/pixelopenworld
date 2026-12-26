import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { FIXTURES } from '../../src/content/world/fixtures';
import {
  DARK_SIGHT,
  drawDarkness,
  drawDungeonFloor,
  drawExit,
  fxRoom,
  knowsExits,
  studPath,
  type FxPen,
} from '../../src/render/dungeonFx';

/** Records what is drawn, for looking at. */
function pen() {
  const sprites: { id: string; frame: string; x: number; y: number }[] = [];
  const rects: { x: number; y: number; w: number; h: number; alpha: number }[] = [];
  const p: FxPen = {
    sprite: (_l, id, frame, x, y) => void sprites.push({ id, frame, x, y }),
    rect: (_l, x, y, w, h, _c, alpha = 1) => void rects.push({ x, y, w, h, alpha }),
    light: () => {},
  };
  return { p, sprites, rects };
}

describe('the ways out of a dark room', () => {
  it('show for someone whose Path knows them, and for nobody else', () => {
    expect(knowsExits([])).toBe(false);
    expect(knowsExits([{ stat: 'attack', add: 5 }])).toBe(false);
    expect(knowsExits([{ stat: 'darkRoomExits', add: 1 }])).toBe(true);
    const { p, rects } = pen();
    drawExit(p, { tx: 3, ty: 4 }, 0);
    for (const r of rects) {
      expect(r.x).toBeGreaterThanOrEqual(48);
      expect(r.x + r.w).toBeLessThanOrEqual(64);
      expect(r.y).toBeGreaterThanOrEqual(64);
      expect(r.y + r.h).toBeLessThanOrEqual(80);
    }
    expect(rects.length).toBeGreaterThan(0);
  });
});

describe('the studs between a plate and its gate', () => {
  it('run round walls with the fewest turns, and leave both ends out', () => {
    const map = ['#####', '#...#', '#.#.#', '#.#.#', '#####'];
    const path = studPath({ map, solid: new Set(['#']) }, { x: 1, y: 3 }, { x: 3, y: 3 });
    expect(path).toEqual([
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 2 },
    ]);
  });

  it('light up with the plate', () => {
    const d =
      ALL_BUILT_DUNGEONS.find((b) => b.def.id === 'dungeon.sunken_deeps') ?? ALL_BUILT_DUNGEONS[2];
    const room = d.spec.rooms.find((r) =>
      Object.values(r.keys ?? {}).includes('fixture.sd_plate_a'),
    )!;
    const fx = fxRoom(d.roomId(room.id))!;
    const stamp = d.stamps[d.spec.rooms.indexOf(room as never)]!;
    const all = (open: boolean) =>
      (stamp.objects ?? []).map((o) => ({
        kind: o.kind,
        tx: fx.x0 + o.x,
        ty: fx.y0 + o.y,
        open,
      }));
    for (const open of [false, true]) {
      const { p, sprites } = pen();
      drawDungeonFloor(p, fx, all(open), 0);
      const pips = sprites.filter((s) => s.id === 'fx.dg_pip');
      expect(pips.length).toBeGreaterThan(4);
      expect(new Set(pips.map((s) => s.frame))).toEqual(new Set([open ? 'on' : 'off']));
    }
  });

  it('reach every gate that waits for a plate in the same drawn room', () => {
    for (const d of ALL_BUILT_DUNGEONS)
      d.spec.rooms.forEach((r, i) => {
        const fx = fxRoom(d.roomId(r.id));
        // A stud can't run through a glass to the plate on its far side (POW-M9-07).
        if (!fx || r.extra?.mirror) return;
        // Nor over a drop that only a hanging floor crosses (POW-M9-08).
        if (d.stamps[i]!.objects?.some((o) => FIXTURES[o.kind]?.mover?.floor)) return;
        const objects = d.stamps[i]!.objects ?? [];
        for (const g of objects) {
          const plate = FIXTURES[g.kind]?.type === 'gate' ? FIXTURES[g.kind]?.plate : undefined;
          const from = objects.find((o) => o.kind === plate);
          if (!from || Math.abs(from.x - g.x) + Math.abs(from.y - g.y) < 2) continue;
          expect(
            studPath(fx, from, g).length,
            `${d.def.id} ${r.id}: ${plate} to ${g.kind}`,
          ).toBeGreaterThan(0);
        }
      });
  });
});

describe('the dark of an unlit room', () => {
  it('covers the view but for the ground close by', () => {
    const { p, rects } = pen();
    const view = { x: 100, y: 200, w: 198, h: 352 };
    const at = { x: 180, y: 380 };
    drawDarkness(p, view, at, '#000000');
    const cover = (x: number, y: number): number =>
      rects.reduce(
        (a, r) =>
          x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h ? Math.max(a, r.alpha) : a,
        0,
      );
    expect(cover(at.x, at.y)).toBe(0);
    for (let y = view.y; y < view.y + view.h; y += 3)
      for (let x = view.x; x < view.x + view.w; x += 3)
        if (Math.hypot(x - at.x, y - at.y) > DARK_SIGHT + 2) expect(cover(x, y)).toBe(1);
  });
});
