/**
 * The master palette. 64 colors, defined once. Sprites and tiles use only these indices.
 * Indices 0 to 31 were approved first and never change. 32 to 47 extend it (more skin tones,
 * rose, ochre) for characters, blossoms and autumn. 48 to 63 are the storybook shading colors
 * (D38, POW-M12-07A): the bake and the interface use them, and no sprite is drawn with them by hand.
 */

/** One named ramp of four steps, dark to light. */
export interface Ramp {
  name: string;
  /** Palette indices of the four steps, dark to light. */
  indices: readonly [number, number, number, number];
  /** Intended use. */
  use: string;
}

/** Hex colors by palette index. Shadows lean cool (blue-violet), highlights lean warm. */
export const PALETTE: readonly string[] = [
  // 0-3 neutrals, near-black to off-white, slightly warm
  '#1a1614',
  '#4a423e',
  '#a89f94',
  '#f1ebdf',
  // 4-7 skin and wood
  '#4a2a2c',
  '#8a5a3b',
  '#c68a58',
  '#efc08c',
  // 8-11 foliage
  '#1f3d3a',
  '#2f6b3a',
  '#5c9a3f',
  '#a6c75a',
  // 12-15 water
  '#1f2f6b',
  '#2f5fa8',
  '#4f95d0',
  '#9fd4ea',
  // 16-19 stone
  '#34374a',
  '#5b5f73',
  '#8c8d96',
  '#c4c0b6',
  // 20-23 fire
  '#6e1f2a',
  '#c2402a',
  '#ef8a2e',
  '#ffd96a',
  // 24-27 magic violet
  '#3b1f5e',
  '#6d3fa8',
  '#a56bdb',
  '#dcb4f5',
  // 28-31 metal
  '#2c3a47',
  '#5f7a8a',
  '#9db8c4',
  '#e4f0f2',
  // 32-35 deep skin
  '#3b2220',
  '#6b4130',
  '#9a6a48',
  '#c8946a',
  // 36-39 pale skin
  '#5a3a3c',
  '#b57a62',
  '#e0a888',
  '#f8d6b8',
  // 40-43 rose
  '#5e1f4a',
  '#a33a6e',
  '#d9689a',
  '#f5b0c8',
  // 44-47 ochre (gold: blond hair, autumn leaves, sand, wheat)
  '#6b4a14',
  '#b8861e',
  '#e8b83a',
  '#fbe58a',
  // 48 cast shadows. Always drawn at SHADOW_ALPHA, never solid.
  '#2b1a4d',
  // 49-60 outline shades, one per ramp in the order of ALL_RAMPS: deeper than the ramp's darkest
  // step and leaning violet
  '#2a1f2b',
  '#2f1826',
  '#142630',
  '#161c49',
  '#221f37',
  '#471229',
  '#261142',
  '#1b2337',
  '#251322',
  '#3b2135',
  '#3c1137',
  '#42291d',
  // 61-63 parchment and its frame: paper, shaded paper, wood
  '#f3e2bf',
  '#e6cfa5',
  '#6a4329',
];

/** The cast shadow color, and how strongly it covers the ground. */
export const SHADOW = 48;
export const SHADOW_ALPHA = 0.42;
/** The first outline shade. */
const FIRST_SHADE = 49;
/** Parchment fill, its shade, and the wood round it. */
export const PAPER = 61;
export const PAPER_SHADE = 62;
export const FRAME_WOOD = 63;

/** The neutral ramp, for the swatch sheet. */
export const NEUTRALS: Ramp = {
  name: 'neutral',
  indices: [0, 1, 2, 3],
  use: 'Outlines (index 0 is the darkest neutral), UI text and panels, highlights of last resort.',
};

/** The eleven hue ramps. */
export const RAMPS: readonly Ramp[] = [
  { name: 'skin_wood', indices: [4, 5, 6, 7], use: 'Skin tones, hair, wood, dirt, leather.' },
  {
    name: 'foliage',
    indices: [8, 9, 10, 11],
    use: 'Grass, leaves, moss, anything alive and green.',
  },
  { name: 'water', indices: [12, 13, 14, 15], use: 'Water, ice, sky glints, blue cloth.' },
  { name: 'stone', indices: [16, 17, 18, 19], use: 'Rock, walls, roads, ruins.' },
  { name: 'fire', indices: [20, 21, 22, 23], use: 'Fire, embers, warm cloth, danger marks.' },
  {
    name: 'magic_violet',
    indices: [24, 25, 26, 27],
    use: 'Magic, Undercroft, night tint, rare items.',
  },
  { name: 'metal', indices: [28, 29, 30, 31], use: 'Weapons, armor, tools, Waystones.' },
  { name: 'skin_deep', indices: [32, 33, 34, 35], use: 'Deep skin tones. Step 3 is the lit base.' },
  { name: 'skin_pale', indices: [36, 37, 38, 39], use: 'Pale skin tones. Step 3 is the lit base.' },
  { name: 'rose', indices: [40, 41, 42, 43], use: 'Blossoms, rose dyes, pink hair, berries.' },
  {
    name: 'ochre',
    indices: [44, 45, 46, 47],
    use: 'Blond hair, autumn leaves, gold dyes, sand, wheat.',
  },
];

/** The ramp in which every palette index sits, for review tooling. */
export const ALL_RAMPS: readonly Ramp[] = [NEUTRALS, ...RAMPS];

/** The storybook shading colors, by row, for the swatch sheet and the owner's review. */
export const SHADING_ROWS: readonly { name: string; indices: readonly number[] }[] = [
  { name: 'cast_shadow', indices: [48] },
  { name: 'outlines_1', indices: [49, 50, 51, 52] },
  { name: 'outlines_2', indices: [53, 54, 55, 56] },
  { name: 'outlines_3', indices: [57, 58, 59, 60] },
  { name: 'parchment', indices: [61, 62, 63] },
];

/**
 * The outline tone for the lit side of a shape: the darkest step of the ramp the pixel beside it
 * belongs to. It keeps the silhouette closed while the light edge stays softer than the near-black
 * on the shaded side. Every ramp is four steps wide, so the step is found by its position.
 */
export function litOutline(index: number): number {
  if (index < 4) return index >= 2 ? 1 : 0;
  return index - (index % 4);
}

/** Every ramp is four steps wide and they follow each other, so the ramp of an index is its quarter. */
const RAMP_COUNT = 12;

/**
 * The outline tone for the shaded side of a shape, and for a dark line inside it: the outline shade
 * of the ramp the pixel beside it belongs to (D38). Outline shades and the darkest neutral keep
 * their own tone.
 */
export function shadedOutline(index: number): number {
  const ramp = index >> 2;
  return index === 0 || ramp >= RAMP_COUNT ? index : FIRST_SHADE + ramp;
}
