import type { LetterKind } from './types';

/**
 * What the game needs of the letters while it runs: which there are. Their words come with the late text
 * (`strings/late.ts`), since only the mailbox shows them. `tests/unit/letters.test.ts` holds the two together.
 */
const STEMS: Readonly<Record<LetterKind, readonly [stem: string, count: number]>> = {
  letter: ['letter.news', 56],
  giftCoin: ['letter.gift.coin', 14],
  giftItem: ['letter.gift.item', 16],
  invite: ['letter.invite', 24],
  rival: ['letter.rival', 20],
  duelWon: ['letter.duelwon', 10],
  duelLost: ['letter.duellost', 10],
  market: ['market.sold', 4],
  whole: ['letter.whole', 1],
};

/** The template ids of a kind, in order: a letter is picked by its place here. */
export const letterIds = (kind: LetterKind): readonly string[] =>
  Array.from(
    { length: STEMS[kind][1] },
    (_, i) => `${STEMS[kind][0]}.n${String(i + 1).padStart(2, '0')}`,
  );
