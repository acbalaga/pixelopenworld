/**
 * The edge marker (POW-M8-02 part B, POW-M9-06). When a place is off screen, a small mark of it sits
 * at the edge of the screen on its side: where the line from the middle of the screen to the place
 * leaves the screen, kept clear of the top bar and the bottom buttons. Pure, so it is tested without
 * a renderer.
 */

/** A place's box in world px. */
export interface PlaceBox {
  /** The box's top left and size, in world px. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MarkerOptions {
  /** Marker size, in px. */
  size: number;
  /** Gaps from the screen's left and right edges, its top and its bottom, in px. */
  inset: number;
  top: number;
  bottom: number;
}

/**
 * Where the marker for a place goes, as its top left in screen px, for a view (camera top left
 * `cx, cy`, size `w x h`, in px). Null while the place's box shows on screen.
 */
export function edgeMarker(
  view: { cx: number; cy: number; w: number; h: number },
  b: PlaceBox,
  o: MarkerOptions,
): { x: number; y: number } | null {
  const onScreen =
    b.x < view.cx + view.w && b.x + b.w > view.cx && b.y < view.cy + view.h && b.y + b.h > view.cy;
  if (onScreen) return null;
  // Aim at the middle of the box: that is the part one looks for.
  const sx = view.w / 2;
  const sy = view.h / 2;
  const dx = b.x + b.w / 2 - (view.cx + sx);
  const dy = b.y + b.h / 2 - (view.cy + sy);
  // The band the marker sits in, as the marker's middle, in screen px.
  const left = o.inset + o.size / 2;
  const right = view.w - o.inset - o.size / 2;
  const top = o.top + o.size / 2;
  const bottom = view.h - o.bottom - o.size / 2;
  let t = Infinity;
  if (dx > 0) t = Math.min(t, (right - sx) / dx);
  if (dx < 0) t = Math.min(t, (left - sx) / dx);
  if (dy > 0) t = Math.min(t, (bottom - sy) / dy);
  if (dy < 0) t = Math.min(t, (top - sy) / dy);
  return {
    x: Math.round(sx + dx * t - o.size / 2),
    y: Math.round(sy + dy * t - o.size / 2),
  };
}
