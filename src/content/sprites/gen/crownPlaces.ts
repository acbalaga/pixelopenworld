import type { SpriteDef } from '../types';
import { windowIn } from './groundKit';
import { Img, outlined, shadedEllipse, type Tones4, toSprite } from './img';

/*
 * What stands at the Crown's places of interest, and what its requests, quest lines and hidden quests
 * use (POW-M9-08, regions/08-the-crown). In the `region-8` atlas with the rest of its art, and lit from
 * the top left like it.
 */

const GROUP = 'region-8' as const;
const DARK = 0;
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
const CREAM: Tones4 = [37, 2, 19, PALE];

const draw = (id: string, paint: (im: Img) => void, w = 16, h = 16): SpriteDef => {
  const im = new Img(w, h);
  paint(im);
  return toSprite(id, GROUP, w === 16 && h === 16 ? [8, 14] : [w >> 1, h - 3], {
    base: outlined(im),
  });
};

/** A coach that went over: one gilt door up, a wheel in the air, the lining spilled out. */
const carriage = (): SpriteDef =>
  draw(
    'tile.fallen_carriage',
    (im) => {
      for (let y = 12; y < 32; y++) {
        const k = Math.round((y - 12) * 0.35);
        im.rect(8 - (k >> 1), y, 40 - k, y, y < 15 ? GOLD[2] : WATER[1]);
        im.rect(8 - (k >> 1), y, 10 - (k >> 1), y, y < 15 ? GOLD[3] : WATER[2]);
      }
      im.rect(18, 17, 28, 27, GOLD[1]);
      im.rect(20, 19, 26, 25, DARK);
      im.rect(20, 19, 21, 20, METAL[2]);
      im.rect(6, 31, 34, 32, GOLD[0]);
      for (const [cx, cy, r] of [
        [38, 11, 8],
        [12, 8, 6],
      ] as const) {
        for (let a = 0; a < 48; a++) {
          const t = (a / 48) * Math.PI * 2;
          im.set(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), GOLD[2]);
          im.set(
            Math.round(cx + Math.cos(t) * (r - 1)),
            Math.round(cy + Math.sin(t) * (r - 1)),
            GOLD[1],
          );
        }
        for (let k = -r + 2; k < r - 1; k++) {
          im.set(cx + k, cy, WOOD[2]);
          im.set(cx, cy + k, WOOD[2]);
        }
      }
      im.rect(28, 28, 38, 31, ROSE[2]);
      im.rect(30, 28, 38, 28, ROSE[3]);
    },
    48,
    36,
  );

/** A flat barge with a torn sail, a long way from any water. */
const skyBarge = (): SpriteDef =>
  draw(
    'tile.sky_barge',
    (im) => {
      for (let y = 26; y < 38; y++) {
        const k = Math.max(0, y - 30);
        im.rect(2 + k * 2, y, 45 - k * 2, y, y < 28 ? WOOD[3] : y % 3 ? WOOD[2] : WOOD[1]);
      }
      im.rect(22, 3, 24, 27, WOOD[1]);
      im.rect(22, 3, 22, 27, WOOD[3]);
      for (let y = 5; y < 22; y++) {
        const w = 4 + Math.round((y - 5) * 0.75);
        for (let x = 0; x < w; x++)
          if ((x * 7 + y * 3) % 23 > 2)
            im.set(26 + x, y, x < 2 ? PALE : y % 6 === 0 ? STONE[2] : 2);
      }
      im.rect(8, 21, 15, 26, WOOD[1]);
      im.rect(8, 21, 15, 22, GOLD[2]);
      for (let x = 4; x < 21; x += 4) im.rect(x, 24, x, 26, GOLD[1]);
    },
    48,
    42,
  );

/** A bell the size of a shed, sunk to its waist, with a crack up one side. */
const bell = (): SpriteDef =>
  draw(
    'tile.dropped_bell',
    (im) => {
      for (let y = 6; y < 36; y++) {
        const w = y < 12 ? 6 + (y - 6) * 2 : 17 + Math.round((y - 12) * 0.22);
        im.rect(24 - w, y, 23 + w, y, GOLD[1]);
        im.rect(24 - w, y, 24 - Math.round(w * 0.55), y, GOLD[2]);
        im.rect(24 - w + 2, y, 24 - w + 3, y, GOLD[3]);
        im.rect(23 + Math.round(w * 0.6), y, 23 + w, y, GOLD[0]);
      }
      im.rect(4, 30, 44, 32, GOLD[2]);
      im.rect(20, 1, 27, 6, METAL[1]);
      im.rect(22, 3, 25, 6, DARK);
      let x = 33;
      for (let y = 35; y > 14; y--) {
        if (y % 3 === 0) x += y % 2 ? 1 : -1;
        im.rect(x, y, x + 1, y, DARK);
      }
      im.rect(1, 35, 46, 38, LEAF[1]);
      for (let k = 1; k < 46; k += 3) im.rect(k, 33 + (k % 2), k, 35, LEAF[2]);
    },
    48,
    40,
  );

/** One room, made out of whatever fell nearest. `v`: the kite maker's, the painter's, the cook's. */
const hut = (v: number): SpriteDef =>
  draw(
    `tile.sky_hut_${v}`,
    (im) => {
      const roof = ([FLAME, VIOLET, LEAF] as const)[v] as Tones4;
      im.rect(6, 20, 41, 42, CREAM[2]);
      im.rect(6, 20, 8, 42, PALE);
      im.rect(38, 20, 41, 42, CREAM[1]);
      for (let y = 26; y < 42; y += 5) im.rect(9, y, 37, y, CREAM[1]);
      for (let y = 5; y < 21; y++) {
        const w = 13 + Math.round((y - 5) * 0.7);
        im.rect(24 - w, y, 23 + w, y, y % 4 === 0 ? roof[0] : roof[1]);
        im.rect(24 - w, y, 18, y, y % 4 === 0 ? roof[1] : roof[2]);
      }
      im.rect(20, 27, 28, 42, WOOD[0]);
      im.rect(21, 28, 27, 42, roof[2]);
      im.rect(26, 35, 26, 36, GOLD[2]);
      windowIn(im, 10, 27, 17, 34, GOLD);
      if (v === 2) {
        im.rect(33, 0, 37, 11, STONE[1]);
        im.rect(33, 0, 34, 11, STONE[2]);
      } else im.rect(32, 28, 36, 35, v ? WATER[2] : FLAME[2]);
    },
    48,
    46,
  );

/** Nine steps up to nothing at all. */
const stair = (): SpriteDef =>
  draw(
    'tile.stair_to_nowhere',
    (im) => {
      for (let k = 0; k < 9; k++) {
        const y = 38 - k * 4;
        im.rect(4 + k * 4, y - 3, 43, y, CREAM[2]);
        im.rect(4 + k * 4, y - 3, 43, y - 3, PALE);
        im.rect(4 + k * 4, y - 2, 5 + k * 4, y, CREAM[1]);
      }
      im.rect(40, 4, 43, 38, CREAM[1]);
      im.rect(36, 1, 43, 3, GOLD[2]);
    },
    48,
    42,
  );

/** A fountain that has it the wrong way up: the water goes from the basin to the sky. */
const upFountain = (): SpriteDef =>
  draw(
    'tile.fountain_up',
    (im) => {
      shadedEllipse(im, 24, 40, 21, 8, CREAM);
      shadedEllipse(im, 24, 38, 17, 5, [WATER[1], WATER[1], WATER[2], WATER[3]]);
      for (const [x, top] of [
        [14, 16],
        [19, 8],
        [24, 1],
        [29, 8],
        [34, 16],
      ] as const)
        for (let y = top; y < 37; y++)
          if ((y + x) % 7) im.rect(x, y, x + 1, y, y % 3 ? WATER[3] : PALE);
      im.rect(22, 34, 27, 40, GOLD[2]);
    },
    48,
    50,
  );

const kennel = (): SpriteDef =>
  draw(
    'tile.gilt_kennel',
    (im) => {
      for (let y = 2; y < 11; y++)
        im.rect(15 - y - 2, y, 16 + y + 2, y, y % 3 ? WATER[1] : WATER[2]);
      im.rect(5, 11, 26, 25, CREAM[2]);
      im.rect(5, 11, 6, 25, PALE);
      im.rect(5, 11, 26, 11, GOLD[2]);
      shadedEllipse(im, 16, 19, 5, 5, [DARK, DARK, DARK, DARK]);
      im.rect(11, 19, 21, 25, DARK);
      for (let x = 12; x < 21; x += 3) im.rect(x, 14, x, 25, GOLD[1]);
    },
    32,
    28,
  );

const small = (): SpriteDef[] => [
  draw(
    'tile.weather_vane',
    (im) => {
      im.rect(7, 8, 8, 29, METAL[1]);
      im.rect(7, 8, 7, 29, METAL[3]);
      im.rect(2, 5, 13, 6, GOLD[2]);
      im.rect(12, 3, 14, 8, GOLD[1]);
      im.rect(3, 1, 6, 4, GOLD[3]);
      im.rect(1, 4, 2, 7, GOLD[3]);
      im.rect(3, 13, 12, 13, METAL[2]);
      im.rect(4, 28, 11, 30, STONE[1]);
    },
    16,
    33,
  ),
  draw(
    'tile.lone_doorway',
    (im) => {
      im.rect(1, 2, 14, 30, GOLD[1]);
      im.rect(1, 2, 14, 3, GOLD[3]);
      im.rect(3, 5, 12, 30, WATER[3]);
      im.rect(3, 5, 12, 12, WATER[2]);
      im.rect(4, 15, 9, 16, PALE);
      im.rect(7, 22, 12, 23, PALE);
      im.rect(12, 5, 14, 30, ROSE[1]);
      im.rect(12, 17, 12, 18, GOLD[3]);
    },
    16,
    33,
  ),
  draw('tile.floating_pebble', (im) => {
    shadedEllipse(im, 8, 4, 4, 3, STONE);
    im.rect(5, 13, 10, 13, DARK);
  }),
  draw(
    'tile.cloud_easel',
    (im) => {
      im.rect(2, 3, 13, 14, WOOD[3]);
      im.rect(3, 4, 12, 13, WATER[2]);
      shadedEllipse(im, 7, 9, 4, 2, [2, 2, PALE, PALE]);
      im.rect(3, 15, 4, 24, WOOD[1]);
      im.rect(11, 15, 12, 24, WOOD[1]);
      im.rect(7, 15, 8, 21, WOOD[0]);
    },
    16,
    27,
  ),
  // ---- What the requests and quest lines use.
  draw('prop.cr_landing_mark', (im) => {
    im.rect(2, 8, 13, 14, STONE[2]);
    im.rect(2, 8, 13, 8, STONE[3]);
    im.rect(4, 10, 4, 12, DARK);
    im.rect(6, 10, 6, 12, DARK);
    im.rect(8, 11, 11, 11, DARK);
  }),
  draw(
    'prop.cr_kite_post',
    (im) => {
      im.rect(7, 3, 8, 24, WOOD[2]);
      im.rect(7, 3, 7, 24, WOOD[3]);
      im.rect(4, 5, 11, 6, METAL[2]);
      im.rect(10, 7, 11, 9, METAL[1]);
      im.rect(5, 23, 10, 25, STONE[1]);
    },
    16,
    28,
  ),
  draw('prop.cr_sapling_bed', (im) => {
    shadedEllipse(im, 8, 11, 6, 3, [WOOD[0], WOOD[0], WOOD[1], WOOD[2]]);
    shadedEllipse(im, 8, 11, 3, 1.4, [DARK, DARK, WOOD[0], WOOD[0]]);
    im.rect(13, 3, 13, 12, WOOD[2]);
    im.rect(12, 3, 14, 4, GOLD[2]);
  }),
  draw('prop.cr_lost_pack', (im) => {
    shadedEllipse(im, 8, 9, 6, 5, WOOD);
    im.rect(3, 4, 12, 7, FLAME[1]);
    im.rect(3, 4, 12, 4, FLAME[2]);
    im.rect(7, 7, 8, 9, GOLD[2]);
    im.rect(2, 2, 13, 4, LEAF[2]);
  }),
  draw(
    'prop.cr_ledge_post',
    (im) => {
      im.rect(6, 3, 9, 19, WOOD[2]);
      im.rect(6, 3, 6, 19, WOOD[3]);
      im.rect(5, 6, 10, 7, METAL[2]);
      im.rect(10, 8, 12, 9, 2);
      im.rect(4, 18, 11, 20, STONE[1]);
    },
    16,
    23,
  ),
  draw('prop.cr_camp_outline', (im) => {
    for (const [x, y] of [
      [2, 4],
      [13, 4],
      [2, 13],
      [13, 13],
    ] as const) {
      im.rect(x - 1, y - 2, x + 1, y, WOOD[2]);
      im.set(x - 1, y - 2, PALE);
    }
    for (let x = 4; x < 12; x += 2) {
      im.set(x, 4, PALE);
      im.set(x, 13, PALE);
    }
  }),
  draw(
    'prop.cr_roster',
    (im) => {
      im.rect(2, 2, 13, 16, WATER[1]);
      im.rect(2, 2, 13, 3, GOLD[2]);
      for (let y = 6; y < 15; y += 2) im.rect(4, y, y % 4 ? 11 : 8, y, PALE);
      im.rect(3, 17, 4, 22, WOOD[1]);
      im.rect(11, 17, 12, 22, WOOD[1]);
    },
    16,
    25,
  ),
  draw(
    'prop.cr_order_desk',
    (im) => {
      im.rect(1, 8, 30, 11, WOOD[2]);
      im.rect(1, 8, 30, 8, WOOD[3]);
      im.rect(2, 12, 11, 20, WOOD[1]);
      im.rect(20, 12, 29, 20, WOOD[1]);
      for (const x of [2, 20])
        for (const y of [12, 15, 18]) {
          im.rect(x + 1, y, x + 8, y + 1, WOOD[2]);
          im.set(x + 5, y, GOLD[2]);
        }
      im.rect(11, 4, 20, 8, PALE);
      im.rect(13, 6, 17, 6, METAL[1]);
      im.rect(23, 3, 25, 7, WATER[0]);
      im.rect(25, 0, 25, 3, PALE);
    },
    32,
    23,
  ),
  draw('prop.cr_chalk_mark', (im) => {
    im.rect(1, 9, 14, 13, STONE[2]);
    im.rect(1, 9, 14, 9, STONE[3]);
    for (let x = 3; x < 13; x += 3) im.rect(x, 10, x, 12, PALE);
    im.rect(2, 11, 12, 11, PALE);
  }),
  draw(
    'prop.cr_anchor',
    (im) => {
      im.rect(2, 2, 21, 20, STONE[1]);
      im.rect(2, 2, 21, 3, STONE[2]);
      im.rect(2, 11, 21, 11, STONE[0]);
      shadedEllipse(im, 12, 13, 6, 6, METAL);
      shadedEllipse(im, 12, 13, 3.4, 3.4, [DARK, DARK, DARK, DARK]);
      im.rect(10, 5, 13, 8, METAL[2]);
      im.rect(17, 4, 19, 7, PALE);
    },
    24,
    24,
  ),
  draw('prop.cr_mail_sack', (im) => {
    shadedEllipse(im, 8, 9, 6, 5, [STONE[0], STONE[1], STONE[2], STONE[3]]);
    im.rect(5, 2, 10, 5, STONE[1]);
    im.rect(4, 4, 11, 4, FLAME[1]);
    im.rect(9, 1, 13, 4, PALE);
    im.set(11, 2, FLAME[1]);
    im.rect(6, 9, 9, 11, WATER[1]);
  }),
  // ---- What the hidden quests use.
  draw(
    'prop.cr_ball_chair',
    (im) => {
      im.rect(4, 1, 11, 11, GOLD[1]);
      im.rect(5, 2, 10, 10, ROSE[2]);
      im.rect(5, 2, 10, 2, ROSE[3]);
      im.rect(6, 0, 9, 0, GOLD[3]);
      im.rect(3, 12, 12, 14, ROSE[1]);
      im.rect(3, 12, 12, 12, ROSE[3]);
      im.rect(3, 15, 4, 19, GOLD[1]);
      im.rect(11, 15, 12, 19, GOLD[1]);
    },
    16,
    22,
  ),
  draw('prop.cr_dancing_shoes', (im) => {
    for (const x of [3, 9]) {
      im.rect(x, 7, x + 3, 12, ROSE[2]);
      im.rect(x, 7, x, 12, ROSE[3]);
      im.rect(x + 1, 6, x + 2, 8, DARK);
      im.rect(x, 9, x + 3, 9, GOLD[3]);
    }
  }),
  draw(
    'prop.cr_silent_bell',
    (im) => {
      im.rect(2, 1, 13, 2, WOOD[2]);
      im.rect(2, 1, 3, 20, WOOD[1]);
      im.rect(12, 1, 13, 20, WOOD[1]);
      im.rect(6, 4, 9, 5, METAL[1]);
      shadedEllipse(im, 8, 9, 3.4, 4, METAL);
      im.rect(4, 11, 11, 12, METAL[1]);
      im.rect(4, 11, 7, 11, METAL[3]);
    },
    16,
    23,
  ),
  // The book by the palace doors.
  draw(
    'prop.cr_guestbook',
    (im) => {
      im.rect(6, 10, 9, 20, GOLD[1]);
      im.rect(6, 10, 6, 20, GOLD[2]);
      im.rect(4, 19, 11, 21, GOLD[0]);
      im.rect(1, 6, 14, 9, WATER[1]);
      im.rect(2, 4, 7, 8, PALE);
      im.rect(8, 4, 13, 8, 2);
      im.rect(7, 4, 7, 8, STONE[2]);
      im.rect(10, 9, 11, 12, ROSE[2]);
    },
    16,
    24,
  ),
];

/** Everything the Crown's places, jobs and hidden quests stand on its land. */
export function crownPlaceSprites(): SpriteDef[] {
  return [
    carriage(),
    skyBarge(),
    bell(),
    hut(0),
    hut(1),
    hut(2),
    stair(),
    upFountain(),
    kennel(),
    ...small(),
  ];
}
