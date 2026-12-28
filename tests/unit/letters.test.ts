import { expect, it } from 'vitest';
import { LETTER_KINDS, LETTERS, lettersOfKind } from '../../src/content/chat/letters';
import { letterIds } from '../../src/content/chat/letters/ids';
import { LATE } from '../../src/content/strings/late';

it('every letter the game can send has its words, in the same order', () => {
  for (const k of LETTER_KINDS) expect(letterIds(k)).toEqual(lettersOfKind(k).map((l) => l.id));
  for (const l of LETTERS) expect(LATE.letters[l.id]).toBe(l.text);
});
