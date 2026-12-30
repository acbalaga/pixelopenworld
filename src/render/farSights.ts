import { PALETTE } from '../content/sprites/palette';
import { ISLANDS } from '../content/world/drift';
import { Layer, type Renderer } from './renderer';

/**
 * The two lights past the edge that the region docs speak of (design/17): one that moves beyond
 * Frostspine's northern cliffs, and one seen from the palace. Each is a place in the Unwritten to walk to.
 * They burn after dark, small and far off.
 */
const TILE = 16;
const FAR_LIGHTS: Readonly<Record<string, { x: number; y: number; swing: number }>> = {
  frostspine: { x: 138, y: 34, swing: 5 },
  crown: { x: ISLANDS.palace.x + 70, y: ISLANDS.palace.y - 6, swing: 0 },
};
/** Lamplight, by its place in the palette. */
const LAMP = 23;
/** One swing there and back, ms: a lamp on a long rope, a long way away. */
const SWING_MS = 14000;

/** Where a region's far light is now, world px, or null in a region that has none. */
export function farLight(region: string, now: number): { x: number; y: number } | null {
  const l = FAR_LIGHTS[region];
  if (!l) return null;
  const a = Math.sin((now / SWING_MS) * Math.PI * 2);
  return { x: (l.x + 0.5 + a * l.swing) * TILE, y: (l.y + 0.5) * TILE - a * a * l.swing * 3 };
}

/** Draws it, `level` being how dark it is, 0 to 1. */
export function drawFarLight(
  r: Pick<Renderer, 'drawLight'>,
  region: string,
  now: number,
  level: number,
): void {
  const at = farLight(region, now);
  if (!at) return;
  const color = PALETTE[LAMP] as string;
  r.drawLight(Layer.Grade, at.x, at.y, 22, color, 0.35 * level);
  r.drawLight(Layer.Grade, at.x, at.y, 4, color, 0.95 * level);
}
