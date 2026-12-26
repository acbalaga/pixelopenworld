import type { SpriteDef } from '../types';
import { ball, eyeAt, sculpt, stroke, tube } from './creatureKit';
import { Img, type Tones4 } from './img';
import { regionSprite, type Maker, type Pose } from './creatures';
import { birdMaker, crabMaker, figureMaker, quadMaker, wispMaker } from './creatureShapes';

/**
 * The Crown's creatures (POW-M9-08), in the `region-8` atlas with the region's tiles. Most bodies are
 * the shared shapes in marble, gilt, hedge and storm; the rays, which nothing else in the game is
 * shaped like, are drawn here. Light from the top left, a 1 px outline added to every frame.
 */
const MARBLE: Tones4 = [17, 18, 19, 3];
const GOLD: Tones4 = [44, 45, 46, 47];
const ROSE: Tones4 = [40, 41, 42, 43];
const SLATE: Tones4 = [16, 17, 18, 19];
const HEDGE: Tones4 = [8, 9, 10, 11];
const CLOUD: Tones4 = [30, 31, 3, 3];
const BARK: Tones4 = [1, 2, 19, 3];
const STORM: Tones4 = [16, 28, 29, 30];
const VIOLET: Tones4 = [24, 25, 26, 27];
const BLUE: Tones4 = [12, 13, 14, 15];
const NIGHT: Tones4 = [0, 16, 28, 29];
const PLUM: Tones4 = [24, 40, 41, 42];

const GROUP = 'region-8' as const;

/** How high the wing tips stand, 1 up to -1 down, across a slow beat. */
function sweep(p: Pose): number {
  if (p.step >= 0) return [0.7, 0.1, -0.7, 0][p.step] as number;
  if (p.hurt) return 0.8;
  if (p.lunge < 0) return 0.9;
  if (p.lunge > 1) return -0.6;
  return p.stretch > 0 ? -0.2 : 0.3;
}

/** A ray that swims in the air: two broad wings, a flat head with two horns, a whip of a tail. */
function rayMaker(id: string, size: number, top: Tones4, belly: number, spot: number): Maker {
  const k = size / 32;
  return {
    id,
    size,
    origin: [size / 2, size - 3],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const f = sweep(p);
      const cx = size / 2;
      const cy = size * 0.46 - p.bob * k - (p.rear ? 2 * k : 0);
      const wingTo = (s: number, dy: number, dim: number, reach = 13): void =>
        sculpt(
          im,
          [
            tube(cx, cy, 4.6 * k, cx + s * reach * 0.62 * k, cy + (dy * 0.4 - 0.6) * k, 3.4 * k),
            tube(
              cx + s * reach * 0.6 * k,
              cy + (dy * 0.4 - 0.6) * k,
              3.2 * k,
              cx + s * reach * k,
              cy + dy * k,
              0.9 * k,
            ),
          ],
          top,
          { dim },
        );
      if (p.view === 'right') {
        const go = (p.lunge > 1 ? 2 : p.lunge < 0 ? -1 : 0) * k;
        // From the side: the far wing over the back, the body, the near wing across it.
        const wing = (dy: number, dim: number): void =>
          sculpt(
            im,
            [
              tube(cx + go - 1 * k, cy, 3.6 * k, cx + go - 3.4 * k, cy + dy * k, 2.4 * k),
              tube(
                cx + go - 3.4 * k,
                cy + dy * k,
                2.2 * k,
                cx + go - 6 * k,
                cy + dy * 1.5 * k,
                0.8 * k,
              ),
            ],
            top,
            { dim },
          );
        wing(-7 * Math.max(0.25, f), -0.4);
        stroke(
          im,
          [
            [cx + go - 7 * k, cy + 1 * k],
            [cx + go - 11 * k, cy + (2 - f * 2) * k],
            [cx + go - 15 * k, cy + (1 + f * 2) * k],
          ],
          Math.max(1, Math.round(k)),
          top[1],
          top[0],
        );
        sculpt(im, [tube(cx + go - 7 * k, cy, 2 * k, cx + go + 5 * k, cy, 3.8 * k)], top);
        im.rect(cx + go - 4 * k, cy + 2.4 * k, cx + go + 6 * k, cy + 3 * k, belly);
        stroke(
          im,
          [
            [cx + go + 7 * k, cy],
            [cx + go + 11 * k, cy + 1.4 * k],
          ],
          Math.max(1, Math.round(k)),
          top[2],
          top[0],
        );
        eyeAt(im, cx + go + 5.4 * k, cy - 1 * k, 3, k * 1.4, p.hurt);
        if (p.open) im.rect(cx + go + 6 * k, cy + 2 * k, cx + go + 9 * k, cy + 3 * k, 20);
        wing(6 * -f + 4, 0.12);
        return im;
      }
      const dy = -f * 6;
      if (p.view === 'up') {
        stroke(
          im,
          [
            [cx - 0.5, cy + 4 * k],
            [cx + f * 2 * k, cy + 9 * k],
            [cx - f * 2 * k, cy + 14 * k],
          ],
          Math.max(1, Math.round(k)),
          top[1],
          top[0],
        );
      }
      wingTo(-1, dy, 0.1);
      wingTo(1, dy, -0.12);
      sculpt(im, [ball(cx, cy + 0.4 * k, 5 * k, 4.6 * k)], top);
      for (const s of [-1, 1]) {
        im.rect(
          cx + s * 6 * k - 1,
          cy + dy * 0.25 * k - 1,
          cx + s * 6 * k,
          cy + dy * 0.25 * k,
          spot,
        );
        im.set(Math.round(cx + s * 9 * k), Math.round(cy + dy * 0.55 * k), spot);
      }
      if (p.view === 'down') {
        const low = p.lunge > 1 ? 1.4 * k : 0;
        for (const s of [-1, 1]) {
          stroke(
            im,
            [
              [cx - 0.5 + s * 2.4 * k, cy + 3.4 * k + low],
              [cx - 0.5 + s * 2.8 * k, cy + 6.6 * k + low],
            ],
            Math.max(1, Math.round(k)),
            top[2],
            top[0],
          );
          eyeAt(im, cx - 0.5 + s * 3.4 * k, cy + 1.6 * k + low, 3, k * 1.4, p.hurt);
        }
        im.rect(
          cx - 2 * k,
          cy + 4.4 * k + low,
          cx + 2 * k - 1,
          cy + 4.4 * k + low,
          p.open ? 20 : belly,
        );
      }
      return im;
    },
  };
}

/** A drake: a long low body with a comb of spines down its back, and stub wings if it has them. */
function drakeMaker(id: string, body: Tones4, eye: number, comb: number, wings: boolean): Maker {
  const base = quadMaker(id, {
    size: 28,
    build: 'low',
    body,
    snout: body[0],
    eye,
    ears: 'none',
    horns: 'none',
    tail: 'long',
    pale: comb,
  });
  return {
    ...base,
    draw(p) {
      const im = base.draw(p);
      const topAt = (x: number): number => {
        for (let y = 0; y < im.h; y++) if (im.get(x, y) !== null) return y;
        return -1;
      };
      if (p.view === 'right') {
        const tops = [5, 8, 11, 14, 17, 20].map((x) => [x, topAt(x)] as const);
        for (const [x, y] of tops) {
          if (y < 4) continue;
          im.rect(x, y - 2, x, y - 1, comb);
          im.set(x + 1, y - 1, body[0]);
        }
        if (wings) {
          const y = topAt(13);
          const up = p.step >= 0 ? (p.step % 2) * 2 : p.stretch;
          stroke(
            im,
            [
              [13, y + 2],
              [8, y - 5 - up],
              [5, y - 1 - up],
            ],
            2,
            body[3],
            body[0],
          );
          im.rect(8, y - 3 - up, 11, y, body[1]);
        }
      } else {
        const y = topAt(14);
        if (y > 2) for (const x of [11, 16]) im.rect(x, y - 2, x, y, comb);
        if (wings)
          for (const s of [-1, 1])
            stroke(
              im,
              [
                [14 + s * 4, y + 5],
                [14 + s * 9, y + 1 - p.stretch],
                [14 + s * 11, y + 6],
              ],
              2,
              body[s < 0 ? 3 : 2],
              body[0],
            );
      }
      return im;
    },
  };
}

export function crownCreatureSprites(): SpriteDef[] {
  return [
    // The courts.
    figureMaker('creature.footman', { figure: 'drowned', body: MARBLE, accent: GOLD, size: 24 }),
    birdMaker('creature.gilt_pheasant', { size: 16, body: GOLD, wing: ROSE, beak: 1, crest: true }),
    birdMaker('creature.gargoyle', { size: 24, body: SLATE, wing: STORM, beak: 0, kind: 'bat' }),
    // The terraces.
    quadMaker('creature.topiary_stag', {
      size: 24,
      build: 'deer',
      body: HEDGE,
      snout: 8,
      eye: 47,
      ears: 'round',
      horns: 'antler',
      tail: 'short',
      wool: true,
    }),
    wispMaker('creature.cloudling', CLOUD, 'jelly'),
    // The crownwood.
    drakeMaker('creature.bark_drake', BARK, 21, 46, false),
    quadMaker('creature.thunder_elk', {
      size: 32,
      build: 'deer',
      body: STORM,
      snout: 0,
      eye: 27,
      ears: 'point',
      horns: 'antler',
      tail: 'short',
      pale: 27,
    }),
    birdMaker('creature.lantern_owl', {
      size: 20,
      body: [33, 45, 46, 47],
      wing: BARK,
      beak: 22,
      kind: 'owl',
    }),
    // The drift.
    rayMaker('creature.skimmer', 28, BLUE, 3, 47),
    birdMaker('creature.rift_hawk', { size: 20, body: VIOLET, wing: MARBLE, beak: 47 }),
    crabMaker('creature.grapnel', { body: SLATE, claw: GOLD, kind: 'tortoise', size: 24 }),
    // The storm rim.
    drakeMaker('creature.storm_drake', VIOLET, 23, 23, true),
    wispMaker('creature.spark_swarm', [25, 26, 27, 23], 'spore'),
    // Dungeon-only.
    figureMaker('creature.guest', { figure: 'drowned', body: PLUM, accent: ROSE, size: 20 }),
    figureMaker('creature.loose_stone', {
      figure: 'rubblet',
      body: MARBLE,
      accent: SLATE,
      size: 20,
    }),
    // Overcast, whose shadow comes first.
    rayMaker('creature.overcast', 48, NIGHT, 30, 27),
  ].map((m) => regionSprite(m, GROUP));
}
