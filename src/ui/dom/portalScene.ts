import { PALETTE } from '../../content/sprites/palette';
import { LIT } from '../../content/sprites/storybook';
import {
  CLEAR,
  GATE,
  GATE_H,
  GATE_W,
  gateStone,
  gateWorld,
  OPEN,
} from '../../content/sprites/ui/gate';
import type { SceneArt } from './sceneArt';
import { paintScenery, SCENERY, type SceneryId } from './scenery';

export interface PortalSceneOptions {
  /** The canvas, in art px. */
  w: number;
  h: number;
  /** The gate's top left in it. */
  gateX: number;
  gateY: number;
  art: SceneArt;
  /** The ground in front of the gate. */
  scenery: SceneryId;
  /** What the wooden sign over the gate says. */
  sign: string;
}

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const INK = LIT.map(rgb);

/** Dusk over the clearing, from the top down: the sky's bands, by how far down each starts. */
const DUSK: readonly (readonly [from: number, color: number])[] = [
  [0, 52],
  [0.34, 12],
  [0.6, 24],
  [0.82, 25],
];
/** The first of them is the page's own color, so the splash and the title share a sky. */
export const SKY_COLOR = PALETTE[52] as string;

/** Between the words on the sign, in art px. */
const WORD_GAP = 4;

/** Pictures a second. A slow drift needs no more, and the title should not warm the phone. */
const FPS = 12;
/** The gate's light fills in over this long when someone steps through, in seconds. */
const FLARE = 0.8;

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The title scene (POW-M12-07C): a stone gate in a clearing at dusk, with morning in the world on
 * the other side. Its light falls on the ground in front of it, where the character stands. The
 * clearing is painted once from the game's own tiles. Only the opening, a few stars and the motes
 * that drift out of it move, and with reduced motion nothing does.
 */
export class PortalScene {
  readonly canvas: HTMLCanvasElement;
  entering = false;
  private raf = 0;
  private last = -1;
  private enterAt = 0;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly back: HTMLCanvasElement;
  private readonly open: ImageData;
  private readonly stone = gateStone();
  private readonly stars: { x: number; y: number; ph: number }[];
  private readonly motes: { x: number; ph: number; sp: number; dx: number }[];
  private readonly still: boolean;

  constructor(private readonly o: PortalSceneOptions) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = o.w;
    this.canvas.height = o.h;
    this.canvas.className = 'pow-portal-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');
    this.ctx = ctx;
    this.open = ctx.createImageData(GATE_W, GATE_H);
    const r = rng(77);
    const horizon = o.gateY + 76;
    this.stars = Array.from({ length: 54 }, () => ({
      x: Math.floor(r() * o.w),
      y: Math.floor(r() * horizon * 0.72),
      ph: r() * 6.28,
    }));
    this.motes = Array.from({ length: 9 }, () => ({
      x: r() * 40 - 20,
      ph: r(),
      sp: 0.05 + r() * 0.05,
      dx: r() * 30 - 15,
    }));
    this.still =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.back = document.createElement('canvas');
    this.back.width = o.w;
    this.back.height = o.h;
    this.paintBack(horizon);
    this.draw(0);
    if (!this.still) {
      const loop = (ms: number): void => {
        const n = Math.floor((ms / 1000) * FPS);
        if (n !== this.last) {
          this.last = n;
          this.draw(ms / 1000);
        }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
  }

  /** The gate fills with light. */
  enter(): void {
    this.entering = true;
    this.enterAt = performance.now() / 1000;
    if (this.still) this.draw(this.enterAt);
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.canvas.remove();
  }

  /** Everything that holds still: sky, ridges, the lit ground, the stones and the sign. */
  private paintBack(horizon: number): void {
    const { w, h, gateX, gateY, art } = this.o;
    const ctx = this.back.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    // The sky, in flat bands with a dithered seam.
    for (let i = 0; i < DUSK.length; i++) {
      const [from, color] = DUSK[i] as readonly [number, number];
      const y = Math.round(from * horizon);
      ctx.fillStyle = i === 0 ? SKY_COLOR : (LIT[color] as string);
      ctx.fillRect(0, y, w, horizon - y + 8);
      if (i > 0)
        for (let s = 1; s <= 3; s++)
          for (let x = s % 2; x < w; x += s === 3 ? 4 : 2) ctx.fillRect(x, y - s * 2 + 1, 1, 1);
    }
    // Two wooded ridges against it.
    for (const [base, color, sway, step] of [
      [horizon - 17, 52, 5, 0.05],
      [horizon - 7, 49 + 1, 3, 0.09],
    ] as const) {
      ctx.fillStyle = LIT[color] as string;
      for (let x = 0; x < w; x++) {
        const fir = 3 - Math.abs(((x + base) % 7) - 3) + (((x + base) / 7) & 1);
        const top = base + Math.round(Math.sin(x * step + base) * sway) - fir;
        ctx.fillRect(x, top, 1, horizon + 8 - top);
      }
    }
    // The clearing, on its own layer so the evening falls on it and not on the sky.
    const land = document.createElement('canvas');
    land.width = w;
    land.height = h;
    const lc = land.getContext('2d', { willReadFrequently: true });
    if (!lc) return;
    lc.save();
    lc.translate(0, 0);
    paintScenery(lc, art, SCENERY[this.o.scenery], w, h, gateY + 98);
    lc.restore();
    const img = lc.getImageData(0, 0, w, h);
    const d = img.data;
    const cx = gateX + GATE.cx;
    const cy = gateY + 92;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (y < horizon + (((x * 13) >> 2) % 3)) {
          // Above the ground only what stands on it shows, and the ground's own tiles go.
          if (y < horizon) d[i + 3] = 0;
          continue;
        }
        // Three flat steps of light, with a dithered rim, instead of a gradient.
        const far = Math.hypot((x + 0.5 - cx) / 58, (y + 0.5 - cy) / 36) + ((x + y) & 1) * 0.05;
        const [r, g, b] =
          far < 0.56
            ? [1.08, 1.0, 0.82]
            : far < 1
              ? [0.86, 0.78, 0.74]
              : far < 1.5
                ? [0.56, 0.52, 0.66]
                : [0.36, 0.36, 0.56];
        d[i] = Math.min(255, (d[i] as number) * (r as number));
        d[i + 1] = Math.min(255, (d[i + 1] as number) * (g as number));
        d[i + 2] = Math.min(255, (d[i + 2] as number) * (b as number));
      }
    lc.putImageData(img, 0, 0);
    ctx.drawImage(land, 0, 0);
    this.paintThings(ctx, gateY + 98);
    // The gate's own shadow on the ground, then the stones.
    ctx.fillStyle = 'rgba(43, 26, 77, 0.42)';
    for (let y = 0; y < 5; y++)
      ctx.fillRect(Math.round(cx - 34 + y), gateY + GATE_H - 3 + y, Math.round(72 - y * 2.4), 1);
    this.stone.forEach((row, y) =>
      row.forEach((c, x) => {
        if (c === CLEAR || c === OPEN) return;
        ctx.fillStyle = LIT[c] as string;
        ctx.fillRect(gateX + x, gateY + y, 1, 1);
      }),
    );
    this.paintSign(ctx);
  }

  /** The trees and props again over the sky, where the ground pass cut them off at the horizon. */
  private paintThings(ctx: CanvasRenderingContext2D, line: number): void {
    const { w, h, art, scenery } = this.o;
    const top = document.createElement('canvas');
    top.width = w;
    top.height = h;
    const tc = top.getContext('2d');
    if (!tc) return;
    tc.imageSmoothingEnabled = false;
    const mid = Math.round(w / 2);
    for (const [sprite, x, y] of [...SCENERY[scenery].things].sort((a, b) => a[2] - b[2]))
      art.draw(tc, sprite, mid + x, line + y);
    tc.globalCompositeOperation = 'source-atop';
    tc.fillStyle = 'rgba(31, 31, 90, 0.5)';
    tc.fillRect(0, 0, w, h);
    ctx.drawImage(top, 0, 0);
  }

  /** The game's name on a plank that hangs over the gate. */
  private paintSign(ctx: CanvasRenderingContext2D): void {
    const { gateX, gateY, art, sign } = this.o;
    // Words stand closer than the font sets them, so the plank fits a narrow phone.
    const words = sign.split(' ').map((s) => ({ s, w: art.measure(s) }));
    const w = words.reduce((n, p) => n + p.w + WORD_GAP, -WORD_GAP) + 12;
    const x = Math.round(gateX + GATE.cx + 0.5 - w / 2);
    const y = gateY - 18;
    const rect = (c: number, rx: number, ry: number, rw: number, rh: number): void => {
      ctx.fillStyle = LIT[c] as string;
      ctx.fillRect(rx, ry, rw, rh);
    };
    for (const rope of [x + 9, x + w - 10])
      for (let ry = 0; ry < y; ry++) rect(ry % 3 === 2 ? 4 : 5, rope, ry, 1, 1);
    rect(50, x + 1, y, w - 2, 15);
    rect(50, x, y + 1, w, 13);
    rect(5, x + 1, y + 1, w - 2, 13);
    rect(6, x + 1, y + 1, w - 2, 1);
    rect(63, x + 1, y + 12, w - 2, 2);
    // The grain, and a brass nail in each corner.
    for (let i = 0; i < w - 8; i += 11) {
      rect(63, x + 3 + i, y + 4, 5, 1);
      rect(63, x + 7 + (i % 40), y + 10, 4, 1);
    }
    for (const nx of [x + 2, x + w - 4]) rect(47, nx, y + 3, 2, 1);
    let at = x + 6;
    for (const p of words) {
      art.text(ctx, p.s, at, y + 5, LIT[50] as string);
      art.text(ctx, p.s, at, y + 4, LIT[47] as string);
      at += p.w + WORD_GAP;
    }
  }

  private draw(t: number): void {
    const { gateX, gateY } = this.o;
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.back, 0, 0);
    for (const s of this.stars) {
      // Not over the gate, nor over the sign.
      if (Math.abs(s.x - gateX - GATE.cx) < 36 && s.y > gateY - 20) continue;
      if (s.y > gateY - 20 && s.y < gateY) continue;
      const bright = this.still || Math.sin(t * 1.4 + s.ph) > 0;
      ctx.fillStyle = LIT[bright ? 3 : 26] as string;
      ctx.fillRect(s.x, s.y, 1, 1);
    }
    // The world on the other side. Stepping through, light grows from the middle of it.
    const flare = this.entering ? Math.min(1, Math.max(0, (t - this.enterAt) / FLARE)) : 0;
    const d = this.open.data;
    for (let y = 0; y < GATE_H; y++)
      for (let x = 0; x < GATE_W; x++) {
        const i = (y * GATE_W + x) * 4;
        if (this.stone[y]?.[x] !== OPEN) {
          d[i + 3] = 0;
          continue;
        }
        let c = gateWorld(x, y, t);
        if (flare > 0) {
          const far = Math.hypot((x - GATE.cx) / GATE.inX, (y - GATE.cy - 12) / GATE.inY);
          if (far < flare * 1.4 + ((x + y) & 1) * 0.08) c = far < flare * 1.1 ? 3 : 47;
        }
        const ink = INK[c] as Rgb;
        d[i] = ink[0];
        d[i + 1] = ink[1];
        d[i + 2] = ink[2];
        d[i + 3] = 255;
      }
    // Through a canvas of its own: `putImageData` would cut the stones away.
    this.gate ??= document.createElement('canvas');
    if (this.gate.width !== GATE_W) {
      this.gate.width = GATE_W;
      this.gate.height = GATE_H;
    }
    this.gate.getContext('2d')?.putImageData(this.open, 0, 0);
    ctx.drawImage(this.gate, gateX, gateY);
    if (this.still) return;
    // Motes of daylight drift out over the steps.
    for (const m of this.motes) {
      const u = (t * m.sp + m.ph) % 1;
      const x = Math.round(gateX + GATE.cx + m.x + m.dx * u + Math.sin(t + m.ph * 9) * 2);
      const y = Math.round(gateY + 62 + u * 46);
      if (u > 0.85 && ((t * 6) | 0) % 2) continue;
      ctx.fillStyle = LIT[u < 0.5 ? 47 : 46] as string;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  private gate: HTMLCanvasElement | null = null;
}
