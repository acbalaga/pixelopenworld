import { describe, expect, it } from 'vitest';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { computeLayout, buttonAt, contextNear, inRect } from '../../src/platform/input/layout';
import { InputSampler } from '../../src/platform/input/sampler';
import { TouchController } from '../../src/platform/input/touch';
import { overlaps, lanesFor } from '../../src/ui/messages/layout';
import { computeViewport } from '../../src/render/viewport';

/**
 * The context button (gather, fish, talk, open) sits near the bottom center, above the chat lane
 * (owner, 2026-12-13). It shows only while there is something to use, and a hidden one takes no
 * touch, so the stick can start where it would be.
 */
const PHONES = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [915, 412],
  [844, 390],
] as const;

describe('where the context button sits', () => {
  it('Flow puts it within a fifth of the screen width of the center, in the lower part', () => {
    for (const [w, h] of PHONES)
      for (const left of [false, true]) {
        const c = computeLayout(w, h, left, { scheme: 'flow', guard: true }).buttons.context;
        expect(Math.abs(c.x + c.w / 2 - w / 2), `${w}x${h}`).toBeLessThan(w / 5);
        expect(c.y, `${w}x${h}`).toBeGreaterThan(h / 2);
      }
  });

  it('overlaps no other button, in either scheme, with and without a shield', () => {
    for (const [w, h] of PHONES)
      for (const scheme of ['flow', 'classic'] as const)
        for (const guard of [false, true])
          for (const left of [false, true]) {
            const l = computeLayout(w, h, left, { scheme, guard });
            const c = l.buttons.context;
            expect(c.w).toBeGreaterThanOrEqual(44);
            for (const [id, r] of Object.entries(l.buttons))
              if (id !== 'context' && r)
                expect(overlaps(c, r), `${scheme} ${w}x${h} ${id}`).toBe(false);
          }
  });

  it('sits above the chat lane and the swipe-up edge, clear of every lane', () => {
    const insets = { top: 0, right: 0, bottom: 0, left: 0 };
    for (const [w, h] of PHONES) {
      const v = computeViewport(w, h, 3);
      const l = computeLayout(w, h, false, { scheme: 'flow' });
      const c = l.buttons.context;
      const lanes = lanesFor(v, l, insets);
      for (const r of [lanes.banner, lanes.notices, lanes.chat])
        expect(overlaps(c, r), `${w}x${h}`).toBe(false);
      expect(c.y + c.h).toBeLessThanOrEqual(h - UI_BALANCE.menu.edgePx);
    }
  });

  it('keeps clear of a bottom safe-area inset', () => {
    const insets = { top: 47, right: 0, bottom: 34, left: 0 };
    const c = computeLayout(390, 844, false, { insets }).buttons.context;
    expect(c.y + c.h).toBeLessThanOrEqual(844 - 34 - UI_BALANCE.menu.edgePx);
  });
});

describe('a hidden context button', () => {
  it('takes a tap while shown', () => {
    const l = computeLayout(360, 800, false);
    const c = l.buttons.context;
    const s = new InputSampler(new TouchController(l));
    s.touch.down(1, c.x + 5, c.y + 5, 0);
    s.touch.up(1, c.x + 5, c.y + 5, 50);
    expect(s.sample(60).context).toBe(true);
  });

  it('takes no touch while hidden: a drag there moves the stick instead', () => {
    const l = computeLayout(360, 800, false);
    const c = l.buttons.context;
    expect(inRect(l.stickZone, { x: c.x + 5, y: c.y + 5 })).toBe(true);
    expect(buttonAt(l, { x: c.x + 5, y: c.y + 5 }, new Set(['context']))).toBeNull();
    const touch = new TouchController(l);
    touch.setHidden(new Set(['context']));
    const s = new InputSampler(touch);
    touch.down(1, c.x + 5, c.y + 5, 0);
    touch.move(1, c.x + 65, c.y + 5);
    const r = s.sample(33);
    expect(r.context).toBe(false);
    expect(r.moveDir).not.toBeNull();
    touch.up(1, c.x + 65, c.y + 5, 100);
    expect(s.sample(133).context).toBe(false);
  });
});

describe('the context button a third up from the bottom (POW-M7-22)', () => {
  it('centers on the avatar and sits a third up from the bottom, clear of the minigames', () => {
    for (const [w, h] of PHONES)
      for (const scheme of ['flow', 'classic'] as const)
        for (const left of [false, true]) {
          const l = computeLayout(w, h, left, { scheme });
          const c = contextNear(l, w, h, w / 2);
          const tag = `${scheme} ${w}x${h}`;
          // Either at a third up, or back at its fixed spot when that is taken.
          if (c.y !== l.buttons.context.y) {
            expect(Math.abs(c.x + c.w / 2 - w / 2), tag).toBeLessThanOrEqual(1);
            expect(Math.abs(c.y + c.h / 2 - h * (2 / 3)), tag).toBeLessThanOrEqual(1);
          }
        }
  });

  it('never touches another button, never leaves the screen, never sinks below its fixed spot', () => {
    for (const [w, h] of PHONES)
      for (const scheme of ['flow', 'classic'] as const)
        for (const left of [false, true])
          for (const fx of [0, 0.25, 0.5, 0.75, 1]) {
            const l = computeLayout(w, h, left, { scheme, guard: true });
            const c = contextNear(l, w, h, w * fx);
            const tag = `${scheme} ${w}x${h} at ${fx}`;
            expect(c.x, tag).toBeGreaterThanOrEqual(0);
            expect(c.x + c.w, tag).toBeLessThanOrEqual(w);
            expect(c.y, tag).toBeLessThanOrEqual(l.buttons.context.y);
            for (const [id, r] of Object.entries(l.buttons))
              if (id !== 'context' && r) expect(overlaps(c, r), `${tag} ${id}`).toBe(false);
          }
  });

  it('takes a tap where it was placed, and not at its fixed spot', () => {
    const l = computeLayout(360, 800, false);
    const placed = contextNear(l, 360, 800, 180);
    const touch = new TouchController(l);
    touch.place('context', placed);
    const s = new InputSampler(touch);
    touch.down(1, placed.x + 5, placed.y + 5, 0);
    touch.up(1, placed.x + 5, placed.y + 5, 50);
    expect(s.sample(60).context).toBe(true);
    const home = l.buttons.context;
    touch.down(2, home.x + 5, home.y + 5, 100);
    touch.up(2, home.x + 5, home.y + 5, 150);
    expect(s.sample(160).context).toBe(false);
    // Put back, it answers at its fixed spot again, also after a new layout.
    touch.place('context', null);
    touch.setLayout(computeLayout(360, 800, false));
    touch.down(3, home.x + 5, home.y + 5, 200);
    touch.up(3, home.x + 5, home.y + 5, 250);
    expect(s.sample(260).context).toBe(true);
  });
});
