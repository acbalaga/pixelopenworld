import { describe, expect, it } from 'vitest';
import { windowSize, type WindowProbe } from '../../src/render/viewport';

const probe = (p: Partial<WindowProbe>): WindowProbe => ({
  innerWidth: 390,
  innerHeight: 664,
  clientWidth: 390,
  visual: { width: 390, height: 664, scale: 1 },
  ...p,
});

describe('window size after a turn (M6 review, iPhone 13)', () => {
  it('uses the visual viewport height when it is not zoomed (leaves out the address bar)', () => {
    expect(windowSize(probe({ visual: { width: 390, height: 620, scale: 1 } }))).toEqual({
      w: 390,
      h: 620,
    });
  });
  it('ignores a zoomed visual viewport, which iOS can leave behind after a turn', () => {
    expect(windowSize(probe({ visual: { width: 195, height: 332, scale: 2 } }))).toEqual({
      w: 390,
      h: 664,
    });
    expect(windowSize(probe({ visual: { width: 300, height: 510, scale: 1.3 } }))).toEqual({
      w: 390,
      h: 664,
    });
  });
  it('takes the width from the layout, never from the visual viewport', () => {
    expect(windowSize(probe({ visual: { width: 380, height: 664, scale: 1 } })).w).toBe(390);
  });
  it('falls back to the window when there is no visual viewport or no layout width', () => {
    expect(windowSize(probe({ visual: null }))).toEqual({ w: 390, h: 664 });
    expect(windowSize(probe({ clientWidth: 0, innerWidth: 375 })).w).toBe(375);
  });
});
