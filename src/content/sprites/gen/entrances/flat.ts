import { blade, dots, line, ring } from '../draw';
import { Img, outlined, rng, shadedEllipse, type Tones4, toSprite } from '../img';
import type { SpriteDef } from '../../types';
import {
  BARK,
  BONE,
  DARK,
  FLAME,
  FOOT,
  H,
  LEAF,
  METAL,
  PALE,
  SAND,
  SOOT,
  STONE,
  STRAW,
  W,
  WATER,
  WOOD,
} from './kit';

/*
 * The ways in that lie in the ground (POW-M9-35): a hatch, a stair or a hole on the tile a player steps on,
 * in the middle of a street, a deck or a beach, where a picture standing up would be in the way. In the
 * dungeons' atlas, as one picture serves more than one land. With them, two ruins that are no way in
 * anywhere, and the empty solid tile beside a picture that is wider than its own.
 */

const FW = 28;
const FH = 24;
const CX = 14;
const CY = 12;

const lies = (id: string, draw: (im: Img) => void): SpriteDef => {
  const im = new Img(FW, FH);
  draw(im);
  return toSprite(`prop.way_${id}`, 'dungeon', [CX, CY + 6], { base: outlined(im) });
};

/** A square hole with a rim, and `steps` going down into it. */
function well(im: Img, hw: number, hh: number, rim: Tones4, steps: Tones4 | null): void {
  im.rect(CX - hw - 2, CY - hh - 2, CX + hw + 1, CY + hh + 1, rim[2]);
  im.rect(CX - hw - 2, CY - hh - 2, CX + hw + 1, CY - hh - 2, rim[3]);
  im.rect(CX - hw - 2, CY + hh + 1, CX + hw + 1, CY + hh + 1, rim[1]);
  im.rect(CX - hw, CY - hh, CX + hw - 1, CY + hh - 1, DARK);
  if (!steps) return;
  const n = Math.floor((hh * 2) / 3);
  for (let k = 0; k < n; k++) {
    const y = CY + hh - 1 - k * 3;
    im.rect(CX - hw, y - 1, CX + hw - 1, y, steps[Math.max(0, 3 - k)]!);
  }
}

/** A rope ladder or a wooden one going down out of sight. */
function ladder(im: Img, x0: number, x1: number, y0: number, y1: number, t: Tones4): void {
  for (const x of [x0, x1]) im.rect(x, y0, x, y1, t[2]);
  for (let y = y0 + 1; y <= y1; y += 3) im.rect(x0 + 1, y, x1 - 1, y, t[1]);
}

/** Two stubs of an arch and the stones that were its top. Grass shows through: it is a way to nowhere. */
function brokenArch(): SpriteDef {
  const im = new Img(W, H);
  const r = rng(1001);
  const pier = (x: number, top: number): void => {
    for (let y = top; y <= FOOT; y++)
      for (let i = 0; i < 9; i++) {
        const course = (y - top) % 6;
        const k = course === 5 ? 0 : i === 0 ? 3 : i > 6 ? 1 : r() < 0.12 ? 1 : 2;
        im.set(x + i, y, STONE[k]!);
      }
    im.rect(x - 1, FOOT - 3, x + 9, FOOT, STONE[1]);
    im.rect(x - 1, FOOT - 3, x + 9, FOOT - 3, STONE[3]);
  };
  pier(5, 12);
  pier(36, 25);
  // The spring of the arch, which stops in the air.
  for (let k = 0; k < 9; k++) {
    im.rect(10 + k, 12 - Math.round(k * 0.7), 14 + k, 18 - k, STONE[k > 6 ? 1 : 2]);
    im.set(10 + k, 12 - Math.round(k * 0.7), STONE[3]);
  }
  im.rect(36, 23, 39, 24, STONE[2]);
  for (let x = 4; x < 15; x++) if (r() < 0.6) im.set(x, 11 + Math.floor(r() * 8), LEAF[2]);
  for (let x = 36; x < 45; x++) if (r() < 0.6) im.set(x, 25 + Math.floor(r() * 7), LEAF[1]);
  for (const [x, h] of [
    [4, 9],
    [15, 6],
    [34, 7],
    [46, 10],
  ] as const)
    blade(im, x, FOOT - h, FOOT, LEAF[2], x % 2 ? 1 : -1);
  return toSprite('tile.arch_broken', 'dungeon', [W >> 1, FOOT + 1], { base: outlined(im) });
}

/** A den with its roof in: boulders where the mouth was, and old bones. */
function fallenDen(): SpriteDef {
  const im = new Img(W, H);
  for (const [x, y, rx, ry] of [
    [13, 34, 11, 10],
    [36, 35, 11, 9],
    [25, 27, 12, 9],
    [20, 39, 8, 6],
    [31, 40, 8, 5],
    [8, 41, 6, 4],
    [43, 41, 5, 4],
  ] as const)
    shadedEllipse(im, x, y, rx, ry, STONE);
  for (const [x, y] of [
    [15, 43],
    [33, 44],
  ] as const) {
    im.rect(x, y, x + 5, y, PALE);
    dots(im, PALE, [
      [x - 1, y - 1],
      [x + 6, y + 1],
    ]);
  }
  return toSprite('tile.den_fallen', 'dungeon', [W >> 1, FOOT + 1], { base: outlined(im) });
}

export const flatWays = (): SpriteDef[] => [
  // A trapdoor laid back on its hinges, a ladder under it.
  lies('trapdoor', (im) => {
    well(im, 7, 6, WOOD, null);
    ladder(im, 10, 17, 7, 17, WOOD);
    for (let x = 5; x < 23; x++) im.rect(x, 1, x, 5, WOOD[x % 4 === 1 ? 0 : 2]);
    im.rect(5, 1, 22, 1, WOOD[3]);
    im.rect(7, 2, 8, 4, METAL[1]);
    im.rect(19, 2, 20, 4, METAL[1]);
  }),
  // Stone steps down.
  lies('steps', (im) => well(im, 8, 8, STONE, STONE)),
  // Brick steps with a brass rail.
  lies('vault', (im) => {
    well(im, 8, 8, BONE, BONE);
    im.rect(4, 2, 5, 21, STRAW[1]);
    im.rect(4, 2, 4, 21, STRAW[3]);
    im.rect(22, 2, 23, 21, STRAW[1]);
    im.rect(22, 2, 22, 21, STRAW[2]);
  }),
  // An iron plate slid half off its frame.
  lies('plate', (im) => {
    well(im, 8, 8, METAL, null);
    ladder(im, 8, 12, 5, 19, METAL);
    im.rect(15, 2, 26, 20, METAL[1]);
    im.rect(15, 2, 26, 2, METAL[3]);
    for (let y = 5; y < 20; y += 4)
      for (let x = 17; x < 26; x += 4) line(im, x, y + 1, x + 1, y, METAL[2]);
  }),
  // A hole between two roots of a great tree.
  lies('roots', (im) => {
    shadedEllipse(im, 14, 12, 11, 8, [DARK, BARK[0], BARK[0], BARK[1]]);
    shadedEllipse(im, 14, 13, 8, 6, [DARK, DARK, DARK, SOOT]);
    for (const s of [-1, 1])
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 0.85;
        const x = Math.round(14 + s * Math.sin(a) * 11);
        const y = Math.round(11 - Math.cos(a) * 9);
        im.rect(x, y, x + 1, y + 2, BARK[1]);
        im.set(x, y, BARK[3]);
      }
    im.rect(8, 16, 19, 17, BARK[2]);
    dots(im, LEAF[2], [
      [4, 6],
      [6, 4],
      [22, 5],
      [24, 8],
      [13, 2],
    ]);
  }),
  // A ship's hatch: a raised coaming, half its boards gone.
  lies('hold', (im) => {
    well(im, 9, 7, BARK, null);
    for (const x of [5, 9]) {
      im.rect(x, 5, x + 2, 18, WOOD[1]);
      im.rect(x, 5, x, 18, WOOD[3]);
    }
    line(im, 15, 5, 19, 18, WOOD[1]);
    line(im, 16, 5, 20, 18, WOOD[2]);
    dots(im, METAL[2], [
      [4, 4],
      [23, 4],
      [4, 19],
      [23, 19],
    ]);
  }),
  // A burrow in the sand, scraped out sideways by something with claws.
  lies('burrow', (im) => {
    shadedEllipse(im, 14, 12, 12, 9, SAND);
    shadedEllipse(im, 14, 13, 7, 5, [DARK, DARK, DARK, SOOT]);
    for (const [x0, y0, x1, y1] of [
      [5, 9, 2, 6],
      [5, 14, 1, 15],
      [22, 9, 26, 6],
      [22, 14, 26, 16],
    ] as const)
      line(im, x0, y0, x1, y1, SAND[0]);
    im.rect(20, 17, 22, 18, FLAME[1]);
    im.set(23, 16, FLAME[2]);
  }),
  // A round stone well-head level with the ground, the sea standing in it.
  lies('tidewell', (im) => {
    ring(im, 14, 12, 11, 4, STONE);
    shadedEllipse(im, 14, 12, 7.5, 7.5, [DARK, WATER[0], WATER[0], WATER[1]]);
    im.rect(10, 10, 14, 10, WATER[3]);
    im.rect(13, 14, 17, 14, WATER[2]);
    for (const [x, y] of [
      [5, 5],
      [22, 17],
      [20, 4],
    ] as const)
      dots(im, LEAF[2], [
        [x, y],
        [x + 1, y],
        [x, y + 1],
      ]);
  }),
  // A cleft with a rope made fast over the edge.
  lies('rope', (im) => {
    shadedEllipse(im, 14, 12, 12, 8, STONE);
    shadedEllipse(im, 14, 13, 9, 5.5, [DARK, DARK, DARK, SOOT]);
    im.rect(4, 3, 6, 9, WOOD[1]);
    im.rect(4, 3, 4, 9, WOOD[3]);
    im.rect(3, 6, 7, 7, STRAW[2]);
    line(im, 7, 7, 13, 15, STRAW[2]);
    line(im, 7, 8, 13, 16, STRAW[0]);
  }),
  // A sluice: a wooden trough in the deck with its gate up, and water running under it.
  lies('sluice', (im) => {
    well(im, 9, 7, WOOD, null);
    im.rect(5, 12, 22, 18, WATER[0]);
    im.rect(7, 14, 12, 14, WATER[2]);
    im.rect(14, 16, 19, 16, WATER[2]);
    im.rect(6, 1, 21, 7, WOOD[1]);
    im.rect(6, 1, 21, 1, WOOD[3]);
    for (const x of [10, 15, 20]) im.rect(x, 2, x, 7, WOOD[0]);
    im.rect(13, 0, 14, 7, METAL[1]);
  }),
  // The dark of an opening one tile wide, in a wall that has a gap for it.
  (() => {
    const im = new Img(16, 16);
    im.rect(0, 0, 15, 15, DARK);
    im.rect(0, 0, 15, 1, STONE[1]);
    im.rect(0, 2, 15, 2, STONE[0]);
    im.rect(0, 2, 1, 15, SOOT);
    im.rect(2, 12, 15, 12, STONE[0]);
    im.rect(1, 14, 15, 15, STONE[1]);
    im.rect(1, 14, 15, 14, STONE[2]);
    return toSprite('prop.way_opening', 'dungeon', [8, 14], { base: im });
  })(),
  brokenArch(),
  fallenDen(),
  // Shells on the ground, and one nut that got away.
  (() => {
    const im = new Img(16, 16);
    for (const [x, y] of [
      [3, 6],
      [8, 4],
      [11, 9],
      [5, 11],
    ] as const) {
      im.rect(x, y, x + 1, y, WOOD[2]);
      im.rect(x, y + 1, x + 2, y + 1, WOOD[1]);
      im.set(x + 1, y, WOOD[3]);
    }
    im.rect(9, 11, 10, 12, WOOD[1]);
    im.set(9, 11, WOOD[3]);
    im.set(10, 10, WOOD[0]);
    return toSprite('tile.nutshells', 'dungeon', [8, 14], { base: im });
  })(),
  // Nothing to look at: the solid sides of a picture wider than its tile.
  toSprite('tile.way_side', 'dungeon', [8, 14], { base: new Img(16, 16) }),
];
