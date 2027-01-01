import { disc, dots, line } from '../draw';
import { rng, shadedEllipse, Img } from '../img';
import {
  BARK,
  BONE,
  BRICK,
  DARK,
  FOOT,
  H,
  ICE,
  METAL,
  MID,
  PALE,
  SNOW,
  STONE,
  STRAW,
  W,
  WATER,
  WOOD,
  boards,
  crag,
  heap,
  hole,
  hut,
  masonry,
  mound,
  trunk,
  type Ways,
} from './kit';

/** Snow lying along the top of whatever is drawn. */
function snowcap(im: Img, seed: number, deep = 3, from = 0, to = W): void {
  const r = rng(seed);
  for (let x = from; x < to; x++) {
    let y = 0;
    while (y < im.h && im.get(x, y) === null) y++;
    if (y >= FOOT - 3) continue;
    const n = deep + (r() < 0.4 ? 1 : 0);
    for (let j = 0; j < n; j++) im.set(x, y + j, j < n - 1 ? PALE : SNOW[2]);
  }
}
/** Drifts either side of the way in. */
function drifts(im: Img): void {
  shadedEllipse(im, 8, 43, 9, 4, SNOW);
  shadedEllipse(im, 42, 43, 8, 3.5, SNOW);
}

export const FROSTSPINE_WAYS: Ways = {
  // The Woolshed: wide doors, one hung crooked, and fleece on the sill.
  fm2: (im) => {
    hut(im, 19, 20, 4, (a, b, c, d) => boards(im, a, b, c, d, WOOD, 4), BARK);
    snowcap(im, 701);
    hole(im, 18, 21, { round: 0, rim: WOOD[0] });
    for (let i = 0; i < 8; i++)
      im.rect(34 + i, 25 + (i >> 1), 34 + i, FOOT, i % 4 === 0 ? WOOD[0] : WOOD[2]);
    line(im, 35, 27, 41, 43, WOOD[0]);
    for (const x of [10, 15, 20]) shadedEllipse(im, x, 43, 3.5, 2.4, BONE);
  },
  // Marten Tree: a hollow pine as wide as a house, snow on its shoulders.
  fm3: (im) => {
    trunk(im, 15, 3, BARK, 711);
    snowcap(im, 712, 4);
    hole(im, 14, 21, { rim: BARK[3] });
    hole(im, 6, 6, { cx: 34, base: 19, round: 3, rim: BARK[3] });
    dots(im, PALE, [
      [33, 17],
      [35, 17],
    ]);
    drifts(im);
  },
  // The Blue Crack: a split from top to bottom of the ice.
  fm4: (im) => {
    crag(im, heap(23, 43, 721), ICE, 722, 9);
    for (let y = 5; y <= FOOT; y++) {
      const w = 1 + (y - 5) * 0.16;
      const x = MID + Math.round(Math.sin(y * 0.35) * 2.2 * (1 - y / 52));
      im.rect(Math.round(x - w) - 1, y, Math.round(x + w) + 1, y, ICE[0]);
      im.rect(Math.round(x - w), y, Math.round(x + w), y, WATER[0]);
      if (w > 2) im.rect(Math.round(x - w) + 2, y, Math.round(x + w) - 1, y, DARK);
    }
  },
  // The Lost Hut: a roof, a stove pipe, and the top half of a door.
  fm5: (im) => {
    hut(im, 16, 24, 8, (a, b, c, d) => boards(im, a, b, c, d, BARK, 4), BARK);
    im.rect(33, 4, 35, 18, METAL[0]);
    im.rect(32, 3, 36, 4, METAL[1]);
    snowcap(im, 731, 6);
    hole(im, 12, 15, { round: 0, rim: WOOD[2] });
    shadedEllipse(im, 9, 41, 12, 9, SNOW);
    shadedEllipse(im, 42, 41, 11, 8, SNOW);
    im.rect(0, 46, W - 1, 47, null);
    im.rect(20, 42, 30, 42, SNOW[2]);
  },
  // Ape Baths: warm rock with no snow on it, and steam.
  fm6: (im) => {
    crag(im, heap(23, 29, 741), [BARK[0], STONE[1], STONE[2], STONE[3]], 742);
    hole(im, 17, 20, { rim: STONE[3] });
    im.rect(17, 41, 32, FOOT, WATER[2]);
    im.rect(19, 42, 25, 42, WATER[3]);
    for (const [x, y, r] of [
      [21, 15, 4],
      [28, 10, 5],
      [22, 6, 3.4],
      [29, 2, 3],
    ] as const)
      shadedEllipse(im, x, y, r, r * 0.6, SNOW);
    for (const [x, y] of [
      [9, 38],
      [40, 36],
    ] as const)
      shadedEllipse(im, x, y, 4, 3, BRICK);
  },
  // Cairn Hollow: two cairns and a gap between them that goes down.
  fm7: (im) => {
    mound(im, 20, 20, SNOW, 751);
    hole(im, 13, 15, { rim: STONE[1] });
    for (const [x, n] of [
      [8, 4],
      [42, 3],
    ] as const)
      for (let k = 0; k < n; k++) shadedEllipse(im, x + (k % 2), 42 - k * 7, 7 - k * 1.3, 4, STONE);
    im.rect(0, 46, W - 1, 47, null);
  },
  // The Frozen Falls: a fall that stopped on the way down, and a dark place behind it.
  fm8: (im) => {
    crag(im, heap(24, 42, 761), STONE, 762);
    for (let x = 12; x < 38; x++) {
      const n = Math.round(26 + Math.sin(x * 1.7) * 6 + Math.abs(x - MID) * 1.1);
      for (let y = 5 + Math.round(Math.abs(x - MID) * 0.25); y < Math.min(FOOT, n); y++)
        im.set(x, y, ICE[x % 4 === 0 ? 3 : x % 4 === 3 ? 1 : 2]!);
    }
    hole(im, 14, 17, { rim: ICE[1] });
    for (let x = 18; x < 32; x += 2) im.rect(x, 28, x, 31 + ((x * 3) % 6), ICE[3]);
    snowcap(im, 763, 2);
  },
  // The Ninth Rope: a bell frame over a stone door. Eight ropes are tied back.
  fm9: (im) => {
    masonry(im, 9, 24, 40, FOOT, STONE, 771);
    for (const x of [8, 39]) {
      im.rect(x, 4, x + 2, 24, WOOD[1]);
      im.rect(x, 4, x, 24, WOOD[3]);
    }
    im.rect(5, 2, 44, 5, WOOD[1]);
    im.rect(5, 2, 44, 2, PALE);
    im.rect(20, 7, 29, 15, STRAW[1]);
    im.rect(21, 6, 28, 8, STRAW[2]);
    im.rect(18, 15, 31, 17, STRAW[2]);
    im.rect(21, 8, 22, 14, STRAW[3]);
    disc(im, 25, 19, 1.5, METAL[0]);
    hole(im, 13, 18, { rim: STONE[3] });
    for (const x of [13, 15, 34, 36]) line(im, x, 5, x + (x < MID ? -3 : 3), 34, BONE[2]);
  },
  // Sledmaker's Folly: a shed front with runners for a porch.
  fm10: (im) => {
    hut(
      im,
      16,
      20,
      5,
      (a, b, c, d) => boards(im, a, b, c, d, [BRICK[0], BRICK[1], BRICK[1], BRICK[2]], 4),
      WOOD,
    );
    snowcap(im, 781);
    hole(im, 15, 20, { round: 0, rim: WOOD[3] });
    for (const s of [-1, 1]) {
      const x = MID + s * 20;
      im.rect(x - 1, 16, x, 42, WOOD[2]);
      im.rect(x - 1, 16, x - 1, 42, WOOD[3]);
      line(im, x, 16, x - s * 5, 11, WOOD[2]);
      line(im, x - 1, 16, x - 1 - s * 5, 11, WOOD[3]);
    }
    im.rect(5, 26, 11, 27, WOOD[1]);
    im.rect(39, 26, 45, 27, WOOD[1]);
  },
  // The Quiet Cell: one low door in a round stone cell, swept clean.
  fm11: (im) => {
    const inside = heap(17, 33, 791);
    const part = new Img(W, H);
    masonry(part, 0, 0, W - 1, H - 1, STONE, 792, 4);
    for (let y = 0; y <= FOOT; y++)
      for (let x = 0; x < W; x++) if (inside(x, y)) im.set(x, y, part.get(x, y));
    snowcap(im, 793, 2);
    hole(im, 11, 13, { round: 0, rim: WOOD[1] });
    im.rect(17, 30, 32, 32, STONE[3]);
    im.rect(17, 32, 32, 32, STONE[0]);
    im.rect(41, 32, 42, FOOT, WOOD[1]);
    for (let x = 39; x < 45; x++) im.rect(x, 40, x, FOOT, STRAW[x % 2 ? 1 : 2]);
  },
};
