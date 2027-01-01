import type { SpriteDef } from '../types';
import { ball, frontLift, gait, sculpt, stroke, tube } from './creatureKit';
import { Img, type Tones4 } from './img';
import { regionSprite, type Maker } from './creatures';
import { birdMaker, crabMaker, figureMaker, quadMaker } from './creatureShapes';

/**
 * The Unwritten's twelve creatures (POW-M11-03), in the `region-10` atlas with its tiles: the shared shapes
 * in fog, snow, red rock, seed grass, stone and mud. Light from the top left, a 1 px outline added to every
 * frame.
 */
const FOG: Tones4 = [17, 18, 19, 3];
const PEAT: Tones4 = [8, 1, 2, 19];
const SNOW: Tones4 = [29, 30, 31, 3];
const BLACK: Tones4 = [0, 16, 28, 29];
const RED: Tones4 = [32, 33, 5, 6];
const SAND: Tones4 = [34, 35, 7, 39];
const SEED: Tones4 = [33, 45, 46, 47];
const STONE: Tones4 = [16, 17, 18, 19];
const MUD: Tones4 = [33, 5, 6, 22];
const FLAME: Tones4 = [20, 21, 22, 23];
const LEAF: Tones4 = [8, 9, 10, 11];

const GROUP = 'region-10' as const;

interface WaderLook {
  body: Tones4;
  wing: Tones4;
  leg: number;
  beak: number;
  /** A stabbing bill, or a short heavy one. */
  bill: 'long' | 'short';
  crest?: number;
}

/** A tall bird that walks: two long thin legs, a small body, a neck it can fold or throw. */
function waderMaker(id: string, look: WaderLook): Maker {
  const size = 32;
  const { body, wing, leg, beak } = look;
  const long = look.bill === 'long' ? 7 : 4;
  return {
    id,
    size,
    origin: [size / 2, size - 3],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const ground = size - 3;
      const cx = size / 2;
      const by = 15.5 - p.bob + (p.lunge < 0 ? 1.5 : 0);
      const side = p.view === 'right';
      for (const i of [1, 0] as const) {
        const g = gait(p, i);
        const hip = cx + (side ? (i ? 1 : -1) : i ? 2.4 : -2.4);
        const foot = hip + (side ? g.x * 3.4 : 0);
        const lift = side ? g.lift * 3 : frontLift(p, i) * 2.5;
        const knee = (by + ground) / 2 + 1;
        const ink = i === 0 ? leg : 1;
        stroke(
          im,
          [
            [hip, by + 3],
            [(hip + foot) / 2 - (side ? 1 : 0), knee - lift * 0.5],
            [foot, ground - lift],
          ],
          1,
          ink,
          ink,
        );
        im.rect(foot - 1, ground - lift, foot + (side ? 2 : 1), ground - lift, ink);
      }
      if (side) {
        const go = p.lunge > 1 ? 4 : p.lunge < 0 ? -3 : 0;
        // Tail, body, folded wing, then the neck and the bill.
        sculpt(im, [tube(cx - 7, by + 1, 1.2, cx - 2, by, 3)], wing);
        sculpt(im, [tube(cx - 3, by, 3.8, cx + 3, by - 0.6, 3.2)], body);
        sculpt(im, [tube(cx - 5, by + 0.8, 1.6, cx + 1.6, by - 0.4, 2.6)], wing);
        const hx = cx + 6 + go;
        const hy = by - (p.lunge > 1 ? 3 : 9);
        sculpt(im, [tube(cx + 3.4, by - 1, 2, cx + 5 + go * 0.3, by - 5, 1.5)], body);
        sculpt(im, [tube(cx + 5 + go * 0.3, by - 5, 1.5, hx, hy, 1.5)], body);
        sculpt(im, [ball(hx, hy, 2.3, 2)], body);
        im.rect(hx + 2, hy, hx + 1 + long, hy, beak);
        if (long > 4) im.rect(hx + 2, hy + 1, hx + 4, hy + 1, beak);
        else im.rect(hx + 2, hy + 1, hx + 3, hy + 1, beak);
        if (p.open) im.rect(hx + 2, hy + 2, hx + long, hy + 2, beak);
        if (look.crest !== undefined) im.rect(hx - 5, hy - 1, hx - 2, hy - 1, look.crest);
        im.set(Math.round(hx + 0.6), Math.round(hy - 0.6), p.hurt ? body[0] : 0);
        return im;
      }
      const up = p.view === 'up';
      const dip = p.lunge > 1 ? 4 : p.lunge < 0 ? -1 : 0;
      const hy = by - 9 + dip;
      const neck = (): void => {
        sculpt(im, [tube(cx - 0.5, by - 1, 1.9, cx - 0.5, hy, 1.5)], body);
        sculpt(im, [ball(cx - 0.5, hy, 2.3, 2)], body);
      };
      if (up) neck();
      sculpt(im, [ball(cx - 0.5, by, 4.6, 4)], body);
      for (const s of [-1, 1])
        sculpt(
          im,
          [tube(cx - 0.5 + s * 3.6, by - 1.6, 1.8, cx - 0.5 + s * 3, by + 2.6, 1.2)],
          wing,
        );
      if (up) {
        im.rect(cx - 2, by + 3, cx, by + 5, wing[1]);
        return im;
      }
      neck();
      im.rect(cx - 1, hy + 2, cx - 1, hy + long - 1, beak);
      im.rect(cx, hy + 2, cx, hy + 3, beak);
      for (const x of [cx - 3, cx + 1]) im.set(x, Math.round(hy), p.hurt ? body[0] : 0);
      return im;
    },
  };
}

/** Moss is the one green thing a stump has. A stone one has none. */
function bare(m: Maker): Maker {
  return {
    ...m,
    draw(p) {
      const im = m.draw(p);
      for (const row of im.p)
        row.forEach((c, x) => {
          if (c !== null && c >= LEAF[0] && c <= LEAF[3]) row[x] = STONE[c - LEAF[0]] as number;
        });
      return im;
    },
  };
}

export function unwrittenCreatureSprites(): SpriteDef[] {
  return [
    // Grey Marsh.
    waderMaker('creature.mist_heron', {
      body: FOG,
      wing: STONE,
      leg: 45,
      beak: 46,
      bill: 'long',
      crest: 16,
    }),
    figureMaker('creature.bog_walker', { figure: 'drowned', body: PEAT, accent: LEAF, size: 24 }),
    // White Fells.
    quadMaker('creature.fell_bear', {
      size: 40,
      build: 'bear',
      body: SNOW,
      snout: 0,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'none',
      pale: 3,
    }),
    quadMaker('creature.drift_hound', {
      size: 24,
      build: 'hound',
      body: SNOW,
      snout: 0,
      eye: 14,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
    }),
    // Red Waste.
    quadMaker('creature.pillar_lizard', {
      size: 24,
      build: 'low',
      body: RED,
      snout: 32,
      eye: 23,
      ears: 'none',
      horns: 'none',
      tail: 'long',
      pale: 39,
    }),
    waderMaker('creature.waste_strider', {
      body: SAND,
      wing: RED,
      leg: 33,
      beak: 0,
      bill: 'short',
      crest: 21,
    }),
    // Long Grass.
    quadMaker('creature.grass_cat', {
      size: 24,
      build: 'hound',
      body: SEED,
      snout: 32,
      eye: 11,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 39,
    }),
    birdMaker('creature.great_crane', { size: 28, body: SNOW, wing: BLACK, beak: 21, crest: true }),
    // Stone Wood.
    bare(
      figureMaker('creature.stonebark', { figure: 'stump', body: STONE, accent: FOG, size: 40 }),
    ),
    crabMaker('creature.trunk_crawler', { body: STONE, claw: BLACK, kind: 'spider', size: 24 }),
    // Warm Ground.
    figureMaker('creature.mud_toad', { figure: 'toad', body: MUD, accent: FLAME, size: 24 }),
    crabMaker('creature.vent_crab', { body: MUD, claw: FLAME, kind: 'crab', size: 24 }),
    // The great foes (POW-M11-08): the same shapes, a good deal bigger.
    figureMaker('creature.old_sump', { figure: 'toad', body: PEAT, accent: LEAF, size: 40 }),
    quadMaker('creature.hoarmane', {
      size: 40,
      build: 'hound',
      body: FOG,
      snout: 0,
      eye: 23,
      ears: 'point',
      horns: 'none',
      tail: 'bush',
      pale: 3,
    }),
    quadMaker('creature.noontide', {
      size: 40,
      build: 'low',
      body: SAND,
      snout: 33,
      eye: 21,
      ears: 'none',
      horns: 'none',
      tail: 'long',
      pale: 23,
    }),
    quadMaker('creature.swathe', {
      size: 40,
      build: 'hound',
      body: SEED,
      snout: 0,
      eye: 11,
      ears: 'round',
      horns: 'none',
      tail: 'long',
      pale: 3,
    }),
    figureMaker('creature.the_last_step', { figure: 'stump', body: STONE, accent: LEAF, size: 48 }),
    crabMaker('creature.kettleback', { body: BLACK, claw: FLAME, kind: 'crab', size: 40 }),
  ].map((m) => regionSprite(m, GROUP));
}
