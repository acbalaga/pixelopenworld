import { describe, expect, it } from 'vitest';
import { undercroftSprites } from '../../src/content/sprites/gen/undercroft';
import { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { deepFrame, drawDeaf } from '../../src/render/under/deep';
import { ODDITIES } from '../../src/sim/under/straight';
import { at, comp, run } from '../support/underBot';
import '../support/content';

/** What the Undercroft's last five depths draw (POW-M9-09 part B). */
const [, LISTENING, , STRAIGHT] = UNDERCROFT_BUILT.slice(5);

describe('what the last five depths show', () => {
  const pen = () => {
    const rects: number[] = [];
    return { rects, pen: { rect: (l: number) => rects.push(l), light() {}, sprite() {} } as never };
  };
  const view = { x: 0, y: 0, w: 180, h: 320 };

  it('a room where nothing burns is dark but for what is heard, and no other room is', () => {
    const b = at(LISTENING, 'e1', 6, 4);
    const me = { x: comp(b, b.me, 'pos').x / 256, y: comp(b, b.me, 'pos').y / 256 - 8 };
    const p = pen();
    const v = { ...view, x: Math.round(me.x) - 90, y: Math.round(me.y) - 160 };
    expect(drawDeaf(p.pen, b.s, v, me, false)).toBe(true);
    expect(p.rects.length).toBeGreaterThan(0);
    // A phone draws this every frame, so it stays a few hundred strips however much there is to hear.
    run(b, 90, (i) => ({ type: 'move', dir: i % 30 < 15 ? 2 : 6, full: true }));
    p.rects.length = 0;
    drawDeaf(p.pen, b.s, v, me, true);
    expect(p.rects.length).toBeLessThan(2500);
    const lit = at(LISTENING, 'e6', 8, 6);
    const at6 = { x: comp(lit, lit.me, 'pos').x / 256, y: comp(lit, lit.me, 'pos').y / 256 - 8 };
    expect(drawDeaf(p.pen, lit.s, v, at6, false)).toBe(false);
  });

  it('every frame a stone, a pan or a door can take is drawn', () => {
    const sprites = new Map(undercroftSprites().map((s) => [s.id, s]));
    const has = (id: string, frame: string): void =>
      expect(Object.keys(sprites.get(id)!.frames), id).toContain(frame);
    for (const f of ['base', 'on']) has('prop.uc_lodestone', f);
    for (let n = 0; n <= 5; n++) has('prop.uc_pan', `n${n}`);
    for (let n = 1; n <= ODDITIES; n++) has('prop.uc_same_door', `odd_${n}`);
    // No two of the odd ones look alike, nor like the plain one.
    const door = sprites.get('prop.uc_same_door')!.frames;
    const looks = ['up', ...Array.from({ length: ODDITIES }, (_, i) => `odd_${i + 1}`)];
    expect(new Set(looks.map((f) => JSON.stringify(door[f]))).size).toBe(ODDITIES + 1);
    const b = at(STRAIGHT, 'c2', 6, 4);
    b.wait(2);
    const h = b.s.deep!.halls['c2']!;
    const frames = [1, 2, 3, 4, 5].map((n) =>
      deepFrame(b.s, b.fixtures(`uc9_c2_door_${n}`)[0]!, 'up'),
    );
    expect(frames.filter((f) => f !== 'up')).toEqual([`odd_${h.what}`]);
  });
});
