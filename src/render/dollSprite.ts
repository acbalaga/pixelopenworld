import {
  DOLL_ANIMS,
  DOLL_FRAMES,
  DOLL_ORIGIN,
  DOLL_SIZE,
  layersFor,
  type DollSpec,
} from '../content/dolls/parts';
import { PALETTE, SHADOW, SHADOW_ALPHA } from '../content/sprites/palette';
import { castOval, LIT, type Oval } from '../content/sprites/storybook';
import { TRANSPARENT } from '../content/sprites/grid';
import { Atlas, type Manifest } from './atlas';
import { composeFrame, heightShift } from './doll';

const [W, H] = DOLL_SIZE;
const COLS = 8;

const RGB_TO_INDEX = new Map<number, number>(
  PALETTE.map((hex, i) => [
    (parseInt(hex.slice(1, 3), 16) << 16) |
      (parseInt(hex.slice(3, 5), 16) << 8) |
      parseInt(hex.slice(5, 7), 16),
    i,
  ]),
);

/** What each palette index writes into a character's picture. The shadow is see-through. */
const INK = new Uint8ClampedArray(PALETTE.length * 4);
LIT.forEach((hex, i) => {
  const c = i === SHADOW ? (PALETTE[SHADOW] as string) : hex;
  INK[i * 4] = parseInt(c.slice(1, 3), 16);
  INK[i * 4 + 1] = parseInt(c.slice(3, 5), 16);
  INK[i * 4 + 2] = parseInt(c.slice(5, 7), 16);
  INK[i * 4 + 3] = i === SHADOW ? Math.round(SHADOW_ALPHA * 255) : 255;
});

/** The shadow at a character's feet, in the 24 x 32 frame. */
const FEET: Oval = { cx: 13.5, cy: DOLL_ORIGIN[1] + 0.8, rx: 8, ry: 3 };

/** Writes a composed frame into image data. */
function paint(px: Uint8Array, img: ImageData): ImageData {
  for (let j = 0; j < px.length; j++) {
    const v = px[j] as number;
    if (v === TRANSPARENT) img.data.fill(0, j * 4, j * 4 + 4);
    else img.data.set(INK.subarray(v * 4, v * 4 + 4), j * 4);
  }
  return img;
}

/**
 * Builds composed characters from the baked atlas. Layer pixels are read back once (and cached
 * as palette indices), so composing a new look never touches the network or the content data.
 */
export class DollFactory {
  private cache = new Map<string, Uint8Array>();
  private ctx: CanvasRenderingContext2D;

  constructor(
    private readonly atlas: Atlas,
    private readonly manifest: Manifest,
  ) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('2d context unavailable');
    this.ctx = ctx;
  }

  private layerFrame = (layerId: string, frame: string): Uint8Array => {
    const key = `${layerId}#${frame}`;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const r = this.manifest.sprites[layerId]?.frames[frame];
    if (!r) throw new Error(`doll layer ${layerId} has no frame ${frame}`);
    const c = this.ctx.canvas;
    c.width = W;
    c.height = H;
    this.ctx.clearRect(0, 0, W, H);
    this.ctx.drawImage(
      this.atlas.image(this.atlas.frame(layerId, frame)),
      r.x,
      r.y,
      W,
      H,
      0,
      0,
      W,
      H,
    );
    const data = this.ctx.getImageData(0, 0, W, H).data;
    const out = new Uint8Array(W * H).fill(TRANSPARENT);
    for (let i = 0; i < W * H; i++) {
      if ((data[i * 4 + 3] as number) === 0) continue;
      const rgb =
        ((data[i * 4] as number) << 16) |
        ((data[i * 4 + 1] as number) << 8) |
        (data[i * 4 + 2] as number);
      out[i] = RGB_TO_INDEX.get(rgb) ?? TRANSPARENT;
    }
    this.cache.set(key, out);
    return out;
  };

  /**
   * Draws one frame of a look with its top left at (x, y), for small pictures of a face or a hair
   * style. No sprite is registered, and there is no shadow.
   */
  still(ctx: CanvasRenderingContext2D, s: DollSpec, frame: string, x: number, y: number): void {
    const px = composeFrame(this.layerFrame, layersFor(s), frame, s.height ?? 'mid');
    ctx.putImageData(paint(px, ctx.createImageData(W, H)), x, y);
  }

  /** Creates a character sprite registered in the atlas under `id`. Call `draw` to (re)dress it. */
  create(id: string, spec: DollSpec): { draw: (spec: DollSpec) => void } {
    const canvas = document.createElement('canvas');
    const rows = Math.ceil(DOLL_FRAMES.length / COLS);
    canvas.width = COLS * W;
    canvas.height = rows * H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');

    const frames: Manifest['sprites'][string]['frames'] = {};
    DOLL_FRAMES.forEach((name, i) => {
      frames[name] = { x: (i % COLS) * W, y: Math.floor(i / COLS) * H, w: W, h: H };
    });
    this.atlas.addSprite(id, canvas, {
      group: 'dynamic',
      size: [W, H],
      origin: [DOLL_ORIGIN[0], DOLL_ORIGIN[1]],
      frames,
      anims: Object.fromEntries(
        Object.entries(DOLL_ANIMS).map(([k, v]) => [k, { ...v, frames: [...v.frames] }]),
      ),
    });

    const draw = (s: DollSpec): void => {
      // A taller figure stands one row lower in its frame, so the origin moves with the feet.
      this.atlas.setOriginY(id, DOLL_ORIGIN[1] + heightShift(s.height ?? 'mid'));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const layers = layersFor(s);
      const img = ctx.createImageData(W, H);
      const shift = heightShift(s.height ?? 'mid');
      DOLL_FRAMES.forEach((name, i) => {
        const px = composeFrame(this.layerFrame, layers, name, s.height ?? 'mid');
        castOval(px, W, H, { ...FEET, cy: FEET.cy + shift });
        ctx.putImageData(paint(px, img), (i % COLS) * W, Math.floor(i / COLS) * H);
      });
    };
    draw(spec);
    return { draw };
  }
}
