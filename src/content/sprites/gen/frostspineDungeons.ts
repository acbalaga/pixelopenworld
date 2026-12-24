import type { SpriteDef } from '../types';
import { fill } from './groundKit';
import { Img, outlined, rng, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * The working parts of Frostspine's dungeons (POW-M9-05 part A): slick ice, hearths and flame bowls,
 * drifts, cold lamps, and the odd things the small ones run on. In the `region-6` atlas, with light
 * from the top left (tech/03).
 */

const GROUP = 'region-6' as const;
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const METAL: Tones4 = [28, 29, 30, 31];
const BARK: Tones4 = [32, 33, 34, 35];
const STRAW: Tones4 = [44, 45, 46, 47];
const SNOW: Tones4 = [METAL[2], WATER[3], METAL[3], PALE];

const feet = (im: Img): [number, number] => [Math.floor(im.w / 2), im.h - 2];
const one = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, feet(im), { base: outlined(im) });
const lever2 = (id: string, up: Img, down: Img): SpriteDef =>
  toSprite(id, GROUP, feet(up), { up: outlined(up), down: outlined(down) });

/** A small fire standing on `y`, `half` wide each side of `cx`. */
function fire(im: Img, cx: number, y: number, half: number, tall: number): void {
  const tongue = (h: number, w: number, c: number): void => {
    for (let k = 0; k < h; k++) {
      const t = k / h;
      const r = Math.round(w * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.6));
      im.rect(cx - r, y - h + k, cx + r, y - h + k, c);
    }
  };
  tongue(tall, half, FLAME[1]);
  tongue(Math.round(tall * 0.7), half - 1, FLAME[2]);
  tongue(Math.round(tall * 0.42), Math.max(1, half - 2), FLAME[3]);
  im.set(cx, y - 1, PALE);
}

/** Ice polished by nothing but itself: the sky in it, and long bright streaks to slide along. */
function slick(v: number): SpriteDef {
  const im = fill(WATER[3]);
  const r = rng(1950 + v);
  im.rect(0, 15, 15, 15, WATER[2]);
  im.rect(15, 0, 15, 15, WATER[2]);
  for (let i = 0; i < 3; i++) {
    const x = 1 + Math.floor(r() * 5) + i * 4;
    const y = 3 + Math.floor(r() * 9);
    for (let k = 0; k < 4; k++) im.set(x + k, y - k < 0 ? 0 : y - k, k < 3 ? PALE : METAL[3]);
  }
  if (v === 1) im.rect(5, 11, 9, 11, METAL[3]);
  return toSprite(`tile.slick_${v}`, GROUP, [0, 0], { base: im });
}

/** A house's hearth: squared stones and an iron hood. Cold, there is snow down the flue. */
function hearth(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(20, 26);
    im.rect(2, 10, 17, 23, STONE[1]);
    im.rect(2, 10, 17, 10, STONE[3]);
    im.rect(2, 11, 3, 23, STONE[2]);
    for (const y of [14, 18, 22]) im.rect(2, y, 17, y, STONE[0]);
    im.rect(5, 14, 14, 23, DARK);
    im.rect(5, 13, 14, 13, STONE[2]);
    im.rect(7, 1, 12, 9, METAL[0]);
    im.rect(7, 1, 8, 9, METAL[1]);
    im.rect(5, 8, 14, 9, METAL[1]);
    im.rect(6, 21, 13, 22, BARK[1]);
    if (lit) {
      fire(im, 9, 22, 3, 8);
      im.rect(5, 23, 14, 23, FLAME[1]);
    } else {
      im.rect(6, 20, 13, 21, METAL[3]);
      im.rect(8, 19, 11, 19, PALE);
    }
    return im;
  };
  return lever2('prop.fs_hearth', draw(false), draw(true));
}

/** The monks' shrine: a niche in a pillar, a flame in it that is always there. */
function shrine(): SpriteDef {
  const draw = (): Img => {
    const im = new Img(18, 32);
    im.rect(3, 8, 14, 29, STONE[2]);
    im.rect(3, 8, 4, 29, STONE[3]);
    im.rect(13, 8, 14, 29, STONE[1]);
    im.rect(1, 27, 16, 30, STONE[1]);
    im.rect(1, 27, 16, 27, STONE[3]);
    for (let k = 0; k < 6; k++) im.rect(8 - k, 2 + k, 9 + k, 2 + k, k === 0 ? PALE : STONE[3]);
    im.rect(1, 8, 16, 8, STONE[0]);
    im.rect(6, 11, 11, 22, SOOT);
    fire(im, 8, 21, 3, 9);
    im.rect(5, 22, 12, 23, STRAW[2]);
    im.rect(5, 23, 12, 23, STRAW[0]);
    return im;
  };
  return lever2('prop.fs_shrine', draw(), draw());
}

/** A low bronze bowl on a post, for the carried flame. */
function bowl(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(16, 24);
    im.rect(7, 13, 8, 21, STRAW[0]);
    im.rect(4, 20, 11, 22, STONE[1]);
    im.rect(4, 20, 11, 20, STONE[2]);
    im.rect(2, 9, 13, 10, STRAW[2]);
    im.rect(3, 11, 12, 12, STRAW[1]);
    im.rect(5, 13, 10, 13, STRAW[0]);
    im.rect(2, 9, 6, 9, STRAW[3]);
    if (lit) fire(im, 7, 9, 3, 8);
    else im.rect(4, 8, 11, 8, SOOT);
    return im;
  };
  return lever2('prop.fs_bowl', draw(false), draw(true));
}

/** A bank of snow across a way, and what is left of it once it is dug. */
function drift(): SpriteDef {
  const im = new Img(20, 24);
  shadedEllipse(im, 9.5, 15, 9, 7.5, SNOW);
  shadedEllipse(im, 6, 10, 5, 4.5, SNOW);
  shadedEllipse(im, 13, 9, 5, 5, SNOW);
  for (const [x, y] of [
    [4, 17],
    [12, 14],
    [9, 19],
    [15, 17],
  ] as const)
    im.rect(x, y, x + 2, y, WATER[3]);
  const dug = new Img(20, 24);
  shadedEllipse(dug, 2, 20, 2.4, 2, SNOW);
  shadedEllipse(dug, 17, 20, 2.4, 2, SNOW);
  return toSprite('prop.fs_drift', GROUP, [10, 21], { closed: outlined(im), open: dug });
}

/** An old lamp of blue glass, dark for a long time. */
function coldLamp(): SpriteDef {
  const draw = (lit: boolean): Img => {
    const im = new Img(14, 24);
    im.rect(5, 19, 8, 21, METAL[0]);
    im.rect(3, 21, 10, 22, METAL[1]);
    im.rect(3, 7, 10, 18, lit ? STRAW[3] : WATER[1]);
    im.rect(3, 7, 4, 18, lit ? PALE : WATER[2]);
    im.rect(3, 6, 10, 6, METAL[1]);
    im.rect(4, 4, 9, 5, METAL[0]);
    im.rect(6, 2, 7, 3, METAL[1]);
    for (const x of [3, 10]) im.rect(x, 7, x, 18, METAL[0]);
    if (lit) fire(im, 6, 17, 2, 7);
    else {
      im.rect(6, 15, 7, 17, METAL[3]);
      im.rect(3, 6, 10, 6, METAL[3]);
    }
    return im;
  };
  return lever2('prop.fs_cold_lamp', draw(false), draw(true));
}

/** A table laid for supper: a cold pot, or a hot one with bowls set round it. */
function supper(): SpriteDef {
  const draw = (hot: boolean): Img => {
    const im = new Img(28, 24);
    im.rect(1, 11, 26, 14, WOOD[2]);
    im.rect(1, 11, 26, 11, WOOD[3]);
    im.rect(1, 15, 26, 15, WOOD[0]);
    for (const x of [3, 22]) im.rect(x, 16, x + 2, 21, WOOD[1]);
    im.rect(10, 5, 17, 11, METAL[0]);
    im.rect(10, 5, 11, 11, METAL[1]);
    im.rect(9, 5, 18, 5, METAL[2]);
    for (const x of [3, 21]) {
      im.rect(x, 10, x + 3, 11, STONE[3]);
      im.rect(x, 10, x + 3, 10, hot ? FLAME[2] : METAL[3]);
    }
    if (hot) {
      im.rect(11, 4, 16, 4, FLAME[2]);
      for (const [x, y] of [
        [12, 2],
        [13, 1],
        [15, 2],
        [16, 0],
      ] as const)
        im.set(x, y, METAL[3]);
    } else im.rect(11, 4, 16, 4, METAL[3]);
    return im;
  };
  return lever2('prop.fs_supper', draw(false), draw(true));
}

/** A sand glass as tall as a child, on a pin. Turned, the sand is all at the top. */
function glass(): SpriteDef {
  const draw = (running: boolean): Img => {
    const im = new Img(16, 26);
    im.rect(2, 2, 13, 3, STRAW[1]);
    im.rect(2, 22, 13, 23, STRAW[1]);
    im.rect(2, 2, 13, 2, STRAW[3]);
    for (const x of [2, 13]) im.rect(x, 4, x, 21, STRAW[0]);
    for (let k = 0; k < 9; k++) {
      const w = Math.max(0, 4 - Math.floor(k / 2));
      im.rect(7 - w, 4 + k, 8 + w, 4 + k, METAL[2]);
      im.rect(7 - w, 21 - k, 8 + w, 21 - k, METAL[2]);
      if (running && k > 1) im.rect(7 - w, 4 + k, 8 + w, 4 + k, STRAW[2]);
      if (!running && k < 6) im.rect(7 - w, 21 - k, 8 + w, 21 - k, STRAW[2]);
    }
    if (running) im.rect(7, 13, 7, 21, STRAW[3]);
    return im;
  };
  return lever2('prop.fs_glass', draw(false), draw(true));
}

/** The monks' singing stone: a slab with a ring cut in it. It takes the light once it has been sung to. */
function songStone(): SpriteDef {
  const draw = (sung: boolean): Img => {
    const im = new Img(18, 28);
    im.rect(3, 5, 14, 25, STONE[1]);
    im.rect(3, 5, 4, 25, STONE[2]);
    im.rect(5, 3, 12, 4, STONE[2]);
    im.rect(1, 24, 16, 26, STONE[0]);
    const c = sung ? STRAW[3] : STONE[0];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      im.set(8 + Math.round(Math.cos(a) * 4), 11 + Math.round(Math.sin(a) * 4), c);
    }
    im.rect(8, 9, 8, 13, c);
    for (const y of [18, 20, 22]) im.rect(6, y, 11, y, c);
    return im;
  };
  return lever2('prop.fs_song_stone', draw(false), draw(true));
}

/** A wall of small cut marks. Read, the lines of the tune show in it. */
function songWall(): SpriteDef {
  const draw = (read: boolean): Img => {
    const im = new Img(24, 24);
    im.rect(1, 2, 22, 21, STONE[1]);
    im.rect(1, 2, 22, 3, STONE[3]);
    im.rect(1, 2, 2, 21, STONE[2]);
    for (const [k, y] of [6, 10, 14, 18].entries()) {
      im.rect(4, y, 19, y, STONE[0]);
      for (let i = 0; i < 5; i++) {
        const x = 5 + i * 3 + (k % 2);
        im.rect(x, y - 1 - ((i * 7 + k * 3) % 3), x, y - 1, read ? STRAW[3] : STONE[0]);
      }
    }
    return im;
  };
  return toSprite('prop.fs_song_wall', GROUP, [12, 22], {
    closed: outlined(draw(false)),
    open: outlined(draw(true)),
  });
}

/** A cheese box: shut, or with its lid up and the smell out of it. */
function cheeseBox(): SpriteDef {
  const draw = (up: boolean): Img => {
    const im = new Img(18, 20);
    im.rect(2, 9, 15, 17, WOOD[2]);
    im.rect(2, 9, 3, 17, WOOD[3]);
    for (const y of [12, 15]) im.rect(2, y, 15, y, WOOD[0]);
    if (up) {
      im.rect(2, 2, 15, 6, WOOD[1]);
      im.rect(2, 2, 15, 2, WOOD[3]);
      shadedEllipse(im, 8.5, 9, 5, 2.6, STRAW);
      im.set(7, 8, STRAW[0]);
      im.set(10, 9, STRAW[0]);
    } else {
      im.rect(1, 6, 16, 9, WOOD[1]);
      im.rect(1, 6, 16, 6, WOOD[3]);
      im.rect(8, 8, 9, 11, METAL[1]);
    }
    return im;
  };
  return lever2('prop.fs_cheese_box', draw(false), draw(true));
}

/** A ewe that will go where she is leaned on, and nowhere else. */
function ewe(): SpriteDef {
  const im = new Img(20, 18);
  for (const x of [5, 8, 12, 15]) im.rect(x, 12, x, 16, SOOT);
  shadedEllipse(im, 10, 9, 7.6, 5.4, [STONE[1], STONE[2], STONE[3], PALE]);
  for (const [x, y] of [
    [8, 6],
    [12, 8],
    [9, 11],
    [14, 11],
  ] as const)
    im.rect(x, y, x + 1, y, STONE[2]);
  im.rect(1, 6, 4, 10, SOOT);
  im.rect(1, 6, 3, 6, BARK[2]);
  im.set(2, 8, PALE);
  im.rect(4, 5, 5, 6, SOOT);
  return one('prop.fs_ewe', im);
}

/** A block of glacier the size of a door, with the light in its edges. */
function iceJaw(): SpriteDef {
  const im = new Img(18, 30);
  im.rect(1, 6, 16, 28, WATER[2]);
  im.rect(1, 6, 3, 28, WATER[3]);
  im.rect(14, 8, 16, 28, WATER[1]);
  im.rect(2, 3, 15, 6, METAL[3]);
  im.rect(3, 2, 13, 3, PALE);
  for (let k = 0; k < 10; k++) {
    im.set(5 + Math.floor(k / 2), 9 + k, WATER[3]);
    im.set(9 + Math.floor(k / 3), 16 + k, WATER[1]);
  }
  im.rect(1, 27, 16, 28, WATER[0]);
  return one('prop.fs_ice_jaw', im);
}

/** A woven mat, worn in two places. */
function mat(): SpriteDef {
  const im = new Img(16, 12);
  im.rect(1, 2, 14, 10, STRAW[1]);
  for (let y = 2; y <= 10; y += 2) im.rect(1, y, 14, y, STRAW[2]);
  im.rect(1, 2, 1, 10, FLAME[0]);
  im.rect(14, 2, 14, 10, FLAME[0]);
  im.rect(4, 5, 6, 8, STRAW[0]);
  im.rect(9, 5, 11, 8, STRAW[0]);
  return toSprite('prop.fs_mat', GROUP, [8, 9], { base: im });
}

/** Every working part of Frostspine's dungeons. */
export const frostspineDungeonSprites = (): SpriteDef[] => [
  slick(0),
  slick(1),
  hearth(),
  shrine(),
  bowl(),
  drift(),
  coldLamp(),
  supper(),
  glass(),
  songStone(),
  songWall(),
  cheeseBox(),
  ewe(),
  iceJaw(),
  mat(),
];
