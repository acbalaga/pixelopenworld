import type { SpriteDef } from '../types';
import { figureMaker } from './creatureShapes';
import { regionSprite } from './creatures';
import { Img, layCourses, outlined, rng, speckle, toSprite, type Tones4 } from './img';
import { GOLD, METAL, STONE, VIOLET, WATER, WOOD } from './tones';

/**
 * What the player builds on their own land (POW-M12-35), a picture to each tier: thatch and plank, then
 * shingle, then stone and iron. In an atlas that comes in behind the first land's, because nobody has
 * land of their own on a first visit. Light from the top left.
 */
const GROUP = 'region-2' as const;
const THATCH: Tones4 = [44, 45, 46, 47];
const TILE_RED: Tones4 = [20, 21, 22, 23];
const SLATE: Tones4 = [28, 16, 17, 29];
const TIERS = ['tier_1', 'tier_2', 'tier_3'] as const;
const ROOFS: readonly Tones4[] = [THATCH, TILE_RED, SLATE];

/** One picture for each tier. `line` outlines it, for what stands up off the ground. */
const tiers = (
  id: string,
  at: readonly [number, number],
  draw: (tier: number) => Img,
  line = true,
): SpriteDef =>
  toSprite(
    id,
    GROUP,
    at,
    Object.fromEntries(
      TIERS.map((t, i) => [t, line ? outlined(draw(i + 1)) : draw(i + 1)] as const),
    ),
  );

/** A wall of planks, with a course of stone at its foot from tier 2, or of stone at tier 3. */
function wall(im: Img, x0: number, y0: number, x1: number, y1: number, tier: number): void {
  if (tier === 3) {
    const t = new Img(x1 - x0 + 1, y1 - y0 + 1);
    layCourses(t, rng(77), STONE, [5, 5, 5, 5, 5, 5].slice(0, Math.ceil(t.h / 5)));
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) im.set(x0 + x, y0 + y, t.get(x, y));
  } else {
    im.rect(x0, y0, x1, y1, WOOD[2]);
    for (let x = x0 + 3; x < x1; x += 4) im.rect(x, y0, x, y1, WOOD[1]);
    im.rect(x0, y0, x0, y1, WOOD[3]);
    if (tier === 2) {
      im.rect(x0, y1 - 3, x1, y1, STONE[1]);
      for (let x = x0 + 1; x < x1; x += 5)
        im.rect(x, y1 - 3, Math.min(x + 3, x1 - 1), y1 - 2, STONE[2]);
    }
  }
  for (const x of [x0, x1]) im.rect(x, y0, x, y1, x === x0 ? WOOD[1] : WOOD[0]);
  // The shade of the eaves.
  im.rect(x0, y0, x1, y0, 0);
  im.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 1, tier === 3 ? STONE[0] : WOOD[0]);
}

/** A roof seen from the front: courses from ridge to eaves, the ends drawn in a little at the top. */
function roof(im: Img, x0: number, y0: number, x1: number, y1: number, t: Tones4): void {
  for (let y = y0; y <= y1; y++) {
    const pull = Math.round(((y1 - y) / (y1 - y0)) * 3);
    const row = (y - y0) % 4;
    for (let x = x0 + pull; x <= x1 - pull; x++) {
      const lap = (x + Math.floor((y - y0) / 4) * 3) % 6;
      im.set(x, y, row === 3 ? t[0] : lap === 0 ? t[0] : row === 0 ? t[2] : t[1]);
    }
  }
  im.rect(x0 + 3, y0, x1 - 3, y0, t[3]);
  im.rect(x0, y1, x1, y1, t[0]);
}

/** A door of two leaves, `open` showing the dark inside. */
function doors(im: Img, x0: number, y0: number, x1: number, y1: number, iron: boolean): void {
  im.rect(x0 - 1, y0 - 1, x1 + 1, y1, WOOD[0]);
  im.rect(x0, y0, x1, y1, WOOD[1]);
  im.rect(x0, y0, x0, y1, WOOD[2]);
  const mid = (x0 + x1 + 1) >> 1;
  im.rect(mid, y0, mid, y1, WOOD[0]);
  for (const y of [y0 + 2, y1 - 3]) im.rect(x0, y, x1, y, iron ? METAL[2] : WOOD[3]);
  im.set(mid - 2, (y0 + y1) >> 1, GOLD[2]);
  im.set(mid + 1, (y0 + y1) >> 1, GOLD[2]);
}

/** The storehouse: two tiles of shed with a wide door, and what would not fit standing outside. */
function storehouse(tier: number): Img {
  const im = new Img(36, 44);
  wall(im, 4, 20, 31, 41, tier);
  roof(im, 2, 4, 33, 21, ROOFS[tier - 1]!);
  doors(im, 13, 28, 22, 41, tier > 1);
  // A hatch under the ridge, with its beam and hook from tier 2.
  im.rect(15, 11, 20, 16, WOOD[0]);
  im.rect(16, 12, 19, 16, tier === 3 ? GOLD[2] : 0);
  if (tier > 1) {
    im.rect(17, 7, 18, 10, WOOD[2]);
    im.rect(18, 9, 18, 13, METAL[2]);
  }
  // Barrel and sacks.
  im.rect(5, 34, 10, 41, WOOD[1]);
  im.rect(6, 34, 7, 41, WOOD[2]);
  im.rect(5, 36, 10, 36, METAL[1]);
  im.rect(5, 39, 10, 39, METAL[1]);
  if (tier > 1) {
    im.rect(25, 36, 30, 41, 2);
    im.rect(25, 36, 27, 38, 3);
    im.rect(26, 35, 28, 35, THATCH[1]);
  }
  return im;
}

/** The stable: two stalls side by side under one roof, hay inside, a trough by the post. */
function stable(tier: number): Img {
  const im = new Img(68, 54);
  wall(im, 4, 25, 63, 51, tier);
  roof(im, 1, 5, 66, 26, ROOFS[tier - 1]!);
  for (const x of [8, 37]) {
    im.rect(x - 1, 30, x + 23, 51, WOOD[0]);
    im.rect(x, 31, x + 22, 51, 32);
    // Hay heaped at the back, in the dark of the stall.
    im.rect(x + 3, 42, x + 19, 51, THATCH[0]);
    for (let i = 0; i < 9; i++) im.rect(x + 3 + i * 2, 41 + (i % 3), x + 4 + i * 2, 44, THATCH[1]);
    // The half door.
    im.rect(x, 43, x + 22, 51, WOOD[1]);
    im.rect(x, 43, x + 22, 43, WOOD[3]);
    for (let k = x + 4; k < x + 22; k += 5) im.rect(k, 44, k, 51, WOOD[0]);
    if (tier > 1) im.rect(x, 47, x + 22, 47, METAL[1]);
    if (tier === 3) im.rect(x + 10, 46, x + 12, 48, GOLD[2]);
  }
  // A horseshoe over the post between, and lamps at tier 3.
  im.rect(32, 31, 35, 31, METAL[2]);
  im.rect(32, 32, 32, 35, METAL[2]);
  im.rect(35, 32, 35, 35, METAL[1]);
  if (tier === 3)
    for (const x of [5, 61]) {
      im.rect(x, 30, x + 1, 34, GOLD[3]);
      im.rect(x, 29, x + 1, 29, METAL[0]);
    }
  return im;
}

/** A length of rail along the pen: rope between stakes, boards, then iron on stone. */
function rail(tier: number): Img {
  const im = new Img(18, 14);
  if (tier === 1) {
    for (let x = 1; x < 17; x++) {
      const dip = Math.round(Math.sin(((x - 1) / 15) * Math.PI) * 2);
      im.set(x, 4 + dip, THATCH[2]);
      im.set(x, 5 + dip, THATCH[0]);
    }
  } else if (tier === 2) {
    for (const y of [3, 8]) {
      im.rect(1, y, 16, y, WOOD[3]);
      im.rect(1, y + 1, 16, y + 2, WOOD[2]);
    }
  } else {
    im.rect(1, 9, 16, 12, STONE[1]);
    im.rect(1, 9, 16, 9, STONE[3]);
    for (const x of [5, 11]) im.rect(x, 10, x, 12, STONE[0]);
    im.rect(1, 2, 16, 2, METAL[2]);
    im.rect(1, 3, 16, 3, METAL[0]);
    for (const x of [4, 8, 12]) im.rect(x, 4, x, 8, METAL[1]);
  }
  return im;
}

/** The post between two lengths of rail. */
function post(tier: number): Img {
  const im = new Img(8, 18);
  if (tier === 3) {
    im.rect(1, 4, 6, 16, STONE[2]);
    im.rect(1, 4, 1, 16, STONE[3]);
    im.rect(6, 4, 6, 16, STONE[1]);
    im.rect(1, 9, 6, 9, STONE[1]);
    im.rect(1, 2, 6, 3, STONE[3]);
  } else {
    im.rect(2, 3, 5, 16, WOOD[1]);
    im.rect(2, 3, 3, 16, WOOD[2]);
    im.rect(2, 2, 5, 3, WOOD[3]);
    if (tier === 2) im.rect(2, 1, 5, 1, METAL[2]);
  }
  return im;
}

/** A rail seen along its length, down the side of the pen. */
function sideRail(tier: number): Img {
  const im = new Img(6, 18);
  if (tier === 1) {
    im.rect(2, 1, 2, 16, THATCH[2]);
    im.rect(3, 1, 3, 16, THATCH[0]);
  } else if (tier === 2) {
    im.rect(1, 1, 1, 16, WOOD[3]);
    im.rect(2, 1, 3, 16, WOOD[2]);
    im.rect(4, 1, 4, 16, WOOD[1]);
  } else {
    im.rect(1, 1, 4, 16, STONE[1]);
    im.rect(1, 1, 1, 16, STONE[3]);
    im.rect(2, 1, 3, 16, METAL[1]);
    im.rect(2, 1, 2, 16, METAL[2]);
  }
  return im;
}

/** The edge of a plot: stakes and string, boards set on edge, then dressed stone with iron corners. */
function bed(tier: number): Img {
  const im = new Img(32, 48);
  const edge = (w: number, lit: number, dark: number): void => {
    im.rect(0, 0, 31, w - 1, lit);
    im.rect(0, 0, w - 1, 47, lit);
    im.rect(0, 48 - w, 31, 47, dark);
    im.rect(32 - w, 0, 31, 47, dark);
  };
  if (tier === 1) {
    for (let x = 1; x < 31; x += 2) for (const y of [0, 47]) im.set(x, y, THATCH[1]);
    for (let y = 1; y < 47; y += 2) for (const x of [0, 31]) im.set(x, y, THATCH[1]);
  } else if (tier === 2) edge(2, WOOD[2], WOOD[1]);
  else {
    edge(3, STONE[3], STONE[1]);
    for (let x = 5; x < 32; x += 7) for (const y of [0, 45]) im.rect(x, y, x, y + 2, STONE[0]);
    for (let y = 5; y < 48; y += 7) for (const x of [0, 29]) im.rect(x, y, x + 2, y, STONE[0]);
  }
  const c = tier === 3 ? METAL : WOOD;
  for (const x of [0, 29])
    for (const y of [0, 45]) {
      im.rect(x, y, x + 2, y + 2, c[1]);
      im.rect(x, y, x + 1, y + 1, c[3]);
    }
  return im;
}

/** The workshop's floor: boards, boards bound in iron, then flagstones with a brass line. */
function floor(tier: number): Img {
  const im = new Img(32, 32);
  if (tier === 3) {
    layCourses(im, rng(91), [STONE[0], STONE[1], STONE[2], STONE[3]], [8, 8, 8, 8]);
    im.rect(3, 3, 28, 3, GOLD[1]);
    im.rect(3, 28, 28, 28, GOLD[1]);
    im.rect(3, 3, 3, 28, GOLD[1]);
    im.rect(28, 3, 28, 28, GOLD[1]);
  } else {
    im.rect(0, 0, 31, 31, WOOD[1]);
    speckle(im, rng(90), WOOD[2], 0.25);
    for (let y = 0; y < 32; y += 6) {
      im.rect(0, y, 31, y, WOOD[2]);
      im.rect(0, y + 5, 31, y + 5, WOOD[0]);
      const joint = (y * 7) % 23;
      im.rect(joint + 4, y, joint + 4, y + 5, WOOD[0]);
    }
  }
  const rim = tier === 1 ? WOOD[0] : tier === 2 ? METAL[1] : STONE[3];
  im.rect(0, 0, 31, 0, rim);
  im.rect(0, 0, 0, 31, rim);
  im.rect(0, 31, 31, 31, tier === 3 ? STONE[0] : WOOD[0]);
  im.rect(31, 0, 31, 31, tier === 3 ? STONE[0] : WOOD[0]);
  if (tier === 2)
    for (const x of [1, 28]) for (const y of [1, 28]) im.rect(x, y, x + 2, y + 2, METAL[2]);
  return im;
}

/** The ground a Waystone stands on: a ring of stones, a paved round, then one cut with light. */
function plinth(tier: number): Img {
  const im = new Img(44, 28);
  const ring = (rx: number, ry: number, c: (a: number) => number | null): void => {
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const dx = (x + 0.5 - 22) / rx;
        const dy = (y + 0.5 - 14) / ry;
        if (dx * dx + dy * dy <= 1) im.set(x, y, c(Math.atan2(dy, dx)));
      }
  };
  const slab = (n: number, lit: number, mid: number, gap: number) => (a: number) => {
    const at = ((a + Math.PI) / (2 * Math.PI)) * n;
    return at % 1 < 0.12 ? gap : a < 0 ? lit : mid;
  };
  if (tier === 1) {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const x = Math.round(22 + Math.cos(a) * 16);
      const y = Math.round(14 + Math.sin(a) * 9);
      im.rect(x - 2, y - 1, x + 1, y + 1, STONE[1]);
      im.rect(x - 2, y - 1, x, y - 1, STONE[3]);
    }
    return im;
  }
  ring(21, 13, slab(14, STONE[2], STONE[1], STONE[0]));
  ring(15, 9, () => STONE[0]);
  ring(14, 8, slab(9, STONE[3], STONE[2], STONE[1]));
  if (tier === 3) {
    ring(10, 5.6, () => VIOLET[1]);
    ring(9, 4.8, () => WATER[2]);
    ring(8, 4, () => STONE[2]);
    for (const [x, y] of [
      [4, 13],
      [38, 13],
      [21, 2],
      [21, 24],
    ] as const)
      im.rect(x, y, x + 1, y + 1, WATER[3]);
  }
  return im;
}

/** A claim's crate: what its workers use and fill, with the player's mark on a stake beside it. */
function claimCrate(): SpriteDef {
  const im = new Img(26, 30);
  im.rect(3, 17, 16, 27, WOOD[1]);
  im.rect(3, 17, 16, 18, WOOD[3]);
  im.rect(4, 19, 15, 26, WOOD[2]);
  for (const x of [3, 9, 16]) im.rect(x, 17, x, 27, WOOD[0]);
  im.rect(4, 22, 15, 22, WOOD[1]);
  im.rect(8, 20, 10, 22, METAL[2]);
  im.rect(20, 4, 21, 27, WOOD[1]);
  im.rect(20, 4, 20, 27, WOOD[3]);
  im.rect(10, 5, 19, 11, WATER[1]);
  im.rect(10, 5, 19, 6, WATER[2]);
  im.rect(10, 8, 10, 9, null);
  im.rect(14, 7, 16, 9, GOLD[3]);
  return toSprite('prop.claim_crate', GROUP, [10, 28], { base: outlined(im) });
}

export function homesteadSprites(): SpriteDef[] {
  return [
    tiers('prop.home_store', [18, 42], storehouse),
    tiers('prop.home_stable', [34, 52], stable),
    tiers('prop.home_rail', [9, 13], rail),
    tiers('prop.home_post', [4, 17], post),
    tiers('prop.home_side', [3, 17], sideRail),
    tiers('prop.home_bed', [0, 0], bed, false),
    tiers('prop.home_floor', [0, 0], floor, false),
    tiers('prop.home_plinth', [22, 14], plinth, false),
    claimCrate(),
    // A golem of the player's own making: iron plate and a lit core.
    regionSprite(
      figureMaker('char.golem', { figure: 'rubblet', body: METAL, accent: GOLD, size: 24 }),
      GROUP,
    ),
  ];
}
