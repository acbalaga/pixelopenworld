import type { SpriteDef } from '../types';
import { Img, type Tones4 } from './img';
import {
  ball,
  eyeAt,
  pair,
  patch,
  reachOf,
  sculpt,
  stamp,
  stroke,
  tube,
  Zoom,
} from './creatureKit';
import { regionSprite, type Maker } from './creatures';
import {
  birdMaker,
  crabMaker,
  figureMaker,
  leechMaker,
  quadMaker,
  wispMaker,
} from './creatureShapes';

/**
 * Saltreach's creatures (POW-M8-05 part C: the four of the sea), in the `region-3` atlas so the core
 * atlas keeps its room. Light from the top left, a 1 px outline added to every frame, no more than
 * three tones a material. The sea is seen from above and in front like the rest, so each creature
 * shows its back and its fin: they are drawn at the waterline, with a short wake of foam.
 */
const STONE: Tones4 = [16, 17, 18, 19];
const VIOLET: Tones4 = [24, 25, 26, 27];
const FLAME: Tones4 = [20, 21, 22, 23];
const PALE = 3;
const SAND: Tones4 = [44, 45, 46, 47];
const SHELL: Tones4 = [32, 33, 34, 35];
const WATER: Tones4 = [12, 13, 14, 15];
const KELP: Tones4 = [8, 9, 10, 11];
const BONE: Tones4 = [2, 3, 3, 3];
const WOOD: Tones4 = [4, 5, 6, 7];

const GROUP = 'region-3' as const;

/** The side of the shark's picture: longer than a person is tall. */
const SHARK = 36;

/** A shark at the waterline: a long back, a tall fin, a sweeping tail and a curl of foam. */
function sharkMaker(id: string): Maker {
  const k = SHARK / 24;
  return {
    id,
    size: SHARK,
    origin: [SHARK / 2, Math.ceil(15 * k)],
    walks: true,
    draw(p) {
      const im = new Img(SHARK, SHARK);
      const z = new Zoom(im, k);
      const n = p.step < 0 ? (p.stretch > 0 ? 1 : 0) : p.step;
      const sway = [0.7, 1.4, -0.7, -1.4][n] as number;
      if (p.view === 'right') {
        const x = 12 + reachOf(p) * 1.5;
        const y = 14 - p.bob - (p.rear ? 1 : 0);
        // The tail, two swept lobes, then the back, the fin and the pale throat.
        z.sculpt([tube(x - 7, y, 1.2, x - 9.4, y - 3.4 + sway, 0.8)], STONE);
        z.sculpt([tube(x - 7, y, 1.2, x - 9.2, y + 2.4 + sway, 0.7)], STONE, { dim: -0.3 });
        z.sculpt(
          [tube(x + 3, y, 3.1, x - 7, y + 0.2, 1.1), tube(x + 3, y, 3, x + 8, y - 0.2, 1.2)],
          STONE,
        );
        patch(im, (x + 3) * k, (y + 3) * k, 7 * k, 1.9 * k, STONE, [1, 2, 2, PALE]);
        for (let i = 0; i < 6; i++)
          z.rect(
            Math.floor(x - 2 - i * 0.4),
            Math.floor(y - 2 - i),
            Math.floor(x + 1.6 - i * 0.75),
            Math.floor(y - 2 - i),
            i === 5 ? STONE[3] : STONE[2],
          );
        z.rect(
          Math.floor(x + 1.4),
          Math.floor(y - 3),
          Math.floor(x + 1.4),
          Math.floor(y - 2),
          STONE[1],
        );
        z.sculpt([tube(x + 1.5, y + 1.6, 1.1, x - 1, y + 4.4, 0.6)], STONE, { dim: -0.4 });
        for (const u of [3.2, 4.4])
          z.rect(
            Math.floor(x + u),
            Math.floor(y - 1),
            Math.floor(x + u),
            Math.floor(y + 0.6),
            STONE[0],
          );
        z.set(Math.floor(x + 6.2), Math.floor(y - 1), p.hurt ? 1 : 0);
        if (p.open) {
          z.rect(Math.floor(x + 5), Math.floor(y + 1), Math.floor(x + 8), Math.floor(y + 1), PALE);
          z.rect(
            Math.floor(x + 5),
            Math.floor(y + 2),
            Math.floor(x + 7),
            Math.floor(y + 2),
            FLAME[0],
          );
        }
      } else {
        const down = p.view === 'down';
        const f = down ? 1 : -1;
        const y = 12 - p.bob + (down ? Math.max(0, reachOf(p)) : 0);
        const tail = y - f * 7;
        pair(im, (h) =>
          new Zoom(h, k).sculpt([tube(10, y + f, 1.2, 6.2, y - f * 1.2, 0.7)], STONE, {
            dim: -0.1,
          }),
        );
        z.sculpt(
          [
            tube(12, y + f * 3, 2.9, 12 + sway * 0.6, tail, 1),
            tube(12, y + f * 3, 2.8, 12, y + f * 6, 1.5),
          ],
          STONE,
        );
        z.stroke(
          [
            [9 + sway, tail - 1],
            [12 + sway, tail],
            [14 + sway, tail - 1],
          ],
          1,
          STONE[2],
        );
        z.rect(11, Math.floor(y - 3), 12, Math.floor(y + 1), STONE[3]);
        z.rect(12, Math.floor(y - 2), 12, Math.floor(y + 1), STONE[0]);
        if (down) {
          pair(im, (h) => void new Zoom(h, k).set(9, Math.floor(y + 4), p.hurt ? 1 : 0));
          if (p.open) {
            z.rect(10, Math.floor(y + 6), 13, Math.floor(y + 6), PALE);
            z.rect(11, Math.floor(y + 7), 12, Math.floor(y + 7), FLAME[0]);
          }
        }
      }
      return im;
    },
  };
}

/** The Coilback: a serpent whose ridged coils roll through the surface behind a horned head. */
function serpentMaker(id: string, size = 32): Maker {
  const k = size / 32;
  return {
    id,
    size,
    origin: [16 * k, 28 * k],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const n = p.step < 0 ? p.stretch * 0.5 : p.step;
      const right = p.view === 'right';
      const reach = reachOf(p);
      const water = 27 * k;
      const coat = { grain: 0.16 };
      // Coils, far to near, each an arch with spines along the top and a pale banded belly.
      for (let h = 0; h < (right ? 3 : 2); h++) {
        const up = Math.sin(h * 1.7 + n * (Math.PI / 2)) * 1.2;
        const x =
          (right ? 5.4 + h * 6.4 : 16 + (h % 2 === 0 ? -6 : 6) * (p.view === 'up' ? -1 : 1)) * k;
        const y = (right ? 21.5 - up : (p.view === 'up' ? 14 : 8) + h * 5 - up) * k;
        const r = (right ? 3 + h * 0.5 : 3 + h * 0.4) * k;
        for (let q = -1; q <= 1; q++)
          stroke(
            im,
            [
              [x + q * r * 0.7, y - r * 1.1],
              [x + q * r * 0.7 - 1.2 * k, y - r * (q === 0 ? 1.75 : 1.4)],
            ],
            Math.max(1, Math.round(k)),
            FLAME[2],
            FLAME[1],
          );
        const line = right ? water : y + r * 1.5;
        const coil = new Img(size, size);
        sculpt(coil, [tube(x, y + r * 0.2, r * 1.2, x, line + r, r * 1.3)], VIOLET, coat);
        // Dark bands across it, and the waterline it rises from, edged with foam.
        for (const q of [-0.5, 0.35])
          for (let v = Math.floor(y - r); v < line; v++) {
            const at = Math.floor(x + q * r + Math.abs(v - y) * 0.12);
            const c = coil.get(at, v);
            if (c !== null) coil.set(at, v, VIOLET[Math.max(0, VIOLET.indexOf(c) - 1)] as number);
          }
        coil.rect(0, Math.ceil(line), size - 1, size - 1, null);
        stamp(im, coil);
        const foam = Math.floor(line - 1);
        im.rect(Math.floor(x - r * 1.4), foam, Math.floor(x + r * 1.4), foam, 15);
        im.rect(Math.floor(x - r * (n % 2 === 1 ? 1.2 : 0.8)), foam, Math.floor(x), foam, PALE);
      }
      const hx = (right ? 24.6 + reach * 1.6 : 16) * k;
      const hy =
        (right
          ? 12.5 + (p.rear ? -2 : p.lunge > 1 ? 4 : 0) - p.bob * 0.7
          : (p.view === 'up' ? 8 : 18 + Math.max(0, reach) * 1.5) - p.bob * 0.7) * k;
      if (right)
        sculpt(
          im,
          [
            tube(
              21.6 * k,
              water - 2.6 * k,
              3 * k,
              (22.4 + reach) * k,
              (hy + 24 * k) / 2 - 2 * k,
              2.7 * k,
            ),
            tube((22.4 + reach) * k, (hy + 24 * k) / 2 - 2 * k, 2.7 * k, hx, hy, 2.4 * k),
          ],
          VIOLET,
          coat,
        );
      const horn = Math.max(1, Math.round(k));
      if (right) {
        stroke(
          im,
          [
            [hx - 1 * k, hy - 2 * k],
            [hx - 3.4 * k, hy - 4.4 * k],
            [hx - 4.8 * k, hy - 4.2 * k],
          ],
          horn,
          47,
          45,
        );
        sculpt(
          im,
          [
            ball(hx, hy, 3 * k, 2.6 * k),
            tube(hx, hy + 0.3 * k, 2.2 * k, hx + 3.2 * k, hy + 1.1 * k, 1.3 * k),
          ],
          VIOLET,
        );
        eyeAt(im, hx + 0.8 * k, hy - 1 * k, FLAME[3], k, p.hurt);
        im.set(Math.floor(hx + 4 * k), Math.floor(hy + 0.4 * k), VIOLET[0]);
        const jaw = Math.floor(hy + 2 * k);
        im.rect(
          Math.floor(hx + 0.8 * k),
          jaw,
          Math.floor(hx + 3.8 * k),
          jaw + (p.open ? Math.round(k) : 0),
          p.open ? FLAME[0] : VIOLET[0],
        );
        im.set(Math.floor(hx + 3 * k), jaw, PALE);
        if (p.open) im.set(Math.floor(hx + 1.6 * k), jaw, PALE);
      } else {
        const c = size / 2;
        pair(im, (h) =>
          stroke(
            h,
            [
              [c - 2 * k, hy - 2 * k],
              [c - 4 * k, hy - 4 * k],
              [c - 3.6 * k, hy - 5.8 * k],
            ],
            horn,
            47,
            45,
          ),
        );
        sculpt(
          im,
          [
            ball(c, hy, 3.7 * k, 3.1 * k),
            ball(c, hy + (p.view === 'down' ? 2.2 : -1.4) * k, 2.5 * k, 2 * k),
          ],
          VIOLET,
          coat,
        );
        if (p.view === 'down') {
          pair(im, (h) => {
            eyeAt(h, c - 2.6 * k, hy - 0.4 * k, FLAME[3], k, p.hurt);
            h.set(Math.floor(c - 1.2 * k), Math.floor(hy + 2.4 * k), VIOLET[0]);
            if (p.open) h.set(Math.floor(c - 1.4 * k), Math.floor(hy + 3.2 * k), PALE);
          });
          if (p.open)
            im.rect(
              Math.floor(c - 1 * k),
              Math.floor(hy + 3.4 * k),
              Math.ceil(c + 1 * k) - 1,
              Math.floor(hy + 4 * k),
              FLAME[0],
            );
        }
      }
      return im;
    },
  };
}

export function saltreachCreatureSprites(): SpriteDef[] {
  return [
    // The Reef Eel: a long dark body with a green sheen and a pale throat.
    leechMaker('creature.reef_eel', [8, 13, 14, 15], 'eel'),
    // The Jellyfloat: a drifting bell of pale water, trailing stingers.
    wispMaker('creature.jellyfloat', VIOLET, 'jelly'),
    sharkMaker('creature.reef_shark'),
    serpentMaker('creature.coilback'),
    // POW-M8-06 part A: the land and shore roster, in the coast's sand, shell, kelp and slag.
    quadMaker('creature.sand_hopper', {
      build: 'low',
      body: SAND,
      snout: 2,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 3,
    }),
    quadMaker('creature.shore_otter', {
      build: 'low',
      body: WOOD,
      snout: 3,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
    }),
    crabMaker('creature.shellback_tortoise', { body: KELP, claw: SHELL, kind: 'tortoise' }),
    wispMaker('creature.saltwisp', [13, 14, 15, 3]),
    quadMaker('creature.dune_jackal', {
      build: 'hound',
      body: SAND,
      snout: 1,
      eye: 22,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    crabMaker('creature.saltcrab', { body: [2, 3, 3, 3], claw: SHELL }),
    leechMaker('creature.brine_slug', [44, 45, 46, 47]),
    quadMaker('creature.cliff_goat', {
      build: 'stout',
      body: STONE,
      snout: 3,
      eye: 9,
      ears: 'point',
      horns: 'ram',
      tail: 'short',
      pale: 3,
    }),
    birdMaker('creature.gull_raider', { body: [2, 3, 3, 3], wing: STONE, beak: 46 }),
    quadMaker('creature.wreck_rat', {
      build: 'low',
      body: STONE,
      snout: 3,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
    }),
    leechMaker('creature.kelp_lurker', KELP, 'eel'),
    figureMaker('creature.drowned_sailor', { figure: 'drowned', body: WATER, accent: KELP }),
    birdMaker('creature.storm_petrel', { body: STONE, wing: [17, 18, 19, 3], beak: 0 }),
    figureMaker('creature.barnacle_brute', {
      figure: 'rubblet',
      body: STONE,
      accent: BONE,
    }),
    birdMaker('creature.razorbeak', {
      body: STONE,
      wing: [16, 17, 18, 19],
      beak: 46,
      crest: true,
    }),
    figureMaker('creature.slagback', { figure: 'rubblet', body: STONE, accent: FLAME }),
    crabMaker('creature.coral_crawler', { body: [20, 21, 22, 23], claw: [24, 25, 26, 27] }),
    birdMaker('creature.cave_shrieker', {
      body: VIOLET,
      wing: [24, 24, 25, 26],
      beak: 0,
      kind: 'bat',
    }),
    // Kingclaw: a saltcrab the size of a fishing boat, drawn twice the size.
    crabMaker('creature.kingclaw', { body: SHELL, claw: [20, 21, 22, 23] }),
    // The Sea Hag's Crab: a hermit crab in a wrecked bell, in verdigris bronze.
    crabMaker('creature.sea_hags_crab', {
      body: SAND,
      claw: [28, 29, 30, 31],
      kind: 'bell',
    }),
    // The Razorbeak Queen: a razorbeak half again the size, in pale stone with a gold beak.
    birdMaker('creature.razorbeak_queen', {
      body: [20, 21, 22, 23],
      wing: [16, 17, 18, 19],
      beak: 46,
      crest: true,
    }),
    // Old Coil: the Coilback's kind, grown to the size of the pass.
    serpentMaker('creature.old_coil', 64),
    // The Drowned Captain: a taller drowned figure in kelp and bone.
    figureMaker('creature.drowned_captain', {
      figure: 'drowned',
      body: STONE,
      accent: SAND,
    }),
  ].map((m) => regionSprite(m, GROUP));
}
