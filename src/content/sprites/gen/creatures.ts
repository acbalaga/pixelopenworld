import type { AnimDef, AtlasGroup, SpriteDef } from '../types';
import { Img, outlined, toSprite, type Tones4 } from './img';
import {
  ball,
  eyeAt,
  frontLift,
  gait,
  pair,
  reachOf,
  sculpt,
  stroke,
  tube,
  Zoom,
} from './creatureKit';
import { sizeOf } from './creatureSizes';
import { dawnmeadowCreatureSprites } from './creaturesDawnmeadow';
import { whisperwoodCreatureSprites } from './creaturesWhisperwood';
import { saltreachCreatureSprites } from './creaturesSaltreach';
import { ironvaleCreatureSprites } from './creaturesIronvale';

/**
 * Creature generators. Each draws three views (down, up, right; left is the right view mirrored)
 * with the same pose set as the paper dolls where it applies: idle 2, walk 4, attack 3, hurt 1.
 * Shapes are sculpted from blended rounded parts (`creatureKit.ts`) and outlined once, so the
 * silhouette and light rules hold for every frame. Output is baked and reviewed on the contact sheet.
 */

export type View = 'down' | 'up' | 'right';
const VIEWS: readonly View[] = ['down', 'up', 'right'];

/** What the body is doing this frame. */
export interface Pose {
  view: View;
  /** Body lifted by this many px (bob). Negative is down. */
  bob: number;
  /** Alternating foot step 0 to 3, or -1 for standing. */
  step: number;
  /** Stretch (+) or squash (-) of the body in px. */
  stretch: number;
  /** Forward lunge in px along the facing. */
  lunge: number;
  /** Mouth or maw open. */
  open: boolean;
  /** Eyes shut (hurt). */
  hurt: boolean;
  /** Rearing: the front of the body is raised (wind-up). */
  rear: boolean;
}

const idle = (view: View, n: number): Pose => ({
  view,
  bob: n === 1 ? 1 : 0,
  step: -1,
  stretch: n,
  lunge: 0,
  open: false,
  hurt: false,
  rear: false,
});
const walk = (view: View, n: number): Pose => ({
  view,
  bob: n % 2 === 1 ? 1 : 0,
  step: n,
  stretch: 0,
  lunge: 0,
  open: false,
  hurt: false,
  rear: false,
});
const attack = (view: View, n: number): Pose => ({
  view,
  bob: n === 0 ? 0 : 0,
  step: -1,
  stretch: n === 0 ? 1 : n === 1 ? -1 : 0,
  lunge: n === 0 ? -1 : n === 1 ? 3 : 1,
  open: n === 1,
  hurt: false,
  rear: n === 0,
});
const hurt = (view: View): Pose => ({
  view,
  bob: 0,
  step: -1,
  stretch: -1,
  lunge: -1,
  open: true,
  hurt: true,
  rear: false,
});

export interface Maker {
  id: string;
  size: number;
  /** Feet anchor. */
  origin: [number, number];
  walks: boolean;
  draw: (p: Pose) => Img;
}

/**
 * Squash and stretch, from the front and back where a lunge cannot show: `rows` rows are taken out
 * of the middle of the body (below 0) or doubled (above 0), and what is above them moves. The feet
 * stay planted. Where there is no room above to stretch into, the body drops low instead.
 */
function squashed(src: Img, rows: number): Img {
  const filled = src.p.flatMap((row, y) => (row.some((c) => c !== null) ? [y] : []));
  const top = filled[0] ?? 0;
  const mid = Math.round((top + (filled.at(-1) ?? 0)) / 2);
  if (rows > 0 && top - rows < 1) return squashed(src, -3);
  const out = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++)
      out.set(x, y, src.get(x, y >= mid ? y : Math.min(mid, y + rows)));
  return out;
}

function frames(m: Maker): Record<string, Img> {
  const out: Record<string, Img> = {};
  for (const v of VIEWS) {
    out[`idle_${v}_0`] = outlined(m.draw(idle(v, 0)));
    out[`idle_${v}_1`] = outlined(m.draw(idle(v, 1)));
    if (m.walks) for (let n = 0; n < 4; n++) out[`walk_${v}_${n}`] = outlined(m.draw(walk(v, n)));
    for (let n = 0; n < 3; n++) {
      const im = m.draw(attack(v, n));
      const give = v === 'right' ? 0 : n === 0 ? -1 : n === 1 && v === 'up' ? 1 : 0;
      out[`attack_${v}_${n}`] = outlined(squashed(im, give));
    }
    out[`hurt_${v}`] = outlined(squashed(m.draw(hurt(v)), v === 'up' ? -2 : 0));
  }
  return out;
}

function anims(walks: boolean): Record<string, AnimDef> {
  const out: Record<string, AnimDef> = {};
  for (const f of ['down', 'up', 'right', 'left'] as const) {
    const v = f === 'left' ? 'right' : f;
    const flip = f === 'left' ? { flipX: true } : {};
    const seq = (name: string, n: number): string[] =>
      Array.from({ length: n }, (_, i) => `${name}_${v}_${i}`);
    out[`idle_${f}`] = { fps: 2, frames: seq('idle', 2), ...flip };
    if (walks) out[`walk_${f}`] = { fps: 8, frames: seq('walk', 4), ...flip };
    out[`attack_${f}`] = { fps: 12, frames: seq('attack', 3), ...flip };
    out[`hurt_${f}`] = { fps: 4, frames: [`hurt_${v}`], ...flip };
  }
  return out;
}

export function sprite(m: Maker): SpriteDef {
  return regionSprite(m, 'core');
}

/** A creature sprite in another atlas group (a region's own atlas, `region-N`). */
export function regionSprite(m: Maker, group: AtlasGroup): SpriteDef {
  return toSprite(m.id, group, m.origin, frames(m), anims(m.walks));
}

const FOLIAGE: Tones4 = [8, 9, 10, 11];
const WOOD: Tones4 = [4, 5, 6, 7];
const ROSE: Tones4 = [40, 41, 42, 43];
const STONE: Tones4 = [16, 17, 18, 19];

// ---- Mossling: a round mossy creature on stubby feet. 16 x 16, feet at (8, 14).
interface MosslingLook {
  body: Tones4;
  feet: Tones4;
}

function mosslingMaker(id: string, look: MosslingLook): Maker {
  const thorny = look.body === WOOD;
  return {
    id,
    size: 16,
    origin: [8, 14],
    walks: true,
    draw(p) {
      const im = new Img(16, 16);
      const right = p.view === 'right';
      const x = 8 + (right ? Math.round(reachOf(p)) : 0);
      const y = 9 - p.bob + (p.view === 'down' && p.lunge > 1 ? 1 : 0) - (p.rear ? 1 : 0);
      const ry = 4.4 + p.stretch * 0.5;
      // Feet first, so the body overlaps them.
      for (const i of [0, 1] as const) {
        const g = gait(p, i);
        const up = right ? g.lift : frontLift(p, i);
        const fx = right ? (i === 0 ? 5 : 9) + g.x : i === 0 ? 4 : 9;
        im.rect(fx, 12 - up, fx + 2, 13 - up, look.feet[right && i === 0 ? 0 : 1]);
        im.rect(fx, 12 - up, fx + 1, 12 - up, look.feet[2]);
      }
      sculpt(im, [ball(x, y, 5.3 - p.stretch * 0.2, ry)], look.body, { grain: 0.16, at: [x, y] });
      if (thorny) {
        // Thorns stand out of the bark all over its back.
        for (const [dx, dy] of [
          [-4, -4],
          [-1, -6],
          [3, -5],
          [-5, 0],
        ] as const) {
          im.set(x + dx, y + dy, 47);
          im.set(x + dx + 1, y + dy + 1, look.body[3]);
        }
      } else {
        // A sprout that nods with the step, and tufts along the crown.
        const nod = p.bob > 0 ? 1 : 0;
        im.rect(x - 1, y - 6, x - 1, y - 5, look.body[1]);
        im.rect(x - 3 + nod, y - 7, x - 2 + nod, y - 7, look.body[3]);
        im.rect(x + nod, y - 7, x + 1 + nod, y - 7, look.body[2]);
        im.set(x + 3, y - 4, look.body[2]);
        im.set(x - 4, y - 4, look.body[3]);
      }
      if (p.view === 'up') return im;
      const e = p.hurt ? 0 : 3;
      for (const ex of right ? [x + 2] : [x - 3, x + 1]) {
        im.rect(ex, y - 1, ex + 1, y, e);
        if (!p.hurt)
          im.rect(
            ex + (ex < x ? 1 : right ? 1 : 0),
            y - 1,
            ex + (ex < x ? 1 : right ? 1 : 0),
            y,
            0,
          );
        else im.rect(ex, y - 1, ex + 1, y - 1, look.body[1]);
      }
      const m = right ? x + 3 : x - 1;
      if (p.open) {
        im.rect(m, y + 2, m + 1, y + 3, 20);
        im.set(m, y + 2, 3);
      } else im.rect(m, y + 2, m + 1, y + 2, look.body[0]);
      return im;
    },
  };
}

const mossling = mosslingMaker('creature.mossling', { body: FOLIAGE, feet: WOOD });

// ---- Spitbloom: a rooted flower that spits seeds. 16 x 16, base at (8, 14).
interface BloomLook {
  /** True for one that walks (the Hedge Warden creeps). */
  walks?: boolean;
  stem: Tones4;
  head: Tones4;
  inner: Tones4;
}

function bloomMaker(id: string, look: BloomLook): Maker {
  const size = sizeOf(id);
  const k = size / 16;
  return {
    id,
    size,
    origin: [size / 2, Math.round(14 * k)],
    walks: look.walks ?? false,
    draw(p) {
      const im = new Img(size, size);
      const z = new Zoom(im, k);
      const right = p.view === 'right';
      // The head nods from side to side as it creeps.
      const nod = p.step < 0 ? 0 : ([0, 1, 0, -1][p.step] as number);
      const cx = 8 + nod + (right ? Math.round(reachOf(p) * 1.4) : 0);
      const cy = 6 - p.bob - (p.rear ? 1 : 0) + (p.open ? 1 : 0);
      // Roots that feel their way when it creeps, a bent stem, and two leaves that lift as it sways.
      const creep = p.step < 0 ? 0 : ([1, 0, -1, 0][p.step] as number);
      const lift = p.stretch > 0 ? 1 : 0;
      z.stroke(
        [
          [7, 13],
          [5 + creep, 14],
        ],
        1,
        look.stem[1],
      );
      z.stroke(
        [
          [8, 13],
          [10 - creep, 14],
        ],
        1,
        look.stem[0],
      );
      z.stroke(
        [
          [7.5, 13],
          [7 + (cx - 8) * 0.4, 11],
          [cx - 0.5, cy + 2],
        ],
        2,
        look.stem[2],
        look.stem[0],
      );
      for (const [x, y, flip] of [
        [6, 12 - lift, -1],
        [9, 13 - lift, 1],
      ] as const) {
        z.rect(Math.min(x, x + flip * 3), y, Math.max(x, x + flip * 3), y, look.stem[1]);
        z.rect(
          Math.min(x + flip, x + flip * 3),
          y - 1,
          Math.max(x + flip, x + flip * 3),
          y - 1,
          look.stem[2],
        );
        z.set(x + flip * 3, y - 2, look.stem[3]);
      }
      // Petals: five round lobes, flung wide to strike and drawn in when hurt.
      const r = p.rear ? 3.5 : p.open ? 3.1 : 2.9 + p.stretch * 0.2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5 + (p.rear ? 0.3 : 0);
        z.sculpt(
          [ball(cx + Math.cos(a) * r * (right ? 0.8 : 1), cy + Math.sin(a) * r * 0.85, 2, 1.8)],
          look.head,
          {
            dim: i % 2 === 0 ? 0.1 : -0.12,
          },
        );
      }
      if (p.view === 'up') {
        // The back of the flower: a calyx of green over the petals.
        z.sculpt([ball(cx, cy, 2.2, 2)], look.stem);
        return im;
      }
      const fx = cx + (right ? 1 : 0);
      z.sculpt([ball(fx, cy, 3, 2.7)], look.inner);
      const eye = p.hurt ? look.inner[0] : 0;
      for (const ex of right ? [fx + 1] : [fx - 2, fx + 1]) z.set(ex, cy - 1, eye);
      if (p.open) {
        z.rect(fx - (right ? 0 : 1), cy, fx + (right ? 2 : 0), cy + 1, 0);
        z.set(fx + (right ? 1 : 0), cy + 1, 20);
      } else z.rect(fx - (right ? 0 : 1), cy + 1, fx + (right ? 1 : 0), cy + 1, 0);
      return im;
    },
  };
}

const spitbloom = bloomMaker('creature.spitbloom', {
  stem: FOLIAGE,
  head: ROSE,
  inner: [41, 42, 43, 43],
});

// ---- Boars: side view is the main drawing; front and back are narrower.
interface BoarLook {
  body: Tones4;
  bristle: Tones4;
  snout: Tones4;
  eye: number;
  berry: number;
  tusk: number;
}

function boarMaker(id: string, size: number, scale: number, look: BoarLook): Maker {
  const s = (n: number): number => Math.round(n * scale);
  return {
    id,
    size,
    origin: [size / 2, Math.round(size - 2 * scale - 2)],
    walks: true,
    draw(p) {
      const im = new Img(size, size);
      const k = scale;
      const ground = size - s(2);
      const bob = p.bob * Math.max(1, Math.round(k * 0.7));
      const w = Math.max(1, Math.round(1.5 * k));
      const step = Math.max(1, Math.round(k));
      const right = p.view === 'right';
      const c = size / 2 + (right ? reachOf(p) * k : 0);
      const X = (u: number): number => c + u * k;
      const Y = (u: number): number => ground - u * k - bob;
      const leg = (x: number, foot: number, lift: number, near: boolean): void => {
        const y1 = ground - lift * step;
        stroke(
          im,
          [
            [x - w / 2, Y(4)],
            [foot - w / 2, y1 - w + 1],
          ],
          w,
          look.body[near ? 1 : 0],
          look.body[0],
        );
        // Dark trotters.
        im.rect(
          Math.floor(foot - w / 2),
          y1 - Math.max(0, Math.round(k * 0.5) - 1),
          Math.floor(foot - w / 2) + w - 1,
          y1,
          0,
        );
      };
      /** A bristle: a tuft that leans back, dark at the root and bright at the tip. */
      const bristle = (x: number, y: number, len: number, lean: number, tip: number): void => {
        stroke(
          im,
          [
            [x, y],
            [x + lean, y - len],
          ],
          Math.max(1, Math.round(k * 0.8)),
          look.bristle[2],
          look.bristle[1],
        );
        im.set(Math.floor(x + lean), Math.floor(y - len), tip);
      };
      const coat = { grain: 0.2, at: [c, Y(6)] as const };
      if (right) {
        const spread = p.lunge > 1 ? 1.4 * k : 0;
        const foot = (u: number, i: 0 | 1, dir: number): void => {
          const g = gait(p, i);
          leg(X(u), X(u) + g.x * step * 1.3 + dir * spread, g.lift, true);
        };
        for (const [u, i, dir] of [
          [-3.4, 1, -1],
          [4, 0, 1],
        ] as const) {
          const g = gait(p, i);
          leg(X(u), X(u) + g.x * step * 1.3 + dir * spread, g.lift, false);
        }
        // A thin tail that flicks, then the back bristles behind the hump.
        const flick = p.step % 2 === 1 || p.stretch > 0 ? 1 : 0;
        stroke(
          im,
          [
            [X(-7.4), Y(7.6)],
            [X(-8.6), Y(7 + flick)],
            [X(-8.4), Y(5.6 + flick * 2)],
          ],
          1,
          look.body[1],
        );
        const n = Math.round(5 + k * 2);
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const u = -5.6 + t * 9.2;
          const top = 9.4 + Math.sin(t * Math.PI * 0.8) * 2;
          bristle(
            X(u),
            Y(top - 0.8),
            (1.5 + (i % 2) * 0.7 + (p.rear ? 0.6 : 0)) * k,
            -0.7 * k,
            look.bristle[3],
          );
        }
        const st = p.stretch * 0.25;
        const hx = X(5.4 + (p.lunge > 1 ? 0.4 : 0));
        const hy = Y(5.8) + (p.rear ? 1.3 * k : 0) + (p.lunge > 1 ? 0.6 * k : 0);
        sculpt(
          im,
          [
            ball(X(-4), Y(6.2), 3.8 * k, (3.7 + st) * k),
            ball(X(-0.6), Y(6.3), 4 * k, (3.6 + st) * k),
            ball(X(2), Y(7), 3.8 * k, (4.3 + st) * k),
            tube(X(2.6), Y(6.6), 3.2 * k, hx, hy, 2.5 * k),
          ],
          look.body,
          coat,
        );
        for (const u of [-3.6, -0.8, 1.6])
          bristle(X(u), Y(8.6 - (u > 0 ? 0 : 0.6)), 1.3 * k, -0.6 * k, look.bristle[3]);
        const berry = Math.max(1, Math.round(k * 0.7));
        for (const [u, v] of [
          [-2.4, 10.4],
          [2.2, 11.6],
        ] as const) {
          im.rect(
            Math.floor(X(u)),
            Math.floor(Y(v)),
            Math.floor(X(u)) + berry - 1,
            Math.floor(Y(v)) + berry - 1,
            look.berry,
          );
          if (berry > 1) im.set(Math.floor(X(u)), Math.floor(Y(v)), 22);
        }
        foot(-5, 0, -1);
        foot(2.2, 1, 1);
        // Snout, ear, eye, tusk.
        sculpt(
          im,
          [tube(hx + 0.6 * k, hy + 0.4 * k, 1.9 * k, hx + 2.6 * k, hy + 1.2 * k, 1.3 * k)],
          look.body,
        );
        sculpt(im, [ball(hx + 3 * k, hy + 1.2 * k, 0.9 * k, 1.35 * k)], look.snout);
        im.set(Math.floor(hx + 3 * k), Math.floor(hy + 1 * k), 0);
        for (let q = 0; q < Math.round(2.2 * k); q++)
          im.rect(
            Math.floor(hx - 1.4 * k - q * 0.4),
            Math.floor(hy - 1.6 * k) - q,
            Math.floor(hx - 0.2 * k - q * 0.8),
            Math.floor(hy - 1.6 * k) - q,
            look.body[q === 0 ? 1 : 2],
          );
        eyeAt(im, hx + 0.5 * k, hy - 0.9 * k, look.eye, k, p.hurt);
        if (p.open)
          im.rect(
            Math.floor(hx + 1 * k),
            Math.floor(hy + 2.2 * k),
            Math.floor(hx + 2.4 * k),
            Math.floor(hy + 2.2 * k) + Math.round(k * 0.5),
            20,
          );
        stroke(
          im,
          [
            [hx + 1.4 * k, hy + 2.2 * k],
            [hx + 2 * k, hy + 1.4 * k],
            [hx + 1.9 * k, hy + 0.4 * k],
          ],
          Math.max(1, Math.round(k * 0.6)),
          look.tusk,
          2,
        );
        return im;
      }
      const down = p.view === 'down';
      const fall = down && p.lunge > 1 ? k : 0;
      for (const i of [0, 1] as const) {
        const x = c + (i === 0 ? -3 : 3) * k;
        leg(x, x, frontLift(p, i), true);
      }
      const by = Y(6.6) + fall;
      // Bristles stand in a crest, longest in the middle.
      for (const [u, len] of [
        [-3, 1.4],
        [-1.7, 2],
        [-0.4, 2.6],
        [0.9, 2.2],
        [2.2, 1.6],
      ] as const)
        bristle(c + u * k, by - 3.4 * k, len * k, u * 0.2 * k, look.bristle[3]);
      sculpt(
        im,
        [ball(c, by, 4.7 * k, (4.3 + p.stretch * 0.2) * k), ball(c, by - 1.4 * k, 4 * k, 3.2 * k)],
        look.body,
        coat,
      );
      if (!down) {
        for (const [u, v, len] of [
          [-2.4, -1.4, 1.6],
          [-0.4, -1.8, 2],
          [1.7, -1.4, 1.6],
          [-1.4, 0.4, 1.5],
          [0.8, 0.4, 1.5],
        ] as const)
          bristle(c + u * k, by + v * k, len * k, u * 0.15 * k, look.bristle[3]);
        stroke(
          im,
          [
            [c - 0.5, by + 1.6 * k],
            [c - 0.5 + (p.step % 2 === 1 ? 1 : -1) * 0.6 * k, by + 3.4 * k],
          ],
          1,
          look.body[0],
        );
        im.set(Math.floor(c), Math.floor(by - 4.2 * k), look.berry);
        return im;
      }
      const hy = by + 0.6 * k + (p.rear ? 0.8 * k : 0);
      pair(im, (h) => {
        // Ears, folded out to the sides.
        sculpt(
          h,
          [tube(c - 2 * k, hy - 2.4 * k, 1 * k, c - 3.6 * k, hy - 3.2 * k, 0.6 * k)],
          [look.body[0], look.body[1], look.body[2], look.body[2]],
        );
      });
      sculpt(im, [ball(c, hy, 3.3 * k, 2.9 * k)], look.body, coat);
      for (const u of [-1, 0.2]) bristle(c + u * k, hy - 2 * k, 1.3 * k, 0, look.bristle[3]);
      sculpt(im, [ball(c, hy + 1.6 * k, 1.9 * k, 1.45 * k)], look.snout);
      pair(im, (h) => {
        const n = Math.max(1, Math.round(k * 0.5));
        h.rect(
          Math.floor(c - 0.9 * k),
          Math.floor(hy + 1.3 * k),
          Math.floor(c - 0.9 * k) + n - 1,
          Math.floor(hy + 1.3 * k) + n - 1,
          0,
        );
        stroke(
          h,
          [
            [c - 2.1 * k, hy + 2.6 * k],
            [c - 2.7 * k, hy + 1.8 * k],
            [c - 2.5 * k, hy + 0.9 * k],
          ],
          Math.max(1, Math.round(k * 0.6)),
          look.tusk,
          2,
        );
        eyeAt(h, c - 2.2 * k, hy - 0.8 * k, look.eye, k, p.hurt);
      });
      if (p.open)
        im.rect(
          Math.floor(c - 1 * k),
          Math.floor(hy + 2.8 * k),
          Math.ceil(c + 1 * k) - 1,
          Math.floor(hy + 3.3 * k),
          20,
        );
      return im;
    },
  };
}

const boar = boarMaker('creature.bramble_boar', 32, 1.4, {
  body: WOOD,
  bristle: FOLIAGE,
  snout: ROSE,
  eye: 22,
  berry: 21,
  tusk: 3,
});
const bramblehide = boarMaker('creature.old_bramblehide', 48, 2.1, {
  body: STONE,
  bristle: [8, 9, 10, 11],
  snout: [16, 17, 18, 19],
  eye: 23,
  berry: 20,
  tusk: 3,
});

// ---- Whisperwood creatures (M3-12): tier 2, the same bodies in the colors of the old forest.
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const thornling = mosslingMaker('creature.thornling', { body: WOOD, feet: STONE });
const fogcap = bloomMaker('creature.fogcap', {
  stem: STONE,
  head: WATER,
  inner: [13, 14, 15, 15],
});
// ---- The Rootway (M4-21): a glowing cap in the dark, and the boss's young.
// ---- Thornwall Pass (M4-11): the Hedge Warden, a bloom grown in briar and stone.
const hedgeWarden = bloomMaker('creature.hedge_warden', {
  walks: true,
  stem: STONE,
  head: [8, 9, 10, 11],
  inner: [20, 21, 22, 23],
});
const glowcap = bloomMaker('creature.glowcap', {
  stem: WOOD,
  head: [44, 45, 46, 47],
  inner: [46, 47, 47, 47],
});
const boarlet = boarMaker('creature.boarlet', 20, 0.9, {
  body: WOOD,
  bristle: FOLIAGE,
  snout: ROSE,
  eye: 22,
  berry: 21,
  tusk: 3,
});
const cinderback = boarMaker('creature.cinderback_boar', 32, 1.5, {
  body: STONE,
  bristle: FIRE,
  snout: STONE,
  eye: 23,
  berry: 21,
  tusk: 3,
});

// ---- Training dummy: a post with a crossbar and a straw head. 16 x 24, feet at (8, 22).
const dummy: Maker = {
  id: 'creature.training_dummy',
  size: 24,
  origin: [8, 22],
  walks: false,
  draw(p) {
    const im = new Img(16, 24);
    const STRAW: Tones4 = [44, 45, 46, 47];
    // It rocks on its post: over and back when struck, and a little in the wind.
    const tip = p.hurt ? (p.view === 'up' ? -1.6 : 1.6) : p.stretch > 0 ? 0.8 : 0;
    const x = 8;
    const at = (y: number): number => x + Math.round(((20 - y) / 14) * tip);
    // A foot of crossed planks, and the post.
    im.rect(x - 4, 21, x + 3, 21, WOOD[0]);
    im.rect(x - 4, 20, x + 3, 20, WOOD[2]);
    for (let y = 9; y <= 19; y++) {
      im.set(at(y) - 1, y, WOOD[2]);
      im.set(at(y), y, WOOD[1]);
    }
    if (p.view !== 'right') {
      const cx = at(11);
      im.rect(cx - 6, 11, cx + 5, 11, WOOD[3]);
      im.rect(cx - 6, 12, cx + 5, 12, WOOD[1]);
      // Straw hands tied to the ends.
      for (const [h, c] of [
        [cx - 7, 47],
        [cx + 5, 46],
      ] as const) {
        im.rect(h, 10, h + 1, 13, 45);
        im.rect(h, 10, h, 12, c);
      }
    }
    // A stuffed sack with a painted target, roped to the post.
    const by = 15.5;
    sculpt(im, [ball(at(15), by, p.view === 'right' ? 2.9 : 3.8, 3.9)], STRAW, { grain: 0.12 });
    im.rect(at(13) - 3, 13, at(13) + 2, 13, WOOD[1]);
    if (p.view === 'down') {
      im.rect(at(16) - 2, 15, at(16) + 1, 17, 21);
      im.rect(at(16) - 1, 16, at(16), 16, 3);
    }
    for (const dx of [-2, 0, 1]) im.set(at(19) + dx, 19, 47);
    const hx = at(6);
    sculpt(im, [ball(hx, 6, 3, 2.9)], STRAW, { grain: 0.1 });
    im.rect(hx - 2, 8, hx + 1, 8, WOOD[1]);
    im.set(hx - 1, 2, 47);
    im.set(hx + 1, 2, 46);
    if (p.view === 'down') {
      // Button eyes and a stitched mouth.
      im.set(hx - 2, 5, 0);
      im.set(hx + 1, 5, 0);
      im.rect(hx - 1, 7, hx, 7, 32);
    } else if (p.view === 'right') im.set(hx + 1, 5, 0);
    return im;
  },
};

/** Every creature sprite. */
export function creatureSprites(): SpriteDef[] {
  return [
    ...[
      mossling,
      spitbloom,
      boar,
      bramblehide,
      thornling,
      fogcap,
      cinderback,
      dummy,
      glowcap,
      boarlet,
      hedgeWarden,
    ].map(sprite),
    ...dawnmeadowCreatureSprites(),
    ...whisperwoodCreatureSprites(),
    ...saltreachCreatureSprites(),
    ...ironvaleCreatureSprites(),
  ];
}
