import type { SpriteDef } from '../types';
import {
  crownPuffs,
  Img,
  layCourses,
  leafMass,
  outlined,
  rng,
  shadedEllipse,
  type Tones4,
  toSprite,
} from './img';
import { doorIn, fill, scatter, windowIn, wrap } from './groundKit';

/*
 * The Crown's own art (POW-M9-08, regions/08-the-crown): open sky with the undersides of what still
 * hangs in it, the courts' cream paving with weeds in every joint, black storm rock, crownwoods in gold
 * leaf, hedges that were clipped into things once, and what is left of a palace. In the `region-8`
 * atlas. Seeded like the other generators, so the same code is the same art. Light from the top left.
 */

const GROUP = 'region-8' as const;
const DARK = 0;
const SOOT = 1;
const PALE = 3;
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const STONE: Tones4 = [16, 17, 18, 19];
const FLAME: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const GOLD: Tones4 = [44, 45, 46, 47];
/** The palace's stone: cream with a rosy shade, as nothing else in the game is. */
const CREAM: Tones4 = [37, 2, 19, PALE];
/** The rock the city stood on, and still does. */
const ROCK: Tones4 = [16, 17, 34, 35];
const ORIGIN_TILE = [8, 14] as const;

const ground = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, [0, 0], { base: im });
const prop = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, ORIGIN_TILE, { base: outlined(im) });
const mark = (id: string, im: Img): SpriteDef => toSprite(id, GROUP, ORIGIN_TILE, { base: im });
const tall = (id: string, im: Img): SpriteDef =>
  toSprite(id, GROUP, [Math.floor(im.w / 2), im.h - 2], { base: outlined(im) });

// ---- Ground

/** Open air, looking down through it: pale blue, long flat streaks of cloud. */
function sky(v: number): SpriteDef {
  const im = fill(WATER[3]);
  const streak = (x: number, y: number, n: number, c: number): void => {
    for (let i = 0; i < n; i++) wrap(im, x + i, y, c);
  };
  if (v === 0) {
    streak(1, 4, 9, METAL[3]);
    streak(3, 3, 4, PALE);
    streak(9, 12, 6, METAL[3]);
  } else {
    streak(6, 7, 11, METAL[3]);
    streak(8, 6, 5, PALE);
    streak(0, 14, 5, METAL[3]);
  }
  return ground(`tile.sky_${v}`, im);
}

/** The underside of the land, hanging in the air: earth and roots, then broken rock. Two rows deep. */
function skyUnder(v: number): SpriteDef[] {
  const r = rng(2200 + v);
  const top = new Img(16, 16);
  const tip = new Img(16, 16);
  for (let x = 0; x < 16; x++) {
    const n = 14 + Math.round(Math.sin(x * 0.9 + v * 2) * 1.5);
    for (let y = 0; y < Math.min(16, n + 3); y++) {
      const c = y < 2 ? ROCK[0] : y > 3 && y < 7 && (x * 5 + v * 3) % 13 < 6 ? ROCK[2] : ROCK[1];
      top.set(x, y, y > 11 && x % 5 === 4 ? ROCK[0] : c);
    }
    if (r() < 0.3) top.rect(x, 2, x, 3 + Math.floor(r() * 5), WOOD[1]);
  }
  for (let k = 0; k < 3; k++) {
    const cx = 2 + k * 5 + ((v * 3 + k) % 3);
    const len = 6 + ((k * 5 + v * 4) % 8);
    for (let y = 0; y < len; y++) {
      const w = Math.max(0, Math.round((1 - y / len) * 2.6));
      tip.rect(cx - w, y, cx + w, y, ROCK[1]);
      tip.set(cx - w, y, ROCK[2]);
      if (w > 0) tip.set(cx + w, y, ROCK[0]);
    }
  }
  return [mark(`tile.sky_under_${v}`, top), mark(`tile.sky_under_tip_${v}`, tip)];
}

/** The courts' paving: big cream slabs, a joint gone green here and there. */
function whitePave(v: number): SpriteDef {
  const r = rng(2210 + v);
  const im = fill(CREAM[2]);
  const seam = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const k = r();
        im.set(x, y, k < 0.24 ? LEAF[2] : k < 0.34 ? LEAF[1] : CREAM[1]);
      }
  };
  seam(0, 7, 15, 7);
  seam(0, 15, 15, 15);
  seam(v === 0 ? 5 : 11, 0, v === 0 ? 5 : 11, 7);
  seam(v === 0 ? 13 : 4, 8, v === 0 ? 13 : 4, 15);
  for (const y of [0, 8]) for (let x = 0; x < 16; x++) if (r() < 0.45) im.set(x, y, CREAM[3]);
  for (const [x, y] of scatter(r, 3)) if (r() < 0.25) wrap(im, x, y, CREAM[1]);
  return ground(`tile.whitepave_${v}`, im);
}

/** Storm rock: near black, run smooth where lightning has been, with a bright vein in it. */
function stormRock(v: number): SpriteDef {
  const r = rng(2220 + v);
  const im = fill(STONE[1]);
  for (const [x, y] of scatter(r, 4)) {
    const k = r();
    if (k < 0.34) {
      for (let i = 0; i < 4; i++) wrap(im, x + i, y, STONE[0]);
      wrap(im, x + 1, y - 1, STONE[2]);
      wrap(im, x + 2, y - 1, STONE[2]);
    } else if (k < 0.44) wrap(im, x, y, STONE[2]);
  }
  let y = 3 + v * 6;
  for (let x = 0; x < 16; x++) {
    if (x % 3 === 0) y = (y + (r() < 0.5 ? 1 : 15)) % 16;
    if (x > 3 && x < 13) im.set(x, y, x % 4 === 0 ? VIOLET[2] : VIOLET[1]);
  }
  return ground(`tile.stormrock_${v}`, im);
}

/** The undercity's streets: small dark cobbles, wet. */
function underCobble(v: number): SpriteDef {
  const im = fill(METAL[0]);
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 4; k++) {
      const x = k * 4 + (row % 2 ? 2 : 0);
      const y = row * 4;
      const wet = (k * 7 + row * 5 + v * 3) % 9 === 0;
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [2, 0],
        [0, 1],
        [1, 1],
        [2, 1],
        [1, 2],
      ] as const)
        wrap(im, x + dx, y + dy, STONE[1]);
      wrap(im, x, y, wet ? METAL[2] : STONE[2]);
      wrap(im, x + 1, y, wet ? METAL[2] : STONE[1]);
    }
  return ground(`tile.undercobble_${v}`, im);
}

/** The gilded halls' floor: dark tiles and gold ones, most of the gold worn off. */
function giltFloor(v: number): SpriteDef {
  const r = rng(2240 + v);
  const im = fill(CREAM[1]);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const gold = (i + j + v) % 2 === 0;
      const [x, y] = [i * 8, j * 8];
      im.rect(x, y, x + 7, y + 7, gold ? GOLD[1] : ROSE[0]);
      im.rect(x, y, x + 6, y, gold ? GOLD[2] : 36);
      im.rect(x + 7, y, x + 7, y + 7, gold ? GOLD[0] : DARK);
      im.rect(x, y + 7, x + 7, y + 7, gold ? GOLD[0] : DARK);
      if (gold)
        for (let k = 0; k < 7; k++)
          im.set(x + 1 + Math.floor(r() * 6), y + 1 + Math.floor(r() * 6), CREAM[1]);
    }
  return ground(`tile.giltfloor_${v}`, im);
}

/** The floor of the crownwood: gold leaves on dark earth, never raked. */
function goldLitter(v: number): SpriteDef {
  const r = rng(2250 + v);
  const im = fill(GOLD[0]);
  for (const [x, y] of scatter(r, 5)) {
    const k = r();
    if (k < 0.6) {
      wrap(im, x, y, GOLD[1]);
      wrap(im, x + 1, y, GOLD[1]);
      if (k < 0.26) wrap(im, x + 1, y - 1, GOLD[2]);
      if (k < 0.1) wrap(im, x + 2, y, FLAME[2]);
    } else if (k < 0.72) wrap(im, x, y, WOOD[1]);
  }
  return ground(`tile.goldlitter_${v}`, im);
}

/** The King's Road: long slabs laid across, a worn line of gold down each. */
function kingRoad(v: number): SpriteDef {
  const r = rng(2260 + v);
  const im = fill(CREAM[1]);
  for (const y of [0, 8]) {
    im.rect(0, y, 15, y, CREAM[2]);
    im.rect(0, y + 7, 15, y + 7, SOOT);
    for (let x = 0; x < 16; x++) if (r() < 0.55) im.set(x, y + 3, GOLD[r() < 0.4 ? 2 : 1]);
  }
  const cut = v === 0 ? [4, 12] : [9, 2];
  im.rect(cut[0]!, 0, cut[0]!, 7, SOOT);
  im.rect(cut[1]!, 8, cut[1]!, 15, SOOT);
  for (const [x, y] of scatter(r, 3)) if (r() < 0.4) wrap(im, x, y, CREAM[2]);
  return ground(`tile.kingroad_${v}`, im);
}

// ---- What lies on it

function marks(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img, r: () => number) => void, seed = 1): SpriteDef => {
    const im = new Img(16, 16);
    paint(im, rng(2270 + seed));
    return mark(id, im);
  };
  const tuft = (im: Img, x: number, y: number): void => {
    im.rect(x, y - 3, x, y, LEAF[1]);
    im.rect(x + 1, y - 5, x + 1, y, LEAF[2]);
    im.rect(x + 2, y - 4, x + 2, y, LEAF[1]);
    im.set(x + 1, y - 5, LEAF[3]);
  };
  return [
    draw('tile.pave_weed_0', (im) => {
      tuft(im, 3, 12);
      tuft(im, 9, 8);
      im.rect(9, 1, 11, 2, ROSE[3]);
    }),
    draw('tile.pave_weed_1', (im) => {
      tuft(im, 6, 13);
      tuft(im, 11, 12);
      im.rect(6, 6, 8, 7, GOLD[3]);
      im.set(12, 7, PALE);
    }),
    draw('tile.pave_crack', (im, r) => {
      let y = 4;
      for (let x = 1; x < 15; x++) {
        im.set(x, y, SOOT);
        if (r() < 0.55) y += r() < 0.6 ? 1 : -1;
        if (x === 7) for (let k = 0; k < 5; k++) im.set(x + (k >> 1), y + k, SOOT);
      }
    }),
    draw('tile.gold_leaves', (im, r) => {
      for (const [x, y] of scatter(r, 4)) {
        const c = GOLD[1 + Math.floor(r() * 2)] as number;
        im.rect(x, y, x + 1, y, c);
        im.set(x + 1, y - 1, r() < 0.3 ? FLAME[2] : GOLD[3]);
      }
    }),
    draw('tile.storm_scorch', (im) => {
      shadedEllipse(im, 8, 9, 6, 4, [DARK, DARK, STONE[0], STONE[0]]);
      for (const [x, y] of [
        [1, 4],
        [14, 5],
        [3, 14],
        [13, 14],
        [8, 2],
      ] as const)
        im.set(x, y, STONE[0]);
      im.rect(7, 8, 9, 9, VIOLET[2]);
      im.set(8, 8, VIOLET[3]);
    }),
    // A worn edge, brass let into it: a stone stops here.
    draw('tile.stone_landing', (im) => {
      im.rect(1, 1, 14, 14, CREAM[1]);
      im.rect(2, 2, 13, 13, CREAM[3]);
      im.rect(3, 3, 12, 12, CREAM[2]);
      for (const [x, y] of [
        [2, 2],
        [12, 2],
        [2, 12],
        [12, 12],
      ] as const)
        im.rect(x, y, x + 1, y + 1, GOLD[2]);
      im.rect(6, 7, 9, 8, GOLD[1]);
      im.rect(7, 6, 8, 9, GOLD[1]);
    }),
    draw('tile.carpet_court', (im) => {
      im.rect(0, 0, 15, 15, FLAME[0]);
      im.rect(0, 0, 1, 15, GOLD[1]);
      im.rect(14, 0, 15, 15, GOLD[1]);
      for (let y = 1; y < 16; y += 5) im.rect(6, y, 9, y + 1, FLAME[1]);
    }),
  ];
}

// ---- Rock and plants

/** The scarp and the undercity's walls: old masonry built onto grey rock. */
function cliffs(): SpriteDef[] {
  const r = rng(2280);
  const face = fill(STONE[1]);
  layCourses(face, r, [STONE[0], STONE[0], STONE[1], STONE[2]], [5, 5, 6], 0, 0.4);
  for (let k = 0; k < 5; k++) {
    const x = Math.floor(r() * 16);
    face.rect(x, 0, x, 2 + Math.floor(r() * 5), LEAF[k % 2 ? 1 : 0]);
  }
  face.rect(0, 15, 15, 15, DARK);
  const top = fill(STONE[0]);
  for (const [x, y] of scatter(r, 3)) {
    for (let i = 0; i < 4; i++) wrap(top, x + i, y, STONE[1]);
    if (r() < 0.3) wrap(top, x, y - 1, LEAF[1]);
  }
  return [mark('tile.crown_cliff', face), mark('tile.crown_cliff_top', top)];
}

/** A piece of what fell: a block with a bit of a molding on it, or plain rock with moss. */
function rubble(v: number): SpriteDef {
  const im = new Img(16, 16);
  if (v === 0) {
    shadedEllipse(im, 7.5, 10, 6.5, 4.6, CREAM);
    im.rect(4, 5, 11, 9, CREAM[2]);
    im.rect(4, 5, 11, 5, CREAM[3]);
    im.rect(4, 7, 11, 7, GOLD[1]);
    im.rect(10, 6, 11, 12, CREAM[1]);
  } else {
    shadedEllipse(im, 8, 9.5, 6.4, 5, STONE);
    im.rect(4, 6, 8, 6, LEAF[2]);
    im.rect(3, 7, 6, 7, LEAF[1]);
  }
  return prop(`tile.crown_rock_${v}`, im);
}

/** A tooth of black rock with a glass tip, twice a person's height: lightning likes it. */
function stormSpire(v: number): SpriteDef {
  const im = new Img(16, 40);
  const lean = v ? 3 : -2;
  for (let y = 3; y < 39; y++) {
    const t = (y - 3) / 36;
    const w = Math.max(0, Math.round(t * 6));
    const x = 8 + Math.round((1 - t) * lean);
    im.rect(x - w, y, x + w, y, STONE[0]);
    im.rect(x - w, y, x - Math.floor(w / 3), y, STONE[1]);
    im.set(x - w, y, STONE[2]);
    if ((y + v * 4) % 9 === 0 && w > 1) im.rect(x - 1, y, x + 1, y + 1, VIOLET[1]);
    if (y < 11) im.rect(x - w, y, x + w, y, y < 7 ? VIOLET[3] : VIOLET[2]);
  }
  return toSprite(`tile.storm_spire_${v}`, GROUP, [8, 38], { base: outlined(im) });
}

/** A crownwood: a white trunk banded like birch, and a crown of leaf the color of coin. */
function crownwood(v: number): SpriteDef[] {
  const trunk = new Img(16, 16);
  for (let y = 0; y < 15; y++) {
    const w = y > 11 ? 4 : 3;
    trunk.rect(8 - w, y, 7 + w, y, CREAM[2]);
    trunk.rect(8 - w, y, 9 - w, y, CREAM[3]);
    trunk.rect(6 + w, y, 7 + w, y, CREAM[1]);
    if ((y + v * 2) % 5 === 1) trunk.rect(6, y, 9, y, SOOT);
  }
  trunk.rect(3, 14, 12, 14, GOLD[0]);
  const crown = new Img(52, 48);
  const r = rng(2290 + v);
  leafMass(
    crown,
    r,
    crownPuffs(r, 26, 23, 23, 20 - v * 2, 9),
    [4, GOLD[0], GOLD[1], GOLD[2], GOLD[3]],
    0.08,
  );
  return [
    toSprite(`tile.crownwood_${v}_trunk`, GROUP, ORIGIN_TILE, { base: outlined(trunk) }),
    toSprite(`tile.crownwood_${v}_canopy`, GROUP, [26, 43], { base: outlined(crown) }),
  ];
}

/** The terraces' hedges, still more or less the shapes somebody once cut them into. */
function hedges(): SpriteDef[] {
  const leafy = (im: Img, seed: number): void => {
    const r = rng(seed);
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const c = im.get(x, y);
        if (c === null || r() > 0.2) continue;
        im.set(x, y, c === LEAF[2] ? LEAF[3] : c === LEAF[1] ? LEAF[2] : LEAF[1]);
      }
  };
  const block = new Img(16, 20);
  block.rect(0, 4, 15, 18, LEAF[1]);
  block.rect(0, 1, 15, 6, LEAF[2]);
  block.rect(0, 15, 15, 18, LEAF[0]);
  leafy(block, 2300);
  const ball = new Img(16, 20);
  ball.rect(7, 13, 8, 18, WOOD[1]);
  shadedEllipse(ball, 8, 8, 6.6, 6.6, LEAF);
  leafy(ball, 2301);
  const spire = new Img(16, 36);
  for (let y = 2; y < 33; y++) {
    const w = 1 + Math.floor((((y - 2) % 11) / 11) * 5) + (y > 24 ? 1 : 0);
    spire.rect(8 - w, y, 7 + w, y, LEAF[1]);
    spire.rect(8 - w, y, 7, y, LEAF[2]);
    spire.set(7 + w, y, LEAF[0]);
  }
  spire.rect(7, 32, 8, 34, WOOD[1]);
  leafy(spire, 2302);
  // A stag. One of these is always a little nearer than it was.
  const stag = new Img(24, 28);
  shadedEllipse(stag, 11, 16, 8, 5, LEAF);
  shadedEllipse(stag, 18, 10, 3.6, 4, LEAF);
  for (const x of [5, 8, 14, 17]) stag.rect(x, 19, x + 1, 26, LEAF[1]);
  for (const [x, y] of [
    [16, 5],
    [15, 3],
    [14, 2],
    [20, 5],
    [21, 3],
    [22, 2],
    [17, 3],
    [19, 3],
  ] as const)
    stag.rect(x, y, x, y + 2, LEAF[1]);
  leafy(stag, 2303);
  return [
    tall('tile.hedge_block', block),
    tall('tile.hedge_ball', ball),
    tall('tile.hedge_spire', spire),
    tall('tile.hedge_stag', stag),
  ];
}

// ---- What was built

/** The palace's walls: cream blocks, a gold string course, tall windows with nothing behind them. */
function wall(kind: 'plain' | 'window' | 'door' | 'top' | 'broken'): SpriteDef {
  const im = fill(CREAM[2]);
  layCourses(im, rng(2310), [CREAM[0], CREAM[1], CREAM[2], CREAM[3]], [5, 5, 6], 0, 0.3);
  if (kind === 'plain') im.rect(0, 2, 15, 2, GOLD[1]);
  if (kind === 'window') {
    windowIn(im, 4, 2, 11, 13, WATER, [GOLD[0], GOLD[1], GOLD[2], GOLD[3]]);
  }
  if (kind === 'door') doorIn(im, 2, 1, 13, CREAM[1], GOLD[2]);
  if (kind === 'top') {
    im.rect(0, 0, 15, 11, CREAM[3]);
    im.rect(0, 0, 15, 1, CREAM[1]);
    im.rect(0, 10, 15, 11, GOLD[1]);
    im.rect(0, 12, 15, 12, CREAM[0]);
  }
  if (kind === 'broken')
    for (let x = 0; x < 16; x++) {
      const h = 4 + Math.round(Math.sin(x * 0.8) * 2 + ((x * 7) % 5) * 0.6);
      for (let y = 0; y < h; y++) im.set(x, y, null);
      im.set(x, h, CREAM[3]);
    }
  return mark(`tile.wall_crown${kind === 'plain' ? '' : `_${kind}`}`, im);
}

function column(broken: boolean): SpriteDef {
  const im = new Img(16, broken ? 26 : 52);
  const foot = im.h - 3;
  for (let y = broken ? 9 : 5; y <= foot; y++) {
    im.rect(4, y, 11, y, CREAM[2]);
    im.rect(4, y, 5, y, CREAM[3]);
    im.rect(10, y, 11, y, CREAM[1]);
    im.set(7, y, CREAM[1]);
  }
  if (!broken) {
    im.rect(2, 2, 13, 5, GOLD[1]);
    im.rect(2, 2, 13, 2, GOLD[3]);
    im.rect(3, 6, 12, 6, CREAM[0]);
  } else {
    for (const [x, y] of [
      [4, 9],
      [5, 9],
      [6, 9],
      [4, 10],
    ] as const)
      im.set(x, y, null);
    im.rect(8, 8, 11, 9, LEAF[2]);
  }
  im.rect(2, foot - 2, 13, foot, CREAM[1]);
  im.rect(2, foot - 2, 12, foot - 2, CREAM[3]);
  return toSprite(broken ? 'tile.crown_column_broken' : 'tile.crown_column', GROUP, [8, im.h - 2], {
    base: outlined(im),
  });
}

/** A gilded pillar, and one that has been scraped as high as somebody could reach. */
function giltPillar(scraped: boolean): SpriteDef {
  const im = new Img(16, 44);
  for (let y = 4; y < 42; y++) {
    const bare = scraped && y > 22;
    const t = bare ? CREAM : GOLD;
    im.rect(4, y, 11, y, t[1]);
    im.rect(4, y, 5, y, t[bare ? 2 : 3]);
    im.rect(10, y, 11, y, t[0]);
    if ((y * 2) % 7 < 2 && !bare) im.rect(6, y, 9, y, GOLD[2]);
  }
  im.rect(2, 1, 13, 4, GOLD[2]);
  im.rect(2, 1, 13, 1, GOLD[3]);
  im.rect(2, 39, 13, 42, CREAM[1]);
  return toSprite(scraped ? 'tile.gilt_pillar_scraped' : 'tile.gilt_pillar', GROUP, [8, 42], {
    base: outlined(im),
  });
}

/** A footman in stone on a plinth, hands folded, looking at whoever comes by. */
function statue(empty: boolean): SpriteDef {
  const im = new Img(16, 36);
  im.rect(2, 26, 13, 34, CREAM[1]);
  im.rect(2, 26, 13, 27, CREAM[3]);
  im.rect(5, 29, 10, 31, GOLD[1]);
  if (!empty) {
    shadedEllipse(im, 8, 6, 3.2, 3.6, STONE);
    im.rect(5, 9, 10, 20, STONE[2]);
    im.rect(5, 9, 6, 20, STONE[3]);
    im.rect(10, 9, 10, 20, STONE[1]);
    im.rect(4, 11, 4, 16, STONE[2]);
    im.rect(11, 11, 11, 16, STONE[1]);
    im.rect(6, 14, 9, 15, STONE[3]);
    im.rect(6, 21, 7, 25, STONE[2]);
    im.rect(9, 21, 10, 25, STONE[1]);
    im.set(7, 6, DARK);
    im.set(9, 6, DARK);
  } else {
    im.rect(6, 25, 7, 25, STONE[1]);
    im.rect(9, 25, 10, 25, STONE[1]);
  }
  return toSprite(empty ? 'tile.plinth_empty' : 'tile.statue_footman', GROUP, [8, 34], {
    base: outlined(im),
  });
}

/** The king, or most of him: a seated figure three tiles high whose head is somewhere else. */
function statueKing(): SpriteDef {
  const im = new Img(40, 60);
  im.rect(3, 48, 36, 57, CREAM[1]);
  im.rect(3, 48, 36, 49, CREAM[3]);
  im.rect(12, 52, 27, 54, GOLD[1]);
  im.rect(8, 14, 31, 47, STONE[1]);
  im.rect(8, 14, 10, 47, STONE[2]);
  im.rect(12, 16, 27, 34, STONE[2]);
  im.rect(12, 16, 16, 34, STONE[3]);
  im.rect(14, 13, 25, 16, STONE[3]);
  im.rect(17, 11, 22, 13, STONE[1]);
  im.rect(10, 34, 29, 40, STONE[3]);
  im.rect(11, 40, 17, 47, STONE[2]);
  im.rect(22, 40, 28, 47, STONE[1]);
  im.rect(28, 24, 33, 28, STONE[2]);
  im.rect(31, 8, 32, 47, GOLD[1]);
  im.rect(30, 5, 33, 8, GOLD[2]);
  im.rect(14, 11, 16, 12, LEAF[2]);
  return tall('tile.statue_king', im);
}

/** The fountain in the first court, still running, though nothing feeds it. */
function fountain(): SpriteDef {
  const im = new Img(52, 48);
  shadedEllipse(im, 26, 35, 24, 11, CREAM);
  shadedEllipse(im, 26, 33, 20, 8, [WATER[1], WATER[1], WATER[2], WATER[3]]);
  im.rect(23, 14, 28, 32, CREAM[2]);
  im.rect(23, 14, 24, 32, CREAM[3]);
  shadedEllipse(im, 26, 15, 10, 4, CREAM);
  shadedEllipse(im, 26, 14, 8, 2.6, [WATER[2], WATER[2], WATER[3], PALE]);
  im.rect(25, 4, 26, 12, WATER[3]);
  im.rect(24, 3, 27, 4, PALE);
  for (const s of [-1, 1])
    for (let k = 0; k < 12; k++)
      im.set(26 + s * (8 + Math.round(k * 0.45)), 16 + k, k % 3 ? WATER[3] : PALE);
  return toSprite('tile.crown_fountain', GROUP, [26, 44], { base: outlined(im) });
}

/** An arch with its top gone, wide enough for a coach. */
function brokenArch(): SpriteDef {
  const im = new Img(56, 60);
  for (const [x, top] of [
    [3, 6],
    [42, 18],
  ] as const) {
    im.rect(x, top, x + 10, 57, CREAM[2]);
    im.rect(x, top, x + 2, 57, CREAM[3]);
    im.rect(x + 8, top, x + 10, 57, CREAM[1]);
    for (let y = top + 6; y < 57; y += 8) im.rect(x, y, x + 10, y, CREAM[1]);
  }
  for (let k = 0; k < 22; k++) {
    const a = Math.PI - (k / 40) * Math.PI;
    const x = Math.round(27 + Math.cos(a) * 20);
    const y = Math.round(22 - Math.sin(a) * 18);
    im.rect(x - 3, y - 3, x + 3, y + 3, k % 5 === 0 ? CREAM[1] : CREAM[2]);
    im.rect(x - 3, y - 3, x + 1, y - 3, CREAM[3]);
  }
  im.rect(4, 3, 12, 6, GOLD[2]);
  im.rect(41, 15, 50, 18, LEAF[2]);
  return toSprite('tile.crown_arch', GROUP, [28, 57], { base: outlined(im) });
}

/** The Cold Forge: a hood as wide as a house over a hearth you could park a cart in. Cold, or lit. */
function coldForge(lit: boolean): SpriteDef {
  const im = new Img(100, 92);
  layCourses(
    im,
    rng(2320),
    [DARK, STONE[0], STONE[1], STONE[2]],
    Array(18).fill(5) as number[],
    0,
    0.3,
  );
  for (let y = 0; y < 92; y++)
    for (let x = 0; x < 100; x++) {
      const half = y < 26 ? 15 : y < 52 ? 15 + (y - 26) * 1.28 : 48;
      if (Math.abs(x - 49.5) > half || y > 89) im.set(x, y, null);
    }
  im.rect(35, 1, 64, 4, STONE[3]);
  im.rect(3, 50, 96, 54, GOLD[1]);
  im.rect(3, 50, 96, 50, GOLD[3]);
  // The mouth.
  for (let y = 58; y < 90; y++) {
    const w = y < 68 ? Math.round(Math.sqrt(1 - ((68 - y) / 11) ** 2) * 28) : 28;
    im.rect(50 - w, y, 49 + w, y, DARK);
  }
  im.rect(24, 84, 75, 89, SOOT);
  const r = rng(2321);
  for (let x = 26; x < 74; x += 4) {
    const h = 4 + Math.floor(r() * 4);
    shadedEllipse(im, x + 1, 86 - h / 2, 3, 3, lit ? FLAME : [DARK, SOOT, 2, 19]);
  }
  if (lit) {
    for (const [cx, top, half, c] of [
      [49, 62, 14, FLAME[1]],
      [40, 68, 7, FLAME[1]],
      [60, 67, 7, FLAME[1]],
      [49, 68, 9, FLAME[2]],
      [49, 75, 6, FLAME[3]],
      [49, 80, 4, PALE],
    ] as const)
      for (let y = top; y < 87; y++) {
        const k = (y - top) / (87 - top);
        const w = Math.round(Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.6) * half);
        const s = Math.round(Math.sin(y * 0.45 + cx) * (1 - k) * 2);
        im.rect(cx - w + s, y, cx + w + s, y, c);
      }
    im.rect(20, 57, 79, 57, FLAME[2]);
  }
  for (const x of [8, 86]) {
    im.rect(x, 60, x + 5, 74, GOLD[1]);
    im.rect(x, 60, x + 1, 74, GOLD[3]);
  }
  return toSprite(lit ? 'prop.cold_forge_lit' : 'prop.cold_forge', GROUP, [50, 88], {
    base: outlined(im),
  });
}

/** The skysteel anvil: pale blue iron on a block of the palace. */
function skyAnvil(): SpriteDef {
  const im = new Img(24, 20);
  im.rect(6, 11, 17, 18, CREAM[1]);
  im.rect(6, 11, 17, 11, CREAM[3]);
  im.rect(2, 4, 21, 8, METAL[2]);
  im.rect(2, 4, 21, 5, METAL[3]);
  im.rect(0, 5, 3, 6, METAL[2]);
  im.rect(8, 8, 15, 11, METAL[1]);
  im.rect(9, 5, 14, 5, PALE);
  return toSprite('prop.sky_anvil', GROUP, [12, 17], { base: outlined(im) });
}

/** A stair in the paving down to the undercity, and the foot of one with daylight at the top. */
function stair(up: boolean): SpriteDef {
  const im = new Img(28, 26);
  im.rect(2, 2, 25, 24, STONE[1]);
  im.rect(2, 2, 25, 3, CREAM[3]);
  im.rect(2, 2, 3, 24, CREAM[2]);
  im.rect(24, 4, 25, 24, CREAM[1]);
  for (let k = 0; k < 7; k++) {
    // Each step a little darker, away from the light.
    const n = up ? 6 - k : k;
    const [lit, dim] = (
      [
        [CREAM[3], CREAM[2]],
        [CREAM[2], STONE[2]],
        [STONE[3], STONE[2]],
        [STONE[2], STONE[1]],
        [STONE[1], STONE[0]],
        [STONE[0], SOOT],
        [SOOT, DARK],
      ] as const
    )[up ? 6 - n : 6 - n]!;
    im.rect(5, 4 + k * 3, 22, 5 + k * 3, lit);
    im.rect(5, 6 + k * 3, 22, 6 + k * 3, dim);
  }
  return toSprite(up ? 'prop.cr_stair_up' : 'prop.cr_stair_down', GROUP, [14, 22], {
    base: outlined(im),
  });
}

/** A tent of the First Camp: patched canvas on a ridge pole, each a different trip's color. */
function campTent(v: number): SpriteDef {
  const cloth = ([WATER, FLAME, LEAF] as const)[v] as Tones4;
  const im = new Img(44, 36);
  for (let y = 4; y < 33; y++) {
    const w = 2 + Math.round((y - 4) * 0.66);
    im.rect(22 - w, y, 21 + w, y, cloth[1]);
    im.rect(22 - w, y, 22 - Math.round(w * 0.5), y, cloth[2]);
    im.rect(21 + Math.round(w * 0.6), y, 21 + w, y, cloth[0]);
  }
  for (let y = 13; y < 33; y++) {
    const w = Math.round((y - 13) * 0.32);
    im.rect(22 - w, y, 21 + w, y, DARK);
    im.set(22 - w, y, cloth[3]);
  }
  im.rect(12, 20, 16, 24, PALE);
  im.rect(12, 20, 16, 20, STONE[3]);
  im.rect(21, 1, 22, 6, WOOD[2]);
  return toSprite(`tile.crown_tent_${v}`, GROUP, [22, 33], { base: outlined(im) });
}

/** The Woodward's lodge: white logs under a roof of gold shingle, a saw on the wall. */
function lodge(): SpriteDef {
  const im = new Img(84, 68);
  im.rect(6, 34, 77, 65, CREAM[2]);
  for (let y = 34; y < 66; y += 5) {
    im.rect(6, y, 77, y, CREAM[3]);
    im.rect(6, y + 4, 77, y + 4, CREAM[1]);
  }
  for (let y = 6; y < 38; y++) {
    const w = 18 + Math.round((y - 6) * 0.74);
    for (let x = 42 - w; x < 42 + w; x++) {
      const k = (x + (Math.floor(y / 4) % 2) * 3) % 6;
      im.set(x, y, y % 4 === 3 ? GOLD[0] : k === 0 ? GOLD[0] : k < 3 ? GOLD[2] : GOLD[1]);
    }
  }
  im.rect(57, 1, 64, 18, STONE[1]);
  im.rect(57, 1, 59, 18, STONE[2]);
  im.rect(35, 44, 48, 65, WOOD[0]);
  im.rect(36, 45, 47, 65, WOOD[2]);
  for (const x of [39, 43]) im.rect(x, 45, x, 65, WOOD[1]);
  im.rect(45, 55, 46, 56, GOLD[2]);
  for (const x of [13, 59]) windowIn(im, x, 44, x + 11, 54, GOLD);
  im.rect(13, 60, 26, 61, METAL[2]);
  for (let x = 13; x < 27; x += 2) im.set(x, 62, METAL[1]);
  return toSprite('tile.woodward_lodge', GROUP, [42, 65], { base: outlined(im) });
}

/** The Lightning House: a thin tower with a rod as long again on top, and scorch all down one side. */
function lightningHouse(): SpriteDef {
  const im = new Img(64, 176);
  im.rect(31, 2, 32, 50, METAL[1]);
  im.rect(31, 2, 31, 50, METAL[3]);
  for (const y of [14, 28]) shadedEllipse(im, 32, y, 5, 5, GOLD);
  im.rect(29, 0, 34, 3, PALE);
  for (let y = 48; y < 172; y++) {
    const w = y < 66 ? 4 + Math.round((y - 48) * 0.8) : 18 + Math.round((y - 66) * 0.05);
    const roof = y < 66;
    im.rect(32 - w, y, 31 + w, y, roof ? METAL[1] : STONE[2]);
    im.rect(32 - w, y, 32 - w + 5, y, roof ? METAL[2] : STONE[3]);
    im.rect(31 + w - 5, y, 31 + w, y, roof ? METAL[0] : STONE[1]);
    if (!roof && y % 9 === 0) im.rect(32 - w, y, 31 + w, y, STONE[1]);
  }
  im.rect(8, 64, 55, 67, METAL[0]);
  im.rect(8, 64, 55, 64, METAL[2]);
  let x = 44;
  const r = rng(2330);
  for (let y = 68; y < 170; y++) {
    if (y % 5 === 0) x += r() < 0.5 ? 2 : -2;
    im.rect(x, y, x + 1 + (y % 3), y, SOOT);
    if (y % 12 < 3) im.set(x, y, VIOLET[2]);
  }
  for (const [wx, wy] of [
    [20, 78],
    [20, 104],
    [20, 130],
  ] as const)
    windowIn(im, wx, wy, wx + 9, wy + 12, GOLD, METAL);
  im.rect(24, 150, 39, 171, DARK);
  im.rect(26, 152, 37, 171, WOOD[2]);
  im.rect(31, 152, 31, 171, WOOD[0]);
  im.rect(35, 161, 36, 162, GOLD[2]);
  return toSprite('tile.lightning_house', GROUP, [32, 172], { base: outlined(im) });
}

/** The palace's front, four stories and a dome with a hole in it, seen from anywhere in the region. */
function palace(): SpriteDef {
  const im = new Img(160, 176);
  const body = (x0: number, y0: number, x1: number, y1: number): void => {
    im.rect(x0, y0, x1, y1, CREAM[2]);
    im.rect(x0, y0, x0 + 3, y1, CREAM[3]);
    im.rect(x1 - 4, y0, x1, y1, CREAM[1]);
    im.rect(x0, y0, x1, y0 + 1, GOLD[2]);
    im.rect(x0, y0 + 2, x1, y0 + 3, CREAM[0]);
  };
  shadedEllipse(im, 80, 52, 34, 36, GOLD);
  for (let k = -3; k <= 3; k++) {
    for (let y = 18; y < 54; y++) {
      const w = Math.sqrt(Math.max(0, 1 - ((y - 52) / 36) ** 2));
      im.set(Math.round(80 + k * 9.6 * w), y, GOLD[0]);
    }
  }
  // Where something went out through the top.
  for (let y = 16; y < 40; y++)
    for (let x = 88; x < 112; x++)
      if (Math.hypot((x - 100) / 11, (y - 26) / 11) + ((x * 5 + y * 3) % 7) * 0.03 < 1)
        im.set(x, y, WATER[3]);
  im.rect(79, 6, 80, 20, GOLD[1]);
  im.rect(77, 4, 82, 6, GOLD[3]);
  body(40, 54, 119, 100);
  body(20, 92, 139, 172);
  body(4, 116, 34, 172);
  body(125, 116, 155, 172);
  for (const x of [48, 62, 90, 104]) windowIn(im, x, 64, x + 7, 88, WATER, GOLD);
  for (const [x, y] of [
    [28, 102],
    [46, 102],
    [106, 102],
    [124, 102],
    [28, 134],
    [46, 134],
    [106, 134],
    [124, 134],
    [10, 126],
    [142, 126],
    [10, 148],
    [142, 148],
  ] as const)
    windowIn(im, x, y, x + 8, y + 18, WATER, GOLD);
  for (const x of [60, 72, 86, 98]) {
    im.rect(x, 112, x + 4, 172, CREAM[3]);
    im.rect(x + 4, 112, x + 4, 172, CREAM[1]);
  }
  im.rect(56, 106, 107, 112, CREAM[3]);
  im.rect(56, 111, 107, 112, GOLD[1]);
  im.rect(77, 128, 84, 172, DARK);
  im.rect(77, 124, 84, 128, DARK);
  im.rect(75, 130, 76, 172, GOLD[2]);
  im.rect(85, 130, 86, 172, GOLD[2]);
  for (let k = 0; k < 3; k++)
    im.rect(52 - k * 4, 170 + k, 111 + k * 4, 170 + k, CREAM[k % 2 ? 1 : 3]);
  // A crack all the way up one side, and ivy.
  let cx = 118;
  for (let y = 172; y > 60; y--) {
    if (y % 4 === 0) cx += ((y * 7) % 5) - 2.2 > 0 ? 1 : -1;
    im.set(Math.round(cx), y, SOOT);
  }
  const r = rng(2340);
  for (let k = 0; k < 160; k++) {
    const x = 20 + Math.floor(r() * 26);
    const y = 172 - Math.floor(r() * r() * 70);
    im.rect(x, y, x + 1, y, LEAF[r() < 0.5 ? 1 : 2]);
  }
  return toSprite('tile.crown_palace', GROUP, [80, 172], { base: outlined(im) });
}

/** The Keep in Pieces: a gate tower, whole, and two rooms of a castle hanging off it on chains. */
function keepFront(): SpriteDef {
  const im = new Img(112, 104);
  const chunk = (x0: number, y0: number, x1: number, y1: number): void => {
    im.rect(x0, y0, x1, y1, STONE[2]);
    im.rect(x0, y0, x0 + 2, y1, STONE[3]);
    im.rect(x1 - 3, y0, x1, y1, STONE[1]);
    for (let y = y0 + 6; y < y1; y += 7) im.rect(x0, y, x1, y, STONE[1]);
    for (let x = x0; x < x1 - 2; x += 7) im.rect(x, y0 - 4, x + 3, y0, STONE[2]);
  };
  chunk(36, 20, 75, 101);
  chunk(3, 34, 26, 62);
  chunk(86, 14, 108, 48);
  for (const [x0, x1, y0] of [
    [3, 26, 63],
    [86, 108, 49],
  ] as const)
    for (let x = x0; x <= x1; x++) {
      const h = 4 + ((x * 5) % 9);
      im.rect(x, y0, x, y0 + h, x % 3 ? STONE[1] : STONE[0]);
    }
  const chain = (ax: number, ay: number, bx: number, by: number): void => {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + ((bx - ax) * i) / n);
      const y = Math.round(ay + ((by - ay) * i) / n + Math.sin((i / n) * Math.PI) * 5);
      im.rect(x, y, x, y + 1, i % 4 < 2 ? METAL[2] : METAL[0]);
    }
  };
  chain(26, 40, 36, 32);
  chain(26, 58, 36, 70);
  chain(75, 30, 86, 22);
  chain(75, 64, 86, 44);
  for (let y = 70; y < 102; y++) {
    const w = y < 80 ? Math.round(Math.sqrt(1 - ((80 - y) / 10) ** 2) * 11) : 11;
    im.rect(56 - w, y, 55 + w, y, DARK);
  }
  im.rect(46, 60, 65, 64, GOLD[1]);
  for (const [x, y] of [
    [12, 42],
    [94, 26],
    [52, 34],
  ] as const) {
    im.rect(x, y, x + 5, y + 11, DARK);
    im.rect(x, y + 12, x + 6, y + 12, STONE[3]);
  }
  return toSprite('tile.keep_front', GROUP, [56, 100], { base: outlined(im) });
}

/** The Empty Garrison: a long barracks, a drum over the door, and every window the same. */
function garrisonFront(): SpriteDef {
  const im = new Img(128, 72);
  im.rect(2, 24, 125, 69, STONE[2]);
  layCoursesIn(im, 2, 24, 125, 69);
  for (let y = 4; y < 26; y++) {
    const inset = Math.round((26 - y) * 0.5);
    for (let x = inset; x < 128 - inset; x++)
      im.set(x, y, y % 4 === 3 ? FLAME[0] : (x + (y >> 2) * 3) % 6 === 0 ? FLAME[0] : FLAME[1]);
    im.rect(inset, y, 40, y, y % 4 === 0 ? FLAME[2] : FLAME[1]);
  }
  for (let x = 8; x < 120; x += 14) {
    if (x > 48 && x < 72) continue;
    windowIn(im, x, 36, x + 7, 50, [DARK, SOOT, STONE[0], STONE[1]], METAL);
  }
  im.rect(54, 38, 73, 71, STONE[3]);
  im.rect(56, 40, 71, 71, DARK);
  shadedEllipse(im, 64, 31, 8, 6, FLAME);
  im.rect(56, 30, 72, 31, GOLD[2]);
  shadedEllipse(im, 64, 28, 7, 2.4, CREAM);
  return toSprite('tile.garrison_front', GROUP, [64, 68], { base: outlined(im) });
}

function layCoursesIn(im: Img, x0: number, y0: number, x1: number, y1: number): void {
  for (let y = y0; y <= y1; y++) {
    if ((y - y0) % 7 === 6) im.rect(x0, y, x1, y, STONE[1]);
    else if ((y - y0) % 7 === 0) im.rect(x0, y, x1, y, STONE[3]);
    for (let x = x0 + (Math.floor((y - y0) / 7) % 2 ? 5 : 0); x <= x1; x += 11)
      im.set(x, y, STONE[1]);
  }
}

/** The Long Evening: a banquet hall with every window lit, as it has been for a very long time. */
function eveningFront(): SpriteDef {
  const im = new Img(112, 76);
  im.rect(3, 26, 108, 73, CREAM[2]);
  im.rect(3, 26, 6, 73, CREAM[3]);
  im.rect(104, 26, 108, 73, CREAM[1]);
  for (let y = 3; y < 28; y++) {
    const inset = Math.round(((28 - y) / 25) ** 2 * 18);
    im.rect(inset, y, 111 - inset, y, y % 5 === 0 ? VIOLET[0] : VIOLET[1]);
    im.rect(inset, y, 30, y, y % 5 === 0 ? VIOLET[1] : VIOLET[2]);
  }
  im.rect(0, 26, 111, 28, GOLD[2]);
  for (const x of [10, 26, 76, 92]) {
    im.rect(x, 34, x + 9, 64, GOLD[0]);
    im.rect(x + 1, 36, x + 8, 63, GOLD[2]);
    im.rect(x + 1, 36, x + 8, 48, GOLD[3]);
    im.rect(x + 4, 36, x + 5, 63, GOLD[0]);
  }
  // Somebody's shape at one of them.
  im.rect(79, 52, 82, 63, VIOLET[0]);
  im.rect(79, 48, 82, 51, VIOLET[0]);
  im.rect(46, 36, 65, 75, GOLD[1]);
  im.rect(48, 38, 63, 75, FLAME[0]);
  im.rect(55, 38, 56, 75, DARK);
  im.rect(50, 42, 53, 60, FLAME[1]);
  im.rect(58, 42, 61, 60, FLAME[1]);
  return toSprite('tile.evening_front', GROUP, [56, 72], { base: outlined(im) });
}

/** Hester's house: one room of somebody's town house, with its own front door and half a stair. */
function hesterHouse(): SpriteDef {
  const im = new Img(44, 48);
  im.rect(4, 16, 39, 45, ROSE[3]);
  im.rect(4, 16, 6, 45, PALE);
  im.rect(36, 16, 39, 45, ROSE[2]);
  for (let y = 3; y < 18; y++) {
    const w = 8 + y;
    im.rect(22 - w, y, 21 + w, y, y % 4 === 3 ? WATER[0] : WATER[1]);
    im.rect(22 - w, y, 18, y, y % 4 === 3 ? WATER[1] : WATER[2]);
  }
  im.rect(8, 28, 17, 45, WOOD[0]);
  im.rect(9, 29, 16, 45, LEAF[1]);
  im.rect(14, 37, 15, 38, GOLD[2]);
  windowIn(im, 23, 24, 32, 34, GOLD);
  im.rect(22, 36, 34, 38, WOOD[1]);
  for (const x of [23, 27, 31]) im.rect(x, 33, x + 1, 36, x === 27 ? FLAME[2] : ROSE[1]);
  im.rect(30, 0, 34, 9, FLAME[0]);
  return toSprite('tile.hester_house', GROUP, [22, 45], { base: outlined(im) });
}

/** The back of Ironvale's sealed door: this side has a wheel. */
function ironDoorBack(open: boolean): SpriteDef {
  const im = new Img(48, 52);
  im.rect(0, 0, 47, 51, STONE[1]);
  layCoursesIn(im, 0, 0, 47, 51);
  im.rect(6, 6, 41, 51, DARK);
  if (!open) {
    im.rect(8, 8, 39, 51, METAL[1]);
    im.rect(8, 8, 10, 51, METAL[2]);
    im.rect(23, 8, 24, 51, METAL[0]);
    for (let y = 12; y < 50; y += 9)
      for (const x of [12, 20, 27, 35]) im.rect(x, y, x + 1, y + 1, METAL[3]);
    shadedEllipse(im, 24, 28, 9, 9, GOLD);
    shadedEllipse(im, 24, 28, 6, 6, [METAL[0], METAL[1], METAL[1], METAL[2]]);
    im.rect(15, 27, 33, 28, GOLD[1]);
    im.rect(23, 19, 24, 37, GOLD[1]);
  } else {
    im.rect(6, 8, 10, 51, METAL[1]);
    im.rect(37, 8, 41, 51, METAL[0]);
  }
  return toSprite(open ? 'prop.iron_door_back_open' : 'prop.iron_door_back', GROUP, [24, 49], {
    base: outlined(im),
  });
}

// ---- The drift

/** A piece of the city that never came down: paving on top, rock and roots hanging under it. */
function driftStone(id: string, wTiles: number, hTiles: number, seed: number): SpriteDef {
  const w = wTiles * 16;
  const h = hTiles * 16;
  const deep = 22;
  const im = new Img(w + 2, h + deep + 2);
  const r = rng(seed);
  for (let x = 0; x < w; x++) {
    const k = Math.abs(x - w / 2 + 0.5) / (w / 2);
    const len = Math.round((1 - k * k * 0.75) * deep * (0.72 + 0.28 * Math.sin(x * 0.7 + seed)));
    for (let y = 0; y < len; y++)
      im.set(
        1 + x,
        h + y,
        y < 3 ? ROCK[0] : y > 4 && y < 9 && (x * 5) % 13 < 6 ? ROCK[2] : ROCK[1],
      );
    if (r() < 0.16) im.rect(1 + x, h + 3, 1 + x, h + 4 + Math.floor(r() * len * 0.6), LEAF[1]);
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const corner = Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y);
      if (corner < 3) continue;
      const seam = y % 16 === 15 || (x + (Math.floor(y / 16) % 2) * 8) % 24 === 23;
      im.set(1 + x, 1 + y, seam ? (r() < 0.3 ? LEAF[2] : CREAM[1]) : CREAM[2]);
    }
  // A rim of brass where it meets the landings, and a bit of what it was a floor of.
  im.rect(4, 1, w - 3, 1, CREAM[3]);
  im.rect(4, h, w - 3, h, CREAM[1]);
  for (const x of [3, w - 5]) for (const y of [3, h - 4]) im.rect(x, y, x + 2, y + 1, GOLD[2]);
  im.rect(w / 2 - 3, h / 2 - 2, w / 2 + 4, h / 2 + 3, GOLD[1]);
  im.rect(w / 2 - 1, h / 2, w / 2 + 2, h / 2 + 1, CREAM[3]);
  return toSprite(id, GROUP, [9, 15], { base: outlined(im) });
}

/** Lightning, two shapes of it, from the sky down to a tile. */
function bolt(v: number): SpriteDef {
  const im = new Img(32, 144);
  const r = rng(2350 + v);
  let x = 16;
  for (let y = 142; y >= 0; y--) {
    if (y % 6 === 0) x += Math.round((r() - 0.5) * 9);
    x = Math.max(4, Math.min(27, x));
    im.rect(x - 1, y, x + 1, y, VIOLET[3]);
    im.set(x, y, PALE);
    if (y % 30 === 12) {
      let bx = x;
      for (let k = 0; k < 14; k++) {
        bx += r() < 0.8 ? (v ? 1 : -1) : 0;
        im.set(bx, y + k, VIOLET[3]);
      }
    }
  }
  shadedEllipse(im, 16, 140, 7, 3, [VIOLET[2], VIOLET[3], PALE, PALE]);
  return toSprite(`fx.lightning_${v}`, GROUP, [16, 140], { base: im });
}

/** A slow bank of cloud that goes over the open air, for the eye. */
function cloudBank(v: number): SpriteDef {
  const im = new Img(96, 32);
  const puffs = v
    ? ([
        [20, 20, 16, 8],
        [40, 15, 18, 12],
        [64, 18, 20, 10],
        [80, 22, 12, 6],
      ] as const)
    : ([
        [16, 22, 12, 6],
        [36, 18, 20, 10],
        [58, 14, 16, 12],
        [76, 20, 16, 8],
      ] as const);
  for (const [x, y, rx, ry] of puffs)
    shadedEllipse(im, x, y, rx, ry, [METAL[3], METAL[3], PALE, PALE]);
  return toSprite(`fx.cloud_bank_${v}`, GROUP, [48, 28], { base: im });
}

// ---- Small things

function smallProps(): SpriteDef[] {
  const draw = (id: string, paint: (im: Img) => void, w = 16, h = 16): SpriteDef => {
    const im = new Img(w, h);
    paint(im);
    return w === 16 && h === 16 ? prop(id, im) : tall(id, im);
  };
  return [
    draw('tile.crown_urn', (im) => {
      shadedEllipse(im, 8, 9, 5, 4, CREAM);
      im.rect(5, 12, 10, 14, CREAM[1]);
      shadedEllipse(im, 8, 4, 5, 3, LEAF);
      im.rect(5, 3, 6, 4, ROSE[2]);
      im.rect(9, 2, 10, 3, ROSE[3]);
      im.rect(4, 6, 11, 6, GOLD[2]);
    }),
    draw('tile.balustrade_h', (im) => {
      im.rect(0, 4, 15, 6, CREAM[2]);
      im.rect(0, 4, 15, 4, CREAM[3]);
      im.rect(0, 13, 15, 14, CREAM[1]);
      for (const x of [1, 6, 11]) {
        im.rect(x, 7, x + 2, 12, CREAM[2]);
        im.rect(x + 2, 7, x + 2, 12, CREAM[1]);
      }
    }),
    draw('tile.balustrade_v', (im) => {
      im.rect(5, 0, 10, 14, CREAM[2]);
      im.rect(5, 0, 6, 14, CREAM[3]);
      im.rect(10, 0, 10, 14, CREAM[1]);
      for (const y of [3, 9]) im.rect(5, y, 10, y, CREAM[1]);
    }),
    draw('tile.balustrade_post', (im) => {
      im.rect(4, 3, 11, 14, CREAM[2]);
      im.rect(4, 3, 5, 14, CREAM[3]);
      im.rect(10, 3, 11, 14, CREAM[1]);
      im.rect(3, 1, 12, 3, GOLD[2]);
    }),
    draw(
      'tile.crown_lamp',
      (im) => {
        im.rect(7, 9, 8, 30, GOLD[0]);
        im.rect(7, 9, 7, 30, GOLD[1]);
        im.rect(4, 1, 11, 9, GOLD[1]);
        im.rect(5, 2, 10, 8, GOLD[3]);
        im.rect(7, 3, 8, 7, PALE);
        im.rect(5, 29, 10, 30, GOLD[0]);
      },
      16,
      32,
    ),
    draw(
      'tile.crown_banner',
      (im) => {
        im.rect(3, 1, 12, 2, GOLD[2]);
        im.rect(4, 3, 11, 25, WATER[1]);
        im.rect(4, 3, 5, 25, WATER[2]);
        for (let x = 4; x < 12; x++) if (x % 3) im.rect(x, 26, x, 27 + (x % 2), WATER[1]);
        im.rect(6, 9, 9, 10, GOLD[2]);
        im.rect(6, 7, 6, 9, GOLD[2]);
        im.rect(9, 7, 9, 9, GOLD[2]);
        im.rect(7, 13, 8, 18, GOLD[1]);
      },
      16,
      32,
    ),
    draw('tile.fuel_store', (im) => {
      im.rect(0, 5, 15, 14, WOOD[0]);
      im.rect(0, 5, 15, 6, WOOD[2]);
      for (const [x, y] of [
        [2, 8],
        [6, 7],
        [10, 8],
        [4, 11],
        [8, 11],
        [12, 11],
      ] as const)
        shadedEllipse(im, x + 1.5, y + 1.5, 2.4, 2.2, [2, 19, PALE, PALE]);
    }),
    draw('tile.guest_table', (im) => {
      im.rect(1, 7, 14, 10, WOOD[2]);
      im.rect(1, 7, 14, 7, WOOD[3]);
      for (const x of [2, 13]) im.rect(x, 11, x, 14, WOOD[1]);
      im.rect(3, 4, 11, 8, PALE);
      im.rect(7, 4, 7, 8, STONE[3]);
      im.rect(3, 8, 11, 8, FLAME[0]);
      im.rect(12, 2, 12, 7, METAL[2]);
      im.set(13, 1, PALE);
    }),
    draw(
      'tile.lightning_rod',
      (im) => {
        im.rect(7, 3, 8, 38, METAL[1]);
        im.rect(7, 3, 7, 38, METAL[3]);
        shadedEllipse(im, 8, 8, 3.4, 3.4, GOLD);
        im.rect(7, 0, 8, 3, PALE);
        im.rect(4, 36, 11, 39, STONE[1]);
        im.rect(8, 24, 13, 25, METAL[0]);
        im.rect(13, 25, 13, 38, GOLD[0]);
      },
      16,
      42,
    ),
    draw('tile.chair_gilt', (im) => {
      im.rect(5, 1, 10, 8, FLAME[0]);
      im.rect(5, 1, 10, 1, GOLD[2]);
      im.rect(4, 1, 4, 14, GOLD[1]);
      im.rect(11, 1, 11, 14, GOLD[1]);
      im.rect(4, 9, 11, 10, FLAME[1]);
    }),
    draw('tile.great_dresser', (im) => {
      im.rect(1, 1, 14, 14, WOOD[1]);
      im.rect(1, 1, 14, 2, GOLD[1]);
      im.rect(2, 4, 13, 6, WOOD[0]);
      for (const x of [3, 6, 9, 12]) im.rect(x, 4, x, 5, x % 2 ? CREAM[3] : METAL[2]);
      im.rect(2, 9, 13, 13, WOOD[2]);
      im.rect(7, 10, 8, 11, GOLD[2]);
    }),
    draw('tile.street_sign', (im) => {
      im.rect(7, 4, 8, 14, METAL[0]);
      im.rect(1, 2, 13, 6, WATER[1]);
      im.rect(1, 2, 13, 2, WATER[2]);
      im.rect(3, 4, 10, 4, PALE);
    }),
    draw('tile.under_lamp', (im) => {
      im.rect(7, 6, 8, 14, METAL[0]);
      im.rect(5, 1, 10, 6, METAL[1]);
      im.rect(6, 2, 9, 5, WATER[3]);
      im.rect(7, 3, 8, 4, PALE);
    }),
    draw('tile.kite_post', (im) => {
      im.rect(3, 6, 4, 14, WOOD[1]);
      for (let k = 0; k < 6; k++) im.rect(10 - k, 1 + k, 10 + (k < 4 ? k : 7 - k), 1 + k, FLAME[1]);
      im.rect(10, 1, 10, 7, FLAME[2]);
      for (let k = 0; k < 6; k++) im.set(9 - k, 8 + (k >> 1), PALE);
    }),
    draw('tile.white_logs', (im) => {
      for (const [x, y] of [
        [4, 11],
        [11, 11],
        [7.5, 6],
      ] as const) {
        shadedEllipse(im, x, y, 3.6, 3.4, CREAM);
        im.rect(Math.floor(x) - 1, y - 1, Math.floor(x), y, GOLD[1]);
      }
    }),
    draw('tile.anvil_cold', (im) => {
      im.rect(5, 9, 10, 14, CREAM[1]);
      im.rect(2, 5, 13, 8, STONE[1]);
      im.rect(2, 5, 13, 5, STONE[2]);
    }),
  ];
}

/** Every tile, prop and effect of the Crown's own art. */
export function crownSprites(): SpriteDef[] {
  return [
    ...[0, 1].flatMap((v) => [
      sky(v),
      ...skyUnder(v),
      whitePave(v),
      stormRock(v),
      underCobble(v),
      giltFloor(v),
      goldLitter(v),
      kingRoad(v),
      rubble(v),
      stormSpire(v),
      ...crownwood(v),
      bolt(v),
      cloudBank(v),
    ]),
    ...marks(),
    ...cliffs(),
    ...hedges(),
    ...(['plain', 'window', 'door', 'top', 'broken'] as const).map(wall),
    column(false),
    column(true),
    giltPillar(false),
    giltPillar(true),
    statue(false),
    statue(true),
    statueKing(),
    fountain(),
    brokenArch(),
    coldForge(false),
    coldForge(true),
    skyAnvil(),
    stair(false),
    stair(true),
    campTent(0),
    campTent(1),
    campTent(2),
    lodge(),
    lightningHouse(),
    palace(),
    keepFront(),
    garrisonFront(),
    eveningFront(),
    hesterHouse(),
    ironDoorBack(false),
    ironDoorBack(true),
    driftStone('prop.drift_stone_0', 3, 3, 1),
    driftStone('prop.drift_stone_1', 4, 3, 4),
    mark('tile.cr_solid', new Img(16, 16)),
    ...smallProps(),
  ];
}
