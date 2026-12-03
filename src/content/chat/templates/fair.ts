import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Talk about the harvest fair (POW-M6-10). Said only while the fair is on. Nothing here names a
 * contest result or a prize the game does not give, and nothing hints at the hidden layer.
 */
export const FAIR_TALK: readonly ChatTemplate[] = [
  T('fair.n01', 'event', 'state.fair', [
    'the fair is on in the square',
    'harvest fair today, bring a dish',
  ]),
  T('fair.n02', 'banter', 'state.fair', [
    'bunting is up in the square. looks good',
    'the square is packed, can barely walk',
  ]),
  T(
    'fair.n03',
    'question',
    'state.fair',
    ['anyone entering the cooking contest?', 'is the fishing derby still open?'],
    {},
  ),
  T(
    'fair.n04',
    'brag',
    'state.fair',
    ['placed in the cooking contest, tokens for the stall', 'got a ribbon at the fair'],
    {
      when: { archetype: ['Crafter', 'Completionist', 'Casual'] },
    },
  ),
  T('fair.n05', 'banter', 'state.fair', [
    'someone is playing a flute by the stage',
    'the music at the fair is nice tonight',
  ]),
  T(
    'fair.n06',
    'trade',
    'state.fair',
    ['the fair stall has furniture, tokens only', 'saving my tokens for the stall'],
    {
      when: { archetype: ['Trader', 'Crafter', 'Completionist'] },
    },
  ),
  T(
    'fair.n07',
    'banter',
    'state.fair',
    ['dancing in the square, join in', 'we are dancing by the fountain'],
    {
      when: { archetype: ['Socializer', 'Casual', 'Newbie'] },
    },
  ),
];
