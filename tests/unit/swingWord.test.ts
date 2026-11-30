import { describe, expect, it } from 'vitest';
import { swingWord } from '../../src/ui/menu/model';

describe('the swing word (POW-M6-31)', () => {
  it('is Quick from 105, Steady between, and Heavy at 94 and under, never a number', () => {
    expect(swingWord(112)).toBe('Quick');
    expect(swingWord(105)).toBe('Quick');
    expect(swingWord(undefined)).toBe('Steady');
    expect(swingWord(100)).toBe('Steady');
    expect(swingWord(94)).toBe('Heavy');
    expect(swingWord(80)).toBe('Heavy');
  });
});
