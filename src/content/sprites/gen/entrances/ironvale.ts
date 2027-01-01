import { dots, line, ring } from '../draw';
import { shadedEllipse, type Img } from '../img';
import {
  BARK,
  BRICK,
  DARK,
  FLAME,
  FOOT,
  LEAF,
  METAL,
  MID,
  PALE,
  SNOW,
  STONE,
  STRAW,
  WATER,
  WOOD,
  boards,
  crag,
  frame,
  heap,
  hole,
  hut,
  masonry,
  turf,
  type Ways,
} from './kit';

/** An iron wheel on its side, or half in the ground. */
function wheel(im: Img, x: number, y: number, r: number): void {
  ring(im, x, y, r, 2, METAL);
  line(im, x - r + 1, y, x + r - 1, y, METAL[1]);
  line(im, x, y - r + 1, x, y + r - 1, METAL[1]);
}

export const IRONVALE_WAYS: Ways = {
  // Copperbottom Shaft 2: a small headframe over the shaft, green water to the lip.
  im2: (im) => {
    masonry(im, 9, 32, 40, FOOT, STONE, 501, 4);
    im.rect(15, 34, 34, FOOT, DARK);
    im.rect(15, 38, 34, FOOT, LEAF[0]);
    im.rect(18, 40, 25, 40, LEAF[2]);
    im.rect(26, 43, 32, 43, LEAF[1]);
    for (const [x0, x1] of [
      [9, 21],
      [40, 28],
    ] as const)
      for (let i = 0; i < 3; i++) line(im, x0 + i, 36, x1 + i, 6, WOOD[i === 0 ? 3 : 1]);
    im.rect(14, 22, 36, 24, WOOD[1]);
    im.rect(14, 22, 36, 22, WOOD[3]);
    wheel(im, 25, 7, 6);
    line(im, 25, 13, 25, 37, METAL[2]);
  },
  // Ashhawk Spire: a needle of dark rock with a stair cut in it, feathers and droppings all down it.
  im4: (im) => {
    crag(
      im,
      (x, y) => y <= FOOT && Math.abs(x - MID) < 7 + y * 0.32 + Math.sin(y * 0.5) * 1.5,
      STONE,
      511,
      8,
    );
    hole(im, 12, 17, { rim: STONE[3], tread: STONE });
    shadedEllipse(im, 25, 4, 9, 3.5, BARK);
    for (const x of [18, 22, 29, 33]) line(im, x, 3, x + (x < MID ? -3 : 3), 0, WOOD[2]);
    for (const [x, y] of [
      [20, 9],
      [31, 12],
      [16, 24],
    ] as const)
      im.rect(x, y, x, y + 6, PALE);
    line(im, 38, 41, 42, 38, FLAME[2]);
    line(im, 38, 42, 42, 39, FLAME[1]);
  },
  // Glowworm Grotto: a dark cleft with small cold lights round it.
  im5: (im) => {
    crag(im, heap(23, 36, 521), STONE, 522);
    hole(im, 15, 25, { rim: STONE[0] });
    dots(im, LEAF[3], [
      [13, 30],
      [16, 21],
      [21, 15],
      [30, 16],
      [35, 23],
      [37, 33],
      [22, 27],
      [28, 31],
      [25, 24],
    ]);
    dots(im, WATER[3], [
      [12, 30],
      [17, 21],
      [31, 16],
      [36, 23],
      [23, 27],
      [27, 31],
    ]);
  },
  // Smelter Ruin: a broken brick front between two flues, one of them still warm.
  im6: (im) => {
    masonry(im, 9, 17, 40, FOOT, BRICK, 531, 4);
    for (let x = 18; x < 33; x++) im.rect(x, 0, x, 17 + ((x * 5) % 4), null);
    for (const [x, top] of [
      [5, 3],
      [37, 9],
    ] as const) {
      masonry(im, x, top, x + 8, FOOT, BRICK, 532 + x, 4);
      im.rect(x - 1, top, x + 9, top + 1, STONE[2]);
    }
    hole(im, 14, 18, { rim: STONE[2] });
    im.rect(20, 42, 30, 44, FLAME[0]);
    im.rect(22, 43, 27, 43, FLAME[2]);
  },
  // Old Works Hall: four square columns and a beam cut from one stone.
  im7: (im) => {
    masonry(im, 6, 15, 43, FOOT, STONE, 541, 6);
    hole(im, 16, 25, { round: 0 });
    for (const x of [6, 14, 33, 41]) {
      im.rect(x - 1, 13, x + 4, FOOT, STONE[2]);
      im.rect(x - 1, 13, x - 1, FOOT, STONE[3]);
      im.rect(x + 4, 13, x + 4, FOOT, STONE[0]);
      im.rect(x - 2, 42, x + 5, FOOT, STONE[1]);
    }
    im.rect(2, 6, 47, 12, STONE[2]);
    im.rect(2, 6, 47, 6, STONE[3]);
    im.rect(2, 12, 47, 12, STONE[0]);
    for (let x = 6; x < 45; x += 6) im.rect(x, 8, x + 2, 10, STONE[1]);
  },
  // Bear Cave: wide and low, its edges rubbed smooth, a split log of comb beside it.
  im8: (im) => {
    crag(im, heap(24, 33, 551), BARK, 552, 9);
    turf(im, LEAF, 553);
    hole(im, 22, 20, { rim: BARK[3], round: 10 });
    for (const x of [8, 11, 14]) line(im, x, 24, x + 2, 32, BARK[0]);
    im.rect(36, 41, 46, 44, WOOD[1]);
    im.rect(36, 41, 46, 41, WOOD[3]);
    im.rect(38, 42, 44, 43, STRAW[2]);
  },
  // The Gorge Bridge: trestle posts at the head of a bridge, and a board nailed across one of them.
  im10: (im) => {
    crag(im, (x, y) => heap(25, 30, 561)(x, y) && Math.abs(x - MID) > 9, STONE, 562);
    hole(im, 18, 30, { round: 0 });
    frame(im, 18, 30, WOOD);
    for (let y = 31; y <= FOOT; y += 4) {
      im.rect(17, y, 32, y + 2, WOOD[1]);
      im.rect(17, y, 32, y, WOOD[2]);
    }
    line(im, 11, 15, 38, 27, WOOD[0]);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) line(im, MID + s * 12 + i, 20, MID + s * 21 + i, FOOT, WOOD[1]);
  },
  // Cart Graveyard: a shed mouth with wheels and a tipped cart in front of it.
  im11: (im) => {
    hut(
      im,
      17,
      21,
      6,
      (a, b, c, d) => boards(im, a, b, c, d, [METAL[0], METAL[0], METAL[1], METAL[2]], 3),
      BARK,
    );
    hole(im, 18, 21, { round: 0, rim: WOOD[1] });
    im.rect(21, 36, 21, FOOT, METAL[2]);
    im.rect(28, 36, 28, FOOT, METAL[2]);
    wheel(im, 7, 40, 5);
    wheel(im, 13, 42, 3);
    for (let i = 0; i < 9; i++)
      im.rect(36 + i, 33 + (i >> 1), 37 + i, 43, i % 4 === 0 ? BRICK[0] : BRICK[2]);
    wheel(im, 41, 43, 2);
  },
  // Pass Shelter: a stone storm hut, dug in to the eaves, a lamp in the window for whoever is late.
  im12: (im) => {
    hut(im, 17, 25, 11, (a, b, c, d) => masonry(im, a, b, c, d, STONE, 571, 4), METAL);
    hole(im, 11, 16, { round: 0, rim: WOOD[2] });
    im.rect(34, 30, 38, 34, STRAW[2]);
    im.rect(36, 30, 36, 34, WOOD[0]);
    im.rect(12, 4, 16, 17, STONE[1]);
    im.rect(12, 4, 12, 17, STONE[3]);
    ring(im, 7, 40, 4, 2, STRAW);
    shadedEllipse(im, 43, 43, 6, 3, SNOW);
  },
};
