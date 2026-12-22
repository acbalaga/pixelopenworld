import type { SpriteDef } from '../types';
import {
  Img,
  leafMass,
  outlined,
  rng,
  shadedEllipse,
  toSprite,
  type LeafTones,
  type Puff,
  type Tones4,
} from './img';

/*
 * Whisperwood's six landmarks (POW-M8-02 part B, regions/02-whisperwood section 3), drawn above
 * the canopy so they read from anywhere in the wood: the Great Bole's crown with its lanterns, the
 * Lookout Pine, the Hollow Oak, the Fog Ring's white stones, the Glimmerpool shine and the
 * Causeway beacon. Each has a small marker for the screen edge (Fred's pick, Dec 13, 2026). Light
 * from the top left (tech/03 art bible).
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FLAME: Tones4 = [20, 21, 22, 23];
const PALE = 3;
const DARK = 0;
const ORIGIN_TILE = [8, 14] as const;

/** The landmark ids, in the order the spec lists them. */
export const LANDMARK_IDS = [
  'great_bole',
  'lookout_pine',
  'hollow_oak',
  'fog_ring',
  'glimmerpool_shine',
  'causeway_beacon',
] as const;
export type LandmarkId = (typeof LANDMARK_IDS)[number];

const one = (id: string, im: Img): SpriteDef =>
  toSprite(id, 'core', ORIGIN_TILE, { base: outlined(im) });

/** Foliage tones for the great crowns, deepest first. */
const CROWN: LeafTones = [8, 8, 9, 10, 11];

/**
 * A great crown: a dark underside, then clusters of leaves back to front, each lit on its own, so
 * the mass breaks into boughs. `size` is the radius of a cluster in the middle row.
 */
function crown(
  im: Img,
  r: () => number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  size: number,
): void {
  const puffs: Puff[] = [];
  const rows = Math.max(3, Math.round(ry / (size * 0.42)));
  for (let j = 0; j < rows; j++) {
    const v = -1 + (2 * (j + 0.4)) / rows;
    const half = Math.sqrt(Math.max(0, 1 - v * v)) * rx;
    const n = Math.max(1, Math.round((half * 2) / (size * 1.25)));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : -1 + (2 * i) / (n - 1);
      const s = size * (0.8 + r() * 0.45);
      const x = cx + u * Math.max(0, half - s * 0.7) + (r() - 0.5) * size * 0.5;
      const y = cy + v * (ry - s * 0.45) + (r() - 0.5) * size * 0.4;
      puffs.push({ x, y, rx: s, ry: s * 0.78 });
    }
  }
  // Shuffled within a row's depth, so no row reads as a line of balls.
  puffs.sort((a, b) => a.y - b.y);
  leafMass(im, r, puffs, CROWN, 0.05);
}

/** A trunk or bough of furrowed bark between two points, `w0` wide at the start, `w1` at the end. */
function bough(
  im: Img,
  r: () => number,
  x0: number,
  y0: number,
  w0: number,
  x1: number,
  y1: number,
  w1: number,
): void {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const x = x0 + (x1 - x0) * t + Math.sin(t * 5) * 0.6;
    const y = Math.round(y0 + (y1 - y0) * t);
    const w = w0 + (w1 - w0) * t;
    const left = Math.round(x - w / 2);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      // Furrows: dark lines that wander down the bark, over a round shading.
      const furrow = w > 5 && Math.sin(i * 1.9 + Math.sin(y * 0.22 + i) * 1.3) > 0.72;
      const c = u < 0.14 ? WOOD[3] : u < 0.42 ? WOOD[2] : u < 0.8 ? WOOD[1] : WOOD[0];
      im.set(left + i, y, furrow ? (u < 0.42 ? WOOD[1] : WOOD[0]) : r() < 0.03 ? WOOD[3] : c);
    }
  }
}

/** The Great Bole's crown over Mossgate: a vast mass of boughs hung with lanterns. */
function greatBole(): SpriteDef {
  const r = rng(1200);
  const im = new Img(226, 106);
  // The trunk's top, where it leaves the bark tiles and splits into boughs.
  crown(im, r, 113, 52, 108, 40, 17);
  for (const [x, y, w] of [
    [70, 66, 5],
    [150, 64, 5],
    [96, 62, 6],
    [132, 60, 6],
  ] as const)
    bough(im, r, 113 + (x - 113) * 0.2, 92, w + 5, x, y, w);
  bough(im, r, 113, 78, 28, 113, 105, 34);
  crown(im, r, 74, 44, 58, 26, 14);
  crown(im, r, 154, 42, 56, 26, 14);
  crown(im, r, 114, 34, 62, 28, 15);
  // Light through the leaves around each lantern, then the lantern on its cord.
  for (const [x, y] of BOLE_LANTERNS) {
    for (const [dx, dy] of [
      [-3, 0],
      [-3, 1],
      [4, 1],
      [4, 2],
      [-2, 4],
      [3, 4],
      [0, 5],
    ] as const)
      im.set(x + dx, y + dy, LEAF[3]);
    im.rect(x, y - 4, x, y - 2, WOOD[0]);
    im.rect(x - 1, y - 1, x + 2, y - 1, WOOD[0]);
    im.rect(x - 1, y, x + 2, y + 2, FLAME[2]);
    im.rect(x, y, x + 1, y + 1, FLAME[3]);
    im.rect(x, y + 3, x + 1, y + 3, WOOD[0]);
  }
  return one('landmark.great_bole', im);
}
/** Where the Bole's lanterns hang in its crown sprite, in px from the sprite's top left. */
export const BOLE_LANTERNS: readonly (readonly [number, number])[] = [
  [30, 54],
  [62, 30],
  [96, 64],
  [124, 20],
  [158, 52],
  [192, 36],
];

/** The Lookout Pine: a tall dark pine over the Lodge, a plank lookout near its top. */
function lookoutPine(): SpriteDef {
  const r = rng(1201);
  const im = new Img(42, 100);
  bough(im, r, 21, 10, 3, 21, 99, 6);
  // Drooping tiers, bottom to top, each a skirt of needles with a ragged hem and lit shoulders.
  const tiers = 10;
  for (let t = tiers - 1; t >= 0; t--) {
    const top = 2 + t * 9;
    const half = 4.5 + t * 1.55;
    const h = 13 + Math.floor(t / 4);
    const lean = (r() - 0.5) * 1.6;
    for (let x = Math.floor(-half); x <= half; x++) {
      const u = x / half;
      const drop = Math.round(h * (0.35 + 0.65 * Math.abs(u) ** 0.8));
      const hem = drop + (Math.abs(Math.round(x + lean)) % 3 === 0 ? 1 : -1);
      const from = Math.round(h * Math.abs(u) ** 1.2 * 0.85);
      for (let y = from; y <= Math.max(from, hem); y++) {
        const light = -u * 0.75 - (y - from) / h + 0.42 + (r() - 0.5) * 0.35;
        const c =
          light > 0.72 ? LEAF[3] : light > 0.32 ? LEAF[2] : light > -0.3 ? LEAF[1] : LEAF[0];
        const px = Math.round(20.5 + x + lean * (1 - Math.abs(u)));
        if (px > 0 && px < 41 && top + y < 98) im.set(px, top + y, y >= hem ? LEAF[0] : c);
      }
    }
  }
  // The lookout: a plank platform on braces with a rail, high in the crown, and a lamp.
  im.rect(9, 27, 32, 27, WOOD[3]);
  im.rect(9, 28, 32, 28, WOOD[1]);
  im.rect(9, 29, 32, 29, DARK);
  for (let k = 0; k < 5; k++) {
    im.set(11 + k, 30 + k, WOOD[1]);
    im.set(30 - k, 30 + k, WOOD[0]);
  }
  for (const x of [9, 15, 26, 32]) {
    im.rect(x, 21, x, 26, WOOD[2]);
    if (x > 9 && x < 32) im.set(x, 21, WOOD[3]);
  }
  im.rect(9, 21, 32, 21, WOOD[3]);
  im.rect(9, 24, 32, 24, WOOD[1]);
  im.rect(29, 22, 30, 23, FLAME[3]);
  return one('landmark.lookout_pine', im);
}

/** The Hollow Oak: broad, gnarled, its crown half bare, a dark hollow in the trunk. */
function hollowOak(): SpriteDef {
  const r = rng(1202);
  const im = new Img(114, 74);
  // Boughs reaching out of the crown, bare at the ends and forked.
  for (const [x, y] of [
    [6, 22],
    [106, 16],
    [38, 4],
    [90, 4],
  ] as const) {
    bough(im, r, 57, 48, 7, x, y, 1.6);
    bough(
      im,
      r,
      57 + (x - 57) * 0.7,
      48 + (y - 48) * 0.7,
      2.4,
      x + (x < 57 ? 7 : -7),
      y - 2 + (y < 10 ? 2 : 0),
      1,
    );
  }
  crown(im, r, 34, 28, 25, 15, 8.5);
  crown(im, r, 82, 27, 25, 15, 8.5);
  crown(im, r, 58, 17, 23, 13, 8.5);
  bough(im, r, 57, 44, 20, 57, 73, 28);
  // Roots gripping the ground either side.
  bough(im, r, 47, 62, 6, 36, 73, 4);
  bough(im, r, 67, 62, 6, 79, 73, 4);
  // The hollow: a split in the bark, lit along its lip.
  for (let y = 51; y <= 71; y++) {
    const w = 4.6 * Math.sin(((y - 50) / 22) * Math.PI) ** 0.7 + Math.sin(y * 0.8) * 0.4;
    const x0 = Math.round(57 - w);
    const x1 = Math.round(57 + w);
    im.rect(x0 - 1, y, x0 - 1, y, WOOD[0]);
    im.rect(x0, y, x1, y, DARK);
    im.set(x1 + 1, y, WOOD[2]);
  }
  return one('landmark.hollow_oak', im);
}

/** The ring's radius in tiles, as the stamp sets its stones. */
const FOG_RING_TILES = 6;
const STONE_W = 10;
const STONE_H = 40;
/**
 * The Fog Ring is drawn as one tall white stone, ten times, standing where the stone tiles stand
 * so their tops read over the trees. The middle stays open: the Waystone shows through. Its box is
 * the ring's, standing on the southmost stone like any landmark on its tile.
 */
export const FOG_RING_BOX = {
  w: FOG_RING_TILES * 32 + 16,
  h: FOG_RING_TILES * 32 + STONE_H,
} as const;
/** Where each of the ring's stones is drawn, top left in px from the ring box's top left, back to front. */
export function fogRingStones(): { x: number; y: number }[] {
  const out: { x: number; y: number; dy: number }[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    const dx = Math.round(Math.cos(a) * FOG_RING_TILES);
    const dy = Math.round(Math.sin(a) * FOG_RING_TILES);
    // The stone's bottom middle at its tile's bottom middle.
    const footX = FOG_RING_BOX.w / 2 + dx * 16;
    const footY = FOG_RING_BOX.h - (FOG_RING_TILES - dy) * 16;
    out.push({ x: footX - STONE_W / 2, y: footY - STONE_H, dy });
  }
  return out.sort((p, q) => p.dy - q.dy).map(({ x, y }) => ({ x, y }));
}
function fogRingStone(): SpriteDef {
  const r = rng(1203);
  const im = new Img(STONE_W, STONE_H);
  for (let y = 1; y <= 38; y++) {
    // A weathered slab: narrow and tilted at the crown, broader at the foot.
    const x0 = y < 3 ? 4 : y < 6 ? 3 : y > 30 ? 1 : 2;
    const x1 = y < 2 ? 5 : y < 5 ? 6 : y > 26 ? 8 : 7;
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0 + 1);
      im.set(x, y, u < 0.45 ? PALE : u < 0.75 ? 2 : STONE[2]);
    }
    if (r() < 0.22) im.set(x0 + 1 + Math.floor(r() * 4), y, STONE[3]);
  }
  // A crack, a carved ring, and moss climbing from the ground.
  for (const [x, y] of [
    [6, 6],
    [6, 7],
    [5, 8],
    [5, 9],
    [6, 10],
  ] as const)
    im.set(x, y, STONE[1]);
  im.rect(4, 16, 5, 16, STONE[1]);
  im.rect(4, 19, 5, 19, STONE[1]);
  im.rect(3, 17, 3, 18, STONE[1]);
  im.rect(6, 17, 6, 18, STONE[1]);
  for (let x = 1; x <= 8; x++)
    im.rect(x, 38 - Math.floor(r() * 5), x, 38, x < 4 ? LEAF[2] : LEAF[1]);
  return one('landmark.fog_ring', im);
}

/** The Glimmerpool shine: the sky gap over the lake, its light thrown back up off the water. */
function glimmerShine(): SpriteDef {
  const r = rng(1204);
  const im = new Img(96, 60);
  // Bands of light on the water, broken at the edges, brightest in the middle.
  for (let y = 12; y < 58; y++) {
    const v = (y - 35) / 22;
    const half = Math.sqrt(Math.max(0, 1 - v * v)) * 44;
    if (half < 3) continue;
    for (let x = 0; x < 96; x++) {
      const u = (x - 48) / half;
      const d = Math.abs(u) + Math.sin(x * 0.35 + y * 1.7) * 0.05;
      if (d > 0.96) continue;
      const wave = Math.sin(y * 1.55 + Math.sin(x * 0.16 + y) * 0.9);
      const core = Math.hypot(u, v);
      if (d > 0.7 && wave < 0.1) continue;
      im.set(
        x,
        y,
        core < 0.42
          ? wave > -0.5
            ? PALE
            : WATER[3]
          : wave > 0.55
            ? PALE
            : wave > -0.35
              ? WATER[3]
              : WATER[2],
      );
    }
  }
  // Shafts of light down through the gap, stippled so the trees behind still show.
  for (const [x0, w, len] of [
    [20, 4, 26],
    [34, 6, 34],
    [50, 5, 36],
    [66, 4, 28],
  ] as const)
    for (let y = 0; y < len; y++)
      for (let i = 0; i < w; i++) {
        const x = x0 + i + Math.floor(y / 4);
        if ((x + y) % 2 === 0 && (y < len - 8 || (x + y) % 4 === 0))
          im.set(x, y, i < w / 2 ? PALE : WATER[3]);
      }
  // Sparkles: small crosses where the light strikes a ripple.
  for (let k = 0; k < 9; k++) {
    const x = 16 + Math.floor(r() * 64);
    const y = 22 + Math.floor(r() * 28);
    if (im.get(x, y) === null) continue;
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const)
      im.set(x + dx, y + dy, PALE);
  }
  return toSprite('landmark.glimmerpool_shine', 'core', ORIGIN_TILE, { base: im });
}

/** The Causeway beacon: a stone tower over the landing yard with an iron brazier on top. */
function causewayBeacon(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const r = rng(1205);
    const im = new Img(26, 70);
    // A round tower that tapers up, laid in courses of dressed stone.
    for (let y = 18; y < 70; y++) {
      const half = 5.5 + ((y - 18) / 52) * 2;
      const x0 = Math.round(12.5 - half);
      const x1 = Math.round(12.5 + half);
      const row = Math.floor((y - 18) / 5);
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const tone = u < 0.16 ? 2 : u < 0.42 ? 3 : u < 0.72 ? 2 : 1;
        const joint = (y - 18) % 5 === 4 || (x + row * 3) % 6 === 0;
        im.set(
          x,
          y,
          STONE[
            joint ? Math.max(0, tone - 1) : r() < 0.06 ? Math.max(0, tone - 1) : tone
          ] as number,
        );
      }
    }
    for (let x = 4; x < 22; x++)
      if (r() < 0.6 && im.get(x, 69) !== null) im.rect(x, 69 - Math.floor(r() * 4), x, 69, LEAF[1]);
    // Arrow slits, warm when the fire is lit.
    for (const y of [30, 48]) {
      im.rect(12, y, 13, y + 5, DARK);
      if (lit) im.rect(12, y + 1, 12, y + 4, FLAME[2]);
    }
    // A corbelled lip with merlons.
    im.rect(4, 16, 21, 18, STONE[2]);
    im.rect(4, 16, 21, 16, STONE[3]);
    im.rect(4, 19, 21, 19, STONE[0]);
    for (const x of [4, 9, 15, 20]) {
      im.rect(x, 13, x + 1, 15, STONE[2]);
      im.set(x, 13, STONE[3]);
    }
    // The brazier: an iron basket of coals.
    im.rect(7, 11, 18, 11, 29);
    im.rect(8, 12, 17, 15, DARK);
    for (const x of [9, 12, 15]) im.rect(x, 12, x + 1, 14, lit ? FLAME[1] : STONE[0]);
    if (lit) {
      // Three tongues, the middle one tallest, hot at the root.
      for (const [x, h, w] of [
        [9, 6, 2.2],
        [16, 5, 2],
        [12.5, 9.4, 3.2],
      ] as const)
        for (let y = 0; y < h; y++) {
          const half = w * Math.sin(Math.PI * (0.22 + (1 - y / h) * 0.55)) * (1 - (y / h) * 0.6);
          for (let q = Math.round(x - half); q <= Math.round(x + half); q++) {
            const d = Math.abs(q - x) / Math.max(0.6, half);
            im.set(q, 11 - y, d < 0.45 && y < h * 0.6 ? FLAME[3] : d < 0.85 ? FLAME[2] : FLAME[1]);
          }
        }
    }
    return outlined(im);
  };
  return toSprite('landmark.causeway_beacon', 'core', ORIGIN_TILE, {
    base: draw(false),
    lit: draw(true),
  });
}

/**
 * A marker for the screen edge: the landmark's outline, simplified to a few pixels, on a dark round
 * chip so it reads as a sign on the screen and not a thing in the world.
 */
function marker(id: LandmarkId): SpriteDef {
  const chip = new Img(MARKER_PX, MARKER_PX);
  shadedEllipse(chip, 8, 8, 7.5, 7.5, [DARK, DARK, 1, 1]);
  const im = new Img(14, 14);
  switch (id) {
    case 'great_bole':
      shadedEllipse(im, 7, 5, 6, 4, LEAF);
      im.rect(5, 8, 8, 12, WOOD[1]);
      im.set(4, 5, FLAME[3]);
      im.set(9, 4, FLAME[3]);
      break;
    case 'lookout_pine':
      for (let y = 1; y < 11; y++) {
        const w = Math.floor(y / 3);
        im.rect(7 - w, y, 7 + w, y, LEAF[1]);
      }
      im.rect(4, 4, 10, 4, WOOD[2]);
      im.rect(7, 11, 7, 12, WOOD[1]);
      break;
    case 'hollow_oak':
      shadedEllipse(im, 4.5, 5, 3.5, 3, LEAF);
      shadedEllipse(im, 9.5, 5, 3.5, 3, LEAF);
      im.rect(5, 7, 8, 12, WOOD[1]);
      im.rect(6, 9, 7, 11, DARK);
      break;
    case 'fog_ring':
      for (const x of [2, 5, 8, 11]) im.rect(x, x === 5 || x === 8 ? 3 : 5, x + 1, 10, PALE);
      im.rect(1, 11, 12, 12, STONE[3]);
      break;
    case 'glimmerpool_shine':
      shadedEllipse(im, 7, 7, 6, 5, LEAF);
      shadedEllipse(im, 7, 7, 4, 3, [WATER[3], PALE, PALE, PALE]);
      break;
    case 'causeway_beacon':
      im.rect(5, 5, 8, 12, STONE[2]);
      im.rect(4, 4, 9, 4, STONE[3]);
      im.rect(5, 1, 8, 3, FLAME[2]);
      im.set(6, 1, FLAME[3]);
      break;
  }
  for (let y = 0; y < 14; y++)
    for (let x = 0; x < 14; x++) {
      const c = im.get(x, y);
      if (c !== null) chip.set(x + 1, y + 1, c);
    }
  return toSprite(`mark.${id}`, 'core', ORIGIN_TILE, { base: chip });
}
/** A marker's size, in px. */
export const MARKER_PX = 16;

/** Every landmark and marker sprite. */
export function landmarkSprites(): SpriteDef[] {
  return [
    greatBole(),
    lookoutPine(),
    hollowOak(),
    fogRingStone(),
    glimmerShine(),
    causewayBeacon(),
    ...LANDMARK_IDS.map(marker),
  ];
}
