import { UI_BALANCE } from '../content/balance/ui';
import { Layer, type Renderer } from './renderer';

/** What the meters draw through: rectangles only, so a fade can wrap it. */
export type Draws = Pick<Renderer, 'drawRect'>;

/** The same renderer with every rect drawn at `alpha` times its own, for the 150 ms fade. */
export function faded(renderer: Draws, alpha: number): Draws {
  return {
    drawRect: (layer, x, y, w, h, color, a = 1) =>
      renderer.drawRect(layer, x, y, w, h, color, a * alpha),
  };
}

/** A rectangle in logical px. */
export interface MeterRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The pieces `meterRect` needs from the viewport. All values are logical px. */
export interface MeterViewport {
  /** Playable area inside the insets. */
  safe: MeterRect;
  /** The meter never rises above this y (the bottom of the status row). */
  topLimit: number;
  /** The top of the thumb zone. The meter never goes below it. */
  zoneTop: number;
}

/** Where the avatar is on screen: the head point (top of the plate) and the feet. */
export interface MeterAnchor {
  x: number;
  headY: number;
  feetY: number;
}

/** A track is a sweep or rhythm bar. A scene is a craft's little stage. A panel is a trace or rune square. */
export type MeterKind = 'track' | 'scene' | 'panel';

const SIDE_MARGIN = 4;

/**
 * The action meter's footprint (design/09 "Action meter"). Centered above the avatar's head, it
 * flips below the feet when it would cross the top limit, is clamped inside the safe area minus
 * 4 px, and never enters the thumb zone. For a panel, `w` is also the square's side and the
 * footprint is taller by the tail that holds the time bar. Pure.
 */
export function meterRect(anchor: MeterAnchor, vp: MeterViewport, kind: MeterKind): MeterRect {
  const b = UI_BALANCE.meter;
  const room = Math.max(1, vp.safe.w - SIDE_MARGIN * 2);
  const roomAbove = anchor.headY - b.gapPx - vp.topLimit;
  const roomBelow = vp.zoneTop - (anchor.feetY + b.flipMarginPx);
  let w = Math.min(kind === 'track' ? b.trackW : kind === 'scene' ? b.sceneW : b.panelMax, room);
  let body: number = kind === 'track' ? b.trackH : kind === 'scene' ? b.sceneH : w;
  let above = roomAbove >= body + b.tailPx;
  if (!above && roomBelow < body + b.tailPx) {
    // Neither side holds it. A panel shrinks (never below its minimum) to the roomier side so the
    // avatar stays visible beside it. A track or a scene is short enough that this only happens on a tiny view.
    above = roomAbove > roomBelow;
    if (kind === 'panel') {
      w = Math.max(Math.min(w, b.panelMin), Math.min(w, Math.max(roomAbove, roomBelow) - b.tailPx));
      body = w;
    }
  }
  const h = body + b.tailPx;
  const x = Math.min(
    vp.safe.x + vp.safe.w - SIDE_MARGIN - w,
    Math.max(vp.safe.x + SIDE_MARGIN, Math.round(anchor.x - w / 2)),
  );
  let y = above ? anchor.headY - b.gapPx - h : anchor.feetY + b.flipMarginPx;
  if (y + h > vp.zoneTop) y = vp.zoneTop - h;
  return { x, y, w, h: body };
}

/** The sweep of a gather, in ticks: the length of the bar and the window to hit. */
export interface GatherMeterView {
  /** Ticks the bar runs. */
  total: number;
  /** The window, first and last tick. */
  from: number;
  to: number;
  /** Ticks into the bar. */
  t: number;
  /** Sweeps done and sweeps needed, for a node that takes several. */
  swing: number;
  swings: number;
}

export interface GatherMeterColors {
  ink: string;
  dark: string;
  gold: string;
  track: string;
}

/** Draws the gather sweep in `r`, which `meterRect(..., 'track')` returned. */
export function drawGatherMeter(
  renderer: Draws,
  r: MeterRect,
  view: GatherMeterView,
  c: GatherMeterColors,
  alpha = 1,
): void {
  const k = r.w / view.total;
  renderer.drawRect(Layer.Hud, r.x - 1, r.y - 1, r.w + 2, r.h + 2, c.dark, alpha);
  renderer.drawRect(Layer.Hud, r.x, r.y, r.w, r.h, c.track, alpha);
  renderer.drawRect(
    Layer.Hud,
    r.x + Math.round(view.from * k),
    r.y,
    Math.max(1, Math.round((view.to - view.from + 1) * k)),
    r.h,
    c.gold,
    alpha,
  );
  renderer.drawRect(
    Layer.Hud,
    r.x + Math.min(r.w - 2, Math.round(view.t * k)),
    r.y - 1,
    2,
    r.h + 2,
    c.ink,
    alpha,
  );
  // A tree takes several swings: one pip each, lit once done.
  for (let i = 0; i < view.swings && view.swings > 1; i++)
    renderer.drawRect(
      Layer.Hud,
      r.x + i * 6,
      r.y + r.h + 2,
      4,
      2,
      i < view.swing ? c.gold : c.ink,
      alpha,
    );
}

/** A song's rhythm bar (POW-M6-10): its beats as gold marks, the cursor, and the taps so far. */
export interface SongMeterView {
  /** Ticks the bar runs: the last beat and a little after. */
  total: number;
  /** The beat times, and the window either side that counts, in ticks. */
  beats: readonly number[];
  window: number;
  /** Ticks into the song, and the taps so far (ticks into the song). */
  t: number;
  taps: readonly number[];
}

/** Draws the song in `r` (a `track` rect): each beat a gold mark, taps in ink, the cursor sweeping. */
export function drawSongMeter(
  renderer: Draws,
  r: MeterRect,
  view: SongMeterView,
  c: GatherMeterColors,
  alpha = 1,
): void {
  const k = r.w / view.total;
  renderer.drawRect(Layer.Hud, r.x - 1, r.y - 1, r.w + 2, r.h + 2, c.dark, alpha);
  renderer.drawRect(Layer.Hud, r.x, r.y, r.w, r.h, c.track, alpha);
  const mark = Math.max(2, Math.round(view.window * 2 * k));
  for (const b of view.beats)
    renderer.drawRect(
      Layer.Hud,
      r.x + Math.max(0, Math.min(r.w - mark, Math.round((b - view.window) * k))),
      r.y,
      mark,
      r.h,
      c.gold,
      alpha,
    );
  for (const t of view.taps)
    renderer.drawRect(
      Layer.Hud,
      r.x + Math.max(0, Math.min(r.w - 1, Math.round(t * k))),
      r.y + (r.h >> 2),
      1,
      Math.max(2, r.h >> 1),
      c.ink,
      alpha,
    );
  renderer.drawRect(
    Layer.Hud,
    r.x + Math.min(r.w - 2, Math.round(Math.min(view.t, view.total) * k)),
    r.y - 1,
    2,
    r.h + 2,
    c.ink,
    alpha,
  );
}

/** The reel of a fish on the line (M6-05), all on the 0 to 1000 track. */
export interface ReelMeterView {
  track: number;
  center: number;
  band: number;
  /** The marker, and the catch bar with the value that means landed. */
  m: number;
  fill: number;
  full: number;
}

/**
 * Draws the fight in `r` (a `track` rect): the band in gold, the marker in ink, and the catch bar
 * in the tail under it. The same bar every fish uses, so a player reads it once.
 */
export function drawReelMeter(
  renderer: Draws,
  r: MeterRect,
  view: ReelMeterView,
  c: GatherMeterColors,
  alpha = 1,
): void {
  const k = r.w / view.track;
  renderer.drawRect(Layer.Hud, r.x - 1, r.y - 1, r.w + 2, r.h + 2, c.dark, alpha);
  renderer.drawRect(Layer.Hud, r.x, r.y, r.w, r.h, c.track, alpha);
  const from = Math.round((view.center - view.band / 2) * k);
  renderer.drawRect(
    Layer.Hud,
    r.x + Math.max(0, from),
    r.y,
    Math.max(1, Math.min(r.w, Math.round(view.band * k))),
    r.h,
    c.gold,
    alpha,
  );
  renderer.drawRect(
    Layer.Hud,
    r.x + Math.min(r.w - 2, Math.max(0, Math.round(view.m * k) - 1)),
    r.y - 1,
    2,
    r.h + 2,
    c.ink,
    alpha,
  );
  // The catch bar.
  renderer.drawRect(Layer.Hud, r.x - 1, r.y + r.h + 1, r.w + 2, 5, c.dark, alpha);
  renderer.drawRect(
    Layer.Hud,
    r.x,
    r.y + r.h + 2,
    Math.round((Math.max(0, view.fill) / view.full) * r.w),
    3,
    c.gold,
    alpha,
  );
}

/**
 * Moves the needle of a trace or a rune (POW-M9-12) by a thumb's travel in CSS px, in the 1000 by
 * 1000 space of the panel `rect`. `k` is logical px per CSS px. Only the travel counts, not where
 * the thumb is, so a thumb down in its own zone never hides the line. Pure.
 */
export function moveNeedle(
  at: { x: number; y: number },
  travel: { x: number; y: number },
  rect: MeterRect,
  k: number,
  gain = 1,
): { x: number; y: number } {
  const to = (v: number, d: number): number =>
    Math.min(1000, Math.max(0, v + (d * k * gain * 1000) / rect.w));
  return { x: to(at.x, travel.x), y: to(at.y, travel.y) };
}
