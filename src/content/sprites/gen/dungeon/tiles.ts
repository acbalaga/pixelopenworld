import type { DungeonTheme, FloorStyle, WallStyle } from '../../../world/dungeons/themes';
import {
  DUNGEON_THEMES,
  FACE_VARIANTS,
  FLOOR_FRAMES,
  floorTile,
  themeDoor,
  themePillar,
  wallFace,
  wallTop,
} from '../../../world/dungeons/themes';
import type { SpriteDef } from '../../types';
import { fill, scatter, wrap } from '../groundKit';
import { Img, domeLight, rng, toSprite, toneStep, type Tones4 } from '../img';

/**
 * The dungeon tile sets (POW-M8-12): for each theme a floor in four frames, wall tops with their
 * lit rims, wall faces, doorways for the four sides and a pillar. All drawn from the theme's words
 * for its floor and wall, so a new dungeon is a new row in the theme table.
 */
const GROUP = 'dungeon' as const;

const seedOf = (s: string): number => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};

/* ------------------------------------------------------------------ floors */

type FloorFn = (r: () => number, t: Tones4, a: Tones4, v: number) => Img;

const marks = (
  im: Img,
  r: () => number,
  cells: number,
  chance: number,
  draw: (x: number, y: number) => void,
): void => {
  for (const [x, y] of scatter(r, cells)) if (r() < chance) draw(x, y);
};

const pebble = (im: Img, x: number, y: number, t: Tones4): void => {
  wrap(im, x, y, t[2]);
  wrap(im, x + 1, y, t[2]);
  wrap(im, x, y + 1, t[1]);
  wrap(im, x + 1, y + 1, t[0]);
  wrap(im, x + 2, y + 1, t[0]);
};
const blade = (im: Img, x: number, y: number, a: Tones4): void => {
  wrap(im, x, y, a[1]);
  wrap(im, x, y - 1, a[2]);
  wrap(im, x + 2, y, a[1]);
  wrap(im, x + 1, y - 2, a[2]);
  wrap(im, x + 1, y - 1, a[1]);
};

const FLOORS: Readonly<Record<FloorStyle, FloorFn>> = {
  grid(_r, t, a, v) {
    const im = fill(t[2]);
    im.rect(0, 0, 15, 0, t[1]);
    im.rect(0, 0, 0, 15, t[1]);
    if (v === 1) im.rect(8, 8, 8, 8, t[1]);
    if (v === 3) {
      im.rect(6, 8, 10, 8, a[1]);
      im.rect(8, 6, 8, 10, a[1]);
    }
    return im;
  },
  carpet(r, t, a, v) {
    // Squares laid crosswise, one nap against the next, and a lighter track where people walked.
    const im = fill(t[1]);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) if ((v % 2 ? x : y) % 3 === 0 && r() < 0.6) im.set(x, y, t[0]);
    marks(im, r, 5, 0.5, (x, y) => wrap(im, x, y, a[1]));
    if (v === 3) marks(im, r, 5, 0.8, (x, y) => wrap(im, x, y, t[2]));
    return im;
  },
  sanded(r, t, a, v) {
    // Two flags to a tile, and the sand that has got into every joint and stayed in the corners.
    const im = fill(t[2]);
    im.rect(0, 7, 15, 7, t[1]);
    im.rect(v % 2 ? 5 : 11, 0, v % 2 ? 5 : 11, 6, t[1]);
    im.rect(v % 2 ? 11 : 5, 8, v % 2 ? 11 : 5, 15, t[1]);
    im.rect(0, 0, 15, 0, t[3]);
    im.rect(0, 8, 15, 8, t[3]);
    for (let x = 0; x < 16; x++) if (r() < 0.7) wrap(im, x, 7, a[1]);
    marks(im, r, 5, 0.35 + v * 0.1, (x, y) => {
      wrap(im, x, y, a[2]);
      wrap(im, x + 1, y, a[1]);
      wrap(im, x + 2, y, a[2]);
    });
    if (v === 3)
      for (let k = 0; k < 6; k++)
        im.rect(0, 15 - k, 9 - Math.round(k * 1.6), 15 - k, a[k > 3 ? 3 : 2]);
    return im;
  },
  panes(r, t, a, v) {
    // A pane to a tile. The frame is thin, and a bar of light lies across some of them.
    const im = fill(t[1]);
    im.rect(0, 0, 15, 0, t[2]);
    im.rect(0, 0, 0, 15, t[2]);
    im.rect(15, 0, 15, 15, t[0]);
    im.rect(0, 15, 15, 15, t[0]);
    if (v > 0) {
      const x0 = 2 + Math.floor(r() * 7);
      for (let k = 0; k < 7; k++) {
        im.set(x0 + k, 10 - k, v === 3 ? a[0] : t[2]);
        if (v > 1) im.set(x0 + k + 2, 10 - k, t[2]);
      }
    }
    if (v === 3) im.set(12, 4, a[1]);
    return im;
  },
  packed(r, t, a, v) {
    // Snow trodden hard: a dull shine, boot prints on some, and a stone coming through on others.
    const im = fill(t[2]);
    marks(im, r, 5, 0.6, (x, y) => {
      wrap(im, x, y, t[3]);
      wrap(im, x + 1, y, t[3]);
      wrap(im, x + 1, y + 1, t[1]);
    });
    if (v === 1 || v === 3)
      for (const [x, y] of [
        [4, 3],
        [10, 9],
      ] as const) {
        im.rect(x, y, x + 1, y + 3, t[1]);
        im.rect(x, y + 5, x + 1, y + 5, t[1]);
        im.set(x, y, t[0]);
      }
    if (v === 2) marks(im, r, 2, 0.9, (x, y) => pebble(im, x, y, a));
    return im;
  },
  rime(r, t, a, v) {
    // Ice over rock: a dark sheet with a frosted seam wandering across, and a crack or two.
    const im = fill(t[1]);
    marks(im, r, 4, 0.5, (x, y) => {
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y - 1, t[2]);
      wrap(im, x + 2, y - 2, t[2]);
    });
    if (v > 0) {
      let y = 3 + Math.floor(r() * 9);
      for (let x = 0; x < 16; x++) {
        wrap(im, x, y, a[1]);
        if (r() < 0.6) wrap(im, x, y + 1, a[2]);
        if (r() < 0.45) y += r() < 0.5 ? -1 : 1;
      }
    }
    if (v === 3) marks(im, r, 3, 0.8, (x, y) => wrap(im, x, y, a[3]));
    if (v === 2) for (let i = 0; i < 7; i++) wrap(im, 4 + i, 12 - i + Math.floor(r() * 2), t[0]);
    return im;
  },
  granite(r, t, a, v) {
    // Big dressed slabs, a fine joint round each; an iron drain grate across the joint on some.
    const im = fill(t[2]);
    im.rect(0, 0, 15, 0, t[1]);
    im.rect(0, 0, 0, 15, t[1]);
    im.rect(1, 1, 14, 1, t[3]);
    if (v === 1) {
      im.rect(4, 7, 11, 9, a[0]);
      for (const x of [5, 7, 9]) im.rect(x, 7, x, 9, a[2]);
    }
    if (v === 3) marks(im, r, 3, 0.6, (x, y) => wrap(im, x, y, t[1]));
    return im;
  },
  firebrick(r, t, a, v) {
    // Fire brick laid in a running bond, worn to a hollow in the middle; slag splashed on some.
    const im = fill(t[1]);
    for (let row = 0; row < 4; row++) {
      const y = row * 4;
      im.rect(0, y + 3, 15, y + 3, t[0]);
      const off = row % 2 === 0 ? 0 : 4;
      for (let x = off; x < 16; x += 8) im.rect(x, y, x, y + 2, t[0]);
    }
    if (v !== 2) im.rect(5, 5, 10, 10, t[2]);
    if (v === 1) marks(im, r, 3, 0.7, (x, y) => wrap(im, x, y, a[0]));
    if (v === 3) marks(im, r, 2, 0.8, (x, y) => wrap(im, x, y, a[2]));
    return im;
  },
  tramway(r, t, a, v) {
    // Coal dust, then two iron plates down the middle with their joints, worn bright on top.
    const im = fill(t[1]);
    marks(im, r, 5, 0.7, (x, y) => wrap(im, x, y, r() < 0.5 ? t[0] : t[2]));
    if (v !== 2) {
      im.rect(4, 0, 6, 15, a[1]);
      im.rect(9, 0, 11, 15, a[1]);
      im.rect(4, 0, 4, 15, a[2]);
      im.rect(9, 0, 9, 15, a[2]);
      im.rect(4, 7, 11, 7, t[0]);
    }
    if (v === 1) marks(im, r, 2, 0.8, (x, y) => wrap(im, x, y, a[3]));
    if (v === 3) marks(im, r, 3, 0.6, (x, y) => wrap(im, x, y, t[3]));
    return im;
  },
  ballast(r, t, a, v) {
    // Riveted plate; on some tiles the plate is gone and the ballast shows.
    const im = fill(t[1]);
    if (v === 2) {
      marks(im, r, 6, 0.9, (x, y) => pebble(im, x, y, a));
      return im;
    }
    im.rect(0, 0, 15, 0, t[3]);
    im.rect(0, 0, 0, 15, t[2]);
    im.rect(15, 0, 15, 15, t[0]);
    im.rect(0, 15, 15, 15, t[0]);
    for (const x of [2, 7, 13]) {
      im.set(x, 2, t[3]);
      im.set(x, 13, t[3]);
    }
    if (v === 1) for (let x = 1; x < 15; x += 2) im.set(x, 8, t[2]);
    if (v === 3) marks(im, r, 2, 0.7, (x, y) => wrap(im, x, y, a[1]));
    return im;
  },
  earth(r, t, a, v) {
    const im = fill(t[1]);
    marks(im, r, 4, 0.34, (x, y) => {
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y, t[2]);
      if (r() < 0.5) wrap(im, x + 2, y + 1, t[0]);
    });
    if (v === 2) marks(im, r, 2, 0.8, (x, y) => pebble(im, x, y, t));
    // A root breaking the surface, or a tuft where some light falls.
    if (v === 3) {
      let y = 4 + Math.floor(r() * 6);
      for (let x = 0; x < 16; x++) {
        if (r() < 0.35) y += r() < 0.5 ? -1 : 1;
        if (x > 2 && x < 14) {
          wrap(im, x, y, t[3]);
          wrap(im, x, y + 1, t[0]);
        }
      }
      blade(im, 11, 13, a);
    }
    return im;
  },
  moss(r, t, a, v) {
    const im = fill(t[1]);
    marks(im, r, 4, 0.4, (x, y) => {
      wrap(im, x, y, t[2]);
      wrap(im, x + 1, y - 1, t[2]);
    });
    marks(im, r, 3, 0.3, (x, y) => {
      wrap(im, x, y, t[0]);
      wrap(im, x + 1, y, t[0]);
    });
    if (v >= 2)
      marks(im, r, 2, 0.7, (x, y) => {
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [2, 0],
          [0, 1],
          [1, 1],
          [1, -1],
        ] as const)
          wrap(im, x + dx, y + dy, t[2]);
        wrap(im, x, y, t[3]);
        if (v === 3) wrap(im, x + 1, y - 1, a[3]);
      });
    return im;
  },
  leaf(r, t, a, v) {
    const im = fill(t[1]);
    marks(im, r, 4, v === 0 ? 0.35 : 0.6, (x, y) => {
      const c = r() < 0.35 + v * 0.1 ? a[r() < 0.5 ? 1 : 2] : t[2];
      wrap(im, x, y, c);
      wrap(im, x + 1, y, c);
      wrap(im, x + 1, y + 1, c);
      wrap(im, x + 2, y + 2, t[0]);
    });
    return im;
  },
  sand(r, t, a, v) {
    const im = fill(t[2]);
    for (const y0 of [3, 8, 13]) {
      const x0 = Math.floor(r() * 16);
      const len = 6 + Math.floor(r() * 5);
      for (let i = 0; i < len; i++) {
        const y = y0 + (i > 2 && i < len - 2 ? 0 : 1);
        wrap(im, x0 + i, y, t[3]);
        wrap(im, x0 + i, y + 1, t[1]);
      }
    }
    if (v === 2) marks(im, r, 2, 0.6, (x, y) => pebble(im, x, y, t));
    // A skin of water left lying.
    if (v === 3) {
      for (let y = 5; y < 11; y++)
        for (let x = 3; x < 13; x++)
          if ((x - 8) ** 2 / 22 + (y - 8) ** 2 / 7 < 1) im.set(x, y, y < 7 ? a[1] : a[2]);
      im.rect(6, 7, 8, 7, a[3]);
    }
    return im;
  },
  crust(r, t, a, v) {
    // Plates of salt or bare stone with fine cracks between.
    const im = fill(t[2]);
    const line = (x: number, y: number, dx: number, dy: number, n: number): void => {
      for (let i = 0; i < n; i++) {
        wrap(im, Math.round(x), Math.round(y), t[1]);
        wrap(im, Math.round(x), Math.round(y) + 1, t[3]);
        x += dx + (r() - 0.5) * 0.6;
        y += dy + (r() - 0.5) * 0.6;
      }
    };
    line(2, 5, 1, 0.3, 8);
    line(9, 7, 0.2, 1, 6);
    if (v >= 1) line(12, 2, -0.4, 1, 6);
    if (v === 2) marks(im, r, 2, 0.6, (x, y) => pebble(im, x, y, t));
    if (v === 3)
      marks(im, r, 2, 0.8, (x, y) => {
        wrap(im, x, y, a[3]);
        wrap(im, x + 1, y, a[2]);
        wrap(im, x + 1, y + 1, a[1]);
      });
    return im;
  },
  flag(r, t, a, v) {
    const im = fill(t[2]);
    // Two courses, offset: joints line up across every frame.
    im.rect(0, 7, 15, 7, t[0]);
    im.rect(0, 15, 15, 15, t[0]);
    im.rect(7, 0, 7, 7, t[0]);
    im.rect(15, 8, 15, 15, t[0]);
    im.rect(0, 0, 6, 0, t[3]);
    im.rect(8, 0, 14, 0, t[3]);
    im.rect(0, 8, 14, 8, t[3]);
    im.rect(0, 6, 6, 6, t[1]);
    im.rect(8, 6, 15, 6, t[1]);
    im.rect(0, 14, 14, 14, t[1]);
    if (v === 1) im.rect(8, 1, 14, 6, t[1]);
    if (v === 2)
      for (const [x, y] of [
        [2, 9],
        [3, 10],
        [3, 11],
        [4, 12],
        [6, 12],
        [5, 12],
      ] as const)
        im.set(x, y, t[0]);
    if (v === 3)
      marks(im, r, 3, 0.5, (x, y) => {
        wrap(im, x, 7, a[2]);
        wrap(im, x + 1, 7, a[1]);
        wrap(im, 7, y % 7, a[1]);
        wrap(im, x, 6, a[2]);
      });
    return im;
  },
  slab(r, t, a, v) {
    const im = fill(t[2]);
    im.rect(0, 0, 15, 0, t[3]);
    im.rect(0, 0, 0, 15, t[3]);
    im.rect(0, 15, 15, 15, t[0]);
    im.rect(15, 0, 15, 15, t[0]);
    im.rect(1, 14, 14, 14, t[1]);
    im.rect(14, 1, 14, 14, t[1]);
    // Pick marks.
    marks(im, r, 3, 0.35, (x, y) => {
      if (x < 2 || y < 2 || x > 11 || y > 11) return;
      im.set(x, y, t[1]);
      im.set(x + 1, y + 1, t[1]);
      im.set(x + 1, y, t[3]);
    });
    if (v === 2) for (let i = 0; i < 9; i++) im.set(3 + i, 12 - i + (i % 3 === 0 ? 1 : 0), t[0]);
    if (v === 3) {
      im.rect(5, 5, 6, 6, a[1]);
      im.rect(9, 8, 10, 8, a[2]);
      im.set(6, 5, a[3]);
    }
    return im;
  },
  cobble(r, t, a, v) {
    const im = fill(t[0]);
    const at: readonly (readonly [number, number, number, number])[] = [
      [0, 0, 5, 4],
      [6, 0, 4, 4],
      [11, 0, 5, 5],
      [-2, 5, 5, 4],
      [4, 5, 5, 5],
      [10, 6, 4, 4],
      [0, 10, 5, 5],
      [6, 11, 5, 4],
      [12, 11, 4, 4],
    ];
    for (const [x, y, w, h] of at)
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
          wrap(im, x + i, y + j, j === 0 && i < w - 2 ? t[2] : t[1]);
          if (v === 1)
            for (const [x, y, w, h] of at.slice(3, 5))
              for (let i = 1; i < w - 1; i++) wrap(im, x + i, y + h - 2, t[2]);
        }
    if (v >= 2) marks(im, r, 3, v === 3 ? 0.7 : 0.3, (x, y) => blade(im, x, y, a));
    return im;
  },
  boards(r, t, a, v) {
    const im = fill(t[2]);
    for (const y of [0, 5, 10]) {
      const h = y === 10 ? 6 : 5;
      im.rect(0, y + h - 1, 15, y + h - 1, t[1]);
      // Light catches part of each board's edge, and grain runs along it.
      const lx = Math.floor(r() * 8);
      im.rect(lx, y, lx + 5, y, t[3]);
      const gx = Math.floor(r() * 10);
      im.rect(gx, y + 2, gx + 3, y + 2, t[1]);
    }
    // Butt joints and nails, staggered.
    const j = [4, 11, 7];
    [0, 5, 10].forEach((y, k) => {
      if ((k + v) % 2) return;
      const x = j[k] as number;
      im.rect(x, y, x, y + 3, t[0]);
      im.set(x - 2, y + 1, t[1]);
      im.set(x + 2, y + 1, a[2]);
    });
    if (v === 3) im.rect(1, 6, 6, 7, t[0]);
    return im;
  },
  rings(r, t, _a, v) {
    // End grain: the tree's own rings, all turning about a heart below the tile.
    const im = fill(t[2]);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const k = (y + 2 * Math.sin(((x + v * 0) / 16) * Math.PI * 2) + 32) % 8;
        if (k < 1) im.set(x, y, t[1]);
        else if (k < 2 && (x + v * 5) % 16 < 7) im.set(x, y, t[3]);
        else if (k >= 4 && k < 5 && (x + v * 3) % 16 > 9) im.set(x, y, t[1]);
      }
    if (v === 2) for (let i = 0; i < 8; i++) im.set(7 + (i % 3 === 1 ? 1 : 0), 4 + i, t[0]);
    if (v === 3) {
      im.rect(5, 6, 9, 9, t[1]);
      im.rect(6, 7, 8, 8, t[0]);
      im.rect(5, 5, 9, 5, t[3]);
    }
    if (r() < 0) im.set(0, 0, t[0]);
    return im;
  },
  mosaic(r, t, a, v) {
    const im = fill(t[1]);
    for (let y = 0; y < 16; y += 4)
      for (let x = 0; x < 16; x += 4) {
        const dark = ((x + y) >> 2) % 2 === 0;
        const c = dark ? t[1] : t[2];
        im.rect(x, y, x + 2, y + 2, c);
        im.rect(x, y, x + 2, y, dark ? t[2] : t[3]);
        im.rect(x + 3, y, x + 3, y + 3, t[0]);
        im.rect(x, y + 3, x + 3, y + 3, t[0]);
        if (v === 1 && r() < 0.12) im.rect(x, y, x + 2, y + 2, t[0]);
      }
    if (v === 2)
      for (const [x, y] of [
        [4, 4],
        [8, 8],
        [4, 8],
        [8, 4],
      ] as const) {
        im.rect(x, y, x + 2, y + 2, a[1]);
        im.rect(x, y, x + 2, y, a[2]);
      }
    if (v === 3) {
      im.rect(4, 4, 10, 10, a[0]);
      for (const [x, y] of [
        [7, 4],
        [6, 5],
        [7, 5],
        [8, 5],
        [5, 6],
        [9, 6],
        [4, 7],
        [7, 7],
        [10, 7],
        [5, 8],
        [9, 8],
        [6, 9],
        [7, 9],
        [8, 9],
        [7, 10],
      ] as const)
        im.set(x, y, a[2]);
      im.set(7, 7, a[3]);
    }
    return im;
  },
  comb(r, t, a, v) {
    // Capped cells of wax.
    const im = fill(t[1]);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 2; col++) {
        const x = col * 8 + (row % 2) * 4;
        const y = row * 4;
        for (const [dx, dy] of [
          [2, 0],
          [3, 0],
          [4, 0],
          [1, 1],
          [5, 1],
          [1, 2],
          [5, 2],
        ] as const)
          wrap(im, x + dx, y + dy, t[2]);
        for (const [dx, dy] of [
          [2, 1],
          [3, 1],
          [4, 1],
          [2, 2],
          [3, 2],
          [4, 2],
        ] as const)
          wrap(
            im,
            x + dx,
            y + dy,
            v === 3 && row === 1 ? a[3] : v >= 1 && r() < 0.15 ? t[0] : t[1],
          );
        wrap(im, x + 2, y + 1, v === 3 ? a[3] : t[2]);
      }
    return im;
  },
  brick(r, t, a, v) {
    const im = fill(t[0]);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 2; col++) {
        const x = col * 8 + (row % 2) * 4;
        const y = row * 4;
        const hot = v === 3 && r() < 0.4;
        for (let i = 0; i < 7; i++) {
          wrap(im, x + i, y, hot ? a[2] : t[2]);
          wrap(im, x + i, y + 1, hot ? a[1] : t[1]);
          wrap(im, x + i, y + 2, t[1]);
        }
        if (v === 2 && r() < 0.4) wrap(im, x + 3, y + 1, t[0]);
      }
    return im;
  },
  grate(r, t, a, v) {
    const im = fill(t[1]);
    im.rect(0, 0, 15, 0, t[3]);
    im.rect(0, 15, 15, 15, t[0]);
    im.rect(0, 0, 0, 15, t[2]);
    im.rect(15, 0, 15, 15, t[0]);
    for (const [x, y] of [
      [2, 2],
      [13, 2],
      [2, 13],
      [13, 13],
    ] as const) {
      im.set(x, y, t[3]);
      im.set(x, y + 1, t[0]);
    }
    if (v === 1 || v === 2)
      for (let x = 4; x < 12; x += 3) im.rect(x, 4, x + 1, 11, v === 2 ? 0 : t[0]);
    if (v === 3)
      marks(im, r, 2, 0.8, (x, y) => {
        wrap(im, x, y, a[2]);
        wrap(im, x + 1, y, a[1]);
        wrap(im, x, y + 1, a[1]);
      });
    return im;
  },
  puddle(r, t, a, v) {
    const im = FLOORS.flag(r, t, a, v === 3 ? 0 : v);
    if (v >= 2) {
      const cx = 8;
      const cy = 9;
      for (let y = 3; y < 15; y++)
        for (let x = 1; x < 15; x++) {
          const d = (x - cx) ** 2 / (v === 3 ? 42 : 20) + (y - cy) ** 2 / (v === 3 ? 22 : 8);
          if (d < 1) im.set(x, y, d > 0.78 ? a[0] : a[1]);
        }
      im.rect(5, 8, 8, 8, a[2]);
      if (v === 3) im.rect(9, 11, 11, 11, a[2]);
      im.set(6, 8, a[3]);
    }
    return im;
  },
  bone(r, t, a, v) {
    const im = FLOORS.earth(r, t, a, v === 3 ? 2 : Math.min(v, 1));
    if (v >= 2)
      marks(im, r, 2, 0.6, (x, y) => {
        wrap(im, x, y, a[2]);
        wrap(im, x + 1, y, a[2]);
        wrap(im, x + 2, y, a[2]);
        wrap(im, x + 3, y - 1, a[3]);
        wrap(im, x - 1, y + 1, a[1]);
        wrap(im, x + 3, y + 1, a[1]);
      });
    return im;
  },
  web(r, t, a, v) {
    const im = FLOORS.earth(r, t, a, 0);
    if (v >= 1) {
      const n = v === 3 ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const y0 = Math.floor(r() * 16);
        const s = r() < 0.5 ? 0.5 : -0.5;
        for (let i = 0; i < 16; i++) wrap(im, i, Math.round(y0 + i * s), v === 3 ? t[3] : t[2]);
      }
    }
    if (v === 2) marks(im, r, 2, 0.5, (x, y) => pebble(im, x, y, t));
    return im;
  },
  steps(r, t, a, v) {
    // Wide shallow treads, worn in the middle.
    const im = fill(t[2]);
    for (const y of [0, 8]) {
      im.rect(0, y, 15, y, t[3]);
      im.rect(0, y + 6, 15, y + 6, t[1]);
      im.rect(0, y + 7, 15, y + 7, t[0]);
    }
    marks(im, r, 3, 0.25, (x, y) => wrap(im, x, y, t[1]));
    if (v === 2) im.rect(8, 0, 8, 7, t[0]);
    if (v === 3)
      for (const x of [2, 6, 10, 14]) {
        im.set(x, 3, a[2]);
        im.set(x - 1, 4, a[1]);
        im.set(x + 1, 4, a[1]);
      }
    return im;
  },
};

/* ------------------------------------------------------------------- walls */

/** Rows of cap above the face. */
const CAP = 8;
const FACE_H = 16 + CAP;

type FaceFn = (im: Img, r: () => number, t: Tones4, a: Tones4, v: number) => void;

/** A picture drawn on the 16 x 16 face, shifted down under the cap. */
const below = (im: Img, face: Img): void => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) im.set(x, y + CAP, face.get(x, y));
};

/** Lumps of rock lit from the top left, wrapping sideways. */
function lumps(
  face: Img,
  r: () => number,
  t: Tones4,
  rows: readonly [number, number, number][],
): void {
  face.rect(0, 0, 15, 15, t[0]);
  for (const [y0, n, ry] of rows) {
    const off = r() * 16;
    for (let k = 0; k < n; k++) {
      const cx = off + ((k + r() * 0.3) * 16) / n;
      const rx = 16 / n / 2 + 1;
      for (let y = Math.floor(y0 - ry); y <= y0 + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const dx = (x + 0.5 - cx) / rx;
          const dy = (y + 0.5 - y0) / ry;
          if (dx * dx + dy * dy > 1 || y < 0 || y > 15) continue;
          face.set(((x % 16) + 16) % 16, y, t[toneStep(domeLight(dx, dy) - 0.06)] as number);
        }
    }
  }
}

const FACES: Readonly<Record<WallStyle, FaceFn>> = {
  blank(im, _r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[3]);
    f.rect(0, 0, 15, 0, t[1]);
    f.rect(0, 0, 0, 15, t[1]);
    if (v === 2) f.rect(5, 5, 10, 5, a[1]);
    below(im, f);
  },
  drywall(im, _r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[2]);
    f.rect(0, 0, 15, 1, t[3]);
    f.rect(0, 9, 15, 9, t[1]);
    f.rect(0, 13, 15, 15, a[1]);
    f.rect(0, 13, 15, 13, a[2]);
    if (v === 1) {
      f.rect(6, 10, 9, 12, t[3]);
      f.set(7, 11, 0);
      f.set(8, 11, 0);
    }
    below(im, f);
  },
  lenswork(im, r, t, a, v) {
    // An iron rib at each side, a crossbar, and a round lens in the space between with the sun in it.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[1]);
    f.rect(0, 0, 1, 15, t[2]);
    f.rect(14, 0, 15, 15, t[0]);
    f.rect(0, 14, 15, 15, t[0]);
    for (const [x, y] of [
      [1, 1],
      [14, 1],
      [1, 13],
      [14, 13],
    ] as const)
      f.set(x, y, t[3]);
    if (v !== 1) {
      const lit = v === 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 7);
          if (d < 5.4) f.set(x, y, d > 4.4 ? a[0] : lit ? (x + y < 13 ? a[3] : a[2]) : t[2]);
        }
      f.set(6, 5, a[3]);
      f.set(5, 6, a[3]);
    } else for (let k = 0; k < 11; k++) f.set(3 + k, 2 + k, r() < 0.8 ? t[2] : t[3]);
    below(im, f);
  },
  mirrors(im, r, t, a, v) {
    // A tall glass in a gilt frame; the far side of the room slides across it.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    f.rect(2, 1, 13, 14, t[2]);
    f.rect(1, 0, 1, 15, a[0]);
    f.rect(14, 0, 14, 15, a[0]);
    f.rect(1, 0, 14, 0, a[1]);
    const k0 = 3 + Math.floor(r() * 3) + v * 2;
    for (let y = 1; y < 15; y++) {
      const x = k0 + Math.floor((14 - y) / 2);
      if (x > 1 && x < 14) f.set(x, y, t[3]);
      if (x + 1 > 1 && x + 1 < 14) f.set(x + 1, y, v === 1 ? a[3] : t[3]);
    }
    if (v === 2) {
      // A crack, from a corner.
      let x = 3;
      for (let y = 2; y < 12; y++) {
        f.set(x, y, t[0]);
        if (y % 2) x++;
      }
    }
    f.rect(2, 13, 13, 14, t[1]);
    below(im, f);
  },
  strata(im, r, t, a, v) {
    // Bands that dip and rise back, so they meet at the sides, with a pale one now and then.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const k = (y + Math.round(Math.sin((x / 16) * Math.PI * 2) * 1.4) + v * 3 + 16) % 8;
        f.set(
          x,
          y,
          k === 0 ? t[3] : k < 3 ? t[2] : k < 5 ? t[1] : k === 5 ? a[0] : k === 6 ? t[1] : t[0],
        );
      }
    for (let i = 0; i < 4; i++) f.set(Math.floor(r() * 16), Math.floor(r() * 16), t[0]);
    if (v === 2) {
      f.rect(6, 6, 9, 9, t[0]);
      f.rect(6, 10, 9, 10, t[3]);
    }
    below(im, f);
  },
  glacier(im, r, t, a, v) {
    // Ice laid down in bands that have since tipped; light in the upper edge of each, air below it.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        // The bands meet themselves at the sides: they fall four pixels across a tile and rise back.
        const slope = x < 8 ? x / 2 : (16 - x) / 2;
        const k = (((y + slope) % 6) + 6) % 6;
        f.set(x, y, k < 1 ? t[3] : k < 3 ? t[2] : k < 5 ? t[1] : t[0]);
      }
    for (let i = 0; i < 5; i++) f.set(Math.floor(r() * 16), Math.floor(r() * 16), a[2]);
    if (v === 1) {
      let x = 5 + Math.floor(r() * 6);
      for (let y = 1; y < 15; y++) {
        f.set(x, y, a[3]);
        f.set(x + 1, y, t[0]);
        if (r() < 0.6) x += r() < 0.5 ? -1 : 1;
        x = Math.max(1, Math.min(13, x));
      }
    }
    // Something dark a long way in.
    if (v === 2) {
      f.rect(5, 6, 9, 10, t[0]);
      f.rect(6, 5, 8, 5, t[0]);
      f.set(6, 7, t[1]);
    }
    below(im, f);
  },
  buried(im, r, t, a, v) {
    // Upright boards, and the drift that has come up them; a shuttered window on some.
    const f = new Img(16, 16);
    for (let x = 0; x < 16; x++)
      f.rect(x, 0, x, 15, x % 5 === 4 ? t[0] : x % 5 === 0 ? t[3] : t[2]);
    f.rect(0, 1, 15, 2, t[1]);
    f.rect(0, 1, 15, 1, t[3]);
    if (v === 2) {
      f.rect(4, 4, 11, 11, t[0]);
      f.rect(5, 5, 7, 10, a[0]);
      f.rect(8, 5, 10, 10, a[0]);
      f.rect(5, 8, 10, 10, a[2]);
      f.rect(7, 4, 8, 11, t[1]);
    }
    const lift = r() * 6;
    for (let x = 0; x < 16; x++) {
      const top = Math.round(11.5 + Math.sin(((x + lift) / 16) * Math.PI * 2) * 1.6);
      f.rect(x, top, x, 15, a[2]);
      f.set(x, top, a[3]);
      f.set(x, 15, a[1]);
    }
    if (v === 1) f.rect(9, 3, 9, 7, t[0]);
    below(im, f);
  },
  logs(im, r, t, a, v) {
    // Four round logs, one on another, chinked between; the sawn ends stand proud on some.
    const f = new Img(16, 16);
    for (let k = 0; k < 4; k++) {
      const y = k * 4;
      f.rect(0, y, 15, y, t[3]);
      f.rect(0, y + 1, 15, y + 1, t[2]);
      f.rect(0, y + 2, 15, y + 2, t[1]);
      f.rect(0, y + 3, 15, y + 3, t[0]);
      for (let i = 0; i < 3; i++) f.set(Math.floor(r() * 16), y + 1, t[1]);
      if (r() < 0.6) f.set(Math.floor(r() * 16), y + 3, a[1]);
      if (v === 2) {
        f.rect(10, y, 13, y + 2, t[3]);
        f.rect(11, y + 1, 12, y + 1, t[1]);
      }
    }
    if (v === 1) f.rect(4, 5, 5, 5, t[0]);
    below(im, f);
  },
  gearwork(im, r, t, a, v) {
    // Dressed granite in even courses; an iron gear wheel set into the face on some, its hub bright.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y++) f.rect(0, y, 15, y, y % 5 === 4 ? t[0] : t[2]);
    for (let y = 0; y < 16; y += 5) {
      const off = (y / 5) % 2 === 0 ? 3 : 10;
      f.rect(off, y, off, Math.min(15, y + 3), t[0]);
    }
    if (v === 2) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rr = i % 2 === 0 ? 6 : 5;
        f.set(8 + Math.round(Math.cos(ang) * rr), 8 + Math.round(Math.sin(ang) * rr), a[1]);
      }
      f.rect(6, 6, 10, 10, a[0]);
      f.rect(7, 7, 9, 9, a[2]);
    }
    if (v === 1) f.set(Math.floor(r() * 16), Math.floor(r() * 16), t[3]);
    below(im, f);
  },
  slag(im, r, t, a, v) {
    // Black slag set in rough courses, an iron band across; the run still glows in a crack on some.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y++) f.rect(0, y, 15, y, y % 5 === 0 ? t[0] : t[1]);
    for (let i = 0; i < 8; i++) f.set(Math.floor(r() * 16), Math.floor(r() * 16), t[2]);
    f.rect(0, 6, 15, 7, t[3]);
    f.rect(0, 6, 15, 6, a[1]);
    for (const x of [2, 8, 13]) f.set(x, 6, a[2]);
    if (v === 2) {
      let x = 4 + Math.floor(r() * 8);
      for (let y = 9; y < 16; y++) {
        f.set(x, y, a[2]);
        x += r() < 0.5 ? -1 : 1;
        x = Math.max(1, Math.min(14, x));
      }
    }
    if (v === 1) f.rect(10, 11, 12, 13, t[2]);
    below(im, f);
  },
  timber(im, r, t, a, v) {
    // Shale in thin beds, a post at each side and a cap across the top; charred on some.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y++) f.rect(0, y, 15, y, y % 3 === 0 ? t[0] : t[1]);
    for (let i = 0; i < 5; i++) f.set(Math.floor(r() * 16), Math.floor(r() * 16), t[2]);
    const wood = v === 2 ? a[0] : t[3];
    f.rect(0, 0, 2, 15, wood);
    f.rect(13, 0, 15, 15, wood);
    f.rect(0, 0, 15, 2, wood);
    f.rect(0, 0, 15, 0, v === 2 ? a[1] : 5);
    f.rect(2, 3, 2, 15, 0);
    f.rect(15, 3, 15, 15, 0);
    if (v === 2) for (let i = 0; i < 6; i++) f.set(Math.floor(r() * 3), 4 + i * 2, a[1]);
    if (v === 1) f.rect(6, 6, 9, 7, t[2]);
    below(im, f);
  },
  arches(im, r, t, a, v) {
    // Brick in courses, an iron rib up the middle; the arch's spring shows on one face in three.
    const f = new Img(16, 16);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 3; col++) {
        const x = col * 6 + (row % 2) * 3;
        const y = row * 4;
        f.rect(x, y, x + 4, y + 2, t[2]);
        f.rect(x, y, x + 4, y, t[3]);
        f.rect(x, y + 3, x + 5, y + 3, t[0]);
      }
    if (v === 1) {
      f.rect(7, 0, 8, 15, a[1]);
      f.rect(7, 0, 7, 15, a[2]);
      for (let y = 2; y < 16; y += 4) f.set(8, y, a[3]);
    }
    if (v === 2) {
      for (let x = 0; x < 16; x++) {
        const y = Math.round(10 - Math.sqrt(Math.max(0, 64 - (x - 8) * (x - 8))));
        f.set(x, Math.max(0, y), a[2]);
        f.set(x, Math.max(0, y + 1), a[1]);
      }
      f.rect(5, 9, 10, 15, 0);
    }
    below(im, f);
  },
  rock(im, r, t, a, v) {
    const f = new Img(16, 16);
    lumps(f, r, t, [
      [4, 2, 5],
      [9, 3, 4],
      [13, 2, 4],
    ]);
    if (v === 2) for (let i = 0; i < 6; i++) f.set(3 + (i % 2), 2 + i * 2, a[2]);
    if (v === 2) f.rect(3, 3, 5, 4, a[1]);
    below(im, f);
  },
  roots(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, 0);
    // Thick roots coming down, twisting, over the dark between them.
    for (const [x0, w] of [
      [0, 4],
      [5, 5],
      [11, 4],
    ] as const) {
      const ph = r() * 6;
      for (let y = 0; y < 16; y++) {
        const x = x0 + Math.round(Math.sin(y / 3 + ph) * 1.2);
        for (let i = 0; i < w; i++) {
          const c =
            i === 0 ? t[2] : i === 1 ? t[3] : i === w - 1 ? t[0] : y % 5 === 3 ? t[1] : t[2];
          f.set((x + i + 16) % 16, y, c);
        }
      }
    }
    if (v === 1) for (let y = 6; y < 11; y++) f.rect(6, y, 9, y, y === 6 ? t[3] : 0);
    if (v === 2) {
      for (const [x, y] of [
        [3, 2],
        [4, 3],
        [3, 4],
        [12, 5],
        [13, 6],
        [12, 7],
        [11, 6],
      ] as const)
        f.set(x, y, a[2]);
      f.set(3, 3, a[3]);
    }
    below(im, f);
  },
  burrow(im, r, t, a, v) {
    // Dug earth: smooth, scored by claws, with a few root ends.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[1]);
    for (let x = 0; x < 16; x++) {
      const h = 3 + Math.round(1.5 * Math.sin((x / 16) * Math.PI * 4 + r()));
      f.rect(x, 0, x, h, t[2]);
      f.set(x, 0, t[3]);
      f.set(x, 14, t[0]);
      f.set(x, 15, t[0]);
    }
    for (const x0 of [3, 10]) {
      const x = x0 + Math.floor(r() * 3);
      for (let k = 0; k < 3; k++)
        for (let y = 7; y < 12; y++) f.set((x + k * 2 + (y > 9 ? 1 : 0)) % 16, y, t[0]);
    }
    if (v > 0) {
      f.rect(6, 1, 7, 5, a[2]);
      f.rect(7, 1, 7, 6, a[1]);
      f.set(8, 6, a[1]);
    }
    if (v === 2)
      for (const [x, y] of [
        [13, 8],
        [12, 9],
        [13, 9],
        [14, 9],
        [13, 10],
      ] as const)
        f.set(x, y, a[3]);
    below(im, f);
  },
  brick(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 2; col++) {
        const x = col * 8 + (row % 2) * 4;
        const y = row * 4;
        const c = r() < 0.25 ? t[1] : t[2];
        for (let i = 0; i < 7; i++) {
          f.set((x + i) % 16, y, t[3]);
          f.set((x + i) % 16, y + 1, c);
          f.set((x + i) % 16, y + 2, t[1]);
        }
      }
    // A wet, mossy foot, and sometimes an arch niche.
    if (v >= 1)
      for (let x = 0; x < 16; x++) if (r() < 0.55) f.set(x, 14 + Math.floor(r() * 2), a[1]);
    if (v === 2) {
      f.rect(5, 4, 10, 12, 0);
      f.rect(6, 3, 9, 3, t[3]);
      f.rect(4, 4, 4, 12, t[3]);
      f.rect(11, 4, 11, 12, t[1]);
      f.rect(7, 8, 8, 12, a[2]);
      f.set(7, 7, a[3]);
    }
    below(im, f);
  },
  ashlar(im, r, t, a, v) {
    const f = new Img(16, 16);
    const course = (y: number, h: number, joint: number): void => {
      f.rect(0, y, 15, y + h - 1, t[2]);
      f.rect(0, y, 15, y, t[3]);
      f.rect(0, y + h - 1, 15, y + h - 1, t[0]);
      f.rect(0, y + h - 2, 15, y + h - 2, t[1]);
      f.rect(joint, y, joint, y + h - 1, t[0]);
      f.rect(joint + 1, y, joint + 1, y + h - 2, t[3]);
    };
    course(0, 8, 5);
    course(8, 8, 12);
    if (r() < 0.6) f.rect(8, 3, 10, 3, t[1]);
    if (v === 1) {
      // A seam or stain in the theme's second material.
      for (let i = 0; i < 9; i++)
        f.set(2 + i, 2 + Math.floor(i * 0.8) + (i % 3 === 0 ? 1 : 0), a[2]);
      f.set(5, 4, a[3]);
    }
    if (v === 2) {
      f.rect(6, 2, 10, 13, 0);
      f.rect(7, 1, 9, 1, t[3]);
      f.rect(5, 3, 5, 13, t[3]);
      f.rect(6, 12, 10, 13, t[1]);
      f.rect(7, 7, 9, 11, a[1]);
      f.rect(7, 7, 8, 8, a[2]);
      f.set(8, 5, a[3]);
    }
    below(im, f);
  },
  planks(im, r, t, a, v) {
    const f = new Img(16, 16);
    for (let k = 0; k < 4; k++) {
      const x = k * 4;
      f.rect(x, 0, x + 3, 15, t[2]);
      f.rect(x, 0, x, 15, t[3]);
      f.rect(x + 3, 0, x + 3, 15, t[0]);
      const y = Math.floor(r() * 10) + 2;
      f.rect(x + 1, y, x + 1, y + 3, t[1]);
    }
    f.rect(0, 3, 15, 4, t[1]);
    f.rect(0, 3, 15, 3, t[3]);
    for (let k = 0; k < 4; k++) f.set(k * 4 + 1, 3, a[3]);
    if (v === 1) f.rect(0, 11, 15, 12, t[1]);
    if (v === 2) {
      // A prop post against the wall.
      f.rect(6, 0, 9, 15, t[1]);
      f.rect(6, 0, 6, 15, t[3]);
      f.rect(9, 0, 9, 15, 0);
      f.rect(4, 1, 11, 3, t[2]);
      f.rect(4, 1, 11, 1, t[3]);
    }
    below(im, f);
  },
  hull(im, r, t, a, v) {
    // Strakes, a rib every other tile, a porthole.
    const f = new Img(16, 16);
    for (let y = 0; y < 16; y += 4) {
      f.rect(0, y, 15, y + 3, t[2]);
      f.rect(0, y, 15, y, t[3]);
      f.rect(0, y + 3, 15, y + 3, t[0]);
      f.set(Math.floor(r() * 14) + 1, y + 2, a[2]);
    }
    if (v === 1) {
      f.rect(5, 0, 10, 15, t[1]);
      f.rect(5, 0, 6, 15, t[3]);
      f.rect(10, 0, 10, 15, 0);
      f.set(8, 3, a[3]);
      f.set(8, 11, a[3]);
    }
    if (v === 2) {
      for (let y = 2; y < 14; y++)
        for (let x = 2; x < 14; x++) {
          const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8);
          if (d < 5.6) f.set(x, y, d > 4 ? (x + y < 15 ? a[3] : a[1]) : x + y < 14 ? 13 : 12);
        }
      f.set(6, 6, 15);
      f.set(7, 5, 15);
    }
    below(im, f);
  },
  bark(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[1]);
    for (let x = 0; x < 16; x++) {
      const k = x % 5;
      let y = 0;
      while (y < 16) {
        const run = 3 + Math.floor(r() * 5);
        const c = k === 0 ? t[0] : k === 1 ? t[3] : k === 4 ? t[1] : t[2];
        f.rect(x, y, x, Math.min(15, y + run), c);
        y += run + 1;
        if (k === 0 && y < 16) f.set(x, y - 1, t[1]);
      }
    }
    if (v === 1) {
      // A knot.
      f.rect(6, 5, 10, 10, t[1]);
      f.rect(7, 6, 9, 9, 0);
      f.rect(6, 4, 10, 4, t[3]);
      f.set(8, 7, t[1]);
    }
    if (v === 2) {
      // A shelf of fungus, or a bead of resin.
      f.rect(3, 6, 9, 7, a[2]);
      f.rect(3, 6, 9, 6, a[3]);
      f.rect(4, 8, 8, 8, a[0]);
      f.rect(9, 11, 13, 11, a[3]);
      f.rect(9, 12, 13, 12, a[1]);
    }
    below(im, f);
  },
  thorn(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, 0);
    // Canes looping over each other, thorns on the outside of each bend.
    for (let k = 0; k < 6; k++) {
      const y0 = 1 + k * 2.6;
      const amp = 2 + r() * 2;
      const ph = r() * 6;
      const c = k % 2 === 0 ? t[1] : t[2];
      for (let x = 0; x < 16; x++) {
        const y = Math.round(y0 + Math.sin((x / 16) * Math.PI * 2 + ph) * amp);
        f.set(x, (y + 16) % 16, c);
        f.set(x, (y + 17) % 16, t[0]);
        if ((x + k * 3) % 5 === 0) {
          f.set(x, (y + 15) % 16, t[3]);
        }
      }
    }
    const rose = (x: number, y: number): void => {
      f.rect(x, y, x + 2, y + 2, a[1]);
      f.rect(x, y, x + 1, y, a[2]);
      f.set(x + 1, y + 1, a[3]);
      f.set(x + 3, y + 2, t[2]);
    };
    if (v >= 1) rose(3, 4);
    if (v === 2) {
      rose(10, 8);
      rose(5, 11);
    }
    below(im, f);
  },
  webbed(im, r, t, a, v) {
    FACES.rock(im, r, t, a, 0);
    const o = CAP;
    // Sheets of old silk slung across the rock.
    const lines = v === 0 ? 3 : 6;
    for (let k = 0; k < lines; k++) {
      const y0 = o + k * (v === 0 ? 5 : 2.6);
      for (let x = 0; x < 16; x++) {
        const y = Math.round(y0 + 3 * Math.sin((x / 16) * Math.PI));
        if (y < FACE_H) im.set(x, y, k % 2 === 0 ? a[1] : t[2]);
      }
    }
    if (v >= 1)
      for (const x of [0, 5, 10, 15])
        for (let y = o; y < o + 14; y++) if (y % 3 !== 0) im.set(x + (y % 2), y, a[1]);
    if (v === 2)
      for (let y = 0; y < 9; y++)
        for (let x = 0; x < 6; x++) {
          const dx = (x - 2.5) / 3;
          const dy = (y - 4) / 4.6;
          if (dx * dx + dy * dy < 1)
            im.set(6 + x, o + 5 + y, a[dx + dy < -0.4 ? 3 : y % 3 === 0 ? 1 : 2]);
        }
  },
  coral(im, r, t, a, v) {
    // Limestone eaten into holes, with shell and coral grown on it.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[2]);
    f.rect(0, 0, 15, 1, t[3]);
    for (const [x, y] of scatter(r, 4)) {
      if (r() < 0.55) {
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
          [2, 1],
          [1, 2],
        ] as const)
          f.set((x + dx) % 16, (y + dy) % 16, t[0]);
        f.set((x + 1) % 16, (y + 3) % 16, t[3]);
        f.set(x, (y + 2) % 16, t[1]);
      } else f.set(x, y, t[1]);
    }
    f.rect(0, 14, 15, 15, t[1]);
    if (v === 1)
      for (const [x, y] of [
        [4, 9],
        [4, 8],
        [4, 7],
        [3, 6],
        [5, 6],
        [2, 5],
        [6, 5],
        [4, 10],
        [4, 11],
        [6, 4],
      ] as const)
        f.set(x, y, a[2]);
    if (v === 2)
      for (const [x, y] of [
        [3, 4],
        [9, 7],
        [6, 11],
      ] as const) {
        f.rect(x, y, x + 3, y + 2, a[1]);
        f.rect(x, y, x + 2, y, a[3]);
        f.set(x + 1, y + 1, 0);
      }
    below(im, f);
  },
  basalt(im, r, t, a, v) {
    const f = new Img(16, 16);
    for (const [x, w, top] of [
      [0, 4, 0],
      [4, 5, 2],
      [9, 3, 1],
      [12, 4, 3],
    ] as const) {
      f.rect(x, 0, x + w - 1, 15, t[1]);
      f.rect(x, top, x + w - 1, top + 1, t[3]);
      f.rect(x, top + 2, x + 1, 15, t[2]);
      f.rect(x + w - 1, top + 2, x + w - 1, 15, t[0]);
      const y = 5 + Math.floor(r() * 7);
      f.rect(x, y, x + w - 2, y, t[0]);
    }
    if (v >= 1) {
      // Guano streaks, and a bird's ledge.
      f.rect(5, 3, 6, 6 + v * 2, a[3]);
      f.set(5, 9 + v, a[2]);
    }
    if (v === 2) {
      f.rect(9, 8, 14, 9, 45);
      f.rect(10, 7, 13, 7, 46);
      f.rect(11, 6, 12, 7, a[3]);
    }
    below(im, f);
  },
  scales(im, r, t, a, v) {
    // Carved scale courses, a band of gold on some.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    for (let row = 0; row < 4; row++)
      for (let k = 0; k < 4; k++) {
        const x = k * 4 + (row % 2) * 2;
        const y = row * 4;
        const gold = v === 1 && row === 1;
        const c: Tones4 = gold ? a : t;
        for (const [dx, dy, i] of [
          [0, 0, 2],
          [1, 0, 3],
          [2, 0, 2],
          [0, 1, 2],
          [1, 1, 2],
          [2, 1, 1],
          [0, 2, 1],
          [1, 2, 1],
          [2, 2, 1],
          [1, 3, 1],
        ] as const)
          f.set((x + dx) % 16, y + dy, c[i] === t[3] && !gold ? t[2] : c[i]);
      }
    if (v === 2) {
      f.rect(4, 3, 11, 12, t[1]);
      f.rect(4, 3, 11, 3, a[3]);
      f.rect(4, 12, 11, 12, a[1]);
      // A serpent's eye.
      f.rect(5, 6, 10, 9, a[2]);
      f.rect(7, 5, 8, 10, 0);
      f.set(6, 6, a[3]);
    }
    if (r() < 0) f.set(0, 0, 0);
    below(im, f);
  },
  comb(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[2]);
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 2; k++) {
        const x = k * 8 + (row % 2) * 4;
        const y = row * 5;
        const full = r() < 0.35 + v * 0.2;
        for (let dy = 0; dy < 5; dy++)
          for (let dx = 0; dx < 7; dx++) {
            const inside =
              dx >= (dy === 0 || dy === 4 ? 2 : 1) && dx <= (dy === 0 || dy === 4 ? 4 : 5);
            if (!inside) continue;
            f.set(
              (x + dx) % 16,
              y + dy,
              full ? (dy === 0 ? a[3] : a[2]) : dy === 0 ? t[0] : dx === 1 ? t[0] : t[1],
            );
          }
      }
    if (v === 2) f.rect(7, 9, 8, 15, a[3]);
    f.rect(0, 15, 15, 15, t[1]);
    below(im, f);
  },
  megalith(im, r, t, a, v) {
    // One great standing stone to a tile, with earth in the gap.
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    for (let y = 0; y < 16; y++)
      for (let x = 1; x < 15; x++) {
        const dx = (x + 0.5 - 8) / 7.4;
        const dy = (y + 0.5 - 9) / 12;
        if (Math.abs(dx) ** 3 + Math.abs(dy) ** 3 > 1) continue;
        f.set(x, y, t[Math.max(1, toneStep(domeLight(dx * 0.9, dy * 0.7)))] as number);
      }
    marks(f, r, 4, 0.2, (x, y) => f.set(x, y, t[1]));
    if (v === 1) f.rect(3, 12, 12, 14, a[1]);
    if (v === 1) for (const x of [4, 7, 10]) f.set(x, 11, a[2]);
    if (v === 2) {
      // A cut spiral.
      for (const [x, y] of [
        [7, 7],
        [8, 7],
        [8, 8],
        [7, 9],
        [6, 9],
        [5, 8],
        [5, 7],
        [6, 5],
        [7, 5],
        [9, 5],
        [10, 6],
        [10, 8],
        [10, 9],
        [9, 10],
        [8, 11],
      ] as const)
        f.set(x, y, a[2]);
    }
    below(im, f);
  },
  fungus(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    for (const [x, y, rx] of [
      [3, 4, 5],
      [11, 7, 5],
      [4, 12, 5],
    ] as const) {
      const cy = y + Math.floor(r() * 2);
      for (let j = -3; j <= 0; j++)
        for (let i = -rx; i <= rx; i++) {
          if ((i / rx) ** 2 + (j / 3.4) ** 2 > 1) continue;
          f.set(
            (x + i + 16) % 16,
            cy + j,
            t[toneStep(domeLight(i / rx, j / 3.4) + 0.05)] as number,
          );
        }
      for (let i = -rx + 1; i < rx; i++)
        f.set((x + i + 16) % 16, cy + 1, i % 2 === 0 ? a[3] : a[1]);
    }
    if (v === 2)
      for (const [x, y] of [
        [8, 2],
        [14, 12],
        [9, 14],
      ] as const) {
        f.set(x, y, a[3]);
        f.set(x + 1, y, a[2]);
        f.set(x, y + 1, a[2]);
      }
    below(im, f);
  },
  crystal(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[0]);
    for (const [x, w, top] of [
      [-1, 5, 3],
      [3, 4, 0],
      [7, 5, 4],
      [11, 5, 1],
    ] as const) {
      for (let y = top; y < 16; y++) {
        const half = Math.min(w / 2, (y - top) * 0.8 + 0.6);
        for (let i = 0; i < w; i++) {
          if (Math.abs(i + 0.5 - w / 2) > half) continue;
          f.set((x + i + 16) % 16, y, i < w / 2 - 0.5 ? t[2] : t[1]);
          if (i === 1) f.set((x + i + 16) % 16, y, t[3]);
        }
      }
    }
    if (v === 2) {
      f.set(5, 5, 3);
      f.set(5, 4, a[3]);
      f.set(5, 6, a[3]);
      f.set(4, 5, a[3]);
      f.set(6, 5, a[3]);
    }
    if (r() < 0) f.set(0, 0, 0);
    below(im, f);
  },
  kelp(im, r, t, a, v) {
    const f = new Img(16, 16);
    lumps(
      f,
      r,
      [0, 12, 28, 29],
      [
        [4, 2, 5],
        [12, 2, 5],
      ],
    );
    for (const x0 of [2, 7, 12]) {
      const ph = r() * 6;
      const len = 16 - Math.floor(r() * 4);
      for (let y = 0; y < len; y++) {
        const x = x0 + Math.round(Math.sin(y / 2.4 + ph) * 1.3);
        f.set(x, y, t[2]);
        f.set(x + 1, y, t[1]);
        if (y % 3 === 1) f.set(x + 2, y, t[3]);
        if (y % 4 === 2) f.set(x - 1, y, t[2]);
      }
      if (v >= 1) f.set(x0 + 1, 5, a[2]);
    }
    below(im, f);
  },
  panel(im, _r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[2]);
    f.rect(0, 0, 15, 0, a[2]);
    f.rect(0, 1, 15, 1, a[0]);
    f.rect(2, 4, 13, 12, t[1]);
    f.rect(2, 4, 13, 4, t[0]);
    f.rect(2, 4, 2, 12, t[0]);
    f.rect(3, 12, 13, 12, t[3]);
    f.rect(0, 14, 15, 15, t[1]);
    f.rect(15, 2, 15, 13, t[0]);
    if (v === 1) {
      // A shelf of ledgers.
      f.rect(3, 5, 12, 11, 0);
      for (const [x, c] of [
        [3, 21],
        [4, 21],
        [5, 13],
        [6, 13],
        [7, 46],
        [8, 9],
        [9, 9],
        [10, 41],
        [11, 2],
        [12, 21],
      ] as const)
        f.rect(x, 6, x, 11, c);
    }
    if (v === 2) {
      f.rect(5, 5, 10, 11, a[1]);
      f.rect(6, 6, 9, 10, 3);
      f.rect(6, 7, 8, 7, 2);
      f.rect(6, 9, 9, 9, 2);
    }
    below(im, f);
  },
  copper(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[1]);
    f.rect(0, 0, 15, 0, t[3]);
    f.rect(0, 7, 15, 7, t[0]);
    f.rect(0, 8, 15, 8, t[2]);
    f.rect(0, 15, 15, 15, t[0]);
    f.rect(9, 0, 9, 7, t[0]);
    f.rect(3, 8, 3, 15, t[0]);
    for (const [x, y] of [
      [1, 2],
      [7, 2],
      [11, 2],
      [14, 2],
      [1, 10],
      [5, 10],
      [10, 10],
      [14, 10],
      [7, 5],
      [14, 13],
    ] as const) {
      f.set(x, y, t[3]);
      f.set(x, y + 1, t[0]);
    }
    marks(f, r, 3, 0.4, (x, y) => {
      f.set(x, y, 21);
      f.set(x, y + 1, 5);
    });
    if (v === 2) {
      f.rect(4, 3, 11, 12, t[0]);
      f.rect(5, 4, 10, 11, a[2]);
      f.rect(5, 4, 10, 5, a[3]);
      f.rect(7, 4, 8, 11, t[0]);
    }
    below(im, f);
  },
  plaster(im, r, t, a, v) {
    const f = new Img(16, 16);
    f.rect(0, 0, 15, 15, t[2]);
    f.rect(0, 0, 15, 1, t[3]);
    f.rect(0, 11, 15, 11, t[1]);
    f.rect(0, 12, 15, 15, a[1]);
    f.rect(0, 12, 15, 12, a[2]);
    f.rect(0, 15, 15, 15, a[0]);
    marks(f, r, 3, 0.25, (x, y) => {
      if (y < 10) f.rect(x, y, x + 2, y, t[1]);
    });
    if (v === 1) {
      f.rect(5, 3, 7, 6, t[1]);
      f.set(6, 4, 5);
      f.set(5, 5, 5);
    }
    if (v === 2) {
      f.rect(4, 2, 11, 9, a[0]);
      f.rect(5, 3, 10, 8, a[2]);
      f.rect(5, 3, 7, 5, a[3]);
      f.rect(7, 3, 8, 8, a[0]);
    }
    below(im, f);
  },
};

/** The flat top of the wall mass: dark, with a hint of what it is made of. */
function topOf(theme: DungeonTheme, r: () => number, mask: number): Img {
  const t = theme.wallTones;
  const im = new Img(16, 16);
  im.rect(0, 0, 15, 15, t[0]);
  marks(im, r, 4, 0.22, (x, y) => {
    im.set(x, y, t[1]);
    im.set(x + 1, y, t[1]);
  });
  const jag = (i: number): number => (((i * 7) ^ (i >> 1)) % 3 === 0 ? 1 : 0);
  // Rims where the wall meets a floor: bit 0 north, 1 east, 2 west.
  if (mask & 1)
    for (let x = 0; x < 16; x++) {
      const j = jag(x);
      im.set(x, 0, t[3]);
      im.rect(x, 1, x, 2 + j, t[2]);
      im.set(x, 3 + j, t[1]);
    }
  if (mask & 2)
    for (let y = 0; y < 16; y++) {
      const j = jag(y);
      im.set(15, y, t[1]);
      im.rect(13 - j, y, 14, y, t[2]);
      im.set(12 - j, y, t[1]);
    }
  if (mask & 4)
    for (let y = 0; y < 16; y++) {
      const j = jag(y + 3);
      im.set(0, y, t[3]);
      im.rect(1, y, 2 + j, y, t[2]);
      im.set(3 + j, y, t[1]);
    }
  return im;
}

function faceOf(theme: DungeonTheme, r: () => number, v: number): Img {
  const t = theme.wallTones;
  const im = new Img(16, FACE_H);
  FACES[theme.wall](im, r, t, theme.trim, v);
  // The cap: the front edge of the top, lit.
  im.rect(0, 0, 15, CAP - 1, t[0]);
  for (let x = 0; x < 16; x++) {
    const j = ((x * 5) ^ (x >> 2)) % 4 === 0 ? 1 : 0;
    im.rect(x, CAP - 4 - j, x, CAP - 2, t[2]);
    im.set(x, CAP - 4 - j, t[1]);
    im.set(x, CAP - 1, t[3]);
  }
  return im;
}

/** The doorway: a dark way through with a lit frame. The four sides open toward the room. */
function doorOf(theme: DungeonTheme, r: () => number, side: 'n' | 'e' | 's' | 'w'): Img {
  const t = theme.wallTones;
  const a = theme.trim;
  if (side === 'n') {
    const im = faceOf(theme, r, 0);
    // The opening, with an arch over it and light on the sill.
    im.rect(3, CAP + 1, 12, FACE_H - 1, 0);
    im.rect(4, CAP, 11, CAP, 0);
    im.rect(2, CAP + 1, 2, FACE_H - 1, t[3]);
    im.rect(1, CAP + 1, 1, FACE_H - 1, t[1]);
    im.rect(13, CAP + 1, 13, FACE_H - 1, t[2]);
    im.rect(14, CAP + 1, 14, FACE_H - 1, t[0]);
    im.rect(3, CAP - 1, 12, CAP - 1, t[3]);
    im.rect(6, CAP - 3, 9, CAP - 1, a[2]);
    im.rect(6, CAP - 3, 9, CAP - 3, a[3]);
    im.rect(4, FACE_H - 3, 11, FACE_H - 3, t[0]);
    im.rect(4, FACE_H - 2, 11, FACE_H - 1, t[1]);
    return im;
  }
  const im = topOf(theme, r, side === 's' ? 1 : side === 'e' ? 4 : 2);
  const floor = theme.floorTones;
  if (side === 's') {
    im.rect(3, 0, 12, 15, 0);
    im.rect(3, 0, 12, 4, floor[1]);
    im.rect(4, 5, 11, 7, floor[0]);
    im.rect(1, 0, 2, 9, t[2]);
    im.rect(1, 0, 1, 9, t[3]);
    im.rect(13, 0, 14, 9, t[2]);
    im.rect(13, 0, 13, 9, t[1]);
    im.rect(1, 0, 2, 1, a[2]);
    im.rect(13, 0, 14, 1, a[2]);
  } else {
    const e = side === 'e';
    const X = (x: number): number => (e ? x : 15 - x);
    for (let y = 3; y < 15; y++)
      for (let x = 0; x < 16; x++) im.set(X(x), y, x < 5 ? floor[1] : x < 8 ? floor[0] : 0);
    for (let x = 0; x < 10; x++) {
      im.set(X(x), 2, t[3]);
      im.set(X(x), 1, t[2]);
      im.set(X(x), 15, t[2]);
    }
    im.set(X(0), 1, a[3]);
    im.set(X(1), 1, a[2]);
    im.set(X(0), 15, a[3]);
    im.set(X(1), 15, a[2]);
  }
  return im;
}

/** A free standing column in the wall's own material, 16 by 28. */
function pillarOf(theme: DungeonTheme, r: () => number): Img {
  const t = theme.wallTones;
  const a = theme.trim;
  const im = new Img(16, 30);
  const wide = theme.wall === 'rock' || theme.wall === 'megalith' || theme.wall === 'crystal';
  for (let y = 2; y < 29; y++)
    for (let x = 0; x < 16; x++) {
      const w = wide ? 3 + Math.min(3, y / 6) : 4.2 + (y < 7 || y > 24 ? 1.4 : 0);
      const dx = (x + 0.5 - 8) / w;
      if (Math.abs(dx) > 1) continue;
      im.set(x, y, dx < -0.6 ? t[2] : dx < -0.1 ? t[3] : dx < 0.45 ? t[2] : dx < 0.8 ? t[1] : t[0]);
    }
  if (wide) im.rect(6, 1, 9, 2, t[3]);
  for (const y of wide ? [9, 18] : [7, 24])
    for (let x = 0; x < 16; x++) if (im.get(x, y) !== null) im.set(x, y, t[0]);
  if (
    theme.wall === 'roots' ||
    theme.wall === 'bark' ||
    theme.wall === 'burrow' ||
    theme.wall === 'thorn'
  )
    for (let y = 3; y < 28; y++) im.set(6 + Math.round(Math.sin(y / 3) * 2), y, t[0]);
  for (const y of [12, 13])
    for (let x = 0; x < 16; x++)
      if (im.get(x, y) !== null && r() < 0.55) im.set(x, y, a[y === 12 ? 2 : 1]);
  return im;
}

/** Every floor, wall, doorway and pillar of every theme. */
export function dungeonTileSprites(): SpriteDef[] {
  const out: SpriteDef[] = [];
  for (const th of DUNGEON_THEMES) {
    const r = rng(seedOf(th.id));
    for (let v = 0; v < FLOOR_FRAMES; v++)
      out.push(
        toSprite(floorTile(th.id, v), GROUP, [8, 14], {
          base: FLOORS[th.floor](r, th.floorTones, th.accent, v),
        }),
      );
    for (let m = 0; m < 8; m++)
      out.push(toSprite(wallTop(th.id, m), GROUP, [8, 14], { base: topOf(th, r, m) }));
    for (let v = 0; v < FACE_VARIANTS; v++)
      out.push(toSprite(wallFace(th.id, v), GROUP, [8, 14 + CAP], { base: faceOf(th, r, v) }));
    for (const s of ['n', 'e', 's', 'w'] as const) {
      const im = doorOf(th, r, s);
      out.push(toSprite(themeDoor(th.id, s), GROUP, [8, 14 + im.h - 16], { base: im }));
    }
    out.push(toSprite(themePillar(th.id), GROUP, [8, 28], { base: pillarOf(th, r) }));
  }
  return out;
}
