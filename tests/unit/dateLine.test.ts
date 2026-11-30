import { describe, expect, it } from 'vitest';
import { TIME } from '../../src/content/balance/time';
import { createDemoState } from '../../src/sim/state';
import { dateLine } from '../../src/ui/menu/model';

const dayTicks = TIME.phases.reduce((n, p) => n + p.minutes, 0) * TIME.ticksPerMinute;
/** The tick a given zero-based day starts on: tick 0 is `startMinute` into day 0. */
const startOf = (day: number): number => day * dayTicks - TIME.startMinute * TIME.ticksPerMinute;

function lineAt(tick: number): string {
  const s = createDemoState(1, 0);
  s.worldTick = tick;
  return dateLine(s);
}

describe('the date line (POW-M6-27)', () => {
  it('reads from the world clock alone', () => {
    expect(lineAt(0)).toBe('Spring, day 1, year 1');
  });
  it('the last tick of a season and the first of the next', () => {
    expect(lineAt(startOf(7) - 1)).toBe('Spring, day 7, year 1');
    expect(lineAt(startOf(7))).toBe('Summer, day 1, year 1');
  });
  it('a year boundary', () => {
    expect(lineAt(startOf(28) - 1)).toBe('Winter, day 7, year 1');
    expect(lineAt(startOf(28))).toBe('Spring, day 1, year 2');
    expect(lineAt(startOf(28 + 14 + 3))).toBe('Autumn, day 4, year 2');
  });
});
