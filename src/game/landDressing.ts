import { FARMING } from '../content/balance/farming';
import { FAIR, SCORING, SUMMER, WINTER } from '../content/balance/festivals';
import { CROPS } from '../content/farming/crops';
import { hasPack } from '../content/registry';
import { Layer } from '../render/renderer';
import { fairOnAt, summerOnAt, winterOnAt } from '../sim/fairDay';
import { SQUARES, isWet, stageOf } from '../sim/farming';
import { PEN_H, PEN_W } from '../sim/husbandry';

import type { Scene } from './scene';

/** Plots, pens and festival dressing: what stands on the land from the calendar and the farm's books. */
export function createLandDressing({ state, renderer, spriteFrame, apos }: Scene) {
  /**
   * A plot of the reeve's field (M6-02), from its top left px: tilled earth (darker when watered),
   * one plant on each of its six tiles at the crop's stage, or the giant over its square of four,
   * and a twinkle over a ripe crop when the avatar is near.
   */
  const drawPlot = (
    i: number,
    left: number,
    top: number,
    now: number,
    tiles: readonly [number, number] = [2, 3],
  ): void => {
    const plot = state.farm.plots[i];
    if (!plot) return;
    const small = tiles[0] === 1;
    // A homestead plot is a prepared bed from the day it is built, so the land shows what stands on it (M6-08).
    if (plot.tilled || i >= FARMING.homestead.first)
      renderer.drawSprite(
        Layer.Detail,
        spriteFrame(small ? 'plot.soil_small' : 'plot.soil', isWet(state, plot) ? 'wet' : 'dry'),
        left,
        top,
      );
    if (!plot.crop) return;
    const crop = CROPS[plot.crop];
    if (plot.giant !== undefined) {
      // The giant is drawn once, by the first plot of its square, over the middle of the four.
      const square = SQUARES[plot.giant];
      if (square?.[0] === i && crop?.giant)
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(`crop.giant_${crop.id.replace(/^crop\./, '')}`, 'base'),
          left + 40,
          top + 62,
        );
      return;
    }
    const stage = stageOf(state, plot);
    if (stage < 0) return;
    const h = spriteFrame(plot.crop, `stage_${stage}`);
    for (let j = 0; j < tiles[1]; j++)
      for (let k = 0; k < tiles[0]; k++)
        renderer.drawSprite(Layer.Objects, h, left + k * 16 + 8, top + j * 16 + 15);
    if (stage === 3) {
      const dx = apos.x / 256 - (left + 16);
      const dy = apos.y / 256 - (top + 24);
      if (dx * dx + dy * dy < SPARKLE_PX * SPARKLE_PX) {
        const t = Math.floor(now / 180) % 6;
        const sx = left + 4 + ((t * 11) % 24);
        const sy = top + 4 + ((t * 17) % 36);
        renderer.drawRect(Layer.Objects, sx, sy - 1, 1, 3, '#fff6c8', 0.9);
        renderer.drawRect(Layer.Objects, sx - 1, sy, 3, 1, '#fff6c8', 0.9);
      }
    }
  };
  /** How close the avatar must be for a ripe crop to twinkle, px. */
  const SPARKLE_PX = 56;
  /** A small integer hash for where an animal wanders: the same pen looks the same on every device. */
  const wander = (a: number, b: number): number => {
    let h = Math.imul(a + 0x9e37, 0x85ebca6b) ^ Math.imul(b + 0x7f4a, 0xc2b2ae35);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  };
  /** How long an animal takes to amble from one spot to the next, ms, and how long it stays. */
  const AMBLE_MS = 3200;
  /**
   * A pen of the reeve's (M6-03), from the top left px of its inside: the feed and water troughs
   * along the top, full or empty, and each animal ambling between spots on the grass below. Where an
   * animal stands is drawing only: the sim does not move it.
   */
  const drawPen = (k: number, left: number, top: number, now: number): void => {
    const pen = state.husbandry.pens[k];
    if (!pen) return;
    const n = pen.animals.length;
    const trough = (what: 'feed' | 'water', amount: number, x: number): void =>
      renderer.drawSprite(
        Layer.Detail,
        spriteFrame('pen.trough', `${what}_${amount > 0 ? 'full' : 'empty'}`),
        x,
        top + 2,
      );
    if (n > 0 || pen.paidUntil > 0) {
      trough('feed', pen.feed, left);
      trough('water', pen.water, left + (PEN_W - 1) * 16);
    }
    const x0 = left + 8;
    const x1 = left + PEN_W * 16 - 8;
    const y0 = top + 26;
    const y1 = top + PEN_H * 16 - 2;
    pen.animals.forEach((a, slot) => {
      const id = a.kind;
      if (id === 'animal.silkmoth') {
        // The moth frames stand in a row along the back of the pen.
        const fx = left + 24 + slot * 12;
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(id, Math.floor(now / 900) % 2 ? 'r_b' : 'r_a'),
          fx,
          top + 40,
        );
        return;
      }
      const leg = Math.floor((now + slot * 977) / (AMBLE_MS * 2));
      const t = ((now + slot * 977) % (AMBLE_MS * 2)) / AMBLE_MS;
      const spot = (j: number): { x: number; y: number } => ({
        x: x0 + wander(k * 8 + slot, j) * (x1 - x0),
        y: y0 + wander(k * 8 + slot + 31, j) * (y1 - y0),
      });
      const from = spot(leg);
      const to = spot(leg + 1);
      const moving = t < 1;
      const u = moving ? t : 1;
      const x = Math.round(from.x + (to.x - from.x) * u);
      const y = Math.round(from.y + (to.y - from.y) * u);
      const side = to.x >= from.x ? 'r' : 'l';
      const step = moving && Math.floor(now / 220) % 2 === 1 ? 'b' : 'a';
      renderer.drawSprite(Layer.Objects, spriteFrame(id, `${side}_${step}`), x, y);
    });
  };
  /**
   * The square on fair day (POW-M6-10): bunting posts, stalls, hay and the stage. Dressing only: it
   * is drawn from the calendar and holds no entity, so it comes and goes with the day and is never saved.
   */
  const drawFairDressing = (): void => {
    if (!fairOnAt(state.worldTick)) return;
    const D = FAIR.dressing;
    for (const [x, y] of D.bunting!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const [x, y] of D.stalls!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.market_stall', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const [x, y] of D.hay!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_hay', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    const st = FAIR.stage;
    for (let j = 0; j < st.h; j++)
      for (let k = 0; k < st.w; k++)
        renderer.drawSprite(
          Layer.Detail,
          spriteFrame('prop.fair_plank', 'base'),
          (st.x + k) * 16,
          (st.y + j) * 16,
        );
  };
  /** The harbor square on the summer festival: bunting and the three buoys, from the calendar only. */
  const drawSummerDressing = (): void => {
    if (!summerOnAt(state.worldTick) || !hasPack('saltreach')) return;
    for (const [x, y] of SUMMER.dressing.bunting)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const c of SCORING.boatRace.corners)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        c.x * 16 + 8,
        c.y * 16 + 15,
      );
  };
  /** The Hearth Court on the Long Night: bunting between the braziers, from the calendar only. */
  const drawWinterDressing = (): void => {
    if (!winterOnAt(state.worldTick) || state.region !== 'frostspine') return;
    for (const [x, y] of WINTER.dressing.bunting)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
  };
  const drawFestivals = (): void => {
    drawFairDressing();
    drawSummerDressing();
    drawWinterDressing();
  };
  return { drawPlot, drawPen, drawFestivals };
}
