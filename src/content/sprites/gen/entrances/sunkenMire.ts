import { blade, disc, line } from '../draw';
import { shadedEllipse, Img, type Tones4 } from '../img';
import {
  BARK,
  BONE,
  DARK,
  FLAME,
  FOOT,
  H,
  LEAF,
  METAL,
  MID,
  PALE,
  PEAT,
  SOOT,
  STONE,
  STRAW,
  VIOLET,
  W,
  WATER,
  WOOD,
  boards,
  crag,
  dolmen,
  heap,
  hole,
  hut,
  masonry,
  mound,
  turf,
  type Ways,
} from './kit';

/** A few reeds with brown heads. */
function reeds(im: Img, at: readonly (readonly [number, number])[]): void {
  for (const [x, top] of at) {
    blade(im, x, top, FOOT, LEAF[1], x < MID ? -1 : 1);
    const head = x + (x < MID ? -1 : 1);
    im.rect(head, top, head, top + 4, BARK[2]);
  }
}

export const SUNKEN_MIRE_WAYS: Ways = {
  // The Sunk Punt: a barge bottom up in the mud, and a hole stove in its side.
  mm2: (im) => {
    const t: Tones4 = [DARK, 32, 33, 34];
    for (let x = 1; x < 49; x++) {
      const k = (x - MID) / 24;
      const top = 20 + Math.round(k * k * 20);
      for (let y = top; y <= FOOT; y++)
        im.set(x, y, t[(y - top) % 6 === 5 ? 0 : y - top < 2 ? 3 : x > 38 ? 1 : 2]!);
    }
    im.rect(23, 15, 27, 20, t[1]);
    im.rect(5, 15, 45, 17, null);
    im.rect(8, 21, 41, 22, t[3]);
    hole(im, 14, 17, { round: 6, rim: t[0] });
    line(im, 18, 30, 23, 34, t[3]);
    line(im, 32, 29, 28, 35, t[3]);
    reeds(im, [
      [3, 24],
      [46, 22],
      [43, 28],
    ]);
  },
  // Peat Kiln: a turf dome with smoke coming out between the sods.
  mm3: (im) => {
    const inside = heap(20, 33, 601);
    const part = new Img(W, H);
    masonry(part, 0, 0, W - 1, H - 1, PEAT, 602, 5);
    for (let y = 0; y <= FOOT; y++)
      for (let x = 0; x < W; x++) if (inside(x, y)) im.set(x, y, part.get(x, y));
    hole(im, 13, 17, { rim: STONE[1] });
    im.rect(21, 43, 28, 44, FLAME[0]);
    for (const [x, y] of [
      [24, 7],
      [27, 4],
      [23, 1],
      [14, 17],
      [36, 20],
    ] as const)
      shadedEllipse(im, x, y, 3.4, 2, STONE);
  },
  // Crane Loft: a leaning mill, one sail left, and a nest where the cap was.
  mm4: (im) => {
    boards(im, 14, 14, 35, FOOT, [DARK, WATER[0], STONE[0], STONE[1]], 4);
    for (let y = 14; y <= FOOT; y++) {
      const cut = Math.round((FOOT - y) * 0.14);
      for (let i = 0; i < cut; i++) {
        im.set(14 + i, y, null);
        im.set(35 - i, y, null);
      }
    }
    shadedEllipse(im, 25, 13, 11, 4, STRAW);
    im.rect(23, 4, 25, 10, PALE);
    im.rect(23, 2, 24, 4, PALE);
    im.rect(20, 3, 22, 3, FLAME[2]);
    hole(im, 12, 18, { round: 0, rim: WOOD[1] });
    line(im, 31, 21, 47, 7, WOOD[1]);
    line(im, 32, 22, 48, 8, WOOD[2]);
    for (let k = 0; k < 5; k++) line(im, 35 + k * 3, 19 - k * 3, 38 + k * 2, 24 - k * 3, BONE[2]);
    disc(im, 31, 21, 2, METAL[1]);
  },
  // Hexcap Hollow: a bank of black peat with violet caps that give a little light.
  mm6: (im) => {
    crag(im, heap(23, 28, 611), PEAT, 612);
    turf(im, LEAF, 613);
    hole(im, 16, 20, { rim: VIOLET[0] });
    for (const [x, y, r] of [
      [8, 40, 5],
      [14, 30, 3.5],
      [37, 29, 4],
      [42, 41, 5],
      [25, 19, 3],
    ] as const) {
      im.rect(x, y, x + 1, y + 5, VIOLET[3]);
      shadedEllipse(im, x + 1, y, r, r * 0.6, VIOLET);
    }
  },
  // Toad Hole: mud, two stones on top of it like eyes, and a wet lip.
  mm7: (im) => {
    shadedEllipse(im, 25, 36, 23, 16, [BARK[0], LEAF[0], BARK[1], BARK[2]]);
    for (let y = 46; y < H; y++) im.rect(0, y, W - 1, y, null);
    for (let y = 38; y <= FOOT; y++) im.rect(4, y, 45, y, im.get(25, y) ?? BARK[1]);
    for (const x of [13, 37]) {
      shadedEllipse(im, x, 20, 6, 5, STONE);
      shadedEllipse(im, x, 20, 2.5, 2, [DARK, DARK, DARK, SOOT]);
    }
    hole(im, 24, 15, { round: 11, rim: BARK[3] });
    im.rect(14, 43, 36, FOOT, LEAF[0]);
    im.rect(18, 43, 24, 43, LEAF[2]);
    reeds(im, [
      [3, 22],
      [47, 25],
    ]);
  },
  // The Long Barrow: low and long, kerbed with stones, the door at its end.
  mm9: (im) => {
    mound(im, 25, 24, [LEAF[0], LEAF[0], LEAF[1], LEAF[2]], 621);
    dolmen(im, STONE, 622, 14, 15);
    for (const x of [2, 8, 36, 42]) {
      shadedEllipse(im, x + 3, 42, 3, 4, STONE);
      im.rect(x, 46, x + 6, 47, null);
    }
  },
  // One Straight Room: a wall with no joins in it, and a doorway with no door.
  mm11: (im) => {
    im.rect(4, 10, 45, FOOT, METAL[1]);
    im.rect(4, 10, 45, 11, METAL[3]);
    im.rect(4, 10, 4, FOOT, METAL[2]);
    im.rect(43, 12, 45, FOOT, METAL[0]);
    im.rect(4, 15, 42, 15, METAL[0]);
    hole(im, 14, 25, { round: 0, rim: METAL[3] });
    im.rect(23, 17, 26, 18, WATER[3]);
    for (let y = 36; y <= FOOT; y++)
      for (let x = 5; x < 15; x++) if ((x * 7 + y * 3) % 11 < (y - 34) * 0.7) im.set(x, y, LEAF[1]);
  },
  // Crake's Attic: a hut on short posts, every inch of it hung with something that rings.
  mm12: (im) => {
    hut(im, 15, 20, 3, (a, b, c, d) => boards(im, a, b, c, d, BARK, 3), LEAF);
    hole(im, 12, 18, { round: 0, rim: WOOD[2] });
    im.rect(31, 28, 36, 32, STRAW[2]);
    im.rect(33, 28, 33, 32, WOOD[0]);
    for (const [x, n, c] of [
      [7, 9, STRAW[2]],
      [11, 5, METAL[2]],
      [38, 7, STRAW[2]],
      [42, 11, FLAME[1]],
    ] as const) {
      line(im, x, 22, x, 22 + n, BONE[1]);
      im.rect(x - 1, 22 + n, x + 1, 24 + n, c);
    }
    im.rect(12, 36, 17, 40, PALE);
    im.rect(13, 37, 16, 37, SOOT);
    im.rect(13, 39, 15, 39, SOOT);
  },
};
