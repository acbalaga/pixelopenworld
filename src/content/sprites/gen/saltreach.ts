import type { SpriteDef } from '../types';
import { Img, outlined, rng, shadedEllipse, toSprite, type Tones4 } from './img';
import { autotileSprite } from './autotile';

/*
 * Saltreach's own art (POW-M8-04, regions/03-saltreach): sand, wet sand and salt crust ground,
 * dune grass, heather, tide pools, kelp and shells, rock shelves and sea stacks, limewashed walls,
 * the lighthouse, nets, buoys and lobster pots, and the surf that foams along the shore in two
 * phases. Seeded like the other generators, so the same code is the same art. Light from the top
 * left (tech/03 art bible).
 */

const WOOD: Tones4 = [4, 5, 6, 7];
const STONE: Tones4 = [16, 17, 18, 19];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FLAME: Tones4 = [20, 21, 22, 23];
const SAND: Tones4 = [44, 45, 46, 47];
const VIOLET: Tones4 = [24, 25, 26, 27];
const PALE = 3;
const GREY = 2;
const DARK = 0;
const ORIGIN_TILE = [8, 14] as const;

function speckle(im: Img, r: () => number, c: number, chance: number): void {
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) if (im.get(x, y) !== null && r() < chance) im.set(x, y, c);
}

const fill = (c: number): Img => {
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, c);
  return im;
};

/** A ground tile: no origin, no outline, drawn flat under everything. */
const ground = (id: string, im: Img): SpriteDef => toSprite(id, 'core', [0, 0], { base: im });
/** A prop: drawn standing on its tile, outlined. */
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, 'core', ORIGIN_TILE, { base: outlined(im) });
/** A small mark lying on the ground: no outline. */
const mark = (id: string, im: Img): SpriteDef => toSprite(id, 'core', ORIGIN_TILE, { base: im });

function sand(v: number): SpriteDef {
  const r = rng(1200 + v);
  const im = fill(SAND[3]);
  speckle(im, r, SAND[2], 0.14);
  speckle(im, r, SAND[1], 0.04);
  speckle(im, r, PALE, 0.02);
  return ground(`tile.sand_${v}`, im);
}

function wetSand(v: number): SpriteDef {
  const r = rng(1210 + v);
  const im = fill(SAND[1]);
  speckle(im, r, SAND[0], 0.1);
  speckle(im, r, SAND[2], 0.12);
  // A sheen of water lying in the ripples.
  for (let k = 0; k < 3; k++) {
    const y = 2 + Math.floor(r() * 12);
    const x = Math.floor(r() * 10);
    im.rect(x, y, x + 3, y, WATER[1]);
  }
  return ground(`tile.wetsand_${v}`, im);
}

function salt(v: number): SpriteDef {
  const r = rng(1220 + v);
  const im = fill(v === 0 ? PALE : 31);
  speckle(im, r, v === 0 ? GREY : PALE, 0.16);
  speckle(im, r, 30, 0.05);
  // The cracked crust of a dried pan.
  const y0 = 4 + v * 5;
  im.rect(0, y0, 15, y0, GREY);
  im.rect(5 + v * 4, 0, 5 + v * 4, 15, GREY);
  return ground(`tile.salt_${v}`, im);
}

function duneGrass(v: number): SpriteDef {
  const r = rng(1230 + v);
  const im = new Img(16, 16);
  for (let k = 0; k < 5; k++) {
    const x = 2 + Math.floor(r() * 12);
    const h = 4 + Math.floor(r() * 5);
    for (let j = 0; j < h; j++)
      im.set(x + (j > h - 3 ? (k % 2 ? 1 : -1) : 0), 13 - j, LEAF[j > 3 ? 3 : 2]);
    im.set(x, 14, LEAF[1]);
  }
  return mark(`tile.dune_grass_${v}`, im);
}

function heather(v: number): SpriteDef {
  const r = rng(1240 + v);
  const im = new Img(16, 16);
  for (let k = 0; k < 4; k++) {
    const x = 2 + Math.floor(r() * 11);
    const y = 8 + Math.floor(r() * 6);
    im.rect(x, y, x + 2, y + 1, LEAF[1]);
    im.set(x, y - 1, VIOLET[2]);
    im.set(x + 2, y - 1, VIOLET[3]);
    im.set(x + 1, y - 2, VIOLET[1]);
  }
  return mark(`tile.heather_${v}`, im);
}

function saltCrust(): SpriteDef {
  const r = rng(1250);
  const im = new Img(16, 16);
  for (let k = 0; k < 12; k++) {
    const x = Math.floor(r() * 15);
    const y = 2 + Math.floor(r() * 13);
    im.rect(x, y, x + 1, y, r() < 0.5 ? PALE : GREY);
  }
  return mark('tile.salt_crust', im);
}

function tidePool(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 10, 6, 3.5, WATER);
  im.rect(5, 9, 6, 9, WATER[3]);
  im.set(10, 11, SAND[0]);
  im.set(3, 12, SAND[0]);
  return mark('tile.tide_pool', im);
}

function kelp(): SpriteDef {
  const r = rng(1260);
  const im = new Img(16, 16);
  for (const x of [4, 8, 11]) {
    const h = 6 + Math.floor(r() * 5);
    for (let j = 0; j < h; j++)
      im.set(x + (j % 4 < 2 ? 0 : 1), 14 - j, j > h - 3 ? LEAF[1] : LEAF[0]);
    im.set(x + 1, 14 - h, LEAF[2]);
  }
  return mark('tile.kelp', im);
}

function shell(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(4, 11, 5, 12, PALE);
  im.set(4, 12, SAND[1]);
  im.rect(10, 8, 11, 9, 43);
  im.set(10, 9, 42);
  im.set(12, 13, PALE);
  return mark('tile.shell', im);
}

/** A flat rock shelf lying at the tide line: full tile, grey, weed in the cracks. */
function rockShelf(): SpriteDef {
  const r = rng(1270);
  const im = new Img(16, 16);
  im.rect(0, 2, 15, 15, STONE[1]);
  im.rect(0, 2, 15, 4, STONE[2]);
  im.rect(0, 2, 15, 2, STONE[3]);
  im.rect(0, 13, 15, 15, STONE[0]);
  im.rect(7, 5, 7, 12, STONE[0]);
  im.rect(2, 8, 12, 8, STONE[0]);
  speckle(im, r, STONE[3], 0.06);
  for (let k = 0; k < 5; k++) im.set(Math.floor(r() * 16), 5 + Math.floor(r() * 8), LEAF[1]);
  return prop('tile.rock_shelf', im);
}

/** A sea stack: a pillar of rock taller than the tile, gulls' white on its top. */
function seaStack(): SpriteDef {
  const r = rng(1280);
  const im = new Img(16, 16);
  for (let y = 0; y < 16; y++) {
    const half = 4 + Math.floor(Math.sin((y / 15) * Math.PI) * 2) + (y > 12 ? 1 : 0);
    im.rect(8 - half, y, 7 + half, y, STONE[1]);
    im.rect(8 - half, y, 8 - half + 2, y, STONE[2]);
    im.rect(7 + half - 2, y, 7 + half, y, STONE[0]);
  }
  im.rect(4, 0, 9, 1, STONE[2]);
  for (let k = 0; k < 5; k++) im.set(5 + Math.floor(r() * 6), Math.floor(r() * 3), PALE);
  for (let y = 4; y < 14; y += 4) im.rect(5, y, 10, y, STONE[0]);
  return prop('tile.sea_stack', im);
}

function netRack(): SpriteDef {
  const r = rng(1290);
  const im = new Img(16, 16);
  im.rect(1, 3, 2, 15, WOOD[1]);
  im.rect(13, 3, 14, 15, WOOD[1]);
  im.rect(1, 3, 14, 4, WOOD[2]);
  for (let y = 5; y < 13; y++)
    for (let x = 3; x < 13; x++) if ((x + y) % 3 === 0 || r() < 0.05) im.set(x, y, GREY);
  im.rect(3, 12, 12, 12, 1);
  return prop('tile.net_rack', im);
}

function buoy(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 10, 4, 4, FLAME);
  im.rect(5, 9, 11, 10, PALE);
  im.rect(8, 3, 8, 6, WOOD[1]);
  im.set(8, 2, DARK);
  return prop('tile.buoy', im);
}

function lobsterPot(): SpriteDef {
  const im = new Img(16, 16);
  shadedEllipse(im, 8, 11, 6, 4, WOOD);
  for (let x = 4; x < 13; x += 2) im.rect(x, 8, x, 14, WOOD[0]);
  im.rect(3, 11, 13, 11, WOOD[0]);
  im.rect(7, 12, 9, 14, DARK);
  return prop('tile.lobster_pot', im);
}

/** Limewashed walls: a plain stretch, one with a window, one with a door. */
function limeWall(kind: 'plain' | 'window' | 'door'): SpriteDef {
  const r = rng(1300 + (kind === 'plain' ? 0 : kind === 'window' ? 1 : 2));
  const im = fill(PALE);
  im.rect(0, 0, 15, 1, GREY);
  im.rect(0, 15, 15, 15, GREY);
  im.rect(15, 0, 15, 15, GREY);
  speckle(im, r, GREY, 0.07);
  if (kind === 'window') {
    im.rect(4, 4, 11, 11, WOOD[1]);
    im.rect(5, 5, 10, 10, WATER[2]);
    im.rect(5, 5, 6, 6, WATER[3]);
    im.rect(7, 5, 8, 10, WOOD[1]);
    im.rect(5, 8, 10, 8, WOOD[1]);
  } else if (kind === 'door') {
    im.rect(3, 2, 12, 15, WOOD[1]);
    im.rect(4, 3, 11, 15, WOOD[2]);
    im.rect(7, 3, 8, 15, WOOD[1]);
    im.set(10, 9, FLAME[3]);
    im.rect(3, 2, 12, 2, WOOD[0]);
  }
  return toSprite(`tile.wall_lime${kind === 'plain' ? '' : `_${kind}`}`, 'core', ORIGIN_TILE, {
    base: im,
  });
}

/** The lighthouse: a banded shaft, white and red, and the lantern room above it. */
function lighthouse(kind: 'band_a' | 'band_b' | 'lamp'): SpriteDef {
  const im = new Img(16, 16);
  if (kind === 'lamp') {
    im.rect(2, 8, 13, 15, STONE[1]);
    im.rect(2, 8, 13, 8, STONE[3]);
    im.rect(4, 2, 11, 7, FLAME[3]);
    im.rect(4, 2, 11, 2, WOOD[0]);
    im.rect(4, 7, 11, 7, WOOD[0]);
    im.rect(7, 3, 8, 6, PALE);
    im.rect(3, 1, 12, 1, FLAME[0]);
    im.rect(6, 0, 9, 0, FLAME[0]);
    return prop('tile.lighthouse_lamp', im);
  }
  const c = kind === 'band_a' ? PALE : FLAME[1];
  const shade = kind === 'band_a' ? GREY : FLAME[0];
  im.rect(1, 0, 14, 15, c);
  im.rect(1, 0, 4, 15, kind === 'band_a' ? PALE : FLAME[2]);
  im.rect(11, 0, 14, 15, shade);
  im.rect(1, 0, 14, 0, shade);
  if (kind === 'band_a') im.rect(6, 6, 9, 9, WATER[1]);
  return prop(`tile.lighthouse_${kind}`, im);
}

/** A bar across a way that stays shut until its content ticket opens it (POW-M8-06). */
function sealedGate(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 0, 14, 15, STONE[1]);
  im.rect(1, 0, 14, 1, STONE[3]);
  im.rect(3, 3, 12, 15, WOOD[0]);
  for (const x of [4, 7, 10]) im.rect(x, 3, x, 15, WOOD[1]);
  im.rect(3, 7, 12, 7, STONE[2]);
  im.rect(3, 12, 12, 12, STONE[2]);
  im.rect(6, 9, 9, 10, STONE[3]);
  return prop('tile.sealed_gate', im);
}

function bollard(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(6, 7, 9, 14, WOOD[1]);
  im.rect(5, 6, 10, 7, WOOD[2]);
  im.rect(6, 8, 6, 14, WOOD[2]);
  im.rect(5, 11, 10, 11, GREY);
  return prop('tile.bollard', im);
}

function ropeLadder(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(5, 0, 5, 15, WOOD[2]);
  im.rect(10, 0, 10, 15, WOOD[2]);
  for (let y = 1; y < 16; y += 3) im.rect(5, y, 10, y, WOOD[1]);
  return mark('tile.rope_ladder', im);
}

function panEdge(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(0, 9, 15, 14, WOOD[1]);
  im.rect(0, 9, 15, 10, WOOD[2]);
  im.rect(0, 14, 15, 14, WOOD[0]);
  for (let x = 3; x < 16; x += 5) im.rect(x, 9, x, 14, WOOD[0]);
  return prop('tile.pan_edge', im);
}

function saltHeap(): SpriteDef {
  const r = rng(1310);
  const im = new Img(16, 16);
  for (let y = 5; y < 15; y++) {
    const half = Math.min(6, Math.floor((y - 4) * 0.8));
    im.rect(8 - half, y, 7 + half, y, PALE);
    im.rect(8 + Math.floor(half / 2), y, 7 + half, y, GREY);
  }
  speckle(im, r, 31, 0.15);
  return prop('tile.salt_heap', im);
}

function kelpRack(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(1, 4, 2, 15, WOOD[1]);
  im.rect(13, 4, 14, 15, WOOD[1]);
  im.rect(1, 4, 14, 5, WOOD[2]);
  for (const x of [4, 7, 10])
    for (let y = 6; y < 12; y++) im.set(x + (y % 2), y, y > 9 ? LEAF[0] : LEAF[1]);
  return prop('tile.kelp_rack', im);
}

/**
 * The ship's lantern far out at sea (regions/03 section 7): by day a dark speck on the sky line,
 * by night it carries the tile light in `atmosphere.ts`. A sprite, not an entity.
 */
function shipLantern(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(6, 12, 9, 12, STONE[0]);
  im.rect(7, 11, 8, 11, STONE[0]);
  im.rect(8, 8, 8, 10, WOOD[0]);
  im.set(9, 8, FLAME[2]);
  return mark('tile.ship_lantern', im);
}

/** Ironvale's furnace glow on the far skyline: a dark notch in the ridge, with a light by night. */
function farFurnace(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(5, 12, 10, 12, STONE[0]);
  im.rect(6, 11, 9, 11, STONE[0]);
  im.rect(7, 10, 8, 10, STONE[0]);
  im.set(8, 11, FLAME[1]);
  return mark('tile.far_furnace', im);
}

/** Dungeon-bound cairns and the like are drawn by the content ticket; the stacks' gull perch is a prop. */
function gullPerch(): SpriteDef {
  const im = new Img(16, 16);
  im.rect(6, 4, 9, 14, STONE[1]);
  im.rect(6, 4, 7, 14, STONE[2]);
  im.rect(5, 3, 10, 4, PALE);
  im.set(8, 2, PALE);
  im.rect(8, 1, 9, 1, FLAME[2]);
  return prop('tile.gull_perch', im);
}

/**
 * The sea with its surf: the deep colour with foam flecks that move between two phases, and a
 * foam rim where it meets the shore. The rim is the blob autotile's edge, so it follows the coast.
 */
function seaSource(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (const phase of [0, 1]) {
    const r = rng(1320);
    const im = fill(WATER[1]);
    for (let k = 0; k < 7; k++) {
      const x = Math.floor(r() * 12);
      const y = Math.floor(r() * 15);
      im.rect(x + phase * 2, y, x + phase * 2 + 2, y, WATER[2]);
    }
    for (let k = 0; k < 3; k++) {
      const x = Math.floor(r() * 14);
      const y = Math.floor(r() * 15);
      im.set(x + phase, y, WATER[3]);
    }
    frames[`flow_${phase}`] = im;
  }
  return toSprite('tile.sea', 'core', [0, 0], frames);
}

/**
 * Shallows: light water over the sand. Most of the tile is a pale blue with foam flecks that move
 * between two phases, and a scatter of holes lets the sand base show through, so it reads as water
 * you can see the bottom of. The rim is the blob autotile's edge, so it follows the shore.
 */
function shallowsSource(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (const phase of [0, 1]) {
    const r = rng(1330);
    const im = new Img(16, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const sandy = r() < 0.1;
        if (!sandy) im.set(x, y, (x * 3 + y * 7) % 11 === 0 ? WATER[3] : WATER[2]);
      }
    for (let k = 0; k < 5; k++) {
      const x = Math.floor(r() * 12);
      const y = Math.floor(r() * 15);
      im.rect(x + phase * 2, y, x + phase * 2 + 2, y, PALE);
    }
    frames[`flow_${phase}`] = im;
  }
  return toSprite('tile.shallows', 'core', [0, 0], frames);
}

/**
 * The water the avatar swims in, drawn over the lower body: an opaque strip that hides the legs
 * to the waist, with a foam crest whose waves swap between two phases (the stroke).
 */
function swimWave(v: number): SpriteDef {
  const im = new Img(16, 13);
  im.rect(0, 2, 15, 12, WATER[2]);
  im.rect(0, 8, 15, 12, WATER[1]);
  for (let x = 0; x < 16; x++) {
    const up = (x + v * 2) % 4 < 2;
    im.set(x, up ? 0 : 1, PALE);
    im.set(x, up ? 1 : 2, WATER[3]);
  }
  for (let x = 1 + v; x < 15; x += 4) {
    im.set(x, 5, WATER[3]);
    im.set((x + 2) % 16, 9, WATER[2]);
  }
  return toSprite(`fx.swim_wave_${v}`, 'core', [8, 12], { base: im });
}

/** A ripple ring that spreads from the swimmer: a broken ellipse, wider on the second phase. */
function swimRing(v: number): SpriteDef {
  const rx = 7 + v * 3;
  const ry = 3 + v * 1;
  const im = new Img(24, 12);
  for (let a = 0; a < 48; a++) {
    if (a % 6 === 5) continue;
    const t = (a / 48) * Math.PI * 2;
    im.set(
      12 + Math.round(Math.cos(t) * rx),
      6 + Math.round(Math.sin(t) * ry),
      v === 0 ? PALE : WATER[3],
    );
  }
  return toSprite(`fx.swim_ring_${v}`, 'core', [12, 6], { base: im });
}

/** The Market Hall's copper roof: standing seams in a warm orange, a bright ridge, a dark eave. */
function roofCopper(row: 0 | 1, col: 'l' | 'm' | 'r'): SpriteDef {
  const t = FLAME;
  const im = fill(t[2]);
  for (let x = 1; x < 16; x += 4) im.rect(x, 0, x, 15, t[1]);
  for (let x = 2; x < 16; x += 4) im.rect(x, 0, x, 15, t[3]);
  if (row === 0) {
    im.rect(0, 0, 15, 2, t[3]);
    im.rect(0, 3, 15, 3, t[1]);
  }
  if (row === 1) {
    im.rect(0, 13, 15, 15, WOOD[0]);
    im.rect(0, 12, 15, 12, t[0]);
  }
  if (col === 'l') im.rect(0, 0, 0, 15, DARK);
  if (col === 'r') im.rect(15, 0, 15, 15, DARK);
  if (row === 0) im.rect(0, 0, 15, 0, DARK);
  return toSprite(`tile.roof_copper_${row}${col}`, 'core', ORIGIN_TILE, { base: im });
}

/** A whitecap on open water in a storm: a broken dash of foam. Drawn over sea tiles, no outline. */
function whitecap(v: number): SpriteDef {
  const im = new Img(16, 16);
  const dashes: [number, number, number][] =
    v === 0
      ? [
          [2, 5, 5],
          [8, 9, 4],
          [4, 12, 3],
        ]
      : [
          [6, 3, 4],
          [1, 8, 4],
          [9, 12, 5],
        ];
  for (const [x, y, w] of dashes) {
    im.rect(x, y, x + w - 1, y, PALE);
    im.rect(x + 1, y + 1, x + w - 2, y + 1, WATER[3]);
  }
  return toSprite(`fx.whitecap_${v}`, 'core', [0, 0], { base: im });
}

export function saltreachSprites(): SpriteDef[] {
  return [
    sand(0),
    sand(1),
    wetSand(0),
    wetSand(1),
    salt(0),
    salt(1),
    autotileSprite({
      id: 'auto.surf',
      source: seaSource(),
      frames: ['flow_0', 'flow_1'],
      rim: PALE,
    }),
    autotileSprite({
      id: 'auto.shallows',
      source: shallowsSource(),
      frames: ['flow_0', 'flow_1'],
      rim: PALE,
    }),
    swimWave(0),
    swimWave(1),
    swimRing(0),
    swimRing(1),
    duneGrass(0),
    duneGrass(1),
    heather(0),
    heather(1),
    saltCrust(),
    tidePool(),
    kelp(),
    shell(),
    rockShelf(),
    seaStack(),
    netRack(),
    buoy(),
    lobsterPot(),
    limeWall('plain'),
    limeWall('window'),
    limeWall('door'),
    lighthouse('band_a'),
    lighthouse('band_b'),
    lighthouse('lamp'),
    sealedGate(),
    bollard(),
    ropeLadder(),
    panEdge(),
    saltHeap(),
    kelpRack(),
    shipLantern(),
    farFurnace(),
    gullPerch(),
    whitecap(0),
    whitecap(1),
    ...([0, 1] as const).flatMap((row) =>
      (['l', 'm', 'r'] as const).map((col) => roofCopper(row, col)),
    ),
  ];
}
