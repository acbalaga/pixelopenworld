import { CROWN } from '../content/balance/crown';
import { PALETTE } from '../content/sprites/palette';
import { Terrain } from '../content/world/tileset';
import type { SimState } from '../sim/state';
import { inDrift } from '../sim/stones';
import { stonesNow } from '../sim/systems/stones';
import type { FxPen } from './dungeonFx';
import type { View } from './desertView';
import { Layer } from './renderer';

/**
 * The Crown's own drawing (POW-M9-08, regions/08): cloud going by under the drift, the stones on their
 * rounds, the ground where lightning is about to come down, and the lightning. Where a stone is comes
 * from the sim, so what carries you is what you see.
 */
const TILE = 16;
const SUBPX = 256;
/** How a bank of cloud is spaced over the open air, px, and how fast the lot of it goes by. */
const CLOUD = { gapX: 232, gapY: 118, pxPerS: 7, alpha: 0.62, half: 48 } as const;
/** How long lightning shows, ms, and when the sky goes white. */
const FLASH = { ms: 260, white: 70 } as const;

interface Struck {
  x: number;
  y: number;
  born: number;
}

export class CrownView {
  private struck: Struck[] = [];

  constructor(private readonly state: SimState) {}

  get on(): boolean {
    return inDrift(this.state);
  }

  strike(x: number, y: number, now: number): void {
    this.struck.push({ x, y, born: now });
  }

  /** Cloud below everything, over open air only, and then the stones. */
  drawDrift(pen: FxPen, view: View, now: number, still: boolean): void {
    const world = this.state.world;
    if (!this.on || !world?.terrainAt) return;
    const sky = (px: number, py: number): boolean =>
      world.terrainAt!(Math.floor(px / TILE), Math.floor(py / TILE), 0) === Terrain.Sky;
    const go = still ? 0 : (now / 1000) * CLOUD.pxPerS;
    const row0 = Math.floor(view.y / CLOUD.gapY) - 1;
    const row1 = Math.ceil((view.y + view.h) / CLOUD.gapY) + 1;
    for (let r = row0; r <= row1; r++) {
      const off = go + ((((r * 97) % CLOUD.gapX) + CLOUD.gapX) % CLOUD.gapX);
      const c0 = Math.floor((view.x - off) / CLOUD.gapX) - 1;
      const c1 = Math.ceil((view.x + view.w - off) / CLOUD.gapX) + 1;
      for (let c = c0; c <= c1; c++) {
        const x = Math.round(c * CLOUD.gapX + off);
        const y = r * CLOUD.gapY + (c & 1 ? 40 : 0);
        // Nothing of it may lie over the land: it goes when it gets there.
        const open = [-CLOUD.half, 0, CLOUD.half].every(
          (dx) => sky(x + dx, y) && sky(x + dx, y - 28),
        );
        if (open)
          pen.sprite(Layer.Ground, `fx.cloud_bank_${(r + c) & 1}`, 'base', x, y, CLOUD.alpha);
      }
    }
    for (const s of stonesNow(this.state)) {
      const x = Math.round(s.x / SUBPX);
      const y = Math.round(s.y / SUBPX);
      if (x + s.w * TILE < view.x || x > view.x + view.w) continue;
      if (y + s.h * TILE + 24 < view.y || y > view.y + view.h) continue;
      // The picture's origin is the middle of its first tile's foot.
      pen.sprite(Layer.Detail, `prop.drift_stone_${s.look}`, 'base', x + 8, y + 14);
    }
  }

  /** The ground prickling where the next one comes down: a ring that closes. */
  drawWarning(pen: FxPen): void {
    const b = this.state.bolt;
    if (!b) return;
    const k = Math.max(0, Math.min(1, (b.at - this.state.tick) / CROWN.storm.warnTicks));
    const r = CROWN.storm.radius;
    if (b.drawn) {
      pen.light(Layer.Detail, b.x, b.y, 12, PALETTE[27] as string, 0.5 * (1 - k));
      return;
    }
    const n = 20;
    for (const [rr, a] of [
      [r, 0.9],
      [r * k, 0.7],
    ] as const)
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        pen.rect(
          Layer.Detail,
          Math.round(b.x + Math.cos(t) * rr) - 1,
          Math.round(b.y + Math.sin(t) * rr * 0.7) - 1,
          3,
          2,
          PALETTE[27] as string,
          a,
        );
      }
    pen.light(Layer.Detail, b.x, b.y, r, PALETTE[27] as string, 0.25 + 0.4 * (1 - k));
  }

  /** Lightning, and the moment the whole sky is white with it (never with reduced motion). */
  drawBolts(pen: FxPen, view: View, now: number, still: boolean): void {
    this.struck = this.struck.filter((s) => now - s.born < FLASH.ms);
    for (const s of this.struck) {
      const t = now - s.born;
      const v = still ? 0 : Math.floor(t / 80) % 2;
      pen.sprite(Layer.Overhead, `fx.lightning_${v}`, 'base', s.x, s.y, 1 - t / FLASH.ms);
      pen.light(Layer.Overhead, s.x, s.y, 60, PALETTE[27] as string, 0.7 * (1 - t / FLASH.ms));
      if (!still && t < FLASH.white)
        pen.rect(Layer.Overhead, view.x, view.y, view.w, view.h, PALETTE[3] as string, 0.18);
    }
  }
}

/** How somebody falling off a stone looks, `t` ticks into it: how far down, px, and how much is left. */
export function falling(t: number): { drop: number; alpha: number } {
  const k = Math.min(1, t / CROWN.drift.fallTicks);
  return { drop: Math.round(k * k * 90), alpha: Math.max(0, 1 - k * 1.05) };
}
