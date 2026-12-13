import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, toSprite, type Tones4 } from './img';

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

/** Leafy clumps filling an ellipse, for crowns seen from below and the side. */
function crown(
  im: Img,
  r: () => number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  clumps: number,
): void {
  shadedEllipse(im, cx, cy, rx, ry, LEAF);
  for (let k = 0; k < clumps; k++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.8;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    shadedEllipse(im, x, y, 3 + r() * 5, 2.5 + r() * 3, LEAF);
  }
}

/** The Great Bole's crown over Mossgate: a vast dome of leaves hung with lanterns. */
function greatBole(): SpriteDef {
  const r = rng(1200);
  const im = new Img(226, 106);
  // The trunk's top, where it leaves the bark tiles and splits into boughs.
  im.rect(96, 80, 129, 105, WOOD[1]);
  im.rect(96, 80, 103, 105, WOOD[2]);
  im.rect(123, 80, 129, 105, WOOD[0]);
  crown(im, r, 113, 48, 110, 44, 90);
  // Lanterns in the crown: warm points the night light picks out.
  for (const [x, y] of BOLE_LANTERNS) {
    im.rect(x, y, x + 1, y + 2, FLAME[2]);
    im.set(x, y, FLAME[3]);
    im.set(x, y - 1, WOOD[0]);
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
  im.rect(19, 10, 22, 99, WOOD[1]);
  im.rect(19, 10, 19, 99, WOOD[2]);
  for (let t = 0; t < 9; t++) {
    const top = 6 + t * 10;
    const half = 5 + t * 2;
    for (let y = 0; y < 12; y++) {
      const w = Math.round((half * y) / 12);
      im.rect(20 - w, top + y, 21 + w, top + y, y < 3 ? LEAF[1] : LEAF[0]);
      if (r() < 0.6) im.set(20 - w, top + y, LEAF[2]);
    }
  }
  // The lookout: a plank platform with a rail, high in the crown.
  im.rect(11, 22, 30, 23, WOOD[2]);
  im.rect(11, 24, 30, 24, WOOD[0]);
  for (const x of [11, 17, 24, 30]) im.rect(x, 17, x, 21, WOOD[1]);
  im.rect(11, 17, 30, 17, WOOD[2]);
  im.rect(19, 0, 22, 6, LEAF[0]);
  im.set(20, 0, LEAF[2]);
  return one('landmark.lookout_pine', im);
}

/** The Hollow Oak: broad, gnarled, its crown half bare, a dark hollow in the trunk. */
function hollowOak(): SpriteDef {
  const r = rng(1202);
  const im = new Img(114, 74);
  // Boughs reaching out of the crown, bare at the ends.
  for (const [x0, y0, x1, y1] of [
    [56, 50, 18, 20],
    [56, 50, 96, 16],
    [56, 50, 40, 8],
    [56, 50, 78, 6],
  ] as const) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      const t = k < n / 2 ? 2 : 1;
      im.rect(x - t, y, x + t, y, WOOD[1]);
      im.set(x - t, y, WOOD[2]);
    }
  }
  crown(im, r, 34, 26, 26, 18, 14);
  crown(im, r, 80, 24, 28, 18, 14);
  crown(im, r, 58, 14, 20, 12, 8);
  im.rect(44, 46, 69, 73, WOOD[1]);
  im.rect(44, 46, 49, 73, WOOD[2]);
  im.rect(64, 46, 69, 73, WOOD[0]);
  // The hollow.
  shadedEllipse(im, 57, 62, 5, 8, [DARK, DARK, WOOD[0], WOOD[0]]);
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
  const im = new Img(STONE_W, STONE_H);
  im.rect(2, 2, 7, 37, 2);
  im.rect(2, 2, 4, 37, PALE);
  im.rect(6, 3, 7, 37, STONE[2]);
  im.rect(3, 1, 6, 1, PALE);
  im.set(5, 10, STONE[1]);
  im.set(4, 18, STONE[1]);
  im.set(5, 27, STONE[1]);
  return one('landmark.fog_ring', im);
}

/** The Glimmerpool shine: the sky gap over the lake, its light thrown back up off the water. */
function glimmerShine(): SpriteDef {
  const r = rng(1204);
  const im = new Img(96, 60);
  shadedEllipse(im, 48, 34, 46, 24, [WATER[3], WATER[3], PALE, PALE]);
  shadedEllipse(im, 46, 32, 30, 14, [PALE, PALE, PALE, PALE]);
  // Shafts of light down through the gap, and sparkles where they meet the water.
  for (const x of [22, 34, 47, 60, 72])
    for (let y = 2; y < 30; y++) if ((x + y) % 3 !== 0) im.set(x + Math.floor(y / 6), y, PALE);
  for (let k = 0; k < 30; k++) {
    const x = 8 + Math.floor(r() * 80);
    const y = 18 + Math.floor(r() * 32);
    if (im.get(x, y) !== null) im.set(x, y, WATER[2]);
  }
  return toSprite('landmark.glimmerpool_shine', 'core', ORIGIN_TILE, { base: im });
}

/** The Causeway beacon: a stone tower over the landing yard with an iron brazier on top. */
function causewayBeacon(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(26, 70);
    im.rect(7, 18, 18, 69, STONE[1]);
    im.rect(7, 18, 10, 69, STONE[2]);
    im.rect(16, 18, 18, 69, STONE[0]);
    for (let y = 24; y < 70; y += 7) im.rect(7, y, 18, y, STONE[0]);
    im.rect(5, 16, 20, 18, STONE[2]);
    im.rect(5, 16, 20, 16, STONE[3]);
    // The brazier.
    im.rect(8, 11, 17, 15, DARK);
    im.rect(9, 12, 16, 14, lit ? FLAME[1] : STONE[0]);
    if (lit) {
      shadedEllipse(im, 12.5, 7, 5, 7, FLAME);
      im.rect(11, 2, 13, 6, FLAME[3]);
    }
    im.rect(12, 30, 13, 34, DARK);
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
