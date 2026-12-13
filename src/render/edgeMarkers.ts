/**
 * Landmark edge markers (POW-M8-02 part B). When a landmark is off screen but within range, a small
 * silhouette of it sits at the edge of the screen on its side: where the line from the middle of
 * the screen to the landmark leaves the screen, kept clear of the top bar and the bottom buttons.
 * Only the nearest few show. Pure, so it is tested without a renderer.
 */

/** A landmark's sprite box in world px, and its id. */
export interface LandmarkBox {
  id: string;
  /** The box's top left and size, in world px. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MarkerOptions {
  /** How far a marker shows, from the avatar to the landmark's foot, in px. */
  rangePx: number;
  /** Most markers at once. */
  max: number;
  /** Marker size, in px. */
  size: number;
  /** Gaps from the screen's left and right edges, its top and its bottom, in px. */
  inset: number;
  top: number;
  bottom: number;
}

/** A marker to draw, top left in screen px. */
export interface EdgeMarker {
  id: string;
  x: number;
  y: number;
}

/**
 * The markers to draw for a view (camera top left `cx, cy`, size `w x h`, in px) with the avatar
 * at `ax, ay` (world px). A landmark whose box shows on screen gets no marker.
 */
export function edgeMarkers(
  view: { cx: number; cy: number; w: number; h: number },
  avatar: { x: number; y: number },
  boxes: readonly LandmarkBox[],
  o: MarkerOptions,
): EdgeMarker[] {
  const near: { b: LandmarkBox; d: number }[] = [];
  for (const b of boxes) {
    const onScreen =
      b.x < view.cx + view.w &&
      b.x + b.w > view.cx &&
      b.y < view.cy + view.h &&
      b.y + b.h > view.cy;
    if (onScreen) continue;
    const footX = b.x + b.w / 2;
    const footY = b.y + b.h;
    const d = Math.hypot(footX - avatar.x, footY - avatar.y);
    if (d <= o.rangePx) near.push({ b, d });
  }
  near.sort((a, b) => a.d - b.d);
  const out: EdgeMarker[] = [];
  const midX = view.cx + view.w / 2;
  const midY = view.cy + view.h / 2;
  // The band markers sit in, as the marker's middle, in screen px.
  const left = o.inset + o.size / 2;
  const right = view.w - o.inset - o.size / 2;
  const top = o.top + o.size / 2;
  const bottom = view.h - o.bottom - o.size / 2;
  for (const { b } of near.slice(0, o.max)) {
    // Aim at the middle of the landmark's box: that is the part one looks for.
    const dx = b.x + b.w / 2 - midX;
    const dy = b.y + b.h / 2 - midY;
    const sx = view.w / 2;
    const sy = view.h / 2;
    let t = Infinity;
    if (dx > 0) t = Math.min(t, (right - sx) / dx);
    if (dx < 0) t = Math.min(t, (left - sx) / dx);
    if (dy > 0) t = Math.min(t, (bottom - sy) / dy);
    if (dy < 0) t = Math.min(t, (top - sy) / dy);
    if (!Number.isFinite(t)) continue;
    out.push({
      id: b.id,
      x: Math.round(sx + dx * t - o.size / 2),
      y: Math.round(sy + dy * t - o.size / 2),
    });
  }
  return out;
}
