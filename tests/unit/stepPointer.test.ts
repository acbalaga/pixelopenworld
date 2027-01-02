import { describe, expect, it } from 'vitest';
import { StepPointer } from '../../src/platform/input/stepPointer';

/** A press anywhere plays a minigame, and a button keeps its own job (POW-M12-15). */
describe('the fingers a minigame reads', () => {
  it('counts a press the moment it lands, wherever it is', () => {
    const p = new StepPointer();
    p.land(1, 5, 5, null, false);
    expect([p.down, p.downs, p.free]).toEqual([true, 1, 1]);
    p.lift(1);
    expect([p.down, p.downs, p.ups]).toEqual([false, 1, 1]);
    p.clear();
    expect([p.downs, p.ups, p.free]).toEqual([0, 0, 0]);
  });
  it('takes the Menu and the Bag for what they are, held or tapped', () => {
    const p = new StepPointer();
    for (const b of ['menu', 'bag'] as const) {
      p.land(1, 5, 5, b, false);
      p.move(1, 50, 50);
      expect([p.down, p.downs, p.free, p.dx]).toEqual([false, 0, 0, 0]);
      p.lift(1);
      expect(p.ups).toBe(0);
    }
  });
  it('a press on any other button plays a craft, and is not one on open ground', () => {
    const p = new StepPointer();
    p.land(1, 5, 5, 'dodge', false);
    expect([p.downs, p.free]).toEqual([1, 0]);
  });
  it('stays held while any finger is down, and the last to land steers', () => {
    const p = new StepPointer();
    p.land(1, 0, 0, null, false);
    p.land(2, 100, 100, null, true);
    p.move(1, 40, 0);
    p.move(2, 103, 98);
    expect([p.dx, p.dy, p.onPanel]).toEqual([3, -2, true]);
    p.lift(2);
    expect(p.down).toBe(true);
    p.drop();
    expect(p.down).toBe(false);
  });
  it('a finger alone on the glass lets go of any whose lift was never heard (POW-M12-39)', () => {
    const p = new StepPointer();
    p.land(1, 0, 0, null, false, true);
    p.land(2, 9, 9, null, false);
    p.land(3, 5, 5, null, false, true);
    p.lift(3);
    expect(p.down).toBe(false);
    p.land(4, 5, 5, null, false, true);
    // The Menu is no press, and still says that nothing else is down.
    p.land(5, 5, 5, 'menu', false, true);
    expect(p.down).toBe(false);
  });
});
