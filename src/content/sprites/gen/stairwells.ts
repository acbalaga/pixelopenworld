import type { AtlasGroup, SpriteDef } from '../types';
import { blade, line } from './draw';
import { Img, outlined, rng, type Tones4, toSprite } from './img';
import { BARK, LEAF, METAL, STONE, WATER } from './tones';

/*
 * Every stair that goes down through the ground or up out of it (POW-M12-37). A stairwell is cut into what it
 * lies in: its lip and its first step are the paving, sand or boards round it, and the steps lose the light as
 * they go down. Nothing stands up round it and it throws no shadow. The foot of a stair stands up, and can be
 * read as a stair from across a room.
 */
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const STRAW: Tones4 = [44, 45, 46, 47];

const W = 24;
const H = 22;
/** The tile the stair is on: the pixels that are stepped on. */
const X0 = 3;
const X1 = 20;
const Y0 = 2;
const Y1 = 18;

interface Cut {
  /** The tops of the steps, the near one first. They end in the dark. */
  steps: readonly [number, number, number, number];
  /** The pale worn edge of each step, where feet go. */
  worn: readonly [number, number, number, number];
  /** The cut edge: the far side in the light, and the near dark of it. */
  lip: readonly [number, number];
  /** Ground that has no edge of its own: the cut wanders by a pixel. */
  soft?: true;
  seed: number;
  /** What has grown, blown or been built over the edge. */
  over?: (im: Img, r: () => number) => void;
}

/** How tall each step looks, near to far, as it gets lower. */
const TREADS = [4, 4, 3, 3] as const;

function cut(c: Cut): Img {
  const im = new Img(W, H);
  const r = rng(c.seed);
  const wander = (): number => (c.soft && r() < 0.45 ? 1 : 0);
  for (let y = Y0; y <= Y1; y++) {
    const corner = y === Y0 ? 1 : 0;
    im.rect(X0 + corner + wander(), y, X1 - corner - wander(), y, DARK);
  }
  let y = Y1;
  TREADS.forEach((h, k) => {
    // The lower a step is, the more of the walls beside it shows.
    for (let j = 0; j < h; j++)
      for (let x = X0 + k; x <= X1 - k; x++) {
        if (im.get(x, y - j) === null) continue;
        // Its far edge drops away, and the left of it is in the shade of the wall.
        const shade = j === h - 1 || (k > 0 && x === X0 + k);
        im.set(x, y - j, shade ? (k < 2 ? (c.steps[k + 2] ?? DARK) : DARK) : c.steps[k]!);
      }
    for (let x = X0 + k + 1; x <= X1 - k - 1; x++)
      if (r() < 0.93 - k * 0.04) im.set(x, y, c.worn[k]!);
    y -= h;
  });
  // The wall on the right catches what light there is.
  for (let j = Y0 + 3; j <= Y1 - 4; j++) im.set(X1, j, c.lip[1]);
  for (let x = X0 + 1; x <= X1 - 1; x++) im.set(x, Y0 - 1, c.lip[r() < 0.2 ? 1 : 0]);
  for (let j = Y0; j <= Y1 - 2; j++) {
    im.set(X0 - 1, j, c.lip[1]);
    im.set(X1 + 1, j, c.lip[r() < 0.3 ? 1 : 0]);
  }
  c.over?.(im, r);
  return im;
}

const well = (id: string, group: AtlasGroup, c: Cut): SpriteDef =>
  toSprite(`prop.${id}`, group, [W / 2, Y1 + 1], { base: cut(c) });

/** Grass leaning in over the edge, all round but where feet go. */
const tufts = (im: Img, r: () => number): void => {
  for (const x of [3, 5, 6, 9, 13, 14, 17, 19, 20])
    blade(im, x, Y0 - 1 - Math.round(r()), Y0 + 1 + Math.floor(r() * 2), LEAF[r() < 0.4 ? 2 : 1]);
  for (const s of [0, 1])
    for (const y of [5, 8, 11, 15, 18]) {
      const x = s ? X1 : X0;
      const d = s ? -1 : 1;
      im.rect(Math.min(x, x + d), y, Math.max(x, x + d), y, LEAF[1]);
      im.set(x + d, y - 1, LEAF[r() < 0.5 ? 2 : 1]);
      im.set(x - d, y + 1, LEAF[0]);
    }
};

/** Loose stuff that has slid down the left side of the steps and along the far edge. */
const drift =
  (t: readonly [number, number]) =>
  (im: Img, r: () => number): void => {
    for (let y = Y0; y <= Y1; y++) {
      const reach = Math.round((y - Y0) * 0.24 + r() * 1.4);
      im.rect(X0 - 1, y, X0 - 1 + reach, y, t[0]);
      im.set(X0 + reach, y, t[1]);
    }
    for (let x = X0; x <= X1; x++) {
      const hang = r() < 0.5 ? 1 : 0;
      im.rect(x, Y0 - 1, x, Y0 - 1 + hang, t[0]);
      if (r() < 0.3) im.set(x, Y0 + hang, t[1]);
    }
    im.rect(X1 - 3, Y1, X1, Y1, t[0]);
    im.rect(X1 - 1, Y1 - 1, X1, Y1 - 1, t[0]);
  };

/** A low frame of boards round the hole, as thick as one plank. */
const coaming =
  (t: Tones4) =>
  (im: Img): void => {
    im.rect(X0 - 1, Y0 - 1, X1 + 1, Y0 - 1, t[2]);
    im.rect(X0 - 1, Y0, X0 - 1, Y1, t[1]);
    im.rect(X1 + 1, Y0, X1 + 1, Y1, t[1]);
    for (const x of [X0 - 1, X1 + 1]) im.set(x, Y0 - 1, t[3]);
  };

const COBBLE: Cut = { steps: [18, 17, 17, 16], worn: [19, 18, 18, 17], lip: [18, 17], seed: 11 };
const DIRT: Cut = {
  steps: [5, 33, 33, 32],
  worn: [6, 34, 5, 33],
  lip: [6, 4],
  soft: true,
  seed: 23,
};
const SLATE: Cut = { steps: [17, 17, 17, 16], worn: [18, 18, 29, 17], lip: [18, 16], seed: 31 };
/** The Crown's stairs are of its own pale stone, cut into the old cobbles. */
const CROWN_CUT: Cut = { steps: [18, 17, 17, 28], worn: [19, 2, 18, 17], lip: [18, 28], seed: 83 };
const BRASS = (im: Img): void => {
  for (const x of [X0 - 1, X1 + 1]) {
    im.rect(x, Y0 - 1, x, Y1, STRAW[0]);
    for (const y of [Y0 - 1, Y0 + 7, Y1]) im.set(x, y, STRAW[2]);
  }
};

/** The ways in that are plain steps down (`dungeons/looks`). */
export const stepWays = (): SpriteDef[] => [
  well('way_steps', 'dungeon', COBBLE),
  well('way_steps_dirt', 'dungeon', DIRT),
  well('way_steps_slate', 'dungeon', { ...SLATE, seed: 37 }),
  // Brick steps with a brass rail.
  well('way_vault', 'dungeon', { ...COBBLE, seed: 41, over: BRASS }),
];

/** The eight lands' stairs to the Undercroft, the inn's, and the one that is at home anywhere. */
export const landStairs = (): SpriteDef[] => [
  well('uc_stair_down', 'dungeon', { ...SLATE, seed: 43 }),
  well('uc_stair_dawnmeadow', 'dungeon', { ...COBBLE, seed: 47 }),
  well('uc_stair_inn', 'dungeon', {
    ...{ steps: [34, 34, 33, 32], worn: [35, 35, 34, 33], lip: [35, 32], seed: 53 },
    over: coaming(BARK),
  }),
  well('uc_stair_whisperwood', 'dungeon', {
    ...{ steps: [5, 33, 33, 32], worn: [6, 34, 5, 33], lip: [9, 8], soft: true, seed: 59 },
    over: (im, r) => {
      tufts(im, r);
      // A root across the far corner.
      line(im, X0 - 1, Y0 + 5, X0 + 5, Y0, BARK[1]);
      line(im, X0 - 1, Y0 + 4, X0 + 4, Y0 - 1, BARK[2]);
    },
  }),
  well('uc_stair_saltreach', 'dungeon', {
    ...{ steps: [35, 34, 34, 33], worn: [7, 35, 35, 34], lip: [47, 46], soft: true, seed: 61 },
    over: drift([47, 46]),
  }),
  well('uc_stair_ironvale', 'dungeon', { ...SLATE, seed: 67 }),
  well('uc_stair_sunken_mire', 'dungeon', {
    ...SLATE,
    seed: 71,
    over: (im) => {
      for (const [x, y] of [
        [4, 2],
        [5, 2],
        [6, 3],
        [20, 9],
        [20, 10],
        [19, 11],
        [3, 14],
        [4, 15],
      ] as const)
        im.set(x, y, LEAF[x % 2 ? 1 : 0]);
    },
  }),
  well('uc_stair_frostspine', 'dungeon', {
    ...SLATE,
    seed: 73,
    over: (im) => {
      im.rect(5, 2, 10, 2, METAL[3]);
      im.rect(6, 3, 8, 3, WATER[3]);
      im.rect(4, 17, 7, 18, METAL[3]);
      im.rect(4, 16, 5, 16, WATER[3]);
      im.rect(18, 15, 19, 15, METAL[3]);
    },
  }),
  well('uc_stair_glass_desert', 'dungeon', {
    ...{ steps: [2, 34, 34, 33], worn: [7, 35, 35, 34], lip: [7, 34], seed: 79 },
    over: (im) => {
      // The dunes have found the corner of it.
      for (let k = 0; k < 6; k++) im.rect(X1 - 5 + k, Y1 - k, X1 + 1, Y1 - k, k > 3 ? 35 : 7);
    },
  }),
  well('uc_stair_crown', 'dungeon', CROWN_CUT),
];

/** The stairs from one depth of the Undercroft to the next, each in the floor of the one above. */
export const depthStairs = (): SpriteDef[] =>
  (
    [
      [2, { steps: [SOOT, SOOT, 32, 32], worn: [35, 34, 33, 33], lip: [33, 32] }],
      [3, { steps: [33, 33, 4, 4], worn: [35, 34, 34, 33], lip: [33, 4], soft: true }],
      [4, { steps: [5, 33, 33, 32], worn: [6, 34, 5, 33], lip: [17, 28] }],
      [5, { steps: [17, 17, 28, 28], worn: [30, 29, 29, 17], lip: [29, 28] }],
      [6, { steps: [18, 17, 17, 16], worn: [19, 18, 18, 17], lip: [19, 17] }],
      [7, { steps: [17, 17, 28, 28], worn: [30, 29, 29, 17], lip: [29, 28] }],
      [8, { steps: [17, 17, 16, 24], worn: [18, 18, 17, 25], lip: [25, 24], soft: true }],
      [9, { steps: [2, 18, 17, 17], worn: [19, 2, 2, 18], lip: [19, 17] }],
      [10, { steps: [33, 33, 4, 32], worn: [34, 34, 5, 33], lip: [34, 32] }],
    ] as const
  ).map(([n, c]) => well(`uc_stair_${n}`, 'region-9', { ...c, seed: 90 + n }));

export const crownStairDown = (group: AtlasGroup): SpriteDef => {
  return well('cr_stair_down', group, { ...CROWN_CUT, seed: 101 });
};

interface Foot {
  /** The treads from the bottom one up, as more light reaches them, and the fronts of them. */
  treads: readonly number[];
  risers: readonly number[];
  /** The walls beside the flight, and the arch it goes up through. */
  wall: Tones4;
  /** What comes down through the arch: its edge, and its middle. */
  light: readonly [number, number];
}

const FW = 28;
const FH = 42;

/** A flight of stairs going up between two walls, through an arch with light in it. */
function foot(im: Img, f: Foot): void {
  const mid = FW / 2;
  const base = FH - 3;
  // The arch: a pier each side and a round head.
  for (let y = 2; y <= 22; y++) {
    const half = y < 8 ? Math.round(Math.sqrt(1 - ((8 - y) / 7) ** 2) * 10) : 10;
    im.rect(mid - half, y, mid + half - 1, y, f.wall[1]);
    im.rect(mid - half, y, mid - half + 1, y, f.wall[2]);
    im.rect(mid + half - 2, y, mid + half - 1, y, f.wall[0]);
  }
  for (let x = mid - 5; x <= mid + 4; x += 3) im.rect(x, 2, x + 1, 2, f.wall[3]);
  for (let y = 6; y <= 22; y++) {
    const half = y < 10 ? Math.round(Math.sqrt(1 - ((10 - y) / 5) ** 2) * 6) : 6;
    im.rect(mid - half, y, mid + half - 1, y, DARK);
  }
  // Light lies across the top of the opening, and gets down the first steps.
  for (let y = 7; y <= 15; y++) {
    const half = Math.min(4, Math.max(1, y - 6));
    im.rect(mid - half, y, mid + half - 1, y, f.light[0]);
    if (y > 8) im.rect(mid - half + 2, y, mid + half - 3, y, f.light[1]);
  }
  // Nine steps, wider and taller as they come nearer.
  const n = f.treads.length;
  let y = base;
  for (let k = 0; k < n; k++) {
    const h = k < 3 ? 4 : 3;
    const half = 10 - Math.round((k / (n - 1)) * 4);
    im.rect(mid - half, y - h + 1, mid + half - 1, y, f.risers[k]!);
    im.rect(mid - half, y - h + 1, mid + half - 1, y - h + 1, f.treads[k]!);
    im.rect(mid + half - 2, y - h + 2, mid + half - 1, y, k ? f.risers[k - 1]! : f.wall[0]);
    // The walls beside them, stepping down with the flight.
    for (const s of [-1, 1]) {
      const a = s < 0 ? mid - half - 2 : mid + half;
      im.rect(a, y - h - 1, a + 1, y, f.wall[s < 0 ? 2 : 0]);
      im.rect(a, y - h - 1, a + 1, y - h - 1, f.wall[3]);
    }
    y -= h;
  }
}

const climb = (id: string, group: AtlasGroup, f: Foot): SpriteDef => {
  const im = new Img(FW, FH);
  foot(im, f);
  return toSprite(`prop.${id}`, group, [FW / 2, FH - 2], { base: outlined(im) });
};

export const cellarStairUp = (): SpriteDef =>
  climb('uc_stair_up', 'region-9', {
    treads: [34, 34, 34, 35, 35, 7, 47],
    risers: [32, 33, 33, 33, 5, 5, 6],
    wall: [32, 33, 5, 6],
    light: [46, 47],
  });

export const crownStairUp = (group: AtlasGroup): SpriteDef =>
  climb('cr_stair_up', group, {
    treads: [18, 2, 19, 19, 19, PALE, PALE],
    risers: [16, 17, 17, 18, 18, 2, 19],
    wall: [STONE[1], 2, 19, PALE],
    light: [WATER[3], PALE],
  });
