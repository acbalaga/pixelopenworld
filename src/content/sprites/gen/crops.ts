import { CROP_LIST, type CropDef } from '../../farming/crops';
import type { SpriteDef } from '../types';
import { Img, leafMass, outlined, rng, shadedEllipse, toSprite, type Tones4 } from './img';
import { SEED_TOP } from './farmIcons';
import { LEAF, WOOD, line, type Ramp } from './iconKit';

/**
 * Crops in the ground (POW-M6-02). Each crop has `crop.<name>` with four 16 x 16 frames, one per
 * stage (`stage_0` seed, `stage_1` sprout, `stage_2` young, `stage_3` ripe), feet on the bottom
 * row. A plot draws one plant on each of its six tiles. The form comes from the crop's family and
 * the ripe color from the crop. Pumpkin and sweet melon have a 32 x 32 giant. `plot.soil` is the
 * tilled earth of a 2 x 3 tile plot, dry and wet.
 */

const ORIGIN: readonly [number, number] = [8, 15];
const GREEN: Ramp = LEAF;
const PALE: Ramp = [16, 2, 3, 3];

/** A small mound of turned earth with the seed showing. */
function seedStage(): Img {
  const im = new Img(16, 16);
  im.rect(4, 13, 11, 14, WOOD[1]);
  im.rect(5, 12, 9, 12, WOOD[2]);
  im.rect(5, 13, 6, 13, WOOD[2]);
  im.rect(6, 11, 8, 11, WOOD[2]);
  im.set(6, 11, WOOD[3]);
  im.rect(9, 14, 11, 14, WOOD[0]);
  im.rect(8, 12, 8, 12, PALE[3]);
  return im;
}

/** One leaf: a pointed blade from (`x`, `y`) out to the side, lit along its top edge. */
function blade(im: Img, x: number, y: number, dx: number, dy: number, c: Ramp): void {
  const n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= n; i++) {
    const px = Math.round(x + (dx * i) / n);
    const py = Math.round(y + (dy * i) / n - Math.sin((i / n) * Math.PI) * 1.2);
    im.set(px, py, c[3]);
    if (i > 0 && i < n) im.set(px, py + 1, c[dx < 0 ? 2 : 1]);
  }
}

/** Two seed leaves on a short stem. */
function sproutStage(r: () => number): Img {
  const im = new Img(16, 16);
  im.rect(7, 11, 7, 14, GREEN[2]);
  im.rect(8, 11, 8, 14, GREEN[1]);
  const tilt = r() < 0.5 ? 1 : 0;
  blade(im, 7, 11, -3, -1 - tilt, GREEN);
  blade(im, 8, 11, 3, -2 + tilt, GREEN);
  im.rect(6, 14, 9, 14, WOOD[1]);
  return im;
}

/** The plant's form at `stage` 2 (green) or 3 (ripe, in the crop's color). */
function grown(c: CropDef, ripe: boolean, r: () => number): Img {
  const im = new Img(16, 16);
  const col = SEED_TOP[c.id] ?? GREEN;
  switch (c.family) {
    case 'root': {
      // Feathery tops over the shoulder of the root, which swells out of the soil when ripe.
      for (const k of [-2, 2, -1, 1, 0]) {
        const tx = 7.5 + k * 2.4;
        const ty = 4 + Math.abs(k) * 1.5;
        const c = GREEN[k < 0 ? 2 : k === 0 ? 3 : 1] as number;
        line(im, 8, 11, Math.round(tx), Math.round(ty), c);
        for (const t of [0.45, 0.75]) {
          const x = Math.round(8 + (tx - 8) * t);
          const y = Math.round(11 + (ty - 11) * t);
          im.set(x - 1, y - 1, GREEN[3]);
          im.set(x + 1, y, GREEN[1]);
        }
      }
      if (ripe) {
        im.rect(6, 11, 9, 11, col[3]);
        im.rect(5, 12, 10, 13, col[2]);
        im.rect(5, 12, 6, 12, col[3]);
        im.rect(9, 12, 10, 14, col[1]);
        im.rect(6, 14, 9, 14, col[1]);
      } else im.rect(7, 12, 8, 14, GREEN[1]);
      break;
    }
    case 'leaf': {
      if (c.id === 'crop.leek') {
        // Leeks stand as white stalks under green flags.
        for (const x of [5, 8, 11]) {
          im.rect(x, 9, x + 1, 14, ripe ? PALE[3] : GREEN[3]);
          line(im, x, 9, x - 1, 4, GREEN[2]);
          line(im, x + 1, 9, x + 2, 4, GREEN[1]);
        }
        break;
      }
      // A rosette: broad outer leaves folded back round a tight heart.
      const leafC = ripe ? col : GREEN;
      const w = ripe ? 5.6 : 4.2;
      const h = ripe ? 4.6 : 3.4;
      const puff = (x: number, y: number, rr: number, c: Ramp): void =>
        shadedEllipse(im, x, y, rr, rr * 0.86, c);
      puff(8 - w * 0.55, 14.6 - h * 0.7, w * 0.55, [GREEN[0], GREEN[1], GREEN[2], GREEN[3]]);
      puff(8 + w * 0.55, 14.6 - h * 0.7, w * 0.55, [GREEN[0], GREEN[0], GREEN[1], GREEN[2]]);
      puff(8, 14.8 - h, w * 0.62, leafC);
      puff(8, 13.6 - h * 0.35, w * 0.5, leafC);
      // Veins and folds.
      line(im, 8, 14, 8, Math.round(14.5 - h), leafC[1]);
      im.set(6, Math.round(14 - h * 0.6), leafC[1]);
      im.set(10, Math.round(14 - h * 0.6), leafC[0]);
      im.set(7, Math.round(13.5 - h), leafC[3]);
      break;
    }
    case 'grain': {
      // Stalks leaning apart, with a flag leaf each. Ripe ears are plump, bearded and nod over.
      for (const [x, lean] of [
        [5, -1],
        [10, 1],
        [8, 0],
      ] as const) {
        const top = ripe ? 5 : 7;
        line(im, x, 14, x + lean, top, GREEN[lean === 0 ? 2 : 1]);
        blade(im, x, 11, lean === 0 ? 2 : lean * 3, -2, GREEN);
        const hx = x + lean;
        if (ripe) {
          im.rect(hx, 3, hx + 1, 7, col[2]);
          im.rect(hx, 3, hx, 6, col[3]);
          im.set(hx + 1, 5, col[1]);
          im.set(hx + 1, 7, col[1]);
          im.set(hx + lean, 2, col[3]);
          im.set(hx - 1, 4, col[2]);
        } else {
          im.set(hx, 6, GREEN[3]);
          im.set(hx, 5, GREEN[3]);
        }
      }
      break;
    }
    case 'fruit': {
      leafMass(
        im,
        r,
        [
          { x: 5, y: 9.5, rx: 3.4, ry: 3 },
          { x: 11, y: 9.5, rx: 3.4, ry: 3 },
          { x: 8, y: 7.5, rx: 4, ry: 3.4 },
          { x: 8, y: 11.8, rx: 4.6, ry: 2.8 },
        ],
        [GREEN[0], GREEN[0], GREEN[1], GREEN[2], GREEN[3]],
        0.05,
      );
      if (ripe)
        for (const [x, y] of [
          [4, 9],
          [10, 8],
          [7, 11],
          [11, 12],
        ] as const) {
          im.rect(x, y, x + 1, y + 1, col[2]);
          im.set(x, y, col[3]);
          im.set(x + 1, y + 1, col[1]);
        }
      break;
    }
    case 'herb': {
      for (const [x, y] of [
        [4, 6],
        [12, 6],
        [8, 4],
      ] as const) {
        line(im, 8, 14, x, y, GREEN[x > 8 ? 1 : 2]);
        for (const t of [0.35, 0.65]) {
          const px = Math.round(8 + (x - 8) * t);
          const py = Math.round(14 + (y - 14) * t) + (r() < 0.5 ? 0 : 1);
          blade(im, px - 1, py, -2, -1, GREEN);
          blade(im, px + 1, py, 2, -1, GREEN);
        }
        if (ripe) {
          // A flower head: four petals round an eye.
          im.rect(x - 1, y - 2, x + 1, y, col[2]);
          im.set(x - 1, y - 2, col[3]);
          im.set(x, y - 2, col[3]);
          im.set(x + 1, y, col[1]);
          im.set(x, y - 1, col[2] === 46 || col[2] === 47 ? 45 : 47);
        } else {
          im.set(x, y, GREEN[3]);
          im.set(x, y - 1, GREEN[2]);
        }
      }
      break;
    }
  }
  return im;
}

function cropSprite(c: CropDef, i: number): SpriteDef {
  const r = rng(6200 + i);
  return toSprite(c.id, 'core', ORIGIN, {
    stage_0: outlined(seedStage()),
    stage_1: outlined(sproutStage(r)),
    stage_2: outlined(grown(c, false, r)),
    stage_3: outlined(grown(c, true, r)),
  });
}

/** A giant crop: one fruit two tiles across, with ribs or stripes. */
function giant(id: string, c: Ramp, mark: 'ribs' | 'stripes'): SpriteDef {
  const im = new Img(32, 32);
  // Swollen lobes side by side, each lit on its own, back pair first.
  const lobes: readonly (readonly [number, number, number])[] = [
    [6.8, 5.6, 10],
    [25.2, 5.6, 10],
    [10.6, 5.6, 11.4],
    [21.4, 5.6, 11.4],
    [16, 5.4, 12],
  ];
  if (mark === 'ribs')
    for (const [x, rx, ry] of lobes) {
      const dark: Tones4 = [c[0], c[0], c[1], c[1]];
      shadedEllipse(im, x + 0.7, 18.6, rx, ry, dark);
      const dim: Tones4 = x > 16 ? [c[0], c[1], c[1], c[2]] : c;
      shadedEllipse(im, x, 18.4, rx - 0.7, ry - 0.4, dim);
    }
  else {
    shadedEllipse(im, 16, 18.4, 14, 12, c);
    // Ragged dark stripes that curve round the melon.
    for (const u of [-0.8, -0.42, 0, 0.42, 0.8])
      for (let y = 7; y < 30; y++) {
        const v = (y - 18.4) / 12;
        const half = Math.sqrt(Math.max(0, 1 - v * v)) * 14;
        const x = Math.round(16 + u * half + Math.sin(y * 1.3 + u * 9) * 0.8);
        for (let q = 0; q < (y % 4 === 0 ? 3 : 2); q++)
          if (im.get(x + q, y) !== null) im.set(x + q, y, LEAF[u > 0.2 ? 0 : 1]);
      }
    im.rect(8, 11, 10, 11, 3);
    im.rect(7, 12, 8, 13, 3);
  }
  // A twisted stem, a leaf and a curling tendril.
  im.rect(14, 5, 18, 7, LEAF[1]);
  im.rect(15, 2, 17, 6, WOOD[1]);
  im.rect(15, 2, 15, 6, WOOD[2]);
  im.rect(16, 1, 18, 2, WOOD[1]);
  leafMass(im, rng(77), [{ x: 22.5, y: 6, rx: 4.2, ry: 2.6 }], [8, 9, 9, 10, 11], 0);
  for (const [x, y] of [
    [12, 6],
    [11, 5],
    [10, 5],
    [9, 6],
    [10, 7],
  ] as const)
    im.set(x, y, LEAF[2]);
  return toSprite(id, 'core', [16, 31], { base: outlined(im) });
}

/** The tilled earth of one plot (2 x 3 tiles, or 1 x 2 for a kitchen garden): furrows, dry and wet. Drawn from its top left. */
function soil(id: string, w: number, h: number): SpriteDef {
  const frame = (wet: boolean): Img => {
    const im = new Img(w, h);
    const r = rng(6100 + w);
    const [deep, low, mid, top] = wet ? [1, 32, 4, 33] : [32, WOOD[0], WOOD[1], WOOD[2]];
    im.rect(1, 1, w - 2, h - 2, mid);
    // Ridges four pixels apart: a lit crest that crumbles, a slope, and the furrow between.
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = (y + 1) % 4;
        const n = r();
        im.set(
          x,
          y,
          k === 2
            ? n < 0.78
              ? top
              : mid
            : k === 1
              ? n < 0.88
                ? low
                : deep
              : n < 0.1
                ? low
                : mid,
        );
      }
    for (let k = 0; k < (w * h) / 170; k++) {
      const x = 2 + Math.floor(r() * (w - 5));
      const y = 2 + Math.floor(r() * (h - 4));
      im.set(x, y, wet ? 13 : WOOD[3]);
      im.set(x + 1, y, wet ? 12 : WOOD[2]);
    }
    // The bed's rim, thrown up round the edge.
    im.rect(1, 0, w - 2, 0, low);
    im.rect(1, h - 1, w - 2, h - 1, deep);
    im.rect(0, 1, 0, h - 2, low);
    im.rect(w - 1, 1, w - 1, h - 2, deep);
    return im;
  };
  return toSprite(id, 'core', [0, 0], { dry: frame(false), wet: frame(true) });
}

export function cropSprites(): SpriteDef[] {
  return [
    ...CROP_LIST.map(cropSprite),
    giant('crop.giant_pumpkin', [20, 21, 22, 23], 'ribs'),
    giant('crop.giant_melon', [8, 10, 11, 11], 'stripes'),
    soil('plot.soil', 32, 48),
    soil('plot.soil_small', 16, 32),
  ];
}
