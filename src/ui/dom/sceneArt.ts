import { glyphFrame, type FontInfo } from '../../content/fonts';
import type { Atlas } from '../../render/atlas';

/** Draws the game's own art into a screen's canvas, before there is a renderer. */
export interface SceneArt {
  /** Draws a sprite with its origin on (x, y), shadow and all. */
  draw: (ctx: CanvasRenderingContext2D, sprite: string, x: number, y: number) => void;
  /** Draws a line of the large pixel font with its left edge at x and its top at y. */
  text: (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) => void;
  /** How wide that line is, in art px. */
  measure: (text: string) => number;
}

/** The scene art of a loaded atlas, with the large pixel font. Sprites come from the groups every start has: core and ui. */
export function atlasArt(atlas: Atlas, font: FontInfo): SceneArt {
  const blit = (ctx: CanvasRenderingContext2D, h: number, x: number, y: number): void => {
    const [l, t] = [atlas.padLeft(h), atlas.padTop(h)];
    const w = atlas.width(h) + atlas.padWidth(h);
    const tall = atlas.height(h) + atlas.padHeight(h);
    ctx.drawImage(
      atlas.image(h),
      atlas.srcX(h) - l,
      atlas.srcY(h) - t,
      w,
      tall,
      x - l,
      y - t,
      w,
      tall,
    );
  };
  const advance = (code: number): number => font.advances[code] ?? font.advances[63] ?? font.cap;
  const measure = (text: string): number => {
    let w = 0;
    for (let i = 0; i < text.length; i++) w += advance(text.charCodeAt(i));
    return Math.max(0, w - 1);
  };
  const ink = document.createElement('canvas');
  return {
    draw: (ctx, sprite, x, y) => {
      const h = atlas.firstFrame(sprite);
      blit(ctx, h, Math.round(x) - atlas.originX(h), Math.round(y) - atlas.originY(h));
    },
    measure,
    text: (ctx, text, x, y, color) => {
      ink.width = measure(text) + 2;
      ink.height = font.line;
      const c = ink.getContext('2d');
      if (!c) return;
      let at = 0;
      for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        blit(c, atlas.frame(font.sprite, glyphFrame(code)), at, 0);
        at += advance(code);
      }
      // The glyphs are baked in one ink: keep their shape and take the color asked for.
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = color;
      c.fillRect(0, 0, ink.width, ink.height);
      c.globalCompositeOperation = 'source-over';
      ctx.drawImage(ink, Math.round(x), Math.round(y));
    },
  };
}
