import { box, disc, dots, line, ring } from '../draw';
import { rng, shadedEllipse, Img } from '../img';
import {
  BARK,
  BONE,
  BRICK,
  DARK,
  FLAME,
  FOOT,
  H,
  LEAF,
  METAL,
  MID,
  PALE,
  ROSE,
  SOOT,
  STONE,
  STRAW,
  W,
  WATER,
  WOOD,
  boards,
  cave,
  crag,
  dolmen,
  frame,
  gable,
  heap,
  hole,
  lantern,
  litter,
  masonry,
  mound,
  slit,
  tower,
  type Ways,
} from './kit';

export const DAWNMEADOW_WAYS: Ways = {
  // Badger Sett: turned earth, and a low round hole worn smooth.
  m2: (im) => {
    mound(im, 23, 26, LEAF, 21);
    crag(im, heap(15, 21, 22), BARK, 23, 5);
    hole(im, 15, 13, { rim: BARK[0], round: 9 });
    for (const [x, l] of [
      [18, 6],
      [24, 4],
      [31, 7],
    ] as const)
      line(im, x, 29, x + (l % 3) - 1, 29 + l, WOOD[2]);
    shadedEllipse(im, 11, 43, 8, 3, BARK);
    shadedEllipse(im, 40, 43, 6, 2.5, BARK);
  },
  // Old Watchtower: its top has gone, and ivy has the rest.
  m3: (im) => {
    tower(im, 13, 6, STONE, 31);
    for (let x = 30; x < 42; x++) im.rect(x, 0, x, 8 + ((x * 7) % 5) + (x - 30) * 0.8, null);
    hole(im, 11, 17, { rim: STONE[3] });
    slit(im, 17, 17);
    slit(im, 29, 21);
    const r = rng(33);
    for (let y = 14; y < FOOT; y++)
      for (let x = 11; x < 17; x++)
        if (r() < 0.75 - (x - 11) * 0.12 && im.get(x, y) !== null)
          im.set(x, y, LEAF[1 + Math.floor(r() * 2.6)]!);
    litter(im, STONE, 34);
  },
  // Smugglers' Cove: a wet cave, with a lamp somebody keeps trimmed.
  m4: (im) => {
    cave(STONE, 41, 23, 34, 18, 22)(im);
    im.rect(17, 42, 33, FOOT, WATER[1]);
    im.rect(19, 43, 24, 43, WATER[3]);
    im.rect(27, 44, 31, 44, WATER[2]);
    for (let x = 3; x < 12; x++) im.rect(x, 40 + (x % 3), x, 43, LEAF[0]);
    lantern(im, 37, 24);
    line(im, 34, 22, 40, 22, WOOD[1]);
    line(im, 6, 28, 9, 40, STRAW[1]);
    ring(im, 8, 41, 4, 2, STRAW);
  },
  // Drowned Chapel Crypt: a stone stair under a pointed arch, its gate left open.
  m5: (im) => {
    masonry(im, 8, 18, 41, FOOT, STONE, 51);
    for (let y = 8; y < 18; y++) {
      const w = Math.round((y - 7) * 1.7);
      im.rect(MID - w, y, MID + w - 1, y, STONE[y % 4 === 0 ? 1 : 2]);
      im.set(MID - w, y, STONE[3]);
    }
    shadedEllipse(im, 25, 5, 3, 3, STONE);
    im.rect(23, 8, 26, 8, STONE[0]);
    hole(im, 16, 24, { rim: STONE[3], round: 13, tread: STONE });
    for (let x = 11; x < 16; x += 2) im.rect(x, 26, x, 43, METAL[0]);
    im.rect(10, 29, 16, 29, METAL[1]);
    im.rect(10, 39, 16, 39, METAL[1]);
  },
  // Fox Hollow: three holes under one thorn root.
  m6: (im) => {
    mound(im, 23, 23, LEAF, 61);
    crag(im, heap(20, 15, 62), BARK, 63, 5);
    hole(im, 12, 12, { rim: BARK[3], round: 8 });
    hole(im, 6, 5, { cx: 11, base: 39, rim: BARK[3], round: 4 });
    hole(im, 6, 5, { cx: 39, base: 38, rim: BARK[3], round: 4 });
    for (const [x0, y0, x1, y1] of [
      [25, 8, 24, 24],
      [24, 20, 14, 32],
      [25, 20, 35, 31],
      [25, 12, 33, 6],
      [25, 11, 17, 4],
    ] as const) {
      line(im, x0, y0, x1, y1, WOOD[1]);
      line(im, x0 + 1, y0, x1 + 1, y1, WOOD[0]);
    }
    dots(im, FLAME[2], [
      [33, 42],
      [34, 41],
      [35, 41],
    ]);
  },
  // The Sinkhole: the ground has gone in, and there is a stake with a rope on it.
  m7: (im) => {
    shadedEllipse(im, 25, 34, 23, 12, LEAF);
    shadedEllipse(im, 25, 35, 19, 9.5, BARK);
    shadedEllipse(im, 25, 36, 16, 8, [SOOT, SOOT, SOOT, 32]);
    shadedEllipse(im, 25, 38, 14, 7, [DARK, DARK, DARK, DARK]);
    im.rect(18, 40, 31, FOOT, DARK);
    for (let k = 0; k < 7; k++) line(im, 8 + k * 6, 29 - (k % 2) * 2, 10 + k * 5, 33, BARK[0]);
    im.rect(38, 16, 41, 31, WOOD[1]);
    im.rect(38, 16, 38, 31, WOOD[3]);
    im.rect(37, 22, 42, 24, STRAW[2]);
    line(im, 37, 24, 29, 42, STRAW[2]);
    line(im, 36, 24, 28, 42, STRAW[0]);
  },
  // Abandoned Kiln: a brick beehive gone cold, black over the mouth.
  m8: (im) => {
    const inside = heap(19, 35, 81);
    const part = new Img(W, H);
    masonry(part, 0, 0, W - 1, H - 1, BRICK, 82, 4);
    for (let y = 0; y <= FOOT; y++)
      for (let x = 0; x < W; x++)
        if (inside(x, y)) {
          const k = BRICK.indexOf(part.get(x, y) ?? 20);
          const d = (x - MID) / 19;
          im.set(x, y, BRICK[Math.max(0, Math.min(3, k - (d > 0.45 ? 1 : 0)))]!);
        }
    box(im, 19, 5, 12, 8, 2, STONE);
    hole(im, 14, 18, { rim: STONE[2] });
    for (let x = 19; x < 32; x++) im.rect(x, 20 + Math.abs(x - 25), x, 24, SOOT);
    for (const [x, y] of [
      [4, 40],
      [41, 41],
    ] as const)
      box(im, x, y, 6, 5, 2, BRICK);
  },
  // Hermit's Well: a round wall, two posts and a little roof, and no bucket on the rope.
  m9: (im) => {
    shadedEllipse(im, 25, 34, 17, 8, STONE);
    masonry(im, 8, 34, 41, FOOT, STONE, 91, 4);
    shadedEllipse(im, 25, 34, 13, 5, [DARK, DARK, SOOT, SOOT]);
    im.rect(18, 36, 31, FOOT, DARK);
    for (let k = 0; k < 3; k++) im.rect(18, FOOT - k * 3, 31, FOOT - k * 3, STONE[2 - k]!);
    for (const x of [8, 39]) {
      im.rect(x, 14, x + 2, 36, WOOD[1]);
      im.rect(x, 14, x, 36, WOOD[3]);
    }
    im.rect(10, 20, 39, 21, WOOD[0]);
    line(im, 25, 21, 25, 30, STRAW[2]);
    gable(im, 3, 46, 2, 15, WOOD);
  },
  // Shepherd's Barrow: a green mound with a stone door.
  m10: (im) => {
    mound(im, 24, 34, LEAF, 101);
    dolmen(im, STONE, 102);
    dots(im, PALE, [
      [9, 30],
      [13, 22],
      [38, 27],
      [41, 36],
    ]);
  },
  // Hive Hill: comb where the hill has slipped, and honey on the sill.
  m11: (im) => {
    mound(im, 23, 35, LEAF, 111);
    crag(im, heap(15, 27, 112), BARK, 113, 5);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 9; i++) {
        const x = 9 + i * 4 + (j % 2) * 2;
        const y = 17 + j * 4;
        if (Math.hypot((x - MID) / 15, (y - 32) / 15) > 1) continue;
        im.rect(x, y, x + 2, y + 2, STRAW[1]);
        im.rect(x, y, x + 1, y, STRAW[3]);
        im.set(x + 1, y + 1, STRAW[0]);
      }
    hole(im, 12, 16, { rim: STRAW[2] });
    for (const x of [18, 22, 31]) im.rect(x, 29, x, 32 + (x % 4), STRAW[2]);
    for (const [x, y] of [
      [8, 12],
      [38, 9],
      [43, 20],
    ] as const) {
      im.rect(x, y, x + 1, y, STRAW[2]);
      im.set(x, y - 1, PALE);
    }
  },
  // Lamp Tower: slim and round, a cold lamp behind glass at the top.
  m12: (im) => {
    masonry(im, 16, 15, 33, FOOT, BONE, 121);
    im.rect(13, 13, 36, 15, STONE[2]);
    im.rect(13, 13, 36, 13, STONE[3]);
    im.rect(18, 5, 31, 12, METAL[1]);
    for (const x of [18, 22, 27, 31]) im.rect(x, 5, x, 12, METAL[0]);
    im.rect(19, 6, 20, 9, METAL[3]);
    im.rect(24, 8, 25, 11, STRAW[1]);
    for (let y = 1; y < 5; y++) im.rect(MID - 1 - y * 2, y, MID + y * 2, y, METAL[y === 1 ? 2 : 0]);
    hole(im, 11, 16, { rim: STONE[1] });
    slit(im, 24, 20);
    litter(im, STONE, 122);
  },
  // The Undermill: the wheel's own arch, in the mill's footing.
  um: (im) => {
    masonry(im, 5, 14, 44, FOOT, STONE, 131);
    boards(im, 5, 6, 44, 14, WOOD, 5);
    hole(im, 18, 22, { rim: STONE[3], tread: STONE });
    ring(im, 8, 30, 9, 2, WOOD);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      line(
        im,
        Math.round(8 - Math.cos(a) * 8),
        Math.round(30 - Math.sin(a) * 8),
        Math.round(8 + Math.cos(a) * 8),
        Math.round(30 + Math.sin(a) * 8),
        WOOD[2],
      );
    }
    disc(im, 8, 30, 2, METAL[1]);
    lantern(im, 37, 24);
  },
  // Stonecrop Deeps: squared timber in the quarry's face, and a rail out of it.
  sd: (im) => {
    crag(im, (x, y) => heap(25, 42, 141)(x, y) && y > 6, STONE, 142, 9);
    hole(im, 16, 23, { round: 0 });
    frame(im, 16, 23, WOOD);
    for (let y = 36; y <= FOOT; y += 3) im.rect(19, y, 31, y, WOOD[0]);
    im.rect(21, 34, 21, FOOT, METAL[2]);
    im.rect(29, 34, 29, FOOT, METAL[2]);
    lantern(im, 24, 22);
  },
  // Thornwall Pass: the watch's gate across the gorge, thorns over the top of it.
  tw: (im) => {
    crag(im, heap(26, 44, 151), STONE, 152, 8);
    masonry(im, 9, 13, 40, FOOT, STONE, 153);
    hole(im, 18, 25, { rim: STONE[3] });
    for (let x = 18; x < 33; x += 4) im.rect(x, 20, x, 27, METAL[0]);
    im.rect(17, 24, 32, 24, METAL[1]);
    const r = rng(154);
    for (let k = 0; k < 9; k++) {
      const x = 4 + k * 5;
      const y = 9 + Math.floor(r() * 5);
      line(im, x, y, x + 6, y + 3 - Math.floor(r() * 6), LEAF[0]);
      im.set(x + 3, y - 1, LEAF[2]);
      im.set(x + 4, y + 2, ROSE[1]);
    }
  },
};
