import { describe, expect, it } from 'vitest';
import { speedWord } from '../../src/ui/menu/model';

/** The item sheet says how fast a weapon swings as a word, never a number (POW-M6-31). */
describe('the weapon speed word', () => {
  it('is Quick from 110, Heavy under 90, and Steady in between', () => {
    expect(speedWord(undefined)).toBe('steady');
    expect(speedWord(120)).toBe('quick');
    expect(speedWord(110)).toBe('quick');
    expect(speedWord(100)).toBe('steady');
    expect(speedWord(90)).toBe('steady');
    expect(speedWord(85)).toBe('heavy');
  });
});
