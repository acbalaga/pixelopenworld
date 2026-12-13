import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, toSprite, type Tones4 } from './img';

/*
 * Whisperwood's own art (POW-M8-02, regions/02-whisperwood): giant surface roots and the arches
 * cut through them, moss, ferns and pale mushrooms, the Root Walk's lantern posts, bark-walled root
 * hollows under moss roofs, stilts for the Glimmerpool huts, the woodcutters' and fishers' camp
 * props, the Fog Ring's white stones, and the far sights. Seeded like the other generators, so the
 * same code is the same art. Light from the top left (tech/03 art bible).
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FLAME: Tones4 = [20, 21, 22, 23];
const STRAW: Tones4 = [44, 45, 46, 47];
const PALE = 3;
const DARK = 0;
const ORIGIN_TILE = [8, 14] as const;

function speckle(im: Img, r: () => number, c: number, chance: number): void {
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) if (im.get(x, y) !== null && r() < chance) im.set(x, y, c);
}

const sprite = (id: string, im: Img): SpriteDef => toSprite(id, 'core', ORIGIN_TILE, { base: im });

/**
 * A giant surface root, seen from above and the front: a rounded bark ridge as tall as a person,
 * moss on its back. `h` runs across, `v` runs away from the viewer, `knot` is where two meet.
 */
function root(kind: 'h' | 'v' | 'knot'): SpriteDef {
  const r = rng(900 + (kind === 'h' ? 0 : kind === 'v' ? 1 : 2));
  const im = new Img(16, 16);
  if (kind === 'h') {
    // A root as tall as a person: a bark hump filling the tile, lit on top, dark underneath.
    im.rect(0, 1, 15, 15, WOOD[1]);
    im.rect(0, 1, 15, 4, WOOD[2]);
    im.rect(0, 1, 15, 1, WOOD[3]);
    im.rect(0, 12, 15, 15, WOOD[0]);
    for (const y of [6, 9])
      for (let x = 0; x < 16; x++) if ((x + y) % 5 !== 0) im.set(x, y, WOOD[0]);
    for (let x = 0; x < 16; x++) if (r() < 0.6) im.rect(x, 0, x, 1 + Math.floor(r() * 3), LEAF[2]);
    for (let x = 0; x < 16; x++) if (r() < 0.3) im.set(x, 0, LEAF[3]);
  } else if (kind === 'v') {
    im.rect(0, 0, 15, 15, WOOD[1]);
    im.rect(0, 0, 4, 15, WOOD[2]);
    im.rect(0, 0, 1, 15, WOOD[3]);
    im.rect(12, 0, 15, 15, WOOD[0]);
    for (const x of [6, 9])
      for (let y = 0; y < 16; y++) if ((x + y) % 5 !== 0) im.set(x, y, WOOD[0]);
    for (let y = 0; y < 16; y++) if (r() < 0.5) im.rect(1, y, 1 + Math.floor(r() * 4), y, LEAF[2]);
  } else {
    im.rect(0, 0, 15, 15, WOOD[1]);
    shadedEllipse(im, 7.5, 7.5, 8, 8, WOOD);
    im.rect(0, 12, 15, 15, WOOD[0]);
    for (let k = 0; k < 24; k++) im.set(Math.floor(r() * 16), Math.floor(r() * 7), LEAF[2]);
    for (let k = 0; k < 6; k++) im.set(Math.floor(r() * 16), Math.floor(r() * 4), LEAF[3]);
    im.rect(6, 7, 9, 8, WOOD[0]);
    return sprite('tile.root_knot', im);
  }
  speckle(im, r, WOOD[0], 0.04);
  return sprite(`tile.root_${kind}`, im);
}

/** The top of a root arch, drawn over the gate's walkway (overhead layer, fades like a roof). */
function rootArch(): SpriteDef {
  const r = rng(910);
  const im = new Img(16, 16);
  for (let x = 0; x < 16; x++) {
    const sag = Math.round(3 - 3 * Math.cos(((x - 7.5) / 8) * Math.PI * 0.5));
    im.rect(x, sag, x, sag + 5, WOOD[1]);
    im.rect(x, sag, x, sag + 1, WOOD[2]);
    im.set(x, sag + 5, WOOD[0]);
    if (r() < 0.6) im.set(x, Math.max(0, sag - 1), LEAF[2]);
  }
  // A hanging lantern under the middle of the arch.
  im.rect(7, 8, 8, 9, WOOD[0]);
  im.rect(6, 10, 9, 13, FLAME[2]);
  im.rect(7, 11, 8, 12, FLAME[3]);
  im.rect(6, 10, 9, 10, DARK);
  return sprite('tile.root_arch', im);
}

/** A bark wall for the root hollows: ridged bark, a moss footing. */
function barkWall(kind: 'plain' | 'window' | 'door'): SpriteDef {
  const r = rng(920 + (kind === 'plain' ? 0 : kind === 'window' ? 1 : 2));
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, WOOD[1]);
  for (let x = 0; x < 16; x += 3) im.rect(x, 0, x, 15, WOOD[0]);
  for (let x = 1; x < 16; x += 3) im.rect(x, 0, x, 15, WOOD[2]);
  speckle(im, r, WOOD[0], 0.08);
  im.rect(0, 14, 15, 15, LEAF[1]);
  im.rect(0, 14, 15, 14, LEAF[2]);
  if (kind === 'window') {
    // A round window, lit from inside.
    shadedEllipse(im, 8, 7, 4, 4, WOOD);
    im.rect(5, 5, 10, 9, FLAME[2]);
    im.rect(6, 5, 7, 6, FLAME[3]);
    im.rect(8, 4, 8, 10, WOOD[0]);
  }
  if (kind === 'door') {
    // A round topped door in a hollow.
    im.rect(4, 4, 11, 15, DARK);
    im.rect(5, 3, 10, 3, DARK);
    im.rect(5, 5, 10, 15, WOOD[2]);
    im.rect(5, 5, 6, 15, WOOD[3]);
    im.rect(6, 4, 9, 4, WOOD[2]);
    im.rect(9, 10, 9, 10, STRAW[3]);
    im.rect(4, 15, 11, 15, WOOD[0]);
  }
  return sprite(`tile.wall_bark${kind === 'plain' ? '' : `_${kind}`}`, im);
}

/** A moss roof piece: a thick green mat over shingles, ferns at the eave. Row 0 is the ridge. */
function mossRoof(row: 0 | 1, col: 'l' | 'm' | 'r'): SpriteDef {
  const r = rng(930 + row * 3 + (col === 'l' ? 0 : col === 'm' ? 1 : 2));
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, LEAF[1]);
  for (let y = 0; y < 16; y += 3)
    for (let x = (y / 3) % 2 ? 1 : 0; x < 16; x += 3) im.rect(x, y, x + 1, y + 1, LEAF[2]);
  speckle(im, r, LEAF[3], 0.07);
  speckle(im, r, LEAF[0], 0.05);
  if (row === 0) {
    im.rect(0, 0, 15, 2, LEAF[2]);
    im.rect(0, 0, 15, 0, LEAF[3]);
  } else {
    im.rect(0, 12, 15, 15, WOOD[0]);
    for (let x = 0; x < 16; x++)
      im.rect(x, 11, x, 11 + Math.floor(r() * 4), x % 2 ? LEAF[1] : LEAF[2]);
  }
  if (col === 'l') im.rect(0, 0, 0, 15, DARK);
  if (col === 'r') im.rect(15, 0, 15, 15, DARK);
  if (row === 0) im.rect(0, 0, 15, 0, DARK);
  return sprite(`tile.roof_moss_${row}${col}`, im);
}

/** Moss on the ground: soft cushions. Detail layer. */
function moss(v: number): SpriteDef {
  const r = rng(940 + v);
  const im = new Img(16, 16);
  for (let k = 0; k < 3 + v; k++) {
    const cx = 3 + Math.floor(r() * 10);
    const cy = 4 + Math.floor(r() * 9);
    shadedEllipse(im, cx, cy, 2 + r() * 1.5, 1.5 + r(), LEAF);
  }
  return sprite(`tile.moss_${v}`, im);
}

/** A fern: arched fronds from one crown. Detail layer, walkable. */
function fern(v: number): SpriteDef {
  const r = rng(950 + v);
  const im = new Img(16, 16);
  const fronds = v === 0 ? [-6, -3, 0, 3, 6] : [-5, -2, 2, 5];
  for (const f of fronds) {
    for (let t = 0; t < 10; t++) {
      const x = Math.round(8 + (f * t) / 9);
      const y = Math.round(14 - t + (t * t) / 14 + Math.abs(f) / 3);
      im.set(x, y, t > 6 ? LEAF[3] : LEAF[2]);
      if (t % 2 === 0) im.set(x + (f < 0 ? -1 : 1), y + 1, LEAF[1]);
    }
  }
  if (r() < 2) im.rect(7, 13, 8, 14, LEAF[0]);
  return sprite(`tile.fern_${v}`, im);
}

/** Pale mushrooms in a ring. Detail layer. */
function mushrooms(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, y, s] of [
    [4, 10, 2],
    [9, 8, 3],
    [12, 12, 2],
  ] as const) {
    im.rect(x, y, x, y + s + 1, PALE);
    shadedEllipse(im, x + 0.5, y, s, s - 0.5, [STONE[1], STONE[2], 2, PALE]);
  }
  return sprite('tile.mushroom_0', outlined(im));
}

/** A Root Walk lantern post: a dark post with a lit lantern hanging from a hook. Solid. */
function lanternPost(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 2, 8, 15, WOOD[0]);
  im.rect(7, 2, 7, 15, WOOD[1]);
  im.rect(8, 2, 12, 2, WOOD[0]);
  im.rect(11, 3, 11, 4, WOOD[0]);
  im.rect(10, 5, 12, 9, FLAME[2]);
  im.rect(10, 5, 10, 6, FLAME[3]);
  im.rect(10, 5, 12, 5, DARK);
  im.rect(10, 9, 12, 9, DARK);
  im.rect(5, 14, 10, 15, LEAF[1]);
  return sprite('tile.lantern_post', outlined(im));
}

/** Stilts: the posts and cross braces under a Glimmerpool hut, standing in the water. */
function stilts(): SpriteDef {
  const im = new Img(16, 16);
  for (const x of [2, 12]) {
    im.rect(x, 0, x + 1, 13, WOOD[1]);
    im.rect(x, 0, x, 13, WOOD[2]);
  }
  for (let k = 0; k < 10; k++) im.set(3 + k, 2 + k, WOOD[0]);
  im.rect(0, 13, 15, 13, WATER[3]);
  im.rect(1, 14, 14, 14, WATER[2]);
  return sprite('tile.stilts', im);
}

/** A drying rack: two posts, a pole, strips hung on it (hides at Barkhollow, fish at Glimmerpool). */
function rack(kind: 'wood' | 'fish'): SpriteDef {
  const im = new Img(16, 16);
  im.rect(2, 3, 2, 14, WOOD[0]);
  im.rect(13, 3, 13, 14, WOOD[0]);
  im.rect(1, 3, 14, 3, WOOD[1]);
  const c: Tones4 = kind === 'fish' ? [STONE[1], STONE[2], STONE[3], PALE] : STRAW;
  for (const x of [4, 7, 10]) {
    im.rect(x, 4, x + 1, kind === 'fish' ? 9 : 11, c[2]);
    im.rect(x, 4, x, kind === 'fish' ? 9 : 11, c[3]);
  }
  return sprite(kind === 'fish' ? 'tile.rack_fish' : 'tile.drying_rack', outlined(im));
}

/** A pile of sawn logs, ends out. */
function logPile(): SpriteDef {
  const im = new Img(16, 16);
  for (const [x, y] of [
    [4, 12],
    [8, 12],
    [12, 12],
    [6, 8],
    [10, 8],
    [8, 4],
  ] as const) {
    shadedEllipse(im, x, y, 2.4, 2.4, WOOD);
    im.set(x, y, WOOD[0]);
  }
  return sprite('tile.log_pile', outlined(im));
}

/** A cut stump, rings on top. */
function stump(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(3, 8, 12, 14, WOOD[1]);
  im.rect(3, 8, 4, 14, WOOD[2]);
  shadedEllipse(im, 7.5, 7.5, 5, 2.5, [WOOD[2], WOOD[3], STRAW[2], STRAW[3]]);
  im.rect(6, 7, 9, 7, WOOD[2]);
  im.rect(2, 14, 13, 14, LEAF[1]);
  return sprite('tile.stump', outlined(im));
}

/** A straw archery target on a stand. */
function target(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(4, 12, 4, 15, WOOD[0]);
  im.rect(11, 12, 11, 15, WOOD[0]);
  shadedEllipse(im, 7.5, 7, 6, 6, STRAW);
  shadedEllipse(im, 7.5, 7, 3.5, 3.5, [FLAME[0], FLAME[0], FLAME[1], FLAME[1]]);
  shadedEllipse(im, 7.5, 7, 1.5, 1.5, STRAW);
  return sprite('tile.target_straw', outlined(im));
}

/** The silk loom's hanging cloth on Burl Row: long pale lengths on a pole. */
function loomCloth(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(0, 1, 15, 1, WOOD[0]);
  const shades = [PALE, 2, 26, PALE, 27];
  for (let k = 0; k < 5; k++) {
    const x = 1 + k * 3;
    im.rect(x, 2, x + 1, 12 + (k % 2) * 2, shades[k] as number);
    im.set(x + 1, 3 + k, 2);
  }
  return sprite('tile.loom_cloth', im);
}

/** One of the Fog Ring's white standing stones. */
function whiteStone(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(5, 2, 10, 14, 2);
  im.rect(5, 2, 7, 14, PALE);
  im.rect(9, 3, 10, 14, STONE[2]);
  im.rect(6, 1, 9, 1, PALE);
  im.rect(4, 14, 11, 15, LEAF[1]);
  im.set(8, 6, STONE[1]);
  im.set(7, 9, STONE[1]);
  return sprite('tile.white_stone', outlined(im));
}

/** Bleached driftwood on the shore. */
function driftwood(): SpriteDef {
  const im = new Img(16, 16);
  for (let x = 1; x < 15; x++) {
    const y = 10 + Math.round(Math.sin(x * 0.7));
    im.rect(x, y, x, y + 2, STONE[2]);
    im.set(x, y, PALE);
  }
  im.rect(11, 6, 12, 9, STONE[2]);
  im.set(11, 6, PALE);
  return sprite('tile.driftwood', outlined(im));
}

/** A feeding trough for the Wardens' pens. */
function trough(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 7, 14, 13, WOOD[1]);
  im.rect(1, 7, 14, 8, WOOD[2]);
  im.rect(2, 9, 13, 10, STRAW[2]);
  im.rect(2, 14, 3, 15, WOOD[0]);
  im.rect(12, 14, 13, 15, WOOD[0]);
  return sprite('tile.trough', outlined(im));
}

/** A reed pole on the Reedwalk: a tall marker staked over a sinkhole, a rag tied at the top. */
function reedPole(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(7, 1, 8, 15, WOOD[1]);
  im.rect(7, 1, 7, 15, WOOD[2]);
  im.rect(9, 2, 12, 4, 41);
  im.rect(9, 2, 12, 2, 42);
  im.rect(5, 15, 10, 15, LEAF[0]);
  return sprite('tile.reed_pole', outlined(im));
}

/** The Great Bole's bark: a wall of deep furrowed bark, used tile by tile for the trunk. */
function boleBark(): SpriteDef {
  return sprite('tile.bole_bark', barkOfBole());
}

/** The bark of a giant trunk, shared by the trunk and the ladder up it. */
function barkOfBole(): Img {
  const r = rng(990);
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, WOOD[1]);
  for (let x = 0; x < 16; x++) {
    const shift = Math.round(Math.sin(x * 0.9) * 2);
    for (let y = 0; y < 16; y++) if ((y + shift) % 6 === 0) im.set(x, y, WOOD[0]);
  }
  for (let x = 0; x < 16; x += 4) im.rect(x, 0, x, 15, WOOD[0]);
  for (let x = 1; x < 16; x += 4) im.rect(x, 0, x, 15, WOOD[2]);
  speckle(im, r, LEAF[2], 0.05);
  return im;
}

/**
 * The forest canopy seen from below the crowns: clumps of leaves with sky and ground showing
 * between them, so the floor still reads through. Four variants break up the pattern.
 */
function canopy(v: number): SpriteDef {
  const r = rng(1000 + v);
  const im = new Img(16, 16);
  for (let k = 0; k < 4; k++) {
    const cx = 2 + r() * 12;
    const cy = 2 + r() * 12;
    const rx = 2.5 + r() * 2.5;
    const ry = 2 + r() * 2;
    shadedEllipse(im, cx, cy, rx, ry, [LEAF[0], LEAF[1], LEAF[2], LEAF[1]]);
  }
  speckle(im, r, LEAF[3], 0.04);
  return sprite(`tile.canopy_${v}`, im);
}

/** A ladder of lashed rungs up the bark of the Lookout Pine. */
function barkLadder(): SpriteDef {
  const im = barkOfBole();
  im.rect(4, 0, 4, 15, WOOD[3]);
  im.rect(11, 0, 11, 15, WOOD[3]);
  im.rect(5, 0, 5, 15, WOOD[0]);
  im.rect(12, 0, 12, 15, WOOD[0]);
  for (let y = 2; y < 16; y += 4) {
    im.rect(4, y, 11, y, WOOD[3]);
    im.rect(4, y + 1, 11, y + 1, WOOD[0]);
  }
  return sprite('tile.ladder_bark', im);
}

/** The top of a drowned bell tower standing in open water (a tier 5 sight past the causeway). */
function drownedBell(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(3, 4, 12, 13, STONE[1]);
  im.rect(3, 4, 5, 13, STONE[2]);
  im.rect(2, 2, 13, 3, STONE[2]);
  im.rect(6, 6, 9, 11, DARK);
  shadedEllipse(im, 7.5, 9, 2, 2.2, [28, 29, 30, 31]);
  im.rect(0, 13, 15, 13, WATER[3]);
  im.rect(1, 14, 14, 14, WATER[2]);
  return sprite('tile.bell_drowned', outlined(im));
}

/** A hump of a sea serpent's back breaking the water (a tier 3 sight off Driftwood Cove). */
function serpentHump(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 11, 6, 4, [12, 24, 25, 26]);
  im.rect(0, 11, 15, 15, null);
  for (const x of [5, 8, 11]) im.rect(x, 6, x, 7, 27);
  im.rect(1, 11, 14, 11, WATER[3]);
  im.rect(3, 12, 12, 12, WATER[2]);
  return sprite('tile.serpent_hump', im);
}

/** Every sprite of Whisperwood's own art. */
export function whisperwoodSprites(): SpriteDef[] {
  return [
    root('h'),
    root('v'),
    root('knot'),
    rootArch(),
    barkWall('plain'),
    barkWall('window'),
    barkWall('door'),
    ...([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => mossRoof(row, col)),
    ),
    moss(0),
    moss(1),
    fern(0),
    fern(1),
    mushrooms(),
    lanternPost(),
    stilts(),
    rack('wood'),
    rack('fish'),
    logPile(),
    stump(),
    target(),
    loomCloth(),
    whiteStone(),
    driftwood(),
    trough(),
    reedPole(),
    boleBark(),
    drownedBell(),
    serpentHump(),
    barkLadder(),
    ...[0, 1, 2, 3].map(canopy),
  ];
}
