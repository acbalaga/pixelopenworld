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
  ].map((m) => regionSprite(m, GROUP));
}
