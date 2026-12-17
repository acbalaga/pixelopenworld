import type { SpriteDef } from '../types';
import { Img, shadedEllipse, type Tones4 } from './img';
import { regionSprite, type Maker } from './creatures';
import { leechMaker, wispMaker } from './creaturesDawnmeadow';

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

export function saltreachCreatureSprites(): SpriteDef[] {
  return [
    // The Reef Eel: a long dark body with a green sheen and a pale throat.
    leechMaker('creature.reef_eel', [13, 14, 15, 9]),
    // The Jellyfloat: a drifting bell of pale water, trailing stingers.
    wispMaker('creature.jellyfloat', [24, 25, 26, 27]),
    sharkMaker('creature.reef_shark'),
    serpentMaker('creature.coilback'),
  ].map((m) => regionSprite(m, GROUP));
}

