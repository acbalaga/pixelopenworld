import type { SpriteDef } from '../types';
import { regionSprite } from './creatures';
import { birdMaker, crabMaker, figureMaker, leechMaker, quadMaker } from './creatureShapes';
import { Img, shadedEllipse, type Tones4 } from './img';
import type { Maker, Pose } from './creatures';

/**
 * What lives under the world (POW-M9-09), in the `region-9` atlas: the shared shapes in soot, root, lamplight
 * and black water, and two bosses that are more of the same than is comfortable. Light from the top left, a 1 px
 * outline added to every frame.
 */
const SOOT: Tones4 = [0, 1, 2, 16];
const DUST: Tones4 = [16, 17, 18, 19];
const ROOT: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const LAMP: Tones4 = [45, 46, 47, 3];
const WAX: Tones4 = [18, 19, 3, 3];
const GLASS: Tones4 = [14, 15, 31, 3];
const DEEP: Tones4 = [0, 12, 13, 14];
const COAT: Tones4 = [24, 25, 26, 27];
const PORTER: Tones4 = [40, 41, 42, 43];
const FLAME: Tones4 = [20, 21, 22, 23];
const IRON: Tones4 = [28, 29, 30, 31];
const BLACK: Tones4 = [0, 16, 28, 29];
const BRASS: Tones4 = [44, 45, 46, 47];
const PALE: Tones4 = [17, 18, 2, 19];
const PAPER: Tones4 = [32, 33, 34, 3];

const GROUP = 'region-9' as const;

/** A maker with something more drawn on it, from its topmost pixel in the middle. */
function dressed(base: Maker, more: (im: Img, x: number, y: number, p: Pose) => void): Maker {
  return {
    ...base,
    draw(p) {
      const im = base.draw(p);
      const x = Math.floor(im.w / 2);
      let y = 0;
      while (y < im.h - 1 && im.get(x, y) === null && im.get(x - 1, y) === null) y++;
      more(im, x, y, p);
      return im;
    },
  };
}

/** As much jaw as fish: a mouth the width of a cart, and the light on its stalk that everybody looks at instead. */
const LANTERNJAW: Maker = {
  id: 'creature.lanternjaw',
  size: 48,
  origin: [24, 44],
  walks: true,
  draw(p) {
    const im = new Img(48, 48);
    const side = p.view === 'right';
    const back = p.view === 'up';
    const x = 24 + (side ? p.lunge : 0) + (p.step === 1 ? 1 : p.step === 3 ? -1 : 0);
    const y = 29 - p.bob + (back ? -p.lunge : side ? 0 : p.lunge);
    const fat = 15 + p.stretch * 0.5;
    const sway = p.step >= 0 ? [1, 2, -1, -2][p.step]! : 0;
    // The tail, behind it.
    if (side) {
      shadedEllipse(im, x - 14, y - 1, 7, 5, DEEP);
      im.rect(x - 23, y - 8 + sway, x - 19, y + 6 + sway, DEEP[1]);
      im.rect(x - 23, y - 8 + sway, x - 21, y + 1 + sway, DEEP[2]);
    } else if (back) {
      shadedEllipse(im, x + sway, y + 11, 5, 6, DEEP);
    }
    shadedEllipse(im, x, y, fat, 13 - p.stretch * 0.5, DEEP);
    // Fins that hold it over the water.
    for (const s of side ? [1] : [-1, 1]) {
      const fx = side ? x - 4 : x + s * (fat + 1);
      shadedEllipse(im, fx, y + 6 + (sway * s) / 2, 4, 3, [0, 12, 12, 13]);
    }
    if (!back) {
      const gape = p.open ? 10 : 5;
      const from = side ? x + 1 : x - 11;
      const to = side ? x + 14 : x + 11;
      const top = y + 1;
      im.rect(from, top, to, top + gape, 20);
      im.rect(from + 1, top + 1, to - 1, top + gape - 1, 0);
      for (let t = from; t <= to; t += 3) {
        im.rect(t, top, t, top + 3, 3);
        im.rect(t + 1, top + gape - 2, t + 1, top + gape, 3);
      }
      // Small eyes, a long way behind where you were looking.
      for (const ex of side ? [x + 6] : [x - 8, x + 7])
        im.rect(ex, y - 5, ex + 1, p.hurt ? y - 5 : y - 4, 47);
    }
    // The stalk, out over its own mouth.
    const lx = side ? x + 17 : x + (back ? 0 : 1);
    const ly = Math.max(4, side ? y - 12 : y - 21) + (p.step >= 0 ? p.step % 2 : 0);
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      im.set(
        Math.round(x + (lx - x) * k),
        Math.round(y - 12 + (ly - y + 12) * k - Math.sin(k * 3.14) * 4),
        14,
      );
    }
    im.rect(lx - 2, ly - 1, lx + 2, ly + 1, FLAME[3]);
    im.rect(lx - 1, ly - 2, lx + 1, ly + 2, FLAME[3]);
    im.rect(lx - 1, ly - 1, lx + 1, ly + 1, 3);
    return im;
  },
};

/** A cloud of filings that has made up its mind which way is up. */
const SWARM: Maker = {
  id: 'creature.filing_swarm',
  size: 20,
  origin: [10, 17],
  walks: true,
  draw(p) {
    const im = new Img(20, 20);
    const lean = p.view === 'right' ? 2 : 0;
    const beat = p.step >= 0 ? p.step : p.bob;
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4 + beat * 0.5;
      const r = Math.sqrt(i / 46) * (7 + p.stretch * 0.6) + (p.open ? 1.5 : 0);
      const x = Math.round(10 + lean + p.lunge * 0.6 + Math.cos(a) * r);
      const y = Math.round(10 - p.bob + Math.sin(a) * r * 0.85);
      im.set(x, y, BLACK[i % 4]!);
      // Each stands on end, as filings do.
      im.set(x, y - 1, IRON[(i + beat) % 4]!);
    }
    if (p.view !== 'up') {
      const e = 9 + lean;
      im.rect(e, 9 - p.bob, e, p.hurt ? 9 - p.bob : 10 - p.bob, FLAME[2]);
      if (p.view === 'down')
        im.rect(e + 3, 9 - p.bob, e + 3, p.hurt ? 9 - p.bob : 10 - p.bob, FLAME[2]);
    }
    return im;
  },
};

/** Everything iron that ever came down here, round one black stone. It has an arm because there was a gate. */
const LODESTONE: Maker = {
  id: 'creature.lodestone',
  size: 48,
  origin: [24, 44],
  walks: true,
  draw(p) {
    const im = new Img(48, 48);
    const side = p.view === 'right';
    const x = 24 + (side ? p.lunge : 0);
    const y = 27 - p.bob + (side || p.view === 'up' ? 0 : p.lunge);
    const sway = p.step >= 0 ? [0, 1, 2, -1][p.step]! : 0;
    // The heap it stands on.
    for (let i = 0; i < 9; i++)
      im.rect(8 + i * 4 - (i % 2), 36 + (i % 3), 11 + i * 4, 43, IRON[(i + 1) % 3]!);
    shadedEllipse(im, x, y, 14 + p.stretch * 0.5, 14 - p.stretch * 0.5, BLACK);
    // Things that have come to it and stayed: a plough, a sword, a horseshoe, half a wheel.
    im.rect(x - 14, y - 6, x - 9, y - 3, IRON[2]);
    im.rect(x - 14, y - 6, x - 9, y - 6, IRON[3]);
    for (let i = 0; i < 12; i++) im.set(x + 6 + (i >> 1), y - 14 + i, IRON[i % 2 ? 3 : 2]);
    im.rect(x + 8, y + 3, x + 14, y + 4, 21);
    im.rect(x + 8, y + 5, x + 9, y + 8, 21);
    im.rect(x + 13, y + 5, x + 14, y + 8, 21);
    for (let i = 0; i < 10; i++) im.set(x - 12 + i, y + 10 + ((i * i) >> 5), BRASS[2]);
    // An arm: a gate off its hinges, up when it means it.
    const up = p.rear ? -12 : p.lunge > 0 ? 6 : 0;
    const ax = side ? x + 10 : x - 20;
    for (let i = 0; i < 4; i++)
      im.rect(
        ax + i * 3,
        y - 4 + up + sway,
        ax + i * 3 + 1,
        y + 12 + up + sway,
        IRON[(i % 2) + 1]!,
      );
    im.rect(ax, y - 4 + up + sway, ax + 10, y - 3 + up + sway, IRON[3]);
    im.rect(ax, y + 9 + up + sway, ax + 10, y + 10 + up + sway, IRON[2]);
    if (p.view !== 'up') {
      // The stone itself, in the middle, with a red seam in it.
      shadedEllipse(im, x + (side ? 5 : 0), y - 1, 6, 6, [0, 0, 16, 17]);
      const ex = x + (side ? 5 : 0);
      im.rect(ex - 3, y - 1, ex + 3, p.hurt ? y - 1 : y, FLAME[p.open ? 3 : 1]);
      im.rect(ex - 1, y - 1, ex + 1, y, FLAME[p.open ? 3 : 2]);
    }
    return im;
  },
};

/** Two pans, a beam, and something very patient standing under it that you never quite see. */
const WEIGHER: Maker = {
  id: 'creature.weigher',
  size: 48,
  origin: [24, 44],
  walks: true,
  draw(p) {
    const im = new Img(48, 48);
    const x = 24 + (p.view === 'right' ? p.lunge : 0);
    const y = 24 - p.bob;
    const tip = p.rear ? -5 : p.lunge > 0 ? 6 : p.step >= 0 ? [1, 2, -1, -2][p.step]! : p.bob;
    // A robe of the same stone as the room.
    for (let i = 0; i < 22; i++) {
      const half = 4 + Math.round(i * 0.36);
      im.rect(x - half, y - 2 + i, x + half, y - 2 + i, PALE[1]);
      im.rect(x - half, y - 2 + i, x - half + 2, y - 2 + i, PALE[3]);
      im.rect(x + half - 2, y - 2 + i, x + half, y - 2 + i, PALE[0]);
      if (i % 5 === 3) im.rect(x - 1, y - 2 + i, x + 1, y - 2 + i, PALE[0]);
    }
    shadedEllipse(im, x, y - 7, 5, 5.5, PALE);
    if (p.view !== 'up') {
      // No face: a dial, and a hand on it.
      const cx = x + (p.view === 'right' ? 2 : 0);
      shadedEllipse(im, cx, y - 7, 3.4, 3.4, [19, 3, 3, 3]);
      const a = -Math.PI / 2 + tip * 0.18;
      for (let i = 0; i < 4; i++)
        im.set(
          Math.round(cx + Math.cos(a) * i),
          Math.round(y - 7 + Math.sin(a) * i),
          p.hurt ? 21 : 0,
        );
    }
    // The beam across its shoulders, and a pan off each end.
    const w = p.view === 'right' ? 13 : 19;
    for (let i = -w; i <= w; i++) {
      const by = y - 14 + Math.round((i / w) * tip);
      im.rect(x + i, by, x + i, by + 1, BRASS[i < 0 ? 3 : 1]);
    }
    im.rect(x - 1, y - 18, x + 1, y - 12, BRASS[2]);
    for (const s of [-1, 1]) {
      const px = x + s * w;
      const py = y - 13 + s * tip;
      for (let i = 0; i < 12; i++) {
        im.set(px - Math.round(i * 0.4), py + i, IRON[2]);
        im.set(px + Math.round(i * 0.4), py + i, IRON[1]);
      }
      im.rect(px - 6, py + 12, px + 6, py + 13, BRASS[2]);
      im.rect(px - 6, py + 12, px + 6, py + 12, BRASS[3]);
      im.rect(px - 4, py + 14, px + 4, py + 14, BRASS[0]);
      if (s === 1) im.rect(px - 3, py + 8, px + 2, py + 11, PALE[1]);
    }
    return im;
  },
};

/** A hill with a blanket on it. It has a face, on the side that is up at the moment, and it isn't using it. */
const SLEEPER: Maker = {
  id: 'creature.sleeper',
  size: 64,
  origin: [32, 58],
  walks: true,
  draw(p) {
    const im = new Img(64, 64);
    const side = p.view === 'right';
    const x = 32 + (side ? p.lunge * 0.6 : 0);
    const breath = p.stretch + (p.step >= 0 ? [0, 2, 4, -2][p.step]! : p.bob);
    const y = 38 - p.bob;
    // The hill of it.
    shadedEllipse(im, x, y + 4, 28, 17 + breath * 0.6, [16, 24, 25, 26]);
    // The blanket: patches, no two the same, and all of it a little too short.
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++) {
        const px = Math.round(x - 24 + i * 5.4);
        const py = Math.round(y - 4 + j * 5 + Math.abs(i - 4) * 0.9);
        if (im.get(px, py) === null || im.get(px + 4, py + 3) === null) continue;
        im.rect(px, py, px + 4, py + 4, [24, 41, 33, 17, 8, 25][(i * 2 + j * 3) % 6]!);
        im.rect(px, py, px + 4, py, [25, 42, 34, 18, 9, 26][(i * 2 + j * 3) % 6]!);
      }
    // A hand on top of it.
    const up = p.rear ? -14 : p.lunge > 0 ? 8 : 0;
    const hx = side ? x + 14 : x - 22;
    shadedEllipse(im, hx, y + 4 + up, 8, 5, [17, 18, 2, 19]);
    for (let i = 0; i < 4; i++)
      im.rect(hx - 6 + i * 4, y + 6 + up, hx - 4 + i * 4, y + 11 + up, [18, 2][i % 2]!);
    if (p.view !== 'up') {
      // Its head, on its arm. The hair goes on for some way.
      const fx = side ? x + 14 : x + 6;
      shadedEllipse(im, fx, y - 12, 14, 11, [17, 18, 2, 19]);
      for (let i = 0; i < 16; i++) {
        const a = Math.PI + (i / 15) * Math.PI;
        const l = 13 + (i % 3);
        for (let k = 9; k < l; k++)
          im.set(
            Math.round(fx + Math.cos(a) * k * 1.08),
            Math.round(y - 13 + Math.sin(a) * k * 0.86),
            [0, 16, 24][i % 3]!,
          );
      }
      // Two lids. One of them comes up, now and then, and only one.
      const lid = y - 11;
      im.rect(fx - 8, lid, fx - 3, lid, 16);
      im.set(fx - 9, lid - 1, 16);
      if (p.open && !p.hurt) {
        shadedEllipse(im, fx + 5, lid, 3.5, 2.6, [3, 3, 3, 3]);
        im.rect(fx + 4, lid - 1, fx + 6, lid + 1, 27);
        im.set(fx + 5, lid, 0);
      } else {
        im.rect(fx + 3, lid, fx + 8, lid, 16);
        im.set(fx + 9, lid - 1, 16);
      }
      im.rect(fx - 2, y - 6, fx + 3, p.open ? y - 3 : y - 6, 17);
    }
    return im;
  },
};

export function undercroftCreatureSprites(): SpriteDef[] {
  return [
    quadMaker('creature.cellar_cat', {
      size: 16,
      build: 'low',
      body: SOOT,
      snout: 2,
      eye: 47,
      ears: 'point',
      horns: 'none',
      tail: 'long',
    }),
    quadMaker('creature.cellar_rat', {
      size: 16,
      build: 'low',
      body: DUST,
      snout: 41,
      eye: 22,
      ears: 'round',
      horns: 'none',
      tail: 'long',
    }),
    birdMaker('creature.vault_shrieker', {
      size: 16,
      body: SOOT,
      wing: COAT,
      beak: 3,
      kind: 'bat',
    }),
    crabMaker('creature.rootlet', { body: ROOT, claw: LEAF, kind: 'spider' }),
    crabMaker('creature.root_crawler', { body: ROOT, claw: DUST, kind: 'beetle', size: 20 }),
    leechMaker('creature.lamp_grub', LAMP, 'grub'),
    dressed(
      figureMaker('creature.snuffer', { figure: 'drowned', body: SOOT, accent: WAX, size: 16 }),
      (im, x, y) => {
        // The cap it puts them out with.
        im.rect(x - 2, y - 1, x + 1, y, 29);
        im.rect(x - 1, y - 3, x, y - 2, 30);
      },
    ),
    leechMaker('creature.glass_eel', GLASS, 'eel', 20),
    figureMaker('creature.lodger', { figure: 'drowned', body: COAT, accent: DUST, size: 24 }),
    dressed(
      figureMaker('creature.night_porter', {
        figure: 'bones',
        body: DUST,
        accent: PORTER,
        size: 20,
      }),
      (im, x, y) => {
        im.rect(x - 4, y, x + 3, y + 1, PORTER[1]);
        im.rect(x - 3, y - 2, x + 2, y - 1, PORTER[2]);
      },
    ),
    // The two bosses.
    dressed(
      figureMaker('creature.taproot', { figure: 'rubblet', body: ROOT, accent: LEAF, size: 40 }),
      (im, x, y, p) => {
        // A crown of its own roots, and none of them still.
        for (const [k, s] of [-3, -1, 1, 3].entries()) {
          const lean = p.step >= 0 ? ((p.step + k) % 2) * 2 - 1 : p.stretch;
          for (let i = 0; i < 9; i++) {
            const u = x + s * 3 + Math.round((s * i) / 4) + (i > 5 ? lean : 0);
            im.set(u, y - i, ROOT[i < 5 ? 1 : 3]);
            im.set(u + 1, y - i, ROOT[0]);
          }
        }
      },
    ),
    LANTERNJAW,
    SWARM,
    crabMaker('creature.lode_crab', { body: BLACK, claw: IRON, kind: 'crab', size: 20 }),
    dressed(
      figureMaker('creature.listener', { figure: 'drowned', body: COAT, accent: SOOT, size: 24 }),
      (im, x, y, p) => {
        // Ears, and more ears than head. There is nothing where the eyes would be.
        const w = p.open ? 7 : 5;
        for (const s of p.view === 'right' ? [-1] : [-1, 1]) {
          for (let i = 0; i < w; i++) {
            const u = x + s * (2 + i);
            im.rect(u, y + 1 - Math.round(i * 0.8), u, y + 5 - (i >> 1), COAT[i % 2 ? 3 : 2]);
          }
        }
      },
    ),
    dressed(
      figureMaker('creature.chorister', { figure: 'drowned', body: DUST, accent: COAT, size: 24 }),
      (im, x, y, p) => {
        for (const s of p.view === 'right' ? [-1] : [-1, 1])
          im.rect(x + s * 4 - 1, y, x + s * 4 + 1, y + 5, DUST[3]);
        // A mouth, round, that it has had open the whole time.
        if (p.view !== 'up') im.rect(x - 1, y + 4, x + 1, y + (p.open ? 8 : 6), 0);
      },
    ),
    dressed(
      figureMaker('creature.counterweight', {
        figure: 'rubblet',
        body: PALE,
        accent: BRASS,
        size: 24,
      }),
      (im, x, y) => {
        // An iron ring in the top of it, for the hook it came off.
        im.rect(x - 2, y - 4, x + 2, y - 4, IRON[3]);
        im.rect(x - 2, y - 3, x - 2, y, IRON[2]);
        im.rect(x + 2, y - 3, x + 2, y, IRON[1]);
      },
    ),
    figureMaker('creature.pan_wight', { figure: 'bones', body: PALE, accent: BRASS, size: 24 }),
    figureMaker('creature.same_again', { figure: 'strawman', body: PAPER, accent: LEAF, size: 24 }),
    birdMaker('creature.dream', { size: 20, body: COAT, wing: WAX, beak: 27, kind: 'moth' }),
    LODESTONE,
    WEIGHER,
    SLEEPER,
  ].map((m) =>
    // Also met in Dawnmeadow, so in an atlas a first visit has (POW-M12-11).
    regionSprite(m, m.id === 'creature.same_again' ? 'dungeon' : GROUP),
  );
}
