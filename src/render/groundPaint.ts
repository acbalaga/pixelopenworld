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
/** How many tiles side by side the patches of light and shade are drawn at once. */
export const STRIP = 8;
const STRIP_PX = STRIP * TILE_PX;
/** How strongly the patches show, on each kind of ground that has them. */
const TONE_STEPS = [...new Set(TONE)].filter((t) => t !== 0);

/** The canvases of a chunk, one for each phase of its water. */
type Canvases = readonly CanvasRenderingContext2D[];

/** A tile: its ground, its place in the world, its place on the canvas, and its throw of the dice. */
export interface TileAt {
  terrain: number;
  tx: number;
  ty: number;
  px: number;
  py: number;
  hash: number;
}

/** Draws what a square of ground alone cannot: where grounds meet, and the wide light over them. */
export class GroundPainter {
  private readonly edge = new GroundEdge();
  private readonly tone = new GroundTone();
  /** By px: the ground whose edge line is there, or 0. */
  private readonly line = new Uint8Array(SPAN * SPAN);
  private readonly bank = new Uint8Array(SPAN * SPAN);
  private readonly shade = new Uint8Array(SPAN * SPAN);
  /** The patches over a strip of tiles by px: twice the place in `TONE_STEPS`, and the tone. */
  private readonly strip = new Uint8Array(STRIP_PX * TILE_PX);
  private toned = false;
  /** The blocks of a strip by mark, four numbers to each. Kept between strips, so none is made anew. */
  private readonly found: number[][] = Array.from({ length: TONE_STEPS.length * 2 + 1 }, () => []);

  constructor(
    private readonly atlas: Atlas,
    /** The pictures of a tile that is one ground through and through, from the lowest up. */
    private readonly pictures: (terrain: number, hash: number, phase: number) => readonly number[],
  ) {}

  /**
   * Paints over tile (x, y) of a window, whose own ground is drawn already at (px, py). There is a
   * canvas for each phase of the water, and where things lie is worked out once for them all. `slot`
   * is the tile's place in a strip of {@link STRIP}: after the last, call {@link drawTones}.
   */
  paint(
    ctxs: Canvases,
    ground: GroundWindow,
    x: number,
    y: number,
    at: TileAt,
    slot: number,
  ): void {
    const edged = this.edge.solve(ground, x, y, at.tx, at.ty);
    if (edged) this.paintEdges(ctxs, at);
    this.noteTone(at, slot, edged);
  }

  /**
   * The other grounds that reach into a tile, the line along each edge, and the shade it throws. The
   * light is from the top left, so what lies lower is shaded under it and to its right.
   */
  private paintEdges(ctxs: Canvases, { px, py, hash }: TileAt): void {
    const { owner, kinds } = this.edge;
    for (let k = 1; k < kinds.length; k++) {
      const kind = kinds[k] as number;
      ctxs.forEach((ctx, phase) =>
        this.stencil(ctx, px, py, this.pictures(kind, hash, phase), owner, kind),
      );
    }
    this.findLines();
    for (const kind of kinds) {
      const g = GROUND_LOOK.get(kind);
      if (g) this.fill(ctxs, px, py, this.line, kind, g.edge, 1);
    }
    if (this.edge.hasWet) this.fill(ctxs, px, py, this.bank, 1, SHADOW, BANK.alpha);
    this.fill(ctxs, px, py, this.shade, 1, SHADOW, EDGE_SHADE);
  }

  /**
   * Where the lines and shades of a tile's edges go. The line is the px of the ground on top that
   * touch what lies under it. Water's own line is where it meets land, foam or the dark of a pond's
   * rim, but not along a jetty.
   */
  private findLines(): void {
    const { owner, wet, hasWet } = this.edge;
    const { line, bank, shade } = this;
    line.fill(0);
    shade.fill(0);
    for (let y = 1; y <= TILE_PX; y++)
      for (let i = y * SPAN + 1, end = i + TILE_PX; i < end; i++) {
        const own = owner[i] as number;
        const left = owner[i - 1] as number;
        const right = owner[i + 1] as number;
        const up = owner[i - SPAN] as number;
        const down = owner[i + SPAN] as number;
        if (hasWet) bank[i] = (wet[i] as number) > BANK.reach && SHORE[own] === 1 ? 1 : 0;
        // Most px are not on an edge.
        if (left === own && right === own && up === own && down === own) continue;
        const r = RANK[own] as number;
        if (r === HARD) continue;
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

  /**
   * Notes a tile's part of the wide patches of light and shade, which lie over open ground. They are
   * drawn a strip of tiles at a time by {@link drawTones}: a patch runs over many tiles, and cut into
   * tiles it took most of the time a chunk takes to paint (POW-M12-33).
   */
  private noteTone({ terrain, tx, ty }: TileAt, slot: number, edged: boolean): void {
    const step = TONE_STEPS.indexOf(TONE[terrain] as number);
    if (step < 0) return;
    const whole = this.tone.solve(tx, ty);
    if (whole === 0) return;
    this.toned = true;
    const { strip } = this;
    const { owner } = this.edge;
    const tones = this.tone.at;
    for (let y = 0; y < TILE_PX; y++) {
      const from = (y + 1) * SPAN + 1;
      const to = y * STRIP_PX + slot * TILE_PX;
      if (whole !== null && !edged) {
        strip.fill(step * 2 + whole, to, to + TILE_PX);
        continue;
      }
      for (let x = 0; x < TILE_PX; x++) {
        const t = whole ?? (tones[from + x] as number);
        if (t !== 0 && !(edged && TONE[owner[from + x] as number] === 0))
          strip[to + x] = step * 2 + t;
      }
    }
  }

  /** Draws the patches noted since the last call, over a strip whose first tile is at (px, py). */
  drawTones(ctxs: Canvases, px: number, py: number): void {
    if (!this.toned) return;
    const { found } = this;
    runs(this.strip, STRIP_PX, 0, STRIP_PX, 0, (x, y, w, h, mark) => {
      (found[mark] as number[]).push(px + x, py + y, w, h);
    });
    for (let mark = 1; mark < found.length; mark++) {
      const r = found[mark] as number[];
      if (r.length === 0) continue;
      const light = mark % 2 === LIGHT;
      const strength = TONE_STEPS[(mark - (light ? LIGHT : SHADE)) / 2] as number;
      for (const ctx of ctxs) {
        ctx.fillStyle = LIT[light ? GROUND_TONE.lightColor : SHADOW] as string;
        ctx.globalAlpha = (light ? GROUND_TONE.lightAlpha : GROUND_TONE.shadeAlpha) * strength;
        for (let i = 0; i < r.length; i += 4)
          ctx.fillRect(r[i] as number, r[i + 1] as number, r[i + 2] as number, r[i + 3] as number);
        ctx.globalAlpha = 1;
      }
      r.length = 0;
    }
    this.strip.fill(0);
    this.toned = false;
  }

  private fill(
    ctxs: Canvases,
    px: number,
    py: number,
    plane: Uint8Array,
    value: number,
    color: number,
    alpha: number,
  ): void {
    for (const ctx of ctxs) {
      ctx.fillStyle = LIT[color] as string;
      ctx.globalAlpha = alpha;
    }
    blocks(plane, value, (x, y, w, h) => {
      for (const ctx of ctxs) ctx.fillRect(px + x, py + y, w, h);
    });
    for (const ctx of ctxs) ctx.globalAlpha = 1;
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

/** The px of a tile that hold a value, as {@link runs}. A plane has one px more than the tile on every side. */
export function blocks(
  plane: Uint8Array,
  value: number,
  put: (x: number, y: number, w: number, h: number) => void,
): void {
  runs(plane, SPAN, SPAN + 1, TILE_PX, value, put);
}

/**
 * The px that hold a value in a part of a plane `across` px wide and a tile high, as blocks: each run
 * in a row, and as far down as the same run goes on. `first` is the part's first px in the plane, and
 * `stride` the plane's width. Asked for 0, it gives the blocks of every value but 0.
 */
export function runs(
  plane: Uint8Array,
  stride: number,
  first: number,
  across: number,
  value: number,
  put: (x: number, y: number, w: number, h: number, value: number) => void,
): void {
  for (let y = 0; y < TILE_PX; y++) {
    const row = first + y * stride;
    for (let x = 0; x < across; x++) {
      const v = plane[row + x] as number;
      if (v === 0 || (value !== 0 && v !== value)) continue;
      let w = 1;
      while (x + w < across && plane[row + x + w] === v) w++;
      if (y === 0 || !sameRun(plane, v, row + x - stride, x, w, across)) {
        let h = 1;
        while (y + h < TILE_PX && sameRun(plane, v, row + x + h * stride, x, w, across)) h++;
        put(x, y, w, h, v);
      }
      x += w - 1;
    }
  }
}

/** Is there a run of a value from `at`, `w` px long and no longer either way. `x` is its column. */
function sameRun(
  plane: Uint8Array,
  value: number,
  at: number,
  x: number,
  w: number,
  across: number,
): boolean {
  if (x > 0 && plane[at - 1] === value) return false;
  if (x + w < across && plane[at + w] === value) return false;
  for (let i = at; i < at + w; i++) if (plane[i] !== value) return false;
  return true;
}
