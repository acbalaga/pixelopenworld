import { blade, box, disc, line, ring } from '../draw';
import { shadedEllipse } from '../img';
import {
  BONE,
  BRICK,
  DARK,
  FLAME,
  FOOT,
  H,
  ICE,
  LEAF,
  METAL,
  MID,
  PALE,
  ROSE,
  SAND,
  SOOT,
  STONE,
  STRAW,
  W,
  WATER,
  WOOD,
  boards,
  cellar,
  crag,
  heap,
  hole,
  hut,
  lantern,
  masonry,
  slit,
  tower,
  type Ways,
} from './kit';

export const SALTREACH_WAYS: Ways = {
  // Harbor Cellar: the ice store under the quay, its doors thrown back and cold coming off it.
  sm1: (im) => {
    cellar(im, WOOD, BONE);
    for (const [x, y] of [
      [17, 30],
      [22, 27],
      [29, 29],
      [33, 26],
    ] as const)
      im.rect(x, y, x + 3, y, METAL[3]);
    box(im, 19, 17, 10, 9, 3, ICE);
  },
  // Rope Loft: a tall tarred front, a boom out over the door and a load on it.
  sm2: (im) => {
    hut(
      im,
      15,
      16,
      1,
      (a, b, c, d) => boards(im, a, b, c, d, [SOOT, WATER[0], METAL[0], METAL[1]], 4),
      BRICK,
    );
    hole(im, 14, 19, { round: 0, rim: BONE[2] });
    im.rect(20, 17, 30, 23, DARK);
    im.rect(20, 17, 30, 17, BONE[2]);
    im.rect(24, 12, 46, 13, WOOD[2]);
    line(im, 44, 13, 44, 27, STRAW[2]);
    box(im, 41, 28, 7, 7, 2, WOOD);
    ring(im, 6, 41, 4, 2, STRAW);
  },
  // Smugglers' Run: a hole in the cliff with a cart rail, and planks to hide it that nobody put back.
  sm4: (im) => {
    crag(im, heap(23, 35, 401), SAND, 402);
    hole(im, 17, 22, { rim: SAND[0] });
    for (const x of [21, 28]) im.rect(x, 36, x, FOOT, METAL[1]);
    for (let y = 37; y <= FOOT; y += 3) im.rect(19, y, 30, y, WOOD[0]);
    for (let k = 0; k < 3; k++) {
      line(im, 35 + k * 4, 20 + k * 2, 38 + k * 4, FOOT, WOOD[1]);
      line(im, 36 + k * 4, 20 + k * 2, 39 + k * 4, FOOT, WOOD[2]);
    }
    im.rect(36, 30, 48, 31, WOOD[0]);
  },
  // Gull Tower: white with what the gulls have done to it, a nest on every corner.
  sm5: (im) => {
    tower(im, 13, 4, BONE, 411);
    hole(im, 11, 16, { rim: STONE[2] });
    slit(im, 24, 17);
    for (const [x, y] of [
      [10, 3],
      [34, 3],
      [37, 14],
    ] as const) {
      shadedEllipse(im, x + 2, y + 1, 4, 2, STRAW);
      im.rect(x + 1, y - 2, x + 4, y - 1, PALE);
      im.set(x + 5, y - 2, FLAME[2]);
    }
    for (const x of [15, 20, 33]) im.rect(x, 12, x, 16 + (x % 6), PALE);
  },
  // Kelp Forest Grotto: a low arch with weed hanging over it, and the sea inside.
  sm6: (im) => {
    crag(im, heap(23, 32, 421), STONE, 422);
    hole(im, 20, 22, { rim: STONE[3] });
    im.rect(15, 38, 34, FOOT, WATER[1]);
    for (const [x, y] of [
      [17, 39],
      [25, 41],
      [19, 43],
    ] as const)
      im.rect(x, y, x + 6, y, WATER[3]);
    for (let k = 0; k < 8; k++) {
      const x = 14 + k * 3;
      for (let y = 20 + Math.abs(k - 3.5); y < 30 + ((k * 5) % 9); y++)
        im.set(x + Math.round(Math.sin(y * 0.6 + k)), Math.round(y), LEAF[y % 3 === 0 ? 2 : 1]);
    }
    for (const x of [5, 9, 41, 45]) blade(im, x, 30, FOOT, LEAF[2], x < MID ? 2 : -2);
  },
  // Sunken Chapel: half a gable, a round window with no glass, and sand to the sill.
  sm7: (im) => {
    masonry(im, 9, 16, 40, FOOT, BONE, 431);
    for (let y = 2; y < 16; y++) {
      const w = Math.round((y - 1) * 1.1);
      im.rect(MID - w, y, Math.min(33, MID + w - 1), y, BONE[y % 4 === 0 ? 1 : 2]);
      im.set(MID - w, y, BONE[3]);
    }
    disc(im, 25, 14, 4, BONE[3]);
    disc(im, 25, 14, 3, DARK);
    hole(im, 14, 21, { rim: BONE[3], round: 10 });
    shadedEllipse(im, 11, 44, 11, 5, SAND);
    shadedEllipse(im, 40, 44, 9, 4, SAND);
    for (let y = 46; y < H; y++) im.rect(0, y, W - 1, y, null);
  },
  // Customs House Vault: dressed stone, an iron door standing open, three bells over it.
  sm9: (im) => {
    masonry(im, 6, 8, 43, FOOT, BONE, 441);
    im.rect(4, 6, 45, 8, STONE[2]);
    im.rect(4, 6, 45, 6, STONE[3]);
    hole(im, 16, 24, { round: 0, rim: METAL[0] });
    im.rect(33, 21, 39, FOOT, METAL[1]);
    im.rect(33, 21, 33, FOOT, METAL[3]);
    for (let y = 24; y < FOOT; y += 6) im.rect(33, y, 39, y, METAL[0]);
    for (const x of [16, 24, 32]) {
      im.rect(x, 11, x + 2, 14, STRAW[2]);
      im.rect(x - 1, 15, x + 3, 15, STRAW[1]);
      im.set(x, 11, STRAW[3]);
      im.set(x + 1, 16, STRAW[0]);
    }
  },
  // Hermit's Sea Cave: driftwood round the mouth, a line of washing, a lamp.
  sm11: (im) => {
    crag(im, heap(23, 37, 451), STONE, 452);
    hole(im, 14, 20, { rim: STONE[3] });
    line(im, 15, 25, 18, FOOT, BONE[2]);
    line(im, 16, 25, 19, FOOT, BONE[1]);
    line(im, 34, 24, 32, FOOT, BONE[2]);
    line(im, 13, 24, 37, 21, BONE[3]);
    line(im, 13, 25, 37, 22, BONE[1]);
    line(im, 33, 14, 48, 18, STRAW[1]);
    im.rect(37, 16, 40, 21, ROSE[2]);
    im.rect(43, 18, 46, 24, WATER[2]);
    lantern(im, 9, 27);
  },
  // Goat Path Lookout: a stone hut with a flag, its roof weighted against the wind.
  sm12: (im) => {
    hut(im, 15, 24, 10, (a, b, c, d) => masonry(im, a, b, c, d, STONE, 461, 4), STRAW);
    hole(im, 11, 16, { round: 0, rim: WOOD[1] });
    for (const x of [14, 22, 30, 37]) {
      const y = 12 + Math.round(Math.abs(x - 25) * 0.9);
      shadedEllipse(im, x, y + 3, 2.4, 2, STONE);
    }
    im.rect(40, 1, 41, 24, WOOD[1]);
    im.rect(42, 2, 48, 6, FLAME[1]);
    im.rect(42, 2, 48, 2, FLAME[2]);
    im.rect(46, 5, 48, 6, null);
  },
};
