import { DESERT } from '../content/balance/desert';
import { CAMP_REGION, campGate, inMirage } from '../content/world/camps';
import { FIXTURES } from '../content/world/fixtures';
import { shadowAt, TILE_HEIGHT } from '../content/world/shade';
import { PALETTE } from '../content/sprites/palette';
import { campNow, inDesert } from '../sim/desert';
import { isPresent } from '../sim/fixturePresent';
import type { EntityId } from '../sim/kernel/entities';
import type { SimState } from '../sim/state';
import { minuteOfDay } from '../sim/time';
import type { FxPen } from './dungeonFx';
import type { LandmarkBox } from './edgeMarkers';
import { Layer } from './renderer';

/**
 * The Glass Desert's own drawing (POW-M9-06, regions/07 "Rules of the desert"): the shade tall things
 * throw, what isn't there and how it goes, the smoke over the caravan's camp, and Manyfold's four
 * others. The shade is drawn from the same heights and the same sun the sim cools by.
 */
const TILE = 16;
/** Shade is marked in half tiles, so its edge follows a wall's and not the grid's. */
const HALF = TILE / 2;
const SHADE = { color: PALETTE[12] as string, alpha: 0.26 } as const;

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A run of shaded half tiles: x, y and width in half tiles. */
export type ShadeRun = readonly [x: number, y: number, w: number];

/**
 * The shaded half tiles of a rectangle of tiles, as runs along each row. It walks the tall things in
 * and near the rectangle and lays each one's shadow down; the tall things themselves stay lit.
 */
export function shadeRuns(
  objectAt: (tx: number, ty: number) => number,
  box: { x0: number; y0: number; x1: number; y1: number },
  cast: { x: number; y: number },
): ShadeRun[] {
  const max = DESERT.shade.maxHeight;
  const reachX = Math.ceil(Math.abs(cast.x) * max);
  const reachY = Math.ceil(Math.abs(cast.y) * max);
  const [w, h] = [(box.x1 - box.x0) * 2, (box.y1 - box.y0) * 2];
  const marks = new Uint8Array(w * h);
  const tall = new Uint8Array(w * h);
  for (let ty = box.y0 - reachY; ty < box.y1 + reachY; ty++)
    for (let tx = box.x0 - reachX; tx < box.x1 + reachX; tx++) {
      const height = TILE_HEIGHT.get(objectAt(tx, ty));
      if (height === undefined) continue;
      const [ox, oy] = [(tx - box.x0) * 2, (ty - box.y0) * 2];
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const)
        if (ox + i >= 0 && ox + i < w && oy + j >= 0 && oy + j < h) tall[(oy + j) * w + ox + i] = 1;
      for (let z = 0.25; z <= height; z += 0.25) {
        const x = Math.round(ox + cast.x * z * 2);
        const y = Math.round(oy + cast.y * z * 2);
        for (let j = Math.max(0, y); j < Math.min(h, y + 2); j++)
          for (let i = Math.max(0, x); i < Math.min(w, x + 2); i++) marks[j * w + i] = 1;
      }
    }
  const out: ShadeRun[] = [];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (marks[j * w + i] !== 1 || tall[j * w + i] === 1) continue;
      const from = i;
      while (i < w && marks[j * w + i] === 1 && tall[j * w + i] === 0) i++;
      out.push([box.x0 * 2 + from, box.y0 * 2 + j, i - from]);
    }
  return out;
}

/** How much of a mirage shows to somebody `d` tiles off: all of it far away, none of it close. */
export function mirageAlpha(d: number): number {
  const M = DESERT.mirage;
  return Math.max(0, Math.min(1, (d - M.gone) / (M.fades - M.gone)));
}

export class DesertView {
  private key = '';
  private runs: ShadeRun[] = [];

  constructor(private readonly state: SimState) {}

  get on(): boolean {
    return inDesert(this.state);
  }

  /** The shade on the ground, under everything that stands on it. */
  drawShade(pen: FxPen, view: View): void {
    const world = this.state.world;
    if (!this.on || !world?.objectAt) return;
    const minute = minuteOfDay(this.state.worldTick);
    const cast = shadowAt(minute);
    if (!cast) return;
    const x0 = Math.floor(view.x / TILE);
    const y0 = Math.floor(view.y / TILE);
    const x1 = x0 + Math.ceil(view.w / TILE) + 1;
    const y1 = y0 + Math.ceil(view.h / TILE) + 1;
    const key = `${x0},${y0},${x1},${y1},${Math.floor(minute * 4)}`;
    if (key !== this.key) {
      this.key = key;
      this.runs = shadeRuns((tx, ty) => world.objectAt!(tx, ty), { x0, y0, x1, y1 }, cast);
    }
    for (const [x, y, w] of this.runs)
      pen.rect(Layer.Detail, x * HALF, y * HALF, w * HALF, HALF, SHADE.color, SHADE.alpha);
  }

  /** What isn't there, trembling, and gone before anybody reaches it. Smoked glasses thin it to glass. */
  drawMirages(pen: FxPen, who: EntityId, now: number, still: boolean): void {
    if (!this.on) return;
    const e = this.state.entities.comps;
    const me = e.pos[who];
    if (!me) return;
    const clear = e.inventory[who]?.equipment.head?.item === 'item.glasses_smoked';
    for (const id of e.fixture.keys()) {
      const f = e.fixture[id];
      const p = e.pos[id];
      const def = f ? FIXTURES[f.kind] : undefined;
      if (!p || !def?.sprite || !def.when || !('mirage' in def.when)) continue;
      if (!isPresent(this.state, who, def)) continue;
      const a = mirageAlpha(Math.hypot(p.x - me.x, p.y - me.y) / 256 / TILE);
      if (a <= 0) continue;
      const x = Math.round(p.x / 256);
      const y = Math.round(p.y / 256);
      const wave = still ? 0 : Math.round(Math.sin(now / 380 + id) * 1.4);
      pen.sprite(Layer.Objects, def.sprite, 'base', x, y, a * (clear ? 0.25 : 0.9));
      if (wave !== 0) pen.sprite(Layer.Objects, def.sprite, 'base', x + wave, y, a * 0.22);
    }
  }

  /** The smoke over the camp, tall enough to find it by. */
  drawSmoke(pen: FxPen, now: number, still: boolean): void {
    if (!this.on) return;
    const g = campGate(campNow(this.state));
    const k = still ? 0 : Math.floor(now / 420) % 3;
    const x = g.x * TILE + 8;
    const y = g.y * TILE - 26;
    pen.sprite(Layer.Overhead, `fx.camp_smoke_${k}`, 'base', x, y, 0.75);
    pen.sprite(Layer.Overhead, `fx.camp_smoke_${(k + 1) % 3}`, 'base', x, y - 124, 0.45);
  }

  /** The camp as a landmark for the screen's edge, or null inside the city or out of the region. */
  campBox(x: number, y: number): LandmarkBox | null {
    if (!this.on || inMirage(CAMP_REGION, Math.floor(x / TILE), Math.floor(y / TILE))) return null;
    const g = campGate(campNow(this.state));
    return { id: 'mirage', x: g.x * TILE - 16, y: g.y * TILE - 150, w: 48, h: 166 };
  }
}

/** Where Manyfold's four others stand round the one that throws a shadow, in px, at a moment. */
export function manyfoldOthers(now: number): { x: number; y: number }[] {
  const turn = now / 5200;
  return [0, 1, 2, 3].map((i) => {
    const a = turn + (i / 4) * Math.PI * 2;
    return { x: Math.round(Math.cos(a) * 46), y: Math.round(Math.sin(a) * 30) };
  });
}
