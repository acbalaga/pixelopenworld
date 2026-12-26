import { describe, expect, it } from 'vitest';
import type { Renderer } from '../../src/render/renderer';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { FONTS } from '../../src/content/fonts';
import { TACTICS_STRINGS } from '../../src/content/strings/tactics';
import { computeLayout } from '../../src/platform/input/layout';
import { computeViewport } from '../../src/render/viewport';
import { drawFloaters, wrapText } from '../../src/ui/messages/floaters';
import { lanesFor } from '../../src/ui/messages/layout';
import { MessageRouter } from '../../src/ui/messages/router';
import { keepWithin, type PixelFont } from '../../src/ui/text/pixelFont';

describe('floaters are pixel text in their column', () => {
  it('draws newest at the bottom, one row apart, inside the column', () => {
    const r = new MessageRouter();
    r.update(0, false);
    r.post({ lane: 'floater', text: 'Moss', key: 'moss', amount: 2 });
    r.post({ lane: 'floater', text: 'Oak', key: 'oak', amount: 1 });
    const drawn: { text: string; x: number; y: number }[] = [];
    const font = {
      draw: (_r: Renderer, text: string, x: number, y: number) => drawn.push({ text, x, y }),
      measure: (t: string) => t.length * 6 - 1,
    } as unknown as PixelFont;
    const col = { x: 120, y: 90, w: 60, h: 30 };
    drawFloaters({} as Renderer, font, r, col, 10);
    drawn.reverse();
    expect(drawn.map((d) => d.text)).toEqual(['+2 Moss', '+1 Oak']);
    // Oak is the newest, so it is the bottom row; Moss sits one row above it.
    expect(drawn[1]!.y).toBe(col.y + col.h - 10);
    expect(drawn[0]!.y).toBe(drawn[1]!.y - 10);
    for (const d of drawn) {
      expect(d.x).toBe(col.x);
      expect(d.y).toBeGreaterThanOrEqual(col.y);
    }
  });

  it('draws nothing while a panel is open, and the pickups are there afterwards', () => {
    const r = new MessageRouter();
    r.update(0, false);
    r.update(50, true);
    r.post({ lane: 'floater', text: 'Moss', amount: 3 });
    const drawn: string[] = [];
    const font = {
      draw: (_r: Renderer, t: string) => drawn.push(t),
      measure: (t: string) => t.length * 6 - 1,
    } as unknown as PixelFont;
    drawFloaters({} as Renderer, font, r, { x: 0, y: 0, w: 60, h: 30 });
    expect(drawn).toEqual([]);
    r.update(100, false);
    drawFloaters({} as Renderer, font, r, { x: 0, y: 0, w: 60, h: 30 });
    expect(drawn).toEqual(['+3 Moss']);
  });
});

/** A font of the real small one's advances, with nothing drawn: what is asked for is kept. */
const realFont = (): { font: PixelFont; drawn: { text: string; x: number; y: number }[] } => {
  const drawn: { text: string; x: number; y: number }[] = [];
  const adv = FONTS.small.advances;
  const measure = (t: string): number =>
    Math.max(0, [...t].reduce((a, c) => a + (adv[c.charCodeAt(0)] ?? adv[63]!), 0) - 1);
  const font = {
    draw: (_r: Renderer, text: string, x: number, y: number) => drawn.push({ text, x, y }),
    measure,
  } as unknown as PixelFont;
  return { font, drawn };
};

describe('floaters stay on the screen (POW-M8-38, owner playtest 2026-12-26)', () => {
  const LINES = [
    TACTICS_STRINGS.took,
    ...Object.values(TACTICS_STRINGS.actions).map((a) => TACTICS_STRINGS.did.replace('{what}', a)),
  ];

  it.each([
    [402, 874, 3],
    [320, 568, 2],
    [360, 640, 3],
    [874, 402, 3],
    [1024, 768, 2],
  ])('every Tactics line is whole at %i by %i', (w, h, dpr) => {
    const v = computeViewport(w, h, dpr);
    const k = v.cssWidth / v.width;
    for (const left of [false, true]) {
      const lanes = lanesFor(v, computeLayout(w, h, left, { scheme: 'flow', guard: true }), {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      });
      const col = {
        x: lanes.floaters.x / k,
        y: lanes.floaters.y / k,
        w: lanes.floaters.w / k,
        h: lanes.floaters.h / k,
      };
      for (const text of LINES) {
        const r = new MessageRouter();
        r.update(0, false);
        r.post({ lane: 'floater', text: TACTICS_STRINGS.took, key: 'tactics' });
        r.post({ lane: 'floater', text, key: 'did' });
        const { font, drawn } = realFont();
        drawFloaters({} as Renderer, font, r, col);
        for (const d of drawn) {
          expect(d.x, `${text}: ${d.text}`).toBeGreaterThanOrEqual(1);
          expect(d.x + font.measure(d.text) + 1, `${text}: ${d.text}`).toBeLessThanOrEqual(v.width);
        }
        // Nothing is cut: the words read on from the top.
        const said = drawn.sort((a, b) => a.y - b.y).map((d) => d.text);
        expect(said.join(' ')).toContain(text);
        expect(new Set(drawn.map((d) => d.y)).size).toBe(drawn.length);
        expect(drawn.length).toBeLessThanOrEqual(UI_BALANCE.messages.floaterRows);
      }
    }
  });

  it('gives a word wider than the column its own row', () => {
    expect(wrapText('a bbbbbbbb c d', 3, (s) => s.length)).toEqual(['a', 'bbbbbbbb', 'c d']);
  });
});

describe('a shout over somebody at the side of the screen', () => {
  const span = { x: 0, w: 134 };
  it('is moved over so all of it shows, and is left alone when they are out of view', () => {
    expect(keepWithin(100, 60, 130, span)).toBe(73);
    expect(keepWithin(-25, 60, 5, span)).toBe(1);
    expect(keepWithin(40, 60, 70, span)).toBe(40);
    expect(keepWithin(110, 60, 140, span)).toBe(110);
  });
});
