import { describe, expect, it } from 'vitest';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { meterRect, moveNeedle, type MeterViewport } from '../../src/render/actionMeter';
import { DOLL_ANIMS, DOLL_FRAMES, WORK_ANIMS } from '../../src/content/dolls/parts';
import { NODES } from '../../src/content/items/recipes';
import { STATIONS } from '../../src/content/items/stations';

const vp = (w: number, h = 400): MeterViewport => ({
  safe: { x: 0, y: 0, w, h },
  topLimit: 30,
  zoneTop: 250,
});
const at = (x: number, feetY: number): { x: number; headY: number; feetY: number } => ({
  x,
  headY: feetY - UI_BALANCE.meter.headDy,
  feetY,
});
const b = UI_BALANCE.meter;

describe('meterRect', () => {
  it('sits centered above the head with the gap', () => {
    const r = meterRect(at(180, 200), vp(360), 'track');
    expect(r.w).toBe(b.trackW);
    expect(r.x + r.w / 2).toBe(180);
    expect(r.y + r.h + b.tailPx).toBe(200 - b.headDy - b.gapPx);
    expect(r.w).toBeGreaterThanOrEqual(72);
    expect(r.h).toBeGreaterThanOrEqual(7);
  });

  it('flips below the feet near the top edge', () => {
    const r = meterRect(at(180, 60), vp(360), 'track');
    expect(r.y).toBe(60 + b.flipMarginPx);
  });

  it('clamps at both side edges, 4 px inside the safe area', () => {
    expect(meterRect(at(0, 200), vp(360), 'track').x).toBe(4);
    const right = meterRect(at(360, 200), vp(360), 'track');
    expect(right.x + right.w).toBe(360 - 4);
  });

  it('never enters the thumb zone, even flipped with the avatar low on the screen', () => {
    for (const kind of ['track', 'panel'] as const)
      for (const feet of [40, 120, 200, 240, 300]) {
        const r = meterRect(at(180, feet), vp(360), kind);
        const bottom = r.y + r.h + b.tailPx;
        expect(bottom, `${kind} ${feet}`).toBeLessThanOrEqual(250);
      }
  });

  it('fits a panel up to 120 px and a track at 180 and 239 px logical width', () => {
    for (const w of [180, 239]) {
      const t = meterRect(at(w / 2, 200), vp(w), 'track');
      const p = meterRect(at(w / 2, 200), vp(w), 'panel');
      expect(t.x).toBeGreaterThanOrEqual(4);
      expect(t.x + t.w).toBeLessThanOrEqual(w - 4);
      expect(p.w).toBe(b.panelMax);
      expect(p.h).toBe(p.w);
      expect(p.x).toBeGreaterThanOrEqual(4);
      expect(p.x + p.w).toBeLessThanOrEqual(w - 4);
    }
  });

  it("holds a craft's scene above the avatar of a phone, clear of it and of the thumb", () => {
    const a = at(90, 135);
    const view = { safe: { x: 0, y: 0, w: 180, h: 400 }, topLimit: 30, zoneTop: 248 };
    const r = meterRect(a, view, 'scene');
    expect([r.w, r.h]).toEqual([b.sceneW, b.sceneH]);
    expect(r.y).toBeGreaterThanOrEqual(view.topLimit);
    expect(r.y + r.h + b.tailPx).toBeLessThanOrEqual(a.headY);
  });

  it('shrinks a panel to fit a phone view and keeps the avatar visible', () => {
    // 360 x 800 phone: 180 x 400 logical, feet at 135, thumb zone from 248, status row to 30.
    const a = at(90, 135);
    const p = meterRect(
      a,
      { safe: { x: 0, y: 0, w: 180, h: 400 }, topLimit: 30, zoneTop: 248 },
      'panel',
    );
    expect(p.w).toBeLessThan(b.panelMax);
    expect(p.w).toBeGreaterThanOrEqual(b.panelMin);
    expect(p.y + p.h + b.tailPx).toBeLessThanOrEqual(248);
    // Clear of the avatar (feet up to head), above or below it.
    const clear = p.y >= a.feetY || p.y + p.h + b.tailPx <= a.headY;
    expect(clear).toBe(true);
  });

  it('shrinks a panel to the room when the screen is narrower than it', () => {
    const p = meterRect(at(60, 200), vp(100), 'panel');
    expect(p.w).toBe(92);
  });
});

describe('the needle of a trace or a rune', () => {
  const k = 0.5;
  const rect = meterRect(at(90, 220), vp(180), 'panel');

  it('goes as far as the thumb does, wherever the thumb is, and stays on the panel', () => {
    // A thumb that crosses the panel's own width in CSS px crosses the whole of the space.
    const full = moveNeedle({ x: 0, y: 300 }, { x: rect.w / k, y: 0 }, rect, k);
    expect(full.x).toBeCloseTo(1000, 6);
    expect(full.y).toBe(300);
    const more = moveNeedle({ x: 500, y: 500 }, { x: 10, y: -10 }, rect, k, 2);
    const less = moveNeedle({ x: 500, y: 500 }, { x: 10, y: -10 }, rect, k);
    expect(more.x - 500).toBeCloseTo((less.x - 500) * 2, 6);
    expect(moveNeedle({ x: 990, y: 5 }, { x: 900, y: -900 }, rect, k)).toEqual({ x: 1000, y: 0 });
  });
});

describe('work animations', () => {
  it('every work anim has four frames in all four facings', () => {
    for (const w of WORK_ANIMS)
      for (const f of ['down', 'up', 'left', 'right'])
        expect(DOLL_ANIMS[`${w}_${f}`]?.frames, `${w}_${f}`).toHaveLength(4);
    expect(DOLL_ANIMS.work_swing_left?.flipX).toBe(true);
    for (const w of WORK_ANIMS) expect(DOLL_FRAMES).toContain(`${w}_down_3`);
  });

  it('every node and station names a work anim that exists', () => {
    for (const n of Object.values(NODES)) expect(WORK_ANIMS, n.id).toContain(n.workAnim);
    for (const s of Object.values(STATIONS)) expect(WORK_ANIMS, s.kind).toContain(s.workAnim);
  });
});
