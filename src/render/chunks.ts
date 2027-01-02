import { WORLD_TUNABLES } from '../content/balance/world';
import { SUN_PATCHES } from '../content/sprites/storybook';
import { frontAt } from '../content/world/facades';
import { GRASS_VARIANTS, TERRAINS, TILESET, Terrain, isCanopyTile } from '../content/world/tileset';
import { NB, blobIndex } from '../shared/autotile';
import { CHUNK_TILES, tileIndex, type Chunk } from '../sim/world/chunk';
import type { TileWorld } from '../sim/world/world';
import type { Atlas } from './atlas';
import { GroundWindow } from './groundEdge';
import { GroundPainter } from './groundPaint';
import { Layer, type Renderer } from './renderer';

/** Tile edge in logical px. */
export const TILE_PX = 16;
const CHUNK_PX = CHUNK_TILES * TILE_PX;

/** Where a tile definition's sprite is found, and how it is placed. */
export interface TileSprite {
  sprite: string;
  frame: string;
  offset?: readonly [number, number];
  /** `frame` names an animation, not a frame. */
  animated?: boolean;
}

/** Tiles painted per step, and steps per row, per pass, per phase. */
const SEGMENT = 8;
const SEGMENTS = CHUNK_TILES / SEGMENT;
const STEPS_PER_PHASE = CHUNK_TILES * SEGMENTS * 2;

/** A chunk being painted a few steps at a time. */
interface PaintJob {
  chunk: Chunk;
  ground: GroundWindow;
  canvases: HTMLCanvasElement[];
  ctxs: CanvasRenderingContext2D[];
  /** Steps painted so far, counting both passes of every phase. */
  step: number;
  total: number;
}

/** How near the avatar, in px, canopy tiles fade (about three tiles each way). */
const CANOPY_FADE_PX = 44;

/** One grass tile in this many has a sun patch on it. */
const SUN_EVERY = 11;

/** The blob frame with its own ground on every side. */
const WHOLE = 46;

/** Fades roofs and canopies that an entity stands under. State is kept only while a fade is active. */
export class OverheadFader {
  private alpha = new Map<number, number>();
  /** Alpha to draw with this frame. `covering` is whether the entity is beneath the tile's overhead sprite. */
  step(key: number, covering: boolean, dtMs: number, low = 0.4): number {
    const cur = this.alpha.get(key) ?? 1;
    const target = covering ? low : 1;
    const next =
      cur < target ? Math.min(target, cur + dtMs / 250) : Math.max(target, cur - dtMs / 250);
    if (next >= 1 && !covering) this.alpha.delete(key);
    else this.alpha.set(key, next);
    return next;
  }
}

/**
 * Draws a tile world. Ground and detail layers of each chunk are painted once into an offscreen
 * canvas (one per animation phase for chunks with animated terrain) and blitted, so terrain
 * costs one draw call per visible chunk however many tiles there are. Objects and overhead
 * tiles are drawn as sprites, because they sort against entities.
 */
export class ChunkRenderer {
  private cache = new Map<string, HTMLCanvasElement[]>();
  private tileFrame: number[] = [];
  private grass: number[];
  private bases = new Map<number, number[]>();
  private tileAnim: number[] = [];
  private blob = new Map<string, number[]>();
  private fader = new OverheadFader();
  /** Layers to draw. Tools turn them off one at a time. Ground includes the detail layer. */
  show = { ground: true, objects: true, overhead: true };
  /** A storm is over the region: whitecaps draw over the sea and the surf is heavier. */
  storm = false;
  /**
   * Sunken Mire's moving water (POW-M9-02): what lies over a tile now that the ground does not show.
   * Bad water over low ground after dark, or clean water where a cleanser holds a pool.
   */
  mire: ((tx: number, ty: number) => 'murk' | 'clean' | null) | null = null;
  /** Whether what stands on a tile was cut down for now (the Long Grass, design/17). */
  cut: ((tx: number, ty: number) => boolean) | null = null;
  private whitecaps: number[] = [];
  private readonly painter: GroundPainter;
  private sun: number[] = [];
  /** Pictures of house walls that are not on the lowest row, by tile, found when a chunk is painted. */
  private readonly fronts = new WeakMap<Chunk, ReadonlyMap<number, number>>();
  private readonly tidal = new WeakMap<Chunk, boolean>();
  /** Chunks painted since creation. Painting is the expensive step and happens once per chunk. */
  chunksBuilt = 0;
  /** Chunks that scrolled into view before they were painted and had to be finished at once. */
  stalls = 0;
  private job: PaintJob | null = null;
  /** Canvases of dropped chunks, ready to be painted again. */
  private readonly pool: HTMLCanvasElement[] = [];
  /** Frame budget for painting, ms. */
  budgetMs = (): number => WORLD_TUNABLES.paintBudgetMs;
  /** How long the previous frame's own work took, ms. Painting backs off when frames are heavy. */
  lastFrameMs = 0;
  /** True for chunk coordinates outside the region, which have no neighbor to wait for. */
  beyondEdge: (cx: number, cy: number) => boolean = () => false;

  constructor(
    private readonly atlas: Atlas,
    private readonly world: TileWorld,
    tiles: Readonly<Record<string, TileSprite>>,
  ) {
    this.painter = new GroundPainter(atlas, (t, hash, phase) => this.pictures(t, hash, phase));
    this.tileFrame = TILESET.map((id, i) => {
      const t = tiles[id];
      if (!t) throw new Error(`tile ${id} missing from the manifest`);
      if (t.animated) {
        this.tileAnim[i] = atlas.anim(t.sprite, t.frame);
        return atlas.animFrame(this.tileAnim[i] as number, 0);
      }
      this.tileAnim[i] = -1;
      return atlas.frame(t.sprite, t.frame);
    });
    this.tileOffset = TILESET.map((id) => tiles[id]?.offset ?? [0, 0]);
    for (const t of TERRAINS) {
      this.terrainInfo[t.id] = t;
      if (t.bases)
        this.bases.set(
          t.id,
          t.bases.map((b) => atlas.frame(b, 'base')),
        );
    }
    this.grass = GRASS_VARIANTS.map((id) => atlas.frame(id, 'base'));
    this.whitecaps = [0, 1].flatMap((v) => {
      try {
        return [atlas.frame(`fx.whitecap_${v}`, 'base')];
      } catch {
        return [];
      }
    });
    this.sun = Array.from({ length: SUN_PATCHES }, (_, i) => atlas.frame(`fx.sun_${i}`, 'base'));
    for (const t of TERRAINS) {
      if (!t.overlay) continue;
      const frames: number[] = [];
      for (let i = 0; i < 47; i++) {
        for (let p = 0; p < t.overlay.phases; p++)
          frames[i * t.overlay.phases + p] = atlas.frame(
            t.overlay.sprite,
            `b${String(i).padStart(2, '0')}_${p}`,
          );
      }
      this.blob.set(t.key, frames);
    }
  }

  private tileOffset: (readonly [number, number])[];
  private terrainInfo: (typeof TERRAINS)[number][] = [];

  /** Starts painting a chunk. The job is resumed with {@link run} until it reports done. */
  private begin(chunk: Chunk): PaintJob {
    const phases = TERRAINS.reduce(
      (m, t) => (t.overlay && this.hasTerrain(chunk, t.id) ? Math.max(m, t.overlay.phases) : m),
      1,
    );
    const canvases: HTMLCanvasElement[] = [];
    const ctxs: CanvasRenderingContext2D[] = [];
    for (let i = 0; i < phases; i++) {
      // Canvases of dropped chunks are reused: allocating a megabyte each time and leaving the
      // old ones to the collector is what makes a frame hitch while crossing a region.
      const spare = this.pool.pop();
      const canvas = spare ?? document.createElement('canvas');
      if (!spare) {
        canvas.width = CHUNK_PX;
        canvas.height = CHUNK_PX;
      }
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) throw new Error('2d context unavailable');
      ctx.imageSmoothingEnabled = false;
      if (spare) ctx.clearRect(0, 0, CHUNK_PX, CHUNK_PX);
      canvases.push(canvas);
      ctxs.push(ctx);
    }
    const ground = new GroundWindow(
      chunk.cx * CHUNK_TILES,
      chunk.cy * CHUNK_TILES,
      CHUNK_TILES,
      (tx, ty) => this.world.terrainAt(tx, ty),
    );
    this.fronts.set(chunk, this.findFronts(chunk));
    return { chunk, ground, canvases, ctxs, step: 0, total: phases * STEPS_PER_PHASE };
  }

  private findFronts(chunk: Chunk): ReadonlyMap<number, number> {
    const layer = (of: 'object' | 'overhead', tx: number, ty: number): number => {
      const c = this.world.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
      if (!c) return 0;
      return c[of][tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES)] as number;
    };
    const map = {
      object: (tx: number, ty: number) => layer('object', tx, ty),
      roofed: (tx: number, ty: number) => layer('overhead', tx, ty) !== 0,
    };
    const out = new Map<number, number>();
    for (let y = 0; y < CHUNK_TILES; y++)
      for (let x = 0; x < CHUNK_TILES; x++) {
        const i = tileIndex(x, y);
        if (chunk.object[i] === 0) continue;
        const look = frontAt(map, chunk.cx * CHUNK_TILES + x, chunk.cy * CHUNK_TILES + y);
        if (look) out.set(i, this.atlas.frame(look[0], look[1]));
      }
    return out;
  }

  /**
   * Paints a job in small steps until `deadline` (a `performance.now()` value) passes, or to the
   * end when `deadline` is Infinity. A step is a segment of {@link SEGMENT} tiles of one row of one
   * phase of one pass (ground, then detail), a few dozen draw calls, so a frame never overshoots
   * its budget by much. Returns true when the job is finished.
   */
  private run(job: PaintJob, deadline: number): boolean {
    while (job.step < job.total) {
      const phase = Math.floor(job.step / STEPS_PER_PHASE);
      const within = job.step % STEPS_PER_PHASE;
      const pass = within < STEPS_PER_PHASE / 2 ? 0 : 1;
      const seg = pass === 0 ? within : within - STEPS_PER_PHASE / 2;
      const row = Math.floor(seg / SEGMENTS);
      const x0 = (seg % SEGMENTS) * SEGMENT;
      const ctx = job.ctxs[phase] as CanvasRenderingContext2D;
      if (pass === 0) this.paintGround(job, ctx, row, x0, phase);
      else this.paintDetail(job.chunk, ctx, row, x0);
      job.step++;
      if (job.step < job.total && performance.now() >= deadline) return false;
    }
    this.chunksBuilt++;
    return true;
  }

  private paintGround(
    { chunk, ground }: PaintJob,
    ctx: CanvasRenderingContext2D,
    y: number,
    x0: number,
    phase: number,
  ): void {
    for (let x = x0; x < x0 + SEGMENT; x++) {
      const tx = chunk.cx * CHUNK_TILES + x;
      const ty = chunk.cy * CHUNK_TILES + y;
      const terrain = chunk.ground[tileIndex(x, y)] as number;
      if (terrain === 0) continue;
      const hash = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 7;
      const px = x * TILE_PX;
      const py = y * TILE_PX;
      for (const h of this.pictures(terrain, hash, phase)) this.draw(ctx, h, px, py);
      this.painter.paint(ctx, ground, x, y, { tx, ty, px, py, hash, phase }, terrain);
    }
  }

  /**
   * The pictures of a tile of one ground through and through, from the lowest up. Water has gaps in
   * its picture where the sand or the peat under it shows.
   */
  private pictures(terrain: number, hash: number, phase: number): readonly number[] {
    const info = this.terrainInfo[terrain];
    const own = this.bases.get(terrain);
    const base = own ?? this.grass;
    const under = base[hash % base.length] as number;
    if (!info?.overlay) return [under];
    const frames = this.blob.get(info.key) as number[];
    const over = frames[WHOLE * info.overlay.phases + (phase % info.overlay.phases)] as number;
    return own ? [under, over] : [over];
  }

  /** Is a tile's every neighbor open grass. */
  private inGrass(chunk: Chunk, x: number, y: number): boolean {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (
          this.world.terrainAt(
            chunk.cx * CHUNK_TILES + x + dx,
            chunk.cy * CHUNK_TILES + y + dy,
            0,
          ) !== Terrain.Grass
        )
          return false;
    return true;
  }

  private paintDetail(chunk: Chunk, ctx: CanvasRenderingContext2D, y: number, x0: number): void {
    for (let x = x0; x < x0 + SEGMENT; x++) {
      const i = tileIndex(x, y);
      // Sun patches lie on open grass, under whatever grows there.
      if (
        chunk.ground[i] === Terrain.Grass &&
        chunk.object[i] === 0 &&
        chunk.overhead[i] === 0 &&
        this.inGrass(chunk, x, y)
      ) {
        const tx = chunk.cx * CHUNK_TILES + x;
        const ty = chunk.cy * CHUNK_TILES + y;
        const hash = (Math.imul(tx, 83492791) ^ Math.imul(ty, 50331653)) >>> 9;
        if (hash % SUN_EVERY === 0) {
          const h = this.sun[(hash >> 5) % this.sun.length] as number;
          this.draw(
            ctx,
            h,
            x * TILE_PX + 8 - this.atlas.originX(h),
            y * TILE_PX + 8 - this.atlas.originY(h),
          );
        }
      }
      const d = chunk.detail[i] as number;
      if (d === 0) continue;
      const h = this.tileFrame[d - 1] as number;
      const off = this.tileOffset[d - 1] as readonly [number, number];
      this.draw(
        ctx,
        h,
        x * TILE_PX + 8 - this.atlas.originX(h) + off[0],
        y * TILE_PX + 14 - this.atlas.originY(h) + off[1],
      );
    }
  }

  private hasTerrain(chunk: Chunk, id: number): boolean {
    for (let i = 0; i < chunk.ground.length; i++) if (chunk.ground[i] === id) return true;
    return false;
  }

  private draw(ctx: CanvasRenderingContext2D, handle: number, dx: number, dy: number): void {
    const a = this.atlas;
    ctx.drawImage(
      a.image(handle),
      a.srcX(handle),
      a.srcY(handle),
      a.width(handle),
      a.height(handle),
      dx,
      dy,
      a.width(handle),
      a.height(handle),
    );
  }

  /**
   * True if every neighbor of the chunk is loaded or lies beyond the edge of the region, so its
   * border tiles autotile correctly. A chunk is painted only then, and once painted it is kept
   * until it is dropped, because its neighbors stay loaded as long as it does.
   */
  private ready(cx: number, cy: number): boolean {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (!this.world.chunk(cx + dx, cy + dy) && !this.beyondEdge(cx + dx, cy + dy)) return false;
    return true;
  }

  /**
   * Spends up to `budgetMs` painting chunks around chunk (cx, cy), nearest first. Call once per
   * frame so chunks are painted before they scroll into view and no frame pays for more than the
   * budget. A chunk that is half painted keeps its place until the next call.
   */
  pump(cx: number, cy: number, budgetMs: number): void {
    const deadline = performance.now() + budgetMs;
    for (;;) {
      if (!this.job) {
        let best: Chunk | null = null;
        let bestD = Infinity;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const c = this.world.chunk(cx + dx, cy + dy);
            if (!c || this.cache.has(`${c.cx},${c.cy}`) || !this.ready(c.cx, c.cy)) continue;
            const d = Math.abs(dx) + Math.abs(dy);
            if (d < bestD) {
              best = c;
              bestD = d;
            }
          }
        }
        if (!best) return;
        this.job = this.begin(best);
      }
      if (!this.run(this.job, deadline)) return;
      this.cache.set(`${this.job.chunk.cx},${this.job.chunk.cy}`, this.job.canvases);
      this.job = null;
      if (performance.now() >= deadline) return;
    }
  }

  /** Forgets a chunk's painted layers, when the chunk leaves memory. */
  drop(cx: number, cy: number): void {
    const list = this.cache.get(`${cx},${cy}`);
    if (list) this.pool.push(...list);
    this.cache.delete(`${cx},${cy}`);
    if (this.job && this.job.chunk.cx === cx && this.job.chunk.cy === cy) {
      this.pool.push(...this.job.canvases);
      this.job = null;
    }
  }

  private canvasFor(cx: number, cy: number, phase: number): HTMLCanvasElement | null {
    const key = `${cx},${cy}`;
    let list = this.cache.get(key);
    if (!list) {
      const chunk = this.world.chunk(cx, cy);
      if (!chunk) return null;
      // Not painted in time: finish it now rather than show a hole. Counted, so a test can see it.
      const job = this.job && this.job.chunk === chunk ? this.job : this.begin(chunk);
      this.run(job, Infinity);
      if (this.job === job) this.job = null;
      this.stalls++;
      list = job.canvases;
      this.cache.set(key, list);
    }
    return list[phase % list.length] ?? null;
  }

  /** True if any chunk in view has a tidal tile. Each chunk is scanned once. */
  private anyTidal(camX: number, camY: number, viewW: number, viewH: number): boolean {
    for (
      let cy = Math.floor(camY / CHUNK_PX);
      cy <= Math.floor((camY + viewH - 1) / CHUNK_PX);
      cy++
    )
      for (
        let cx = Math.floor(camX / CHUNK_PX);
        cx <= Math.floor((camX + viewW - 1) / CHUNK_PX);
        cx++
      ) {
        const c = this.world.chunk(cx, cy);
        if (!c) continue;
        let t = this.tidal.get(c);
        if (t === undefined) {
          t = c.tide.some((b) => b !== 0);
          this.tidal.set(c, t);
        }
        if (t) return true;
      }
    return false;
  }

  /** Bad water creeping over low ground after dark, and pools held clean (POW-M9-02). */
  private drawMire(
    r: Renderer,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    phase: number,
  ): void {
    const at = this.mire;
    if (!at) return;
    const infos = {
      murk: this.terrainInfo[Terrain.Murk],
      clean: this.terrainInfo[Terrain.Wade],
    };
    const ty1 = Math.floor((camY + viewH - 1) / TILE_PX);
    const tx1 = Math.floor((camX + viewW - 1) / TILE_PX);
    for (let ty = Math.floor(camY / TILE_PX); ty <= ty1; ty++)
      for (let tx = Math.floor(camX / TILE_PX); tx <= tx1; tx++) {
        const kind = at(tx, ty);
        const info = kind ? infos[kind] : undefined;
        const set = info?.overlay ? this.blob.get(info.key) : undefined;
        if (!kind || !info || !set) continue;
        const own = kind === 'murk' ? Terrain.Murk : Terrain.Wade;
        const same = (dx: number, dy: number): boolean =>
          at(tx + dx, ty + dy) === kind || this.world.terrainAt(tx + dx, ty + dy, own) === own;
        const mask =
          (same(0, -1) ? NB.N : 0) |
          (same(1, -1) ? NB.NE : 0) |
          (same(1, 0) ? NB.E : 0) |
          (same(1, 1) ? NB.SE : 0) |
          (same(0, 1) ? NB.S : 0) |
          (same(-1, 1) ? NB.SW : 0) |
          (same(-1, 0) ? NB.W : 0) |
          (same(-1, -1) ? NB.NW : 0);
        const phases = info.overlay?.phases ?? 1;
        r.drawSprite(
          Layer.Detail,
          set[blobIndex(mask) * phases + (phase % phases)] as number,
          tx * TILE_PX,
          ty * TILE_PX,
          false,
          kind === 'murk' ? 0.9 : 0.75,
        );
      }
  }

  /**
   * The tide and the storm over the sea (POW-M8-04 part C). A flooded tidal tile draws as shallow
   * sea over the sand it covers. In a storm, whitecaps break over open sea tiles and a heavier foam
   * runs along the shore. Chunks with no tidal tile cost one lookup, and a calm sea costs nothing.
   */
  private drawSea(
    r: Renderer,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    phase: number,
  ): void {
    const h = this.world.tideHeight;
    if (h < 0 && !this.storm) return;
    if (!this.storm && !this.anyTidal(camX, camY, viewW, viewH)) return;
    const tx0 = Math.floor(camX / TILE_PX);
    const tx1 = Math.floor((camX + viewW - 1) / TILE_PX);
    const ty0 = Math.floor(camY / TILE_PX);
    const ty1 = Math.floor((camY + viewH - 1) / TILE_PX);
    const caps = this.whitecaps;
    const seaInfo = this.terrainInfo[Terrain.Sea];
    const sea = seaInfo?.overlay ? this.blob.get(seaInfo.key) : undefined;
    const seaPhases = seaInfo?.overlay?.phases ?? 1;
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const hash = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 7;
        if (h >= 0 && sea && this.world.isFloodedAt(tx, ty)) {
          // Shallow sea over the sand: the sea's own surf frames, shaped by the sea and the flood
          // round the tile, drawn a little clear so the sand shows through.
          const wet = (dx: number, dy: number): boolean =>
            this.world.terrainAt(tx + dx, ty + dy, Terrain.Sea) === Terrain.Sea ||
            this.world.isFloodedAt(tx + dx, ty + dy);
          const mask =
            (wet(0, -1) ? NB.N : 0) |
            (wet(1, -1) ? NB.NE : 0) |
            (wet(1, 0) ? NB.E : 0) |
            (wet(1, 1) ? NB.SE : 0) |
            (wet(0, 1) ? NB.S : 0) |
            (wet(-1, 1) ? NB.SW : 0) |
            (wet(-1, 0) ? NB.W : 0) |
            (wet(-1, -1) ? NB.NW : 0);
          r.drawSprite(
            Layer.Detail,
            sea[blobIndex(mask) * seaPhases + (phase % seaPhases)] as number,
            tx * TILE_PX,
            ty * TILE_PX,
            false,
            0.85,
          );
        }
        if (!this.storm || caps.length === 0) continue;
        const t = this.world.terrainAt(tx, ty, 0);
        if (t !== Terrain.Sea && !this.world.isFloodedAt(tx, ty)) continue;
        const shore =
          this.world.terrainAt(tx + 1, ty, Terrain.Sea) !== Terrain.Sea ||
          this.world.terrainAt(tx - 1, ty, Terrain.Sea) !== Terrain.Sea ||
          this.world.terrainAt(tx, ty + 1, Terrain.Sea) !== Terrain.Sea ||
          this.world.terrainAt(tx, ty - 1, Terrain.Sea) !== Terrain.Sea;
        if (hash % (shore ? 3 : 11) === phase % (shore ? 3 : 11))
          r.drawSprite(
            Layer.Detail,
            caps[(hash >> 3) % caps.length] as number,
            tx * TILE_PX,
            ty * TILE_PX,
          );
      }
    }
  }

  /**
   * Queues everything visible: one blit per visible chunk, plus sprites for object and overhead
   * tiles in view. `phase` is the global animation phase (for example floor(time / 500)).
   * `target` is the entity, in world px, whose position fades overhead tiles above it.
   */
  drawVisible(
    r: Renderer,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    phase: number,
    target: { x: number; y: number } | null,
    dtMs: number,
  ): void {
    this.pump(
      Math.floor((camX + viewW / 2) / CHUNK_PX),
      Math.floor((camY + viewH / 2) / CHUNK_PX),
      // Never below half a millisecond, so painting always moves on even when frames are heavy.
      Math.max(0.5, Math.min(this.budgetMs(), WORLD_TUNABLES.paintFrameCapMs - this.lastFrameMs)),
    );
    const cx0 = Math.floor(camX / CHUNK_PX);
    const cy0 = Math.floor(camY / CHUNK_PX);
    const cx1 = Math.floor((camX + viewW - 1) / CHUNK_PX);
    const cy1 = Math.floor((camY + viewH - 1) / CHUNK_PX);
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const canvas = this.canvasFor(cx, cy, phase);
        if (canvas && this.show.ground)
          r.drawBlit(Layer.Ground, canvas, cx * CHUNK_PX, cy * CHUNK_PX);
      }
    }
    if (this.show.ground) this.drawMire(r, camX, camY, viewW, viewH, phase);
    if (this.show.ground) this.drawSea(r, camX, camY, viewW, viewH, phase);
    // Overhead sprites reach up to 32 px above their tile, so scan a few extra rows below the view.
    const tx0 = Math.floor(camX / TILE_PX) - 2;
    const tx1 = Math.floor((camX + viewW) / TILE_PX) + 2;
    const ty0 = Math.floor(camY / TILE_PX) - 1;
    const ty1 = Math.floor((camY + viewH) / TILE_PX) + 4;
    let chunk: Chunk | undefined;
    let fronts: ReadonlyMap<number, number> | undefined;
    let chunkX = NaN;
    let chunkY = NaN;
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const cx = Math.floor(tx / CHUNK_TILES);
        const cy = Math.floor(ty / CHUNK_TILES);
        if (cx !== chunkX || cy !== chunkY) {
          chunkX = cx;
          chunkY = cy;
          chunk = this.world.chunk(cx, cy);
          fronts = chunk ? this.fronts.get(chunk) : undefined;
        }
        if (!chunk) continue;
        const i = tileIndex(tx - chunk.cx * CHUNK_TILES, ty - chunk.cy * CHUNK_TILES);
        const ax = tx * TILE_PX + 8;
        const ay = ty * TILE_PX + 14;
        const o = chunk.object[i] as number;
        const under = this.world.isFloodedAt(tx, ty);
        if (o !== 0 && this.show.objects && !under && !this.cut?.(tx, ty)) {
          const anim = this.tileAnim[o - 1] as number;
          const handle =
            anim >= 0
              ? this.atlas.animFrame(anim, phase * 500 + ((tx * 131 + ty * 71) % 400))
              : (fronts?.get(i) ?? (this.tileFrame[o - 1] as number));
          r.drawSprite(Layer.Objects, handle, ax, ay);
        }
        const h = chunk.overhead[i] as number;
        if (h !== 0 && this.show.overhead) {
          const off = this.tileOffset[h - 1] as readonly [number, number];
          const oy = ay + off[1];
          // The canopy fades in a ring round the avatar, so the ground it stands on shows.
          const leaf = isCanopyTile(h);
          const covering =
            target !== null &&
            (leaf
              ? Math.abs(target.x - ax) < CANOPY_FADE_PX &&
                Math.abs(target.y - 8 - ay) < CANOPY_FADE_PX
              : Math.abs(target.x - ax) < 14 && target.y - 8 > oy - 32 && target.y - 8 < oy);
          const alpha = this.fader.step(ty * 100000 + tx, covering, dtMs, leaf ? 0.15 : 0.4);
          r.drawSprite(
            leaf ? Layer.Canopy : Layer.Overhead,
            this.tileFrame[h - 1] as number,
            ax + off[0],
            oy,
            false,
            alpha,
          );
        }
      }
    }
  }
}
