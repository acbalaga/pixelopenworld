import { DROP_PX } from '../content/balance/items';
import type { ItemDef } from '../content/items/types';
import type { Atlas } from './atlas';

/**
 * What lies on the ground, at its own size (POW-M12-32). An icon fills its square in the Bag, where a coin
 * should be as easy to see as a shield. On the grass beside a person it is the size of a thing that
 * fits in a hand. Each is made from its icon the first time it is dropped.
 */

/** The longest side of an item on the ground, px, or 0 for its icon as it is. */
export function dropPx(def: Pick<ItemDef, 'category' | 'equip'>): number {
  if (def.equip) return def.equip.slot === 'accessory' ? DROP_PX.tiny : 0;
  if (def.category === 'tool' || def.category === 'weapon' || def.category === 'armor') return 0;
  return def.category === 'currency' ? DROP_PX.tiny : DROP_PX.hand;
}

export interface Pixels {
  w: number;
  h: number;
  /** RGBA. */
  px: Uint8ClampedArray;
}

const OUTLINE: readonly [number, number, number] = [26, 22, 20];

/**
 * A picture with its outline redrawn at `side` px. Each px takes the color that fills most of the patch it
 * stands for, so no new color comes in. Null for an empty picture.
 */
export function shrink(from: Pixels, side: number): Pixels | null {
  const at = (x: number, y: number): number => (y * from.w + x) * 4;
  let [l, t, r, b] = [from.w, from.h, -1, -1];
  for (let y = 0; y < from.h; y++)
    for (let x = 0; x < from.w; x++)
      if ((from.px[at(x, y) + 3] as number) > 128) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
  if (r < l) return null;
  // The art inside the outline, and the same at the new size.
  const [iw, ih] = [Math.max(1, r - l - 1), Math.max(1, b - t - 1)];
  const k = Math.min(1, (side - 2) / Math.max(iw, ih));
  const [w, h] = [Math.max(1, Math.round(iw * k)) + 2, Math.max(1, Math.round(ih * k)) + 2];
  const px = new Uint8ClampedArray(w * h * 4);
  const put = (x: number, y: number, c: number): void => {
    px.set([c >> 16, (c >> 8) & 255, c & 255, 255], (y * w + x) * 4);
  };
  const ink = (OUTLINE[0] << 16) | (OUTLINE[1] << 8) | OUTLINE[2];
  const full = new Set<number>();
  for (let y = 0; y < h - 2; y++)
    for (let x = 0; x < w - 2; x++) {
      const [x0, x1] = [l + 1 + (x * iw) / (w - 2), l + 1 + ((x + 1) * iw) / (w - 2)];
      const [y0, y1] = [t + 1 + (y * ih) / (h - 2), t + 1 + ((y + 1) * ih) / (h - 2)];
      const share = new Map<number, number>();
      let clear = 0;
      for (let sy = Math.floor(y0); sy < y1; sy++)
        for (let sx = Math.floor(x0); sx < x1; sx++) {
          const part =
            (Math.min(x1, sx + 1) - Math.max(x0, sx)) * (Math.min(y1, sy + 1) - Math.max(y0, sy));
          const i = at(sx, sy);
          if ((from.px[i + 3] as number) <= 128) clear += part;
          else {
            const c =
              ((from.px[i] as number) << 16) |
              ((from.px[i + 1] as number) << 8) |
              (from.px[i + 2] as number);
            // Dark lines give way to the color beside them, or a small thing is all lines.
            share.set(c, (share.get(c) ?? 0) + part * (c === ink ? 0.45 : 1));
          }
        }
      if (clear > 0.55 * (x1 - x0) * (y1 - y0) || share.size === 0) continue;
      const [best] = [...share].reduce((a, c) => (c[1] > a[1] ? c : a));
      put(x + 1, y + 1, best);
      full.add((y + 1) * w + x + 1);
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (full.has(i)) continue;
      const beside =
        (x > 0 && full.has(i - 1)) ||
        (x < w - 1 && full.has(i + 1)) ||
        full.has(i - w) ||
        full.has(i + w);
      if (beside) put(x, y, ink);
    }
  return { w, h, px };
}

export class DropIcons {
  private readonly made = new Map<string, number>();

  constructor(
    private readonly atlas: Atlas,
    private readonly icon: (id: string) => number,
  ) {}

  /** The handle to draw an item with. Its icon until the icon's own picture is in. */
  of(def: ItemDef): number {
    const side = dropPx(def);
    const whole = this.icon(def.icon);
    if (side === 0) return whole;
    const key = `${def.icon}@${side}`;
    const had = this.made.get(key);
    if (had !== undefined) return had;
    const { atlas } = this;
    const [w, h] = [atlas.width(whole), atlas.height(whole)];
    const from = canvas(w, h);
    from.drawImage(atlas.image(whole), atlas.srcX(whole), atlas.srcY(whole), w, h, 0, 0, w, h);
    const small = shrink({ w, h, px: from.getImageData(0, 0, w, h).data }, side);
    if (!small) return whole;
    const to = canvas(small.w, small.h);
    const data = to.createImageData(small.w, small.h);
    data.data.set(small.px);
    to.putImageData(data, 0, 0);
    const id = `drop.${key}`;
    atlas.addSprite(id, to.canvas, {
      group: 'drop',
      size: [small.w, small.h],
      origin: [0, 0],
      frames: { base: { x: 0, y: 0, w: small.w, h: small.h } },
      anims: {},
    });
    const made = atlas.frame(id, 'base');
    this.made.set(key, made);
    return made;
  }
}

function canvas(w: number, h: number): CanvasRenderingContext2D {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true })!;
}
