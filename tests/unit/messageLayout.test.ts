import { describe, expect, it } from 'vitest';
import { computeLayout } from '../../src/platform/input/layout';
import { meterRect } from '../../src/render/actionMeter';
import { computeViewport } from '../../src/render/viewport';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { avatarOnScreen, lanesFor, minimapRect, overlaps } from '../../src/ui/messages/layout';
import { POOLS_HEIGHT, STATUS_HEIGHT } from '../../src/ui/hud/hud';

/** Phones the plan names: three portrait sizes and one landscape, at the DPRs they ship with. */
const SIZES: [number, number, number][] = [
  [360, 800, 3],
  [390, 844, 3],
  [412, 915, 2.625],
  [915, 412, 2.625],
];

for (const scheme of ['flow', 'classic'] as const)
  for (const hand of [false, true])
    describe(`lanes never overlap (${scheme}, ${hand ? 'left' : 'right'}-handed)`, () => {
      for (const [w, h, dpr] of SIZES) {
        it(`${w} x ${h}`, () => {
          const v = computeViewport(w, h, dpr);
          const controls = computeLayout(w, h, hand, { scheme, guard: true });
          const insets = { top: 0, right: 0, bottom: 0, left: 0 };
          const lanes = lanesFor(v, controls, insets);
          const k = v.cssWidth / v.width;
          // The action meter at its largest (a panel), over the avatar, in CSS px.
          const a = avatarOnScreen(v.width, v.height, v.portrait);
          const m = meterRect(
            a,
            {
              safe: v.safe,
              topLimit: Math.max(
                v.safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + 4,
                Math.ceil(lanes.meterTop / k),
              ),
              zoneTop: Math.round(controls.stickZone.y / k),
            },
            'track',
          );
          const meter = {
            x: m.x * k,
            y: m.y * k,
            w: m.w * k,
            h: (m.h + UI_BALANCE.meter.tailPx) * k,
          };
          const zone = controls.stickZone;
          const named: [string, { x: number; y: number; w: number; h: number }][] = [
            ['banner', lanes.banner],
            ['notices', lanes.notices],
            ['chat', lanes.chat],
            ['floaters', lanes.floaters],
            ['meter', meter],
            ['thumb zone', zone],
          ];
          const bad: string[] = [];
          for (let i = 0; i < named.length; i++)
            for (let j = i + 1; j < named.length; j++) {
              const [an, ar] = named[i]!;
              const [bn, br] = named[j]!;
              // A banner and the notices share their slot: notices wait while a banner shows.
              if (an === 'banner' && bn === 'notices') continue;
              // The chat lane sits inside the thumb zone on purpose (owner, 2026-11-27): it lets
              // drags through to the stick. The tests below keep it clear of every button.
              if (an === 'chat' && bn === 'thumb zone') continue;
              if (overlaps(ar, br)) bad.push(`${an} x ${bn}`);
            }
          expect(bad).toEqual([]);
          // And none of them runs off the screen.
          for (const [n, r] of named.slice(0, 4))
            expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h, n).toBe(true);
        });
      }
    });

describe('lanes keep clear of the HUD buttons', () => {
  it('banner and notices are clear of the menu, bag and swap buttons', () => {
    for (const [w, h, dpr] of SIZES) {
      const v = computeViewport(w, h, dpr);
      const c = computeLayout(w, h, false, { scheme: 'flow' });
      const lanes = lanesFor(v, c, { top: 0, right: 0, bottom: 0, left: 0 });
      for (const b of [c.buttons.menu, c.buttons.bag, c.buttons.swap, c.buttons.context])
        for (const r of [lanes.banner, lanes.notices, lanes.chat])
          expect(overlaps(r, b), `${w}x${h}`).toBe(false);
    }
  });
});

describe('the pinned request (owner, 2026-12-23)', () => {
  for (const hand of [false, true])
    for (const [w, h, dpr] of SIZES)
      it(`${w} x ${h}, ${hand ? 'left' : 'right'}-handed: under the status icons, clear of all else`, () => {
        const v = computeViewport(w, h, dpr);
        const c = computeLayout(w, h, hand, { scheme: 'flow', guard: true });
        const mini = minimapRect(c.buttons.swap!, 1, hand);
        const lanes = lanesFor(v, c, { top: 0, right: 0, bottom: 0, left: 0 }, mini);
        const { pin } = lanes;
        const k = v.cssWidth / v.width;
        expect(pin.y).toBeGreaterThanOrEqual((3 + POOLS_HEIGHT + STATUS_HEIGHT) * k);
        // Room for two lines of its text, and enough words to know the request by.
        expect(pin.h).toBeGreaterThanOrEqual(2 * 12.8 * 1.25 * 1.2);
        expect(pin.w).toBeGreaterThan(180);
        expect(pin.x + pin.w).toBeLessThanOrEqual(w);
        for (const r of [lanes.chat, lanes.banner, lanes.notices, lanes.floaters, mini])
          expect(overlaps(pin, r)).toBe(false);
        for (const b of Object.values(c.buttons)) if (b) expect(overlaps(pin, b)).toBe(false);
      });
});

describe('the chat lane in the bottom corner (owner, 2026-11-27)', () => {
  for (const scheme of ['flow', 'classic'] as const)
    for (const hand of [false, true])
      it(`${scheme}, ${hand ? 'left' : 'right'}-handed: on the stick's side, clear of buttons and the edge strip`, () => {
        for (const [w, h, dpr] of SIZES) {
          const v = computeViewport(w, h, dpr);
          const c = computeLayout(w, h, hand, { scheme, guard: true });
          const { chat } = lanesFor(v, c, { top: 0, right: 0, bottom: 0, left: 0 });
          const where = `${w}x${h}`;
          expect(chat.w, where).toBeGreaterThan(100);
          for (const b of Object.values(c.buttons))
            if (b) expect(overlaps(chat, b), `${where} button`).toBe(false);
          // Above the swipe-up strip at the bottom edge, and in the lower part of the screen.
          const zone = c.stickZone;
          expect(chat.y + chat.h, where).toBeLessThanOrEqual(zone.y + zone.h);
          expect(chat.y, where).toBeGreaterThan(h / 2);
          // On the stick's side: left unless left-handed.
          const mid = chat.x + chat.w / 2;
          expect(hand ? mid > w / 2 : mid < w / 2, `${where} side`).toBe(true);
        }
      });
});
