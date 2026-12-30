import { PALETTE } from '../../content/sprites/palette';
import { Layer, type Renderer } from '../../render/renderer';
import { SUBPX } from '../../sim/kernel/fixed';
import { outmatched } from '../../sim/combat/outmatched';
import type { SimState } from '../../sim/state';
import type { PixelFont } from '../text/pixelFont';

const INK = PALETTE[3] as string;
const DARK = PALETTE[0] as string;
const BAR_BACK = PALETTE[16] as string;
const HP = PALETTE[21] as string;
const STAGGER = PALETTE[22] as string;

function bar(
  r: Renderer,
  x: number,
  y: number,
  w: number,
  h: number,
  frac: number,
  color: string,
): void {
  r.drawRect(Layer.Hud, x - 1, y - 1, w + 2, h + 2, DARK);
  r.drawRect(Layer.Hud, x, y, w, h, BAR_BACK);
  const fill = Math.round(w * Math.min(1, Math.max(0, frac)));
  if (fill > 0) r.drawRect(Layer.Hud, x, y, fill, h, color);
}

/** The rows of one chevron, as pixels across from its left. */
const CHEVRON = [[2], [1, 3], [0, 4]] as const;

/**
 * Two chevrons, one over the other: this creature is far above the weapon in hand (POW-M11-03). A shape and
 * not a color, so it reads the same to everyone.
 */
function mark(r: Renderer, x: number, y: number): void {
  for (const color of [DARK, STAGGER])
    for (const at of [0, 3])
      CHEVRON.forEach((row, i) => {
        for (const px of row) {
          if (color === DARK) r.drawRect(Layer.Hud, x + px - 1, y + at + i - 1, 3, 3, DARK);
          else r.drawRect(Layer.Hud, x + px, y + at + i, 1, 1, STAGGER);
        }
      });
}
const MARK_W = 5;
const MARK_H = 6;

/**
 * The target lock frame: name, Health and stagger bar of the locked target, top center
 * (design/04). Draws nothing without a lock.
 */
export function drawLockFrame(
  r: Renderer,
  font: PixelFont,
  state: SimState,
  who: number,
  centerX: number,
  y: number,
): void {
  const f = state.entities.comps.fighter[who];
  if (!f || f.lock === null) return;
  const id = f.lock;
  const p = state.entities.comps.pools[id];
  const c = state.entities.comps.combatant[id];
  if (!p || !c) return;
  const w = 64;
  const x = centerX - (w >> 1);
  font.draw(r, c.name, centerX, y, INK, { align: 'center', outline: DARK });
  if (outmatched(state, who, id)) {
    const left = centerX - (font.measure(c.name) >> 1) - MARK_W - 4;
    mark(r, left, y + ((font.lineHeight - MARK_H) >> 1));
  }
  bar(r, x, y + font.lineHeight + 1, w, 5, p.hp / p.hpMax, HP);
  const s = state.entities.comps.stagger[id];
  if (s) bar(r, x, y + font.lineHeight + 8, w, 3, s.cur / s.max, STAGGER);
}

const FOE_W = 18;

/**
 * Small Health and stagger bars over every creature that has been hurt (design/04). Without them
 * only a locked target showed how it was doing. One at full Health shows none, so a pack does not
 * fill the screen with bars. `camX`, `camY` turn world px into screen px, and `tallOf` is how high
 * the creature's picture stands over its feet. While a creature is staggered its lower bar blinks
 * full: hit it now. One that has seen the player and is far above their weapon has its mark there too, hurt
 * or not.
 */
export function drawFoeBars(
  r: Renderer,
  state: SimState,
  who: number,
  camX: number,
  camY: number,
  now: number,
  tallOf: (id: number) => number,
): void {
  const { ai, fighter, pools, stagger, pos } = state.entities.comps;
  for (let id = 0; id < state.entities.capacity; id++) {
    const f = fighter[id];
    const p = pools[id];
    const at = pos[id];
    const brain = ai[id];
    if (!state.entities.alive[id] || !f || !p || !at || !brain) continue;
    if (f.team !== 1 || f.state === 'dead') continue;
    const marked = brain.target === who && outmatched(state, who, id);
    if (p.hp >= p.hpMax && !marked) continue;
    const x = Math.round(at.x / SUBPX - camX) - (FOE_W >> 1);
    const y = Math.round(at.y / SUBPX - camY - tallOf(id)) - 17;
    if (x < -FOE_W || y < 0 || x > r.width || y > r.height) continue;
    if (marked) mark(r, x + ((FOE_W - MARK_W) >> 1), y - MARK_H - 3);
    if (p.hp >= p.hpMax) continue;
    bar(r, x, y, FOE_W, 2, p.hp / p.hpMax, HP);
    const s = stagger[id];
    if (!s) continue;
    const down = f.state === 'stagger';
    if (down ? Math.floor(now / 120) % 2 === 0 : s.cur > 0)
      bar(r, x, y + 4, FOE_W, 1, down ? 1 : s.cur / s.max, STAGGER);
  }
}
