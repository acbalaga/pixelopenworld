import { CAP, CROWN, type Stamp } from '../../dolls/stamps';
import { DOLL_ANIMS, DOLL_ORIGIN, type BodyType } from '../../dolls/parts';
import { POSES, type Pose } from '../../dolls/poses';
import type { SpriteDef } from '../types';
import { Img, toSprite } from './img';

/**
 * Paper doll layer generator. Each layer is drawn on a 24x32 canvas with the recolorable slot
 * indices 4 to 7. Skin: 7 main, 6 shade, 5 deep. Cloth and hair: 5 main, 4 shade, 6 lit, 7 highlight.
 * Fixed colors avoid 4 to 7: 0 eyes, 32 and 33 belt and boot leather, 46 buckle. The outline is not
 * drawn here: it is generated from the composed silhouette so every combination gets a clean one.
 */
const SK = { main: 7, shade: 6, deep: 5 };
const CL = { main: 5, shade: 4, lit: 6, hi: 7 };
const EYE = 0;
const LEATHER = { dark: 32, main: 33, lit: 34 };
const BUCKLE = 46;

/** Body geometry. B is slimmer through shoulders, waist and legs. */
function geo(b: BodyType) {
  const legs = [
    [8, 10],
    [13, 15],
  ] as const;
  return b === 'a'
    ? { t0: 7, t1: 16, armL: 5, armR: 17, legs, pt0: 9, pt1: 15 }
    : { t0: 8, t1: 15, armL: 6, armR: 16, legs, pt0: 9, pt1: 14 };
}

/** The first row of the arms and of the legs, at rest. */
const ARM_TOP = 15;
const LEG_TOP = 22;
const FOOT = 27;

/** Fills a rectangle without its corner pixels. */
function rounded(im: Img, x0: number, y0: number, x1: number, y1: number, c: number): void {
  im.rect(x0 + 1, y0, x1 - 1, y1, c);
  im.rect(x0, y0 + 1, x1, y1 - 1, c);
}

/** Rounds the top of a head, which shows on anyone without hair. */
function crown(im: Img, x0: number, x1: number, top: number): void {
  for (const x of [x0, x1]) im.set(x, top + 1, null);
  for (const x of [x0 + 1, x1 - 1]) im.set(x, top, null);
}

/**
 * The near arm in profile, row by row from the shoulder to the hand, slanting to where the hand is.
 * Calls `row` with the x of the arm's left pixel (it is three wide) down to row `to`.
 */
function sideArm(p: Pose, row: (x: number, y: number, t: number) => void): void {
  const top = ARM_TOP + p.bob;
  const len = p.stance === 'strike' ? 4 : 6;
  for (let i = 0; i <= len; i++) row(10 + Math.round((p.armDx * i) / len), top + i, i / len);
}

/** A leg in profile, slanting from the hip to the foot. `row` gets the x of its left pixel. */
function sideLeg(p: Pose, i: 0 | 1, row: (x: number, y: number) => void): number {
  const lift = Math.min(0, p.legDy[i]);
  const hip = 10 + i;
  const end = FOOT + lift;
  const top = LEG_TOP - 1 + p.bob;
  for (let y = top; y <= end; y++)
    row(Math.round(hip + ((p.legX[i] - hip) * (y - top)) / Math.max(1, end - top)), y);
  return end;
}

/** Boots: a cuff, a rounded toe and a dark sole. */
function boot(im: Img, x0: number, x1: number, y: number, near: boolean): void {
  im.rect(x0, y - 2, x1, y, near ? LEATHER.main : LEATHER.dark);
  if (near) {
    im.rect(x0, y - 2, x0 + 1, y - 2, LEATHER.lit);
    im.set(x0, y - 1, LEATHER.lit);
  }
  im.rect(x0, y, x1, y, LEATHER.dark);
}

function sideBoots(im: Img, p: Pose): void {
  for (const i of [0, 1] as const) {
    const y = FOOT + Math.min(0, p.legDy[i]);
    const x = p.legX[i];
    boot(im, x, x + 2, y, i === 1);
    im.rect(x + 3, y - 1, x + 3, y, i === 1 ? LEATHER.main : LEATHER.dark);
  }
}

function bodyLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const g = geo(b);
  const top = 5 + p.bob;
  const jaw = 13 + p.bob;
  if (p.dir !== 'right') {
    // Legs first, then the torso and arms, then the head over the shoulders.
    for (const [i, [xa, xb]] of g.legs.entries()) {
      const dy = p.legDy[i as 0 | 1];
      im.rect(xa, LEG_TOP + p.bob, xb, FOOT + dy, SK.main);
      im.rect(xb, LEG_TOP + p.bob, xb, FOOT + dy, SK.shade);
    }
    im.rect(g.t0, 14 + p.bob, g.t1, 21 + p.bob, SK.main);
    im.rect(g.t1 - 1, 15 + p.bob, g.t1, 21 + p.bob, SK.shade);
    for (const [i, x0] of [g.armL, g.armR].entries()) {
      const dy = p.armDy[i as 0 | 1];
      const y0 = ARM_TOP + p.bob + dy;
      im.rect(x0, y0, x0 + 1, y0 + 6, i === 0 ? SK.main : SK.shade);
      im.set(i === 0 ? x0 + 1 : x0, y0 + 6, i === 0 ? SK.shade : SK.main);
    }
    rounded(im, 7, top, 16, jaw, SK.main);
    crown(im, 7, 16, top);
    im.rect(16, top + 2, 16, jaw - 1, SK.shade);
    im.rect(9, jaw, 15, jaw, SK.shade);
    im.set(15, jaw - 1, SK.shade);
    if (p.dir === 'down') {
      for (const x of [9, 14]) im.rect(x, top + 4, x, top + 5, EYE);
      im.rect(11, top + 6, 12, top + 6, SK.deep);
      // A little warmth on the cheeks.
      im.set(8, top + 6, SK.shade);
      im.set(15, top + 6, SK.shade);
      if (b === 'b') {
        im.set(8, top + 4, SK.deep);
        im.set(15, top + 4, SK.deep);
      }
    } else im.rect(9, jaw - 1, 14, jaw - 1, SK.shade);
  } else {
    for (const i of [0, 1] as const)
      sideLeg(p, i, (x, y) => {
        im.rect(x, y, x + 2, y, i === 0 ? SK.shade : SK.main);
        if (i === 1) im.set(x + 2, y, SK.shade);
      });
    im.rect(g.pt0, 14 + p.bob, g.pt1, 21 + p.bob, SK.main);
    im.rect(g.pt1 - 1, 14 + p.bob, g.pt1, 21 + p.bob, SK.shade);
    sideArm(p, (x, y, t) => {
      im.rect(x, y, x + 2, y, SK.main);
      im.set(x + 2, y, SK.shade);
      if (t === 1) im.set(x, y, SK.shade);
    });
    rounded(im, 8, top, 16, jaw, SK.main);
    crown(im, 8, 16, top);
    im.rect(10, jaw, 15, jaw, SK.shade);
    im.rect(14, top + 4, 14, top + 5, EYE);
    // Nose, ear and cheek.
    im.set(17, top + 5, SK.main);
    im.rect(11, top + 4, 11, top + 5, SK.shade);
    im.set(12, top + 5, SK.deep);
    im.set(15, top + 7, SK.shade);
  }
  return im;
}

function bottomLayer(kind: 'trousers' | 'skirt', b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const g = geo(b);
  const waist = 20 + p.bob;
  if (p.dir !== 'right') {
    for (const [i, [xa, xb]] of g.legs.entries()) {
      const y = FOOT + p.legDy[i as 0 | 1];
      if (kind === 'trousers') {
        im.rect(xa, waist, xb, y - 2, CL.main);
        im.rect(xa, waist + 2, xa, y - 3, CL.lit);
        im.rect(xb, waist + 1, xb, y - 2, CL.shade);
      }
      boot(im, xa, xb, y, true);
      im.set(xb, y - 1, LEATHER.dark);
    }
    im.rect(g.t0, waist, g.t1, waist + 1, CL.main);
    im.rect(g.t1 - 1, waist, g.t1, waist + 1, CL.shade);
    if (kind === 'trousers') im.rect(11, waist + 1, 12, waist + 1, CL.shade);
    else skirtOf(im, g.t0, g.t1, waist);
    return im;
  }
  if (kind === 'trousers')
    for (const i of [0, 1] as const)
      sideLeg(p, i, (x, y) => {
        im.rect(x, y, x + 2, y, i === 0 ? CL.shade : CL.main);
        if (i === 1) {
          im.set(x, y, CL.lit);
          im.set(x + 2, y, CL.shade);
        }
      });
  sideBoots(im, p);
  im.rect(g.pt0, waist, g.pt1, waist + 1, CL.main);
  im.set(g.pt1, waist + 1, CL.shade);
  if (kind === 'skirt') skirtOf(im, g.pt0, g.pt1, waist);
  return im;
}

/** A skirt from the waist to above the boots: it flares toward the hem and falls in pleats. */
function skirtOf(im: Img, x0: number, x1: number, waist: number): void {
  const hem = Math.max(waist + 3, 25);
  for (let y = waist + 2; y <= hem; y++) {
    const f = y >= hem - 1 ? 1 : 0;
    for (let x = x0 - f; x <= x1 + f; x++) {
      const k = x - x0 + f;
      const c = x >= x1 - 1 + f ? CL.shade : k < 2 + f ? CL.lit : k % 3 === 1 ? CL.shade : CL.main;
      im.set(x, y, y === hem && c === CL.main ? CL.lit : c);
    }
  }
}

function topLayer(kind: 'tunic' | 'vest' | 'robe', b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const g = geo(b);
  const y0 = 14 + p.bob;
  const beltY = 19 + p.bob;
  const side = p.dir === 'right';
  const x0 = side ? g.pt0 : g.t0;
  const x1 = side ? g.pt1 : g.t1;
  const sleeves = kind !== 'vest';
  // The trunk: lit from the left, a soft fold under the chest, shade down the right.
  im.rect(x0, y0, x1, y0 + 7, CL.main);
  im.rect(x0 + 1, y0, x0 + 2, y0 + 4, CL.lit);
  im.rect(x1 - 1, y0, x1, y0 + 7, CL.shade);
  im.set(x0 + 4, y0 + 3, CL.shade);
  im.set(x0 + 5, y0 + 4, CL.shade);
  im.rect(x0, y0 + 7, x1, y0 + 7, CL.shade);
  if (!side) {
    if (sleeves) {
      // A crease where each sleeve meets the body, and a cuff at the wrist.
      im.rect(x0, y0 + 2, x0, y0 + 5, CL.shade);
      for (const [i, ax] of [g.armL, g.armR].entries()) {
        const ay = ARM_TOP + p.bob + p.armDy[i as 0 | 1];
        im.rect(ax, ay, ax + 1, ay + 4, i === 0 ? CL.main : CL.shade);
        if (i === 0) im.rect(ax, ay, ax, ay + 3, CL.lit);
        else im.set(ax, ay, CL.main);
        im.rect(ax, ay + 4, ax + 1, ay + 4, i === 0 ? CL.shade : CL.main);
      }
    }
    if (p.dir === 'down') {
      if (kind === 'vest') {
        // Open at the neck, with turned lapels, over a bare chest.
        im.rect(10, y0, 13, y0 + 1, null);
        im.rect(11, y0 + 2, 12, y0 + 3, null);
        im.set(9, y0, CL.hi);
        im.set(10, y0 + 2, CL.hi);
        im.set(14, y0, CL.lit);
        im.set(13, y0 + 2, CL.lit);
        im.rect(11, y0 + 4, 11, y0 + 6, CL.shade);
      } else {
        im.rect(11, y0, 12, y0, null);
        im.set(10, y0, CL.hi);
        im.set(13, y0, CL.lit);
        if (kind === 'robe') im.rect(11, y0 + 1, 12, y0 + 7, CL.hi);
        else im.set(11, y0 + 1, CL.shade);
      }
    }
  } else if (sleeves) {
    sideArm(p, (x, y, t) => {
      if (t > 0.72) return;
      im.rect(x, y, x + 2, y, CL.lit);
      im.set(x + 2, y, CL.shade);
      im.set(x, y, t === 0 ? CL.lit : CL.main);
    });
  }
  if (kind === 'vest') im.rect(x0, y0 + 7, x1, y0 + 7, null);
  else {
    // The belt runs under the near arm in profile.
    for (let x = x0; x <= x1; x++) {
      const underArm = side && x >= 10 + p.armDx && x <= 12 + p.armDx;
      if (!underArm) im.set(x, beltY, x < x0 + 3 ? LEATHER.main : LEATHER.dark);
    }
    if (!side && p.dir === 'down') im.rect(11, beltY, 12, beltY, BUCKLE);
  }
  if (kind === 'robe') robeSkirt(im, b, p);
  return im;
}

/** The robe's long skirt: flares from the waist to just above the boots, with a trimmed hem. */
function robeSkirt(im: Img, b: BodyType, p: Pose): void {
  const g = geo(b);
  const side = p.dir === 'right';
  const x0 = side ? g.pt0 : g.t0;
  const x1 = side ? g.pt1 : g.t1;
  const top = 21 + p.bob;
  const hem = Math.max(top + 1, 26);
  for (let y = top; y <= hem; y++) {
    const f = y >= hem - 2 ? 1 : 0;
    im.rect(x0 - f, y, x1 + f, y, CL.main);
    im.rect(x0 - f, y, x0 + 1 - f, y, CL.lit);
    im.rect(x1 - 1 + f, y, x1 + f, y, CL.shade);
    if (y > top) im.set(x0 + 3, y, CL.shade);
    if (y > top + 1) im.set(x1 - 3, y, CL.shade);
  }
  im.rect(x0 - 1, hem, x1 + 1, hem, CL.lit);
  im.rect(x1, hem, x1 + 1, hem, CL.main);
  if (p.dir === 'down') im.rect(11, top, 12, hem, CL.hi);
}

type HairKind = 'short' | 'long' | 'ponytail' | 'curly' | 'bun';

/** What each baked style adds to the shared cap (`stamps.ts`), drawn with the head at rest. */
function hairExtra(kind: HairKind, dir: Pose['dir'], im: Img): void {
  const back = dir === 'up';
  if (dir === 'right') {
    if (kind === 'long') {
      im.rect(7, 8, 10, 18, CL.main);
      im.rect(7, 9, 7, 15, CL.lit);
      im.rect(10, 10, 10, 18, CL.shade);
      im.rect(8, 12, 8, 17, CL.shade);
      im.set(7, 18, null);
    } else if (kind === 'curly') {
      for (const [x, y] of CURLS_SIDE) curl(im, x, y);
    } else if (kind === 'ponytail') {
      im.rect(6, 8, 7, 14, CL.main);
      im.rect(6, 9, 6, 12, CL.lit);
      im.rect(7, 11, 7, 15, CL.shade);
      im.rect(7, 7, 8, 7, CL.hi);
    } else if (kind === 'bun') {
      im.rect(8, 3, 11, 5, CL.main);
      im.rect(8, 3, 9, 3, CL.lit);
      im.rect(11, 4, 11, 5, CL.shade);
      im.rect(9, 5, 11, 5, CL.shade);
    }
    return;
  }
  if (kind === 'long') {
    if (back) {
      im.rect(7, 12, 16, 18, CL.main);
      im.rect(8, 19, 15, 19, CL.shade);
      im.rect(15, 12, 16, 18, CL.shade);
      for (const x of [9, 12]) im.rect(x, 13, x, 18, CL.shade);
      im.rect(8, 9, 8, 15, CL.lit);
    }
    im.rect(6, 8, 7, 17, CL.main);
    im.rect(6, 9, 6, 14, CL.lit);
    im.rect(16, 8, 17, 17, CL.shade);
    im.set(17, 10, CL.main);
    im.set(17, 11, CL.main);
    im.set(7, 18, CL.shade);
    im.set(16, 18, CL.shade);
  } else if (kind === 'curly') {
    for (const [x, y] of back ? CURLS_BACK : CURLS_FRONT) curl(im, x, y);
  } else if (kind === 'ponytail') {
    if (back) {
      im.rect(10, 11, 13, 11, CL.hi);
      im.rect(10, 12, 13, 16, CL.main);
      im.rect(10, 12, 10, 14, CL.lit);
      im.rect(13, 12, 13, 16, CL.shade);
      im.rect(11, 17, 12, 18, CL.shade);
      im.rect(12, 13, 12, 15, CL.shade);
    } else {
      im.rect(17, 8, 18, 11, CL.main);
      im.rect(18, 9, 18, 12, CL.shade);
      im.set(17, 7, CL.hi);
    }
  } else if (kind === 'bun') {
    im.rect(10, 3, 13, 4, CL.main);
    im.rect(10, 3, 11, 3, CL.lit);
    im.rect(13, 3, 13, 4, CL.shade);
    im.rect(11, 5, 13, 5, CL.shade);
  }
}

/** One curl: a two by two lock, lit at its top left and dark at its bottom right. */
function curl(im: Img, x: number, y: number): void {
  im.rect(x, y, x + 1, y + 1, CL.main);
  im.set(x, y, CL.lit);
  im.set(x + 1, y + 1, CL.shade);
}
const CURLS_FRONT = [
  [8, 3],
  [11, 3],
  [14, 4],
  [6, 5],
  [9, 5],
  [12, 5],
  [15, 6],
  [6, 8],
  [16, 8],
  [8, 7],
  [13, 7],
  [6, 10],
  [16, 10],
] as const;
const CURLS_BACK = [
  ...CURLS_FRONT,
  [10, 8],
  [8, 9],
  [12, 10],
  [14, 9],
  [9, 12],
  [14, 12],
  [11, 12],
] as const;
const CURLS_SIDE = [
  [8, 3],
  [11, 3],
  [14, 4],
  [6, 5],
  [9, 5],
  [12, 5],
  [15, 6],
  [6, 8],
  [9, 8],
  [7, 10],
  [9, 11],
] as const;

function hairLayer(kind: HairKind, p: Pose): Img {
  const im = new Img(24, 32);
  const paint = (px: Stamp): void => {
    for (const [x, y, slot] of px[p.dir]) im.set(x, y, slot);
  };
  paint(CAP);
  if (kind !== 'bun') paint(CROWN);
  hairExtra(kind, p.dir, im);
  return shifted(im, 0, p.bob);
}

// Item colors are fixed palette entries: 28 to 31 metal, 44 to 47 ochre wood, 26 and 27 violet, 17 and 18 stone, 22 ember.
const METAL = { edge: 29, blade: 30, tip: 31 };
const WOOD = { shade: 44, main: 45, lit: 46 };

/** Where the hands are. Down and up views show both arms, the profile shows the near arm. */
function hands(b: BodyType, p: Pose): { main: [number, number]; off: [number, number] } {
  const g = geo(b);
  const raised = p.armDy[1] <= -2;
  if (p.dir === 'right') {
    const y = (p.stance === 'strike' ? 18 : 20) + p.bob;
    return { main: [12 + p.armDx, y], off: [g.pt0 - 2, 18 + p.bob] };
  }
  return {
    main: [g.armR, (raised ? 15 : 21) + p.bob + p.armDy[1]],
    off: [g.armL, 21 + p.bob + p.armDy[0]],
  };
}

/** A blade held in the main hand: `len` pixels long, with a metal or wooden edge. */
function bladeLayer(b: BodyType, p: Pose, len: number, wood: boolean): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const up = p.stance === 'windup' || (p.stance === 'hurt' && !side);
  // The guard, across the grip.
  if (side && p.stance === 'strike') im.rect(cx, hy - 1, cx, hy + 2, WOOD.main);
  else {
    im.rect(cx - 1, hy, cx + 1, hy, WOOD.main);
    im.set(cx - 1, hy, WOOD.lit);
  }
  const blade = (x: number, y: number, last: boolean): void =>
    im.set(x, y, wood ? (last ? WOOD.lit : WOOD.main) : last ? METAL.tip : METAL.blade);
  const edge = wood ? WOOD.shade : METAL.edge;
  if (side && p.stance === 'strike') {
    for (let i = 1; i <= len; i++) blade(cx + i, hy, i === len);
    im.rect(cx + 1, hy + 1, cx + len - 1, hy + 1, edge);
  } else if (side && p.stance === 'recover') {
    const n = Math.max(2, len - 2);
    for (let i = 1; i <= n; i++) {
      blade(cx + i, hy + i - 1, i === n);
      if (i < n) im.set(cx + i, hy + i, edge);
    }
  } else if (up) {
    for (let i = 1; i <= len; i++) blade(cx, hy - i, i === len);
    im.rect(cx + 1, hy - len + 1, cx + 1, hy - 1, edge);
  } else {
    for (let i = 1; i <= len; i++) blade(cx, hy + i, i === len);
    im.rect(cx + 1, hy + 1, cx + 1, hy + len - 1, edge);
  }
  return im;
}

function swordLayer(b: BodyType, p: Pose): Img {
  return bladeLayer(b, p, 7, false);
}

/** A short wooden dagger: half the length of the sword, in wood colors. */
function daggerLayer(b: BodyType, p: Pose): Img {
  return bladeLayer(b, p, 3, true);
}

/** A gem in a bronze claw: the head of a staff. */
function staffGem(im: Img, cx: number, y: number): void {
  im.rect(cx - 1, y - 2, cx + 1, y, 26);
  im.set(cx + 1, y, 25);
  im.set(cx + 1, y - 1, 25);
  im.set(cx - 1, y - 2, 27);
  im.set(cx, y - 2, 27);
}

/**
 * A staff, carried upright. It is lifted on the windup and leaned toward the target on the strike,
 * so a cast reads from a distance (POW-M9-18).
 */
function staffLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  if (side && p.stance === 'strike') {
    // Leaned forward. The head stops short of the frame's edge, where layers are clipped.
    const tip = Math.min(cx + 4, 20);
    for (let x = tip - 9; x < tip; x++)
      im.set(x, hy - Math.round((x - cx) * 0.7), x > cx ? WOOD.lit : WOOD.shade);
    staffGem(im, tip, hy - 3);
    return im;
  }
  const y = Math.max(12, hy + (p.stance === 'windup' ? -2 : p.stance === 'strike' ? 2 : 0));
  im.rect(cx, y - 7, cx, y + 3, WOOD.main);
  im.rect(cx, y - 3, cx, y - 1, WOOD.lit);
  im.rect(cx, y + 1, cx, y + 3, WOOD.shade);
  staffGem(im, cx, y - 8);
  im.set(cx - 1, y - 7, WOOD.lit);
  im.set(cx + 1, y - 7, WOOD.shade);
  return im;
}

/** A wand: a short stick with a bright tip, raised on the windup and pointed on the strike. */
function wandLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const tip = (x: number, y: number): void => {
    im.set(x, y, 47);
    im.set(x + 1, y, 46);
    im.set(x, y - 1, 3);
  };
  if (p.stance === 'strike' && side) {
    const end = Math.min(cx + 4, 20);
    im.rect(cx - 1, hy, end - 1, hy, WOOD.main);
    im.set(cx, hy, WOOD.lit);
    tip(end, hy);
  } else if (p.stance === 'strike' && p.dir === 'down') {
    im.rect(cx, hy, cx, hy + 3, WOOD.main);
    tip(cx, hy + 5);
  } else {
    const up = Math.min(p.stance === 'windup' ? 2 : 0, hy - 7);
    im.rect(cx, hy - 3 - up, cx, hy, WOOD.main);
    im.set(cx, hy - 2 - up, WOOD.lit);
    tip(cx, hy - 4 - up);
  }
  return im;
}

/** A spell rod: a short metal bar with a split head that holds a spark, swung like a mace. */
function rodLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const head = (x: number, y: number): void => {
    im.rect(x - 1, y - 1, x + 1, y + 1, METAL.edge);
    im.set(x - 1, y - 1, METAL.tip);
    im.set(x + 1, y - 1, METAL.blade);
    im.set(x, y, 27);
    im.set(x, y - 1, 26);
  };
  if (p.stance === 'strike' && side) {
    const end = Math.min(cx + 5, 20);
    im.rect(cx - 1, hy, end - 1, hy, METAL.blade);
    head(end, hy);
  } else if (p.stance === 'strike' && p.dir === 'down') {
    im.rect(cx, hy, cx, hy + 3, METAL.blade);
    head(cx, Math.min(hy + 5, 28));
  } else if (p.stance === 'windup' && side) {
    im.set(cx - 1, hy - 1, METAL.blade);
    im.set(cx - 2, hy - 3, METAL.blade);
    im.set(cx - 2, hy - 2, METAL.blade);
    im.set(cx - 3, hy - 4, METAL.blade);
    head(cx - 3, hy - 6);
  } else {
    im.rect(cx, hy - 4, cx, hy + 1, METAL.blade);
    im.set(cx, hy - 3, METAL.tip);
    head(cx, hy - 6);
  }
  return im;
}

/**
 * A spear: a long wooden shaft with a leaf-shaped steel head. Held low and tilted at rest, drawn
 * back along the arm in the windup, thrust out at full length on the strike, and drawn in again
 * on the recover. Pose rules follow the sword's so the figure and the haft read as one motion.
 */
function spearLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  /** Shaft pixels from (x0,y0) to (x1,y1), one pixel thick, lit and shaded in runs. */
  const shaft = (x0: number, y0: number, x1: number, y1: number): void => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n));
      const y = Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n));
      im.set(x, y, i % 4 === 1 ? WOOD.lit : i % 4 === 3 ? WOOD.shade : WOOD.main);
    }
  };
  /** Head pointing along (dx,dy), a unit step on one axis. Tip is the last pixel. */
  const head = (x: number, y: number, dx: number, dy: number): void => {
    // Ferrule band, then a three pixel blade, then the tip.
    im.set(x, y, METAL.edge);
    const px = (i: number): [number, number] => [x + dx * i, y + dy * i];
    const wide = (i: number, w: number): void => {
      const [bx, by] = px(i);
      for (let k = -w; k <= w; k++)
        im.set(
          bx + (dx === 0 ? k : 0),
          by + (dy === 0 ? k : 0),
          k === 0 ? METAL.blade : METAL.edge,
        );
    };
    wide(1, 1);
    wide(2, 1);
    const [tx, ty] = px(3);
    im.set(tx, ty, METAL.tip);
  };
  if (side) {
    if (p.stance === 'windup') {
      shaft(cx - 9, hy + 1, cx - 2, hy);
      head(cx - 1, hy, 1, 0);
    } else if (p.stance === 'strike') {
      shaft(cx - 10, hy, cx + 1, hy);
      head(cx + 2, hy, 1, 0);
    } else if (p.stance === 'recover') {
      shaft(cx - 8, hy + 1, cx, hy);
      head(cx + 1, hy, 1, 0);
    } else {
      // Carried: shaft slanting up and forward, head high over the shoulder.
      shaft(cx - 1, hy + 5, cx + 1, hy - 7);
      head(cx + 1, hy - 8, 0, -1);
    }
    return im;
  }
  const dir = p.dir === 'up' ? -1 : 1;
  if (p.stance === 'strike') {
    // Thrust along the view axis: toward the viewer going down, away going up.
    // The head stays inside the canvas margin, so it is drawn closer going down than going up.
    if (dir > 0) {
      shaft(cx, hy - 7, cx, hy + 1);
      head(cx, hy + 2, 0, 1);
    } else {
      shaft(cx, hy + 3, cx, hy - 9);
      head(cx, hy - 10, 0, -1);
    }
  } else if (p.stance === 'windup') {
    // Drawn back: the head swings behind the hand.
    shaft(cx, hy + 6 * dir, cx, hy - 5 * dir);
    head(cx, hy - 6 * dir, 0, -dir);
  } else {
    shaft(cx, hy + 4, cx, hy - 7);
    head(cx, hy - 8, 0, -1);
  }
  return im;
}

/**
 * A maul: a stout haft with a square iron head. Carried head-up over the shoulder, hauled back on
 * the windup, brought down on the strike (toward the viewer going down, along the ground in profile).
 */
function maulLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const haft = (x0: number, y0: number, x1: number, y1: number): void => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n));
      const y = Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n));
      im.set(x, y, i % 3 === 1 ? WOOD.lit : WOOD.main);
    }
  };
  /** The head: a 4 by 3 block of iron with a lit top edge. */
  const head = (x: number, y: number): void => {
    im.rect(x - 2, y - 1, x + 1, y + 1, METAL.blade);
    im.rect(x - 2, y - 1, x + 1, y - 1, METAL.tip);
    im.rect(x - 2, y + 1, x + 1, y + 1, METAL.edge);
  };
  if (side) {
    if (p.stance === 'windup') {
      haft(cx, hy, cx - 4, hy - 8);
      head(cx - 4, hy - 10);
    } else if (p.stance === 'strike') {
      haft(cx - 2, hy, cx + 5, hy);
      head(cx + 7, hy);
    } else if (p.stance === 'recover') {
      haft(cx, hy, cx + 3, hy + 4);
      head(cx + 4, hy + 6);
    } else {
      haft(cx, hy + 3, cx + 1, hy - 7);
      head(cx + 1, hy - 9);
    }
    return im;
  }
  if (p.stance === 'strike') {
    haft(cx, hy - 6, cx, hy + 2);
    head(cx, hy + 4);
  } else if (p.stance === 'windup') {
    haft(cx, hy + 2, cx, hy - 8);
    head(cx, hy - 10);
  } else {
    haft(cx, hy + 3, cx, hy - 7);
    head(cx, hy - 9);
  }
  return im;
}

/**
 * A short bow: a wooden arc with a pale string. At rest it hangs at the side. On the windup the
 * archer draws (string pulled to the cheek), on the strike it is held out, loosed.
 */
function bowLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const drawn = p.stance === 'windup';
  const out = p.stance === 'strike';
  if (side) {
    const x = out ? cx + 5 : cx + 3;
    im.rect(x, hy - 5, x, hy + 5, WOOD.main);
    im.set(x - 1, hy - 5, WOOD.lit);
    im.set(x - 1, hy + 5, WOOD.shade);
    im.set(x + 1, hy - 4, WOOD.main);
    im.set(x + 1, hy + 4, WOOD.main);
    // String, pulled back toward the cheek when drawn.
    const sx = drawn ? x - 5 : x - 1;
    im.rect(sx, hy, sx, hy, 3);
    for (let i = 1; i <= 4; i++) {
      im.set(Math.round(x - (x - sx) * (1 - i / 5)), hy - 5 + Math.round(i * 1), 2);
      im.set(Math.round(x - (x - sx) * (1 - i / 5)), hy + 5 - Math.round(i * 1), 2);
    }
    return im;
  }
  // Facing the viewer or away: the bow stands upright beside the hand.
  const x = out ? cx + 1 : cx + 2;
  im.rect(x, hy - 7, x, hy + 3, WOOD.main);
  im.rect(x + 1, hy - 6, x + 1, hy - 5, WOOD.lit);
  im.rect(x + 1, hy + 1, x + 1, hy + 2, WOOD.shade);
  im.rect(x - 1, hy - 7, x - 1, hy + 3, 2);
  return im;
}

/** Wraps: the fist itself, recolored red so bare hands read as bound. Two pixels a hand, no extra shape. */
function wrapsLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).main;
  const side = p.dir === 'right';
  const cx = side ? hx + 1 : hx + 2;
  const reach = p.stance === 'strike' ? 3 : 0;
  im.rect(cx - 1 + reach, hy, cx + reach, hy + 1, 21);
  im.set(cx - 1 + reach, hy + 1, 20);
  im.set(cx + reach, hy + 1, 20);
  if (!side) {
    // The other hand, on the off arm.
    const [ox, oy] = hands(b, p).off;
    im.rect(ox - 1, oy, ox, oy + 1, 21);
    im.rect(ox - 1, oy + 1, ox, oy + 1, 20);
  }
  return im;
}

function shieldLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).off;
  if (p.dir === 'right') {
    // Strapped to the far arm: only the rim shows behind the torso.
    im.rect(hx, hy - 3, hx + 1, hy + 3, METAL.blade);
    im.rect(hx + 1, hy - 2, hx + 1, hy + 4, METAL.edge);
    im.rect(hx, hy - 3, hx, hy - 1, METAL.tip);
  } else {
    // A heater shield: a steel rim, a blue field and a gold boss.
    im.rect(hx - 3, hy - 5, hx, hy - 1, METAL.edge);
    im.rect(hx - 3, hy - 5, hx, hy - 5, METAL.blade);
    im.rect(hx - 3, hy - 5, hx - 3, hy - 1, METAL.blade);
    im.set(hx - 3, hy - 5, METAL.tip);
    im.rect(hx - 2, hy - 4, hx - 1, hy - 1, 13);
    im.set(hx - 2, hy - 4, 14);
    im.rect(hx - 2, hy - 3, hx - 1, hy - 3, 46);
    im.set(hx - 1, hy - 3, 45);
    im.rect(hx - 2, hy, hx - 1, hy, METAL.edge);
  }
  return im;
}

/**
 * The off-hand support pieces (POW-M9-22). Seen from the side the off arm is behind the body, so
 * only what sticks out behind the back shows, as it does for a shield.
 */
/** An orb: it hangs a little over the open palm, with a glint and two motes. */
function orbLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).off;
  const side = p.dir === 'right';
  const x = side ? hx : hx - 1;
  const y = hy - (side ? 0 : 3) - (p.stance === 'windup' ? 1 : 0);
  im.rect(x - 1, y - 1, x + 1, y + 1, 14);
  im.set(x - 1, y - 1, 3);
  im.set(x, y - 1, 15);
  im.set(x + 1, y + 1, 13);
  im.set(x, y - 3, 15);
  if (!side) im.set(x - 2, y + 1, 15);
  return im;
}

/** A tome: open toward its reader from the front, its cover to whoever stands behind. */
function tomeLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).off;
  if (p.dir === 'right') {
    im.rect(hx - 1, hy - 1, hx + 1, hy + 2, 21);
    im.rect(hx - 1, hy - 1, hx - 1, hy + 2, 3);
    im.set(hx, hy, 46);
    return im;
  }
  im.rect(hx - 3, hy - 3, hx, hy + 1, 21);
  im.rect(hx - 3, hy - 3, hx, hy - 3, 22);
  if (p.dir === 'down') im.rect(hx - 2, hy - 1, hx - 1, hy - 1, 46);
  else im.rect(hx - 2, hy - 2, hx - 1, hy, 3);
  im.rect(hx - 3, hy + 1, hx, hy + 1, 20);
  im.rect(hx, hy - 2, hx, hy, 3);
  return im;
}

/** A sideblade: held low and pointing down, its guards spread. */
function sidebladeLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).off;
  const x = hx - 1;
  im.rect(x - 1, hy, x + 1, hy, 46);
  im.rect(x, hy + 1, x, hy + 5, METAL.blade);
  im.set(x, hy + 5, METAL.tip);
  if (p.dir !== 'right') im.rect(x - 1, hy + 1, x - 1, hy + 4, METAL.edge);
  im.set(x, hy - 1, WOOD.main);
  return im;
}

/** A quiver: on the back, so its fletchings show over the shoulder from the front. */
function quiverLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const g = geo(b);
  const y = ARM_TOP + p.bob;
  const shafts = (x: number, top: number): void => {
    im.set(x, top, 23);
    im.set(x + 1, top - 1, 3);
    im.set(x + 2, top, 23);
    im.set(x + 1, top, WOOD.lit);
  };
  if (p.dir === 'down') {
    im.rect(g.t0 - 1, y - 1, g.t0 + 1, y, WOOD.shade);
    shafts(g.t0 - 1, y - 2);
    // The strap over the chest.
    for (let i = 0; i < 5; i++) im.set(g.t0 + 2 + i, y + 1 + i, WOOD.shade);
  } else if (p.dir === 'up') {
    for (let i = 0; i < 7; i++)
      im.rect(g.t0 + 2 + (i >> 1), y + i, g.t0 + 4 + (i >> 1), y + i, WOOD.main);
    im.rect(g.t0 + 2, y, g.t0 + 4, y, WOOD.shade);
    shafts(g.t0 + 2, y - 1);
  } else {
    for (let i = 0; i < 6; i++)
      im.rect(g.pt0 - 3 + (i >> 2), y + i, g.pt0 - 1, y + i, i === 0 ? WOOD.shade : WOOD.main);
    shafts(g.pt0 - 4, y - 1);
  }
  return im;
}

/** A bracer: plates from the wrist up the forearm. */
function bracerLayer(b: BodyType, p: Pose): Img {
  const im = new Img(24, 32);
  const [hx, hy] = hands(b, p).off;
  if (p.dir === 'right') {
    im.rect(hx, hy - 2, hx + 1, hy, METAL.blade);
    im.rect(hx, hy - 2, hx, hy - 2, METAL.tip);
    return im;
  }
  im.rect(hx - 1, hy - 4, hx, hy - 1, METAL.blade);
  im.rect(hx - 1, hy - 4, hx, hy - 4, METAL.tip);
  im.rect(hx - 1, hy - 2, hx, hy - 2, METAL.edge);
  im.set(hx - 2, hy - 4, METAL.tip);
  im.set(hx - 2, hy - 3, METAL.blade);
  return im;
}

function shifted(src: Img, dx: number, dy: number): Img {
  if (dx === 0 && dy === 0) return src;
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) out.set(x + dx, y + dy, src.get(x, y));
  return out;
}

/**
 * Keeps held items inside the margin the composed outline needs (2 px from every canvas edge),
 * so a long blade at full reach is cut short instead of running off the frame.
 */
function clipped(src: Img): Img {
  const out = new Img(src.w, src.h);
  for (let y = 2; y < src.h - 2; y++)
    for (let x = 2; x < src.w - 2; x++) out.set(x, y, src.get(x, y));
  return out;
}

function frames(draw: (p: Pose) => Img, clip: boolean): Record<string, Img> {
  const out: Record<string, Img> = {};
  for (const { name, pose } of POSES) {
    const img = shifted(draw(pose), pose.shiftX, pose.shiftY);
    out[name] = clip ? clipped(img) : img;
  }
  return out;
}

function layer(id: string, draw: (p: Pose) => Img, clip = false): SpriteDef {
  return toSprite(id, 'core', DOLL_ORIGIN, frames(draw, clip), DOLL_ANIMS);
}

/** Every doll layer sprite. */
export function dollLayers(): SpriteDef[] {
  const out: SpriteDef[] = [];
  for (const b of ['a', 'b'] as const) {
    out.push(layer(`doll.body_${b}`, (p) => bodyLayer(b, p)));
    for (const k of ['trousers', 'skirt'] as const)
      out.push(layer(`doll.bottom_${k}_${b}`, (p) => bottomLayer(k, b, p)));
    for (const k of ['tunic', 'vest', 'robe'] as const)
      out.push(layer(`doll.top_${k}_${b}`, (p) => topLayer(k, b, p)));
    out.push(layer(`doll.main_sword_${b}`, (p) => swordLayer(b, p), true));
    out.push(layer(`doll.main_dagger_${b}`, (p) => daggerLayer(b, p), true));
    out.push(layer(`doll.main_staff_${b}`, (p) => staffLayer(b, p), true));
    out.push(layer(`doll.main_spear_${b}`, (p) => spearLayer(b, p), true));
    out.push(layer(`doll.main_maul_${b}`, (p) => maulLayer(b, p), true));
    out.push(layer(`doll.main_bow_${b}`, (p) => bowLayer(b, p), true));
    out.push(layer(`doll.main_wraps_${b}`, (p) => wrapsLayer(b, p), true));
    out.push(layer(`doll.main_wand_${b}`, (p) => wandLayer(b, p), true));
    out.push(layer(`doll.main_rod_${b}`, (p) => rodLayer(b, p), true));
    out.push(layer(`doll.off_shield_${b}`, (p) => shieldLayer(b, p), true));
    out.push(layer(`doll.off_orb_${b}`, (p) => orbLayer(b, p), true));
    out.push(layer(`doll.off_tome_${b}`, (p) => tomeLayer(b, p), true));
    out.push(layer(`doll.off_sideblade_${b}`, (p) => sidebladeLayer(b, p), true));
    out.push(layer(`doll.off_quiver_${b}`, (p) => quiverLayer(b, p), true));
    out.push(layer(`doll.off_bracer_${b}`, (p) => bracerLayer(b, p), true));
  }
  for (const k of ['short', 'long', 'ponytail', 'curly', 'bun'] as const)
    out.push(layer(`doll.hair_${k}`, (p) => hairLayer(k, p)));
  return out;
}
