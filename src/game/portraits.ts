import type { DollSpec } from '../content/dolls/parts';
import type { Atlas } from '../render/atlas';
import type { DollFactory } from '../render/dollSprite';
import type { Look } from './look';

/** The small still pictures the DOM screens show, drawn from the atlas into their own canvases. */

function clear(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  return ctx;
}

/** A whole sprite at the canvas's top left. */
export function blit(atlas: Atlas, canvas: HTMLCanvasElement, h: number): void {
  const ctx = clear(canvas);
  if (ctx) whole(ctx, atlas, h);
}

function whole(ctx: CanvasRenderingContext2D, atlas: Atlas, h: number): void {
  const w = atlas.width(h);
  const t = atlas.height(h);
  ctx.drawImage(atlas.image(h), atlas.srcX(h), atlas.srcY(h), w, t, 0, 0, w, t);
}

/** Paints the setup preview (24 x 32) facing `dir` from the preview doll's idle frame. */
export function paintPreview(
  atlas: Atlas,
  canvas: HTMLCanvasElement,
  dir: 'down' | 'right' | 'up' | 'left',
): void {
  const a = atlas.anim('char.setup', `idle_${dir}`);
  const ctx = clear(canvas);
  if (!ctx) return;
  ctx.save();
  // The left view is the right one mirrored.
  if (atlas.animFlip(a)) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  whole(ctx, atlas, atlas.animFrame(a, 0));
  ctx.restore();
}

/** Part of a look's front view, for the small pictures in setup and at the mirror. */
export function paintCrop(
  dolls: DollFactory,
  canvas: HTMLCanvasElement,
  look: DollSpec,
  x: number,
  y: number,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dolls.still(ctx, look, 'idle_down', -x, -y);
}

/** The head and shoulders of a person's idle frame, 16 x 16 from the 24 x 32 doll frame. */
export function drawPortrait(
  atlas: Atlas,
  animOf: Look['animOf'],
  canvas: HTMLCanvasElement,
  npcId: string,
): void {
  const h = atlas.animFrame(animOf(`char.${npcId}`, 'idle', 4), 0);
  const ctx = clear(canvas);
  ctx?.drawImage(atlas.image(h), atlas.srcX(h) + 4, atlas.srcY(h) + 3, 16, 16, 0, 0, 16, 16);
}
