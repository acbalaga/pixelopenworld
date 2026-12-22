import type { SpriteDef } from '../types';
import {
  Img,
  alignBottom,
  crownPuffs,
  leafMass,
  rng,
  toSprite,
  type LeafTones,
  type Puff,
} from './img';

/**
 * Seeded generators for trees, bushes and flowers (art bible "Generators"). Each species has its
 * own palette tones, silhouette rule and trunk. A seed changes the shape; the species decides
 * the theme. Output is baked and reviewed on the contact sheet like any other art.
 */

export const TREE_SPECIES = ['oak', 'pine', 'birch', 'autumn', 'blossom', 'dead'] as const;
export type TreeSpecies = (typeof TREE_SPECIES)[number];
export const BUSH_KINDS = ['green', 'berry', 'autumn', 'blossom', 'dry'] as const;
export type BushKind = (typeof BUSH_KINDS)[number];
export const FLOWER_COLORS = ['rose', 'ochre', 'violet', 'white'] as const;
export type FlowerColor = (typeof FLOWER_COLORS)[number];
/** Variants generated per species, kind and color. */
export const VARIANTS = 3;

const LEAF: Record<Exclude<TreeSpecies, 'pine' | 'dead'>, LeafTones> = {
  oak: [8, 9, 10, 11, 11],
  birch: [8, 10, 10, 11, 47],
  autumn: [20, 21, 22, 46, 47],
  blossom: [40, 41, 42, 43, 3],
};

const SIZE = 32;

/** A round crown: puffs of leaves about a heart. Each variant has its own spread and lean. */
function roundCanopy(seed: number, tones: LeafTones, scale: number): Img {
  const r = rng(seed);
  const im = new Img(SIZE, SIZE);
  const rx = (13 + r() * 2) * scale;
  const ry = (11.5 + r() * 2) * scale;
  const puffs: Puff[] = crownPuffs(r, 16, 15, rx, ry, 6 + Math.floor(r() * 3));
  leafMass(im, r, puffs, tones, 0.07);
  return im;
}

/**
 * A pine: tiers of drooping boughs. Each tier is a skirt with a toothed hem, lit on its left
 * shoulder, and throws a dark band on the tier below.
 */
function pineCanopy(seed: number): Img {
  const r = rng(seed);
  const im = new Img(SIZE, SIZE);
  const tiers = 4;
  const tall = 5 + Math.floor(r() * 2);
  // Lowest tier first, so each upper one overlaps it.
  for (let t = tiers - 1; t >= 0; t--) {
    const top = 1 + t * tall;
    const height = tall + 4;
    const half = 4.5 + t * 2.6 + r();
    for (let i = 0; i < height; i++) {
      const w = Math.max(0.6, half * Math.pow((i + 1) / height, 0.85));
      for (let x = Math.ceil(16 - w); x <= Math.floor(15 + w); x++) {
        const side = (x - 15.5) / half;
        // The hem hangs in teeth three pixels wide, longer toward the ends.
        const tooth = Math.abs(((x + t) % 3) - 1);
        if (i > height - 3 && i - (height - 3) > 2 - tooth) continue;
        const shade = side * 1.5 + (i / height - 0.5) * 0.9;
        let c = shade < -0.62 ? 11 : shade < 0.02 ? 10 : shade < 0.62 ? 9 : 8;
        if (i >= height - 2) c = c === 11 ? 10 : 8;
        im.set(x, top + i, c);
      }
    }
    // Needles: short falling strokes that catch the light.
    for (let k = 0; k < 3 + t; k++) {
      const y = top + 3 + Math.floor(r() * (height - 6));
      const x = Math.round(15.5 - half * 0.5 * r() + r() * 3);
      const c = im.get(x, y);
      if (c === 9 || c === 10) {
        im.set(x, y, c + 1);
        im.set(x - 1, y + 1, c + 1);
      }
    }
  }
  return im;
}

/** A trunk seen from the front: rounded, with bark furrows and roots gripping the ground. */
function trunk(species: TreeSpecies, seed: number): Img {
  const r = rng(seed);
  const im = new Img(16, 16);
  // Dark, mid, lit, rim.
  const wood =
    species === 'birch'
      ? [1, 2, 3, 3]
      : species === 'dead'
        ? [16, 17, 18, 19]
        : species === 'pine'
          ? [32, 33, 34, 35]
          : [4, 5, 6, 7];
  const w = species === 'pine' || species === 'birch' ? 4 : 5 + (seed % 2);
  // Contact shadow first, so the roots sit on it.
  im.rect(3, 14, 12, 14, 8);
  im.rect(5, 15, 11, 15, 8);
  for (let y = 0; y <= 14; y++) {
    const flare = y >= 13 ? 2 : y >= 11 ? 1 : 0;
    const lean = species === 'dead' ? Math.round(Math.sin(y * 0.45 + seed) * 0.9) : 0;
    const x0 = 8 - Math.floor(w / 2) - flare + lean;
    const x1 = x0 + w - 1 + flare * 2;
    for (let x = x0; x <= x1; x++) {
      const side = (x - x0) / (x1 - x0);
      im.set(x, y, wood[side < 0.12 ? 3 : side < 0.42 ? 2 : side < 0.78 ? 1 : 0] as number);
    }
    // The gaps between the root toes.
    if (y === 14) for (const x of [x0 + 2, x1 - 2]) im.set(x, y, 8);
  }
  // The crown's shadow falls across the top of the trunk.
  if (species !== 'dead') im.recolorWhere((_, y) => y < 2, wood[0] as number);
  if (species === 'birch') {
    // Peeling bark: short dark dashes from either side.
    for (let y = 3; y < 13; y += 2 + Math.floor(r() * 2)) {
      const left = r() < 0.5;
      im.rect(left ? 6 : 8, y, left ? 7 : 9, y, left ? 1 : 0);
    }
  } else {
    // Furrows run with the grain.
    for (let k = 0; k < 4; k++) {
      const x = 6 + Math.floor(r() * 4);
      const y = 3 + Math.floor(r() * 7);
      im.rect(x, y, x, y + 1 + Math.floor(r() * 2), wood[k % 2 ? 0 : 1] as number);
    }
    if (species !== 'pine' && r() < 0.6) {
      im.rect(8, 6, 9, 7, wood[0] as number);
      im.set(8, 5, wood[2] as number);
    }
  }
  return im;
}

/** Bare boughs: a fork of tapering limbs with twigs, pale on the side the light falls. */
function deadBranches(seed: number): Img {
  const r = rng(seed);
  const im = new Img(SIZE, SIZE);
  const limb = (x0: number, y0: number, dx: number, len: number, thick: number): void => {
    let x = x0;
    for (let i = 0; i < len; i++) {
      const y = y0 - i;
      const t = i < len * 0.45 ? thick : 1;
      for (let k = 0; k < t; k++)
        im.set(Math.round(x) + k, y, k === 0 ? (t > 1 ? 19 : 18) : k === t - 1 ? 16 : 17);
      // The limb bends outward, then turns up toward its tip.
      x += dx * (i < len * 0.6 ? 1 : 0.35);
      if (thick > 1 && i === Math.floor(len * 0.5)) limb(Math.round(x), y, -dx * 0.8, len >> 1, 1);
      if (thick > 1 && i === Math.floor(len * 0.72)) limb(Math.round(x), y, dx * 1.2, len >> 2, 1);
    }
  };
  limb(15, 31, -0.75 - r() * 0.15, 17 + Math.floor(r() * 4), 2);
  limb(16, 31, 0.7 + r() * 0.2, 15 + Math.floor(r() * 5), 2);
  limb(15, 31, (r() - 0.5) * 0.35, 21 + Math.floor(r() * 3), 3);
  return im;
}

function bush(kind: BushKind, seed: number): Img {
  const r = rng(seed);
  const im = new Img(16, 16);
  const tones: LeafTones =
    kind === 'autumn'
      ? [20, 21, 22, 46, 47]
      : kind === 'blossom'
        ? [40, 41, 42, 43, 3]
        : kind === 'dry'
          ? [4, 5, 6, 45, 46]
          : [8, 9, 10, 11, 11];
  // Contact shadow.
  im.rect(2, 14, 14, 14, 8);
  im.rect(4, 15, 12, 15, 8);
  const lean = Math.round((r() - 0.5) * 2);
  const puffs: Puff[] = [
    { x: 8 + lean, y: 7.2, rx: 3.6 + r() * 0.8, ry: 3.4 },
    { x: 4.8, y: 10.2, rx: 3.4 + r() * 0.5, ry: 3.6 },
    { x: 11.3, y: 10.5, rx: 3.3 + r() * 0.5, ry: 3.4 },
    { x: 8 - lean * 0.5, y: 11.6, rx: 3.8, ry: 3.4 },
  ];
  leafMass(im, r, puffs, tones, 0.05);
  if (kind === 'dry') {
    // Twigs show where the leaves have thinned.
    for (let k = 0; k < 5; k++) {
      const x = 4 + Math.floor(r() * 8);
      const y = 6 + Math.floor(r() * 6);
      im.set(x, y, 4);
      im.set(x + 1, y - 1, 4);
    }
  }
  // No berries: a bush you cannot pick never looks like one you can (POW-M4-22E). The berry kind
  // is a plain bush with a few light leaves.
  if (kind === 'berry')
    for (const [x, y] of [
      [5, 8],
      [9, 6],
      [8, 10],
      [11, 9],
    ] as const) {
      im.set(x, y, 11);
      im.set(x + 1, y, 11);
      im.set(x + 1, y + 1, 8);
    }
  return im;
}

function flower(color: FlowerColor, seed: number): Img {
  const r = rng(seed);
  const im = new Img(8, 8);
  const [main, lit]: [number, number] =
    color === 'rose'
      ? [42, 43]
      : color === 'ochre'
        ? [46, 47]
        : color === 'violet'
          ? [26, 27]
          : [2, 3];
  // A head of at least 3 x 3 petal pixels on a dark green stem. No light green (dewmint's) and
  // no sunwort yellow beside it, so no flower copies a gatherable herb.
  const x = 3 + Math.floor(r() * 2);
  im.rect(x - 1, 1, x + 1, 3, main);
  im.set(x, 0, main);
  im.set(x - 1, 1, lit);
  im.set(x, 1, lit);
  im.set(x - 1, 2, lit);
  im.set(x, 2, color === 'ochre' ? 22 : 45);
  im.set(x + 1, 3, main - 1);
  im.rect(x, 4, x, 7, 9);
  im.set(x - 1, 5, 9);
  im.set(x + 1, 6, 9);
  im.set(x, 7, 8);
  return im;
}

const GROUND: [number, number] = [8, 14];

/** Every generated nature sprite. */
export function natureSprites(): SpriteDef[] {
  const out: SpriteDef[] = [];
  for (const sp of TREE_SPECIES) {
    for (let v = 0; v < VARIANTS; v++) {
      const seed = 1000 + TREE_SPECIES.indexOf(sp) * 97 + v * 13;
      const drawn =
        sp === 'pine'
          ? pineCanopy(seed)
          : sp === 'dead'
            ? deadBranches(seed)
            : roundCanopy(seed, LEAF[sp], sp === 'birch' ? 0.8 : 1);
      // Leafy canopies end on row 30 so the trunk shows below them. Bare branches keep their rows.
      const canopy = sp === 'dead' ? drawn : alignBottom(drawn, 30);
      out.push(
        toSprite(`prop.tree_${sp}_${v}_trunk`, 'core', GROUND, { base: trunk(sp, seed + 1) }),
      );
      out.push(toSprite(`prop.tree_${sp}_${v}_canopy`, 'core', [16, 32], { base: canopy }));
    }
  }
  for (const kind of BUSH_KINDS) {
    for (let v = 0; v < VARIANTS; v++)
      out.push(
        toSprite(`prop.bush_${kind}_${v}`, 'core', GROUND, {
          base: bush(kind, 5000 + BUSH_KINDS.indexOf(kind) * 31 + v * 7),
        }),
      );
  }
  for (const c of FLOWER_COLORS) {
    for (let v = 0; v < 2; v++)
      out.push(
        toSprite(`prop.flower_${c}_${v}`, 'core', [4, 7], {
          base: flower(c, 9000 + FLOWER_COLORS.indexOf(c) * 5 + v),
        }),
      );
  }
  return out;
}
