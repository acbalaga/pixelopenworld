import type { HomeKind } from '../../content/balance/housing';
import { PALETTE } from '../../content/sprites/palette';
import { LAND_STRINGS as S } from '../../content/strings/land';
import {
  Cell,
  CELL_COLOR,
  MAP_MARK,
  MAP_OWN,
  MAP_PAPER,
  terrainCell,
} from '../../content/world/mapStyle';
import { footprint } from '../../sim/homestead';
import { siteIsHere, type Rect, type Site } from '../../sim/sites';
import type { SimState } from '../../sim/state';
import { CHUNK_TILES } from '../../sim/world/chunk';
import { el } from './parts';

/**
 * The player's land from above (POW-M12-35): its ground as far as it is loaded, what stands, chalk where
 * something is planned, and the player. A tap says which tile.
 */
const color = (i: number): string => PALETTE[i] as string;
const FITS = '#a6c75a';
const NOT = '#c2402a';

export interface PictureMarks {
  /** What is about to be placed, and whether it fits. */
  ghost: (Rect & { fits: boolean }) | null;
  /** The structure whose card is open. */
  open: number | null;
  player: { x: number; y: number } | null;
}

/** Canvas px to a tile: enough that a tile is a clean square on any phone. */
const sizeOf = (on: Site): number => Math.max(8, Math.floor(640 / on.area.w));

export function landPicture(
  state: SimState,
  on: Site,
  marks: PictureMarks,
  onTap: (x: number, y: number) => void,
): HTMLCanvasElement {
  const { area } = on;
  const k = sizeOf(on);
  const c = el('canvas', 'pow-land');
  c.width = area.w * k;
  c.height = area.h * k;
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', S.picture);
  c.addEventListener('click', (e) => {
    const r = c.getBoundingClientRect();
    if (r.width === 0) return;
    const x = Math.floor(((e.clientX - r.left) / r.width) * area.w);
    const y = Math.floor(((e.clientY - r.top) / r.height) * area.h);
    onTap(area.x + x, area.y + y);
  });
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const box = (r: Rect, inset = 0): [number, number, number, number] => [
    (r.x - area.x) * k + inset,
    (r.y - area.y) * k + inset,
    r.w * k - inset * 2,
    r.h * k - inset * 2,
  ];
  ground(ctx, state, on, k);
  for (const b of on.built) {
    const at = footprint(b);
    ctx.fillStyle = color(FILL[b.kind]);
    ctx.fillRect(...box(at));
    if (b.kind === 'plot') rows(ctx, box(at), k);
    ctx.strokeStyle = color(b.id === marks.open ? MAP_MARK.request : MAP_MARK.ink);
    ctx.lineWidth = b.id === marks.open ? 4 : 2;
    ctx.strokeRect(...box(at, ctx.lineWidth / 2));
  }
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = color(3);
  for (const p of state.homestead.plan ?? [])
    if (p.site === on.id) ctx.strokeRect(...box(footprint(p), 1));
  ctx.setLineDash([]);
  if (marks.ghost) {
    ctx.fillStyle = marks.ghost.fits ? FITS : NOT;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(...box(marks.ghost));
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color(3);
    ctx.lineWidth = 3;
    ctx.strokeRect(...box(marks.ghost, 1.5));
  }
  const me = marks.player;
  if (me) {
    const [x, y] = [(me.x - area.x + 0.5) * k, (me.y - area.y + 0.5) * k];
    ctx.beginPath();
    ctx.arc(x, y, Math.max(5, k * 0.7), 0, Math.PI * 2);
    ctx.fillStyle = color(MAP_MARK.player);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color(MAP_MARK.ink);
    ctx.stroke();
  }
  return c;
}

const FILL: Readonly<Record<HomeKind, number>> = {
  plot: MAP_OWN.plot,
  pen: MAP_OWN.pen,
  store: MAP_OWN.house,
  stable: MAP_OWN.house,
  workshop: MAP_MARK.rumor,
  waystone: MAP_MARK.waystone,
};

/** Furrows across a plot, so it reads as one without its color. */
function rows(
  ctx: CanvasRenderingContext2D,
  [x, y, w, h]: readonly [number, number, number, number],
  k: number,
): void {
  ctx.fillStyle = color(CELL_COLOR[Cell.Crop]!.ink);
  for (let j = k / 2; j < h; j += k) ctx.fillRect(x + 3, y + j - 1, w - 6, 2);
}

/** The ground tile by tile. What is in the way shows darker, and ground that is not loaded is blank. */
function ground(ctx: CanvasRenderingContext2D, state: SimState, on: Site, k: number): void {
  const { area } = on;
  const src = siteIsHere(state, on) ? state.stream?.source : undefined;
  ctx.fillStyle = color(MAP_PAPER);
  ctx.fillRect(0, 0, area.w * k, area.h * k);
  for (let y = 0; y < area.h; y++)
    for (let x = 0; x < area.w; x++) {
      const [tx, ty] = [area.x + x, area.y + y];
      const c = src?.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
      if (!c) continue;
      const i = (ty - c.cy * CHUNK_TILES) * CHUNK_TILES + (tx - c.cx * CHUNK_TILES);
      const cell = CELL_COLOR[terrainCell(c.ground[i] ?? 0)] ?? CELL_COLOR[Cell.Grass]!;
      ctx.fillStyle = color(cell.fill);
      ctx.fillRect(x * k, y * k, k, k);
      if (c.collision[i] === 0) continue;
      ctx.fillStyle = color(cell.ink);
      ctx.fillRect(x * k, y * k, k, k);
    }
}
