import { SHADOW } from '../content/sprites/palette';
import { LIT } from '../content/sprites/storybook';
import { BANK, EDGE_SHADE, GROUND_LOOK, GROUND_TONE } from '../content/world/groundLook';
import type { Atlas } from './atlas';
import {
  GroundEdge,
  GroundTone,
  HARD,
  LIGHT,
  RANK,
  SHADE,
  SHORE,
  SPAN,
  TONE,
  WET,
  type GroundWindow,
} from './groundEdge';

const TILE_PX = 16;

/** Draws what a square of ground alone cannot: where grounds meet, and the wide light over them. */
export class GroundPainter {
  private readonly edge = new GroundEdge();
  private readonly tone = new GroundTone();
  /** By px: the ground whose edge line is there, or 0. */
  private readonly line = new Uint8Array(SPAN * SPAN);
  private readonly bank = new Uint8Array(SPAN * SPAN);
  private readonly shade = new Uint8Array(SPAN * SPAN);
  private readonly lit = new Uint8Array(SPAN * SPAN);

  constructor(
    private readonly atlas: Atlas,
    /** The pictures of a tile that is one ground through and through, from the lowest up. */
    private readonly pictures: (terrain: number, hash: number, phase: number) => readonly number[],
  ) {}

  /** Paints over tile (x, y) of a window, whose own ground is drawn already at (px, py). */
  paint(
    ctx: CanvasRenderingContext2D,
    ground: GroundWindow,
    x: number,
    y: number,
    at: { tx: number; ty: number; px: number; py: number; hash: number; phase: number },
    terrain: number,
  ): void {
    const edged = this.edge.solve(ground, x, y, at.tx, at.ty);
    if (edged) this.paintEdges(ctx, at.px, at.py, at.hash, at.phase);
    this.paintTone(ctx, at, edged, terrain);
  }

  /**
   * The other grounds that reach into a tile, the line along each edge, and the shade it throws. The
   * light is from the top left, so what lies lower is shaded under it and to its right.
   */
  private paintEdges(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    hash: number,
    phase: number,
  ): void {
    const { owner, kinds } = this.edge;
    for (let k = 1; k < kinds.length; k++) {
      const kind = kinds[k] as number;
      this.stencil(ctx, px, py, this.pictures(kind, hash, phase), owner, kind);
    }
    this.findLines();
    for (const kind of kinds) {
      const g = GROUND_LOOK.get(kind);
      if (g) this.fill(ctx, px, py, this.line, kind, g.edge, 1);
    }
    if (this.edge.hasWet) this.fill(ctx, px, py, this.bank, 1, SHADOW, BANK.alpha);
    this.fill(ctx, px, py, this.shade, 1, SHADOW, EDGE_SHADE);
  }

  /**
   * Where the lines and shades of a tile's edges go. The line is the px of the ground on top that
   * touch what lies under it. Water's own line is where it meets land, foam or the dark of a pond's
   * rim, but not along a jetty.
   */
  private findLines(): void {
    const { owner, wet, hasWet } = this.edge;
    const { line, bank, shade } = this;
    for (let y = 1; y <= TILE_PX; y++)
      for (let i = y * SPAN + 1, end = i + TILE_PX; i < end; i++) {
        const own = owner[i] as number;
        const left = owner[i - 1] as number;
        const right = owner[i + 1] as number;
        const up = owner[i - SPAN] as number;
        const down = owner[i + SPAN] as number;
        const r = RANK[own] as number;
        shade[i] = 0;
        line[i] = 0;
        if (hasWet) bank[i] = (wet[i] as number) > BANK.reach && SHORE[own] === 1 ? 1 : 0;
        if (r === HARD || (left === own && right === own && up === own && down === own)) continue;
        if (WET[own] === 1) {
          if (SHORE[left] || SHORE[right] || SHORE[up] || SHORE[down]) line[i] = own;
          continue;
        }
        const rl = RANK[left] as number;
        const ru = RANK[up] as number;
        if (rl < r || ru < r || (RANK[right] as number) < r || (RANK[down] as number) < r)
          line[i] = own;
        if (rl > r || ru > r) shade[i] = 1;
      }
  }

  /** Wide patches of light and shade over open ground. */
  private paintTone(
    ctx: CanvasRenderingContext2D,
    at: { tx: number; ty: number; px: number; py: number },
    edged: boolean,
    terrain: number,
  ): void {
    const strength = TONE[terrain] as number;
    if (strength === 0) return;
    const whole = this.tone.solve(at.tx, at.ty);
    if (whole === 0) return;
    const { owner } = this.edge;
    const on = this.lit;
    for (const t of [LIGHT, SHADE]) {
      if (whole !== null && whole !== t) continue;
      const color = t === LIGHT ? GROUND_TONE.lightColor : SHADOW;
      const alpha = (t === LIGHT ? GROUND_TONE.lightAlpha : GROUND_TONE.shadeAlpha) * strength;
      if (whole !== null && !edged) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = LIT[color] as string;
        ctx.fillRect(at.px, at.py, TILE_PX, TILE_PX);
        ctx.globalAlpha = 1;
        continue;
      }
      if (!edged) {
        this.fill(ctx, at.px, at.py, this.tone.at, t, color, alpha);
        continue;
      }
      for (let i = 0; i < on.length; i++) {
        const here = whole === null ? this.tone.at[i] === t : true;
        on[i] = here && TONE[owner[i] as number] !== 0 ? 1 : 0;
      }
      this.fill(ctx, at.px, at.py, on, 1, color, alpha);
    }
  }

  private fill(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    plane: Uint8Array,
    value: number,
    color: number,
    alpha: number,
  ): void {
    ctx.fillStyle = LIT[color] as string;
    ctx.globalAlpha = alpha;
    blocks(plane, value, (x, y, w, h) => ctx.fillRect(px + x, py + y, w, h));
    ctx.globalAlpha = 1;
  }

  /** Draws pictures where a plane holds a value. */
  private stencil(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    pictures: readonly number[],
    plane: Uint8Array,
    value: number,
  ): void {
    const a = this.atlas;
    for (const p of pictures) {
      const img = a.image(p);
      const sx = a.srcX(p);
      const sy = a.srcY(p);
      blocks(plane, value, (x, y, w, h) =>
        ctx.drawImage(img, sx + x, sy + y, w, h, px + x, py + y, w, h),
      );
    }
  }
}

/**
 * The px of a tile that hold a value, as blocks: each run in a row, and as far down as the same run
 * goes on. A plane is {@link SPAN} to a row, with one px more than the tile on every side.
 */
export function blocks(
  plane: Uint8Array,
  value: number,
  put: (x: number, y: number, w: number, h: number) => void,
): void {
  for (let y = 0; y < TILE_PX; y++) {
    const row = (y + 1) * SPAN + 1;
    for (let x = 0; x < TILE_PX; x++) {
      if (plane[row + x] !== value) continue;
      let w = 1;
      while (x + w < TILE_PX && plane[row + x + w] === value) w++;
      if (y === 0 || !sameRun(plane, value, row + x - SPAN, x, w)) {
        let h = 1;
        while (y + h < TILE_PX && sameRun(plane, value, row + x + h * SPAN, x, w)) h++;
        put(x, y, w, h);
      }
      x += w;
    }
  }
}

/** Is there a run of a value from `at`, `w` px long and no longer either way. `x` is its column. */
function sameRun(plane: Uint8Array, value: number, at: number, x: number, w: number): boolean {
  if (x > 0 && plane[at - 1] === value) return false;
  if (x + w < TILE_PX && plane[at + w] === value) return false;
  for (let i = at; i < at + w; i++) if (plane[i] !== value) return false;
  return true;
}
