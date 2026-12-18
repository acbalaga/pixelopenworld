import type { SpriteDef } from '../types';
import { Img, shadedEllipse, type Tones4 } from './img';
import { regionSprite, type Maker } from './creatures';
import {
  birdMaker,
  crabMaker,
  figureMaker,
  leechMaker,
  quadMaker,
  wispMaker,
} from './creaturesDawnmeadow';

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

/** A shark: a long grey back, a tall dorsal fin and a swept tail. 24 x 16, at the waterline. */
function sharkMaker(id: string): Maker {
  return {
    id,
    size: 24,
    origin: [12, 15],
    walks: true,
    draw(p) {
      const im = new Img(24, 24);
      const cx = 12 + (p.view === 'right' ? Math.round(p.lunge / 2) : 0);
      const cy = 14 - p.bob - (p.rear ? 1 : 0);
      const sway = p.step < 0 ? 0 : p.step % 2 === 0 ? 1 : -1;
      if (p.view === 'right') {
        // Tail, body, fin.
        for (let i = 0; i < 5; i++)
          im.rect(
            cx - 11 + i,
            cy - 2 + sway - (i > 2 ? 1 : 0),
            cx - 11 + i,
            cy + 2 + sway + (i < 2 ? 1 : 0),
            STONE[1],
          );
        shadedEllipse(im, cx, cy, 9, 3.4, [STONE[0], STONE[1], STONE[2], STONE[3]]);
        for (let i = 0; i < 5; i++)
          im.rect(cx - 3 + i, cy - 8 + i + 1, cx - 3 + i, cy - 3, STONE[i < 2 ? 3 : 2]);
        im.set(cx + 6, cy - 1, p.hurt ? 0 : 0);
        if (p.open) im.rect(cx + 6, cy + 1, cx + 9, cy + 2, FLAME[0]);
        im.rect(cx + 3, cy + 2, cx + 7, cy + 2, PALE);
      } else {
        const w = 3.2 + p.stretch * 0.3;
        shadedEllipse(im, cx, cy, w, 8, [STONE[0], STONE[1], STONE[2], STONE[3]]);
        // The fin down the back, and the tail fanned at the far end.
        im.rect(cx, cy - 7, cx, cy - 2, STONE[3]);
        im.rect(cx - 1, cy - 4, cx - 1, cy - 2, STONE[2]);
        const tail = p.view === 'down' ? cy - 8 : cy + 8;
        im.rect(cx - 3 + sway, tail, cx + 3 + sway, tail, STONE[1]);
        if (p.view === 'down') {
          im.set(cx - 2, cy + 5, p.hurt ? 0 : 0);
          im.set(cx + 2, cy + 5, p.hurt ? 0 : 0);
          if (p.open) im.rect(cx - 1, cy + 6, cx + 1, cy + 7, FLAME[0]);
        }
      }
      return im;
    },
  };
}

/** The Coilback: three humps of a serpent breaking the surface, ridged and dark with a pale belly. */
function serpentMaker(id: string): Maker {
  return {
    id,
    size: 32,
    origin: [16, 28],
    walks: true,
    draw(p) {
      const im = new Img(32, 32);
      const bob = p.step < 0 ? 0 : p.step % 2;
      const humps = p.view === 'right' ? 4 : 3;
      for (let h = 0; h < humps; h++) {
        const x = p.view === 'right' ? 5 + h * 7 : 16 + (h % 2 === 0 ? -3 : 3);
        const y = p.view === 'right' ? 24 : 12 + h * 6;
        const up = h === 0 ? 3 : 2 + ((h + bob) % 2);
        shadedEllipse(im, x, y - up, 4.2, 3 + up * 0.5, [
          VIOLET[0],
          VIOLET[1],
          VIOLET[2],
          VIOLET[3],
        ]);
        for (let r = 0; r < 3; r++) im.set(x - 2 + r * 2, y - up - 3, FLAME[1]);
      }
      // The head: the first hump, with a jaw.
      const hx = p.view === 'right' ? 5 + (humps - 1) * 7 + 3 : 16;
      const hy = p.view === 'right' ? 18 : 6;
      if (p.view === 'up') im.rect(hx - 2, hy, hx + 2, hy + 1, VIOLET[2]);
      else {
        shadedEllipse(im, hx, hy, 3.6, 3, [VIOLET[1], VIOLET[2], VIOLET[3], VIOLET[3]]);
        im.set(hx - 1, hy - 1, p.hurt ? 0 : FLAME[2]);
        im.set(hx + 1, hy - 1, p.hurt ? 0 : FLAME[2]);
        if (p.open) im.rect(hx - 2, hy + 1, hx + 2, hy + 2, FLAME[0]);
      }
      return im;
    },
  };
}

/** A maker drawn twice the size, pixel for pixel: Kingclaw is a Saltcrab grown huge. */
function doubled(m: Maker): Maker {
  return {
    ...m,
    size: m.size * 2,
    origin: [m.origin[0] * 2, m.origin[1] * 2],
    draw(p) {
      const src = m.draw(p);
      const out = new Img(src.w * 2, src.h * 2);
      for (let y = 0; y < src.h; y++)
        for (let x = 0; x < src.w; x++) out.rect(x * 2, y * 2, x * 2 + 1, y * 2 + 1, src.get(x, y));
      return out;
    },
  };
}

export function saltreachCreatureSprites(): SpriteDef[] {
  return [
    // The Reef Eel: a long dark body with a green sheen and a pale throat.
    leechMaker('creature.reef_eel', [13, 14, 15, 9]),
    // The Jellyfloat: a drifting bell of pale water, trailing stingers.
    wispMaker('creature.jellyfloat', [24, 25, 26, 27]),
    sharkMaker('creature.reef_shark'),
    serpentMaker('creature.coilback'),
    // POW-M8-06 part A: the land and shore roster, in the coast's sand, shell, kelp and slag.
    quadMaker('creature.sand_hopper', {
      size: 16,
      body: SAND,
      snout: 2,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'short',
      pale: 3,
      lean: true,
    }),
    quadMaker('creature.shore_otter', {
      size: 16,
      body: WOOD,
      snout: 3,
      eye: 0,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
      lean: true,
    }),
    crabMaker('creature.shellback_tortoise', { body: KELP, claw: SHELL }),
    wispMaker('creature.saltwisp', [2, 3, 12, 13]),
    quadMaker('creature.dune_jackal', {
      size: 20,
      body: SAND,
      snout: 1,
      eye: 22,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
      lean: true,
    }),
    crabMaker('creature.saltcrab', { body: [2, 3, 3, 3], claw: SHELL }),
    leechMaker('creature.brine_slug', [44, 45, 46, 47]),
    quadMaker('creature.cliff_goat', {
      size: 20,
      body: STONE,
      snout: 3,
      eye: 9,
      ears: 'point',
      horns: 'ram',
      tail: 'short',
      pale: 3,
    }),
    birdMaker('creature.gull_raider', { size: 16, body: [2, 3, 3, 3], wing: STONE, beak: 46 }),
    quadMaker('creature.wreck_rat', {
      size: 16,
      body: STONE,
      snout: 3,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 7,
      lean: true,
    }),
    leechMaker('creature.kelp_lurker', KELP),
    figureMaker('creature.drowned_sailor', { figure: 'bones', body: WATER, accent: KELP }),
    birdMaker('creature.storm_petrel', { size: 16, body: STONE, wing: [17, 18, 19, 3], beak: 0 }),
    figureMaker('creature.barnacle_brute', {
      figure: 'rubblet',
      body: STONE,
      accent: BONE,
      size: 20,
    }),
    birdMaker('creature.razorbeak', {
      size: 20,
      body: STONE,
      wing: [16, 17, 18, 19],
      beak: 46,
      crest: true,
    }),
    figureMaker('creature.slagback', { figure: 'rubblet', body: FLAME, accent: STONE, size: 20 }),
    crabMaker('creature.coral_crawler', { body: [20, 21, 22, 23], claw: [24, 25, 26, 27] }),
    birdMaker('creature.cave_shrieker', {
      size: 16,
      body: VIOLET,
      wing: [24, 24, 25, 25],
      beak: 0,
    }),
    // Kingclaw: a saltcrab the size of a fishing boat, drawn twice the size.
    doubled(crabMaker('creature.kingclaw', { body: SHELL, claw: [20, 21, 22, 23] })),
    // The Sea Hag's Crab: a hermit crab in a wrecked bell, in verdigris bronze.
    doubled(
      crabMaker('creature.sea_hags_crab', { body: [44, 45, 46, 47], claw: [28, 29, 30, 31] }),
    ),
    // The Razorbeak Queen: a razorbeak half again the size, in pale stone with a gold beak.
    birdMaker('creature.razorbeak_queen', {
      size: 24,
      body: [20, 21, 22, 23],
      wing: [16, 17, 18, 19],
      beak: 46,
      crest: true,
    }),
    // Old Coil: the Coilback's kind, grown to the size of the pass.
    doubled(serpentMaker('creature.old_coil')),
    // The Drowned Captain: a taller drowned figure in kelp and bone.
    figureMaker('creature.drowned_captain', {
      figure: 'bones',
      body: STONE,
      accent: SAND,
      size: 20,
    }),
  ].map((m) => regionSprite(m, GROUP));
}
