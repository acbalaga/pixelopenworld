import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Animals and pens (POW-M6-34): Travelers who gather or craft mention what the pens give. `{item}`
 * is always the daily good of one of the eight animals (the engine picks it). No new Traveler
 * activity: they talk, they do not keep animals.
 */
const KEEPERS = ['Crafter', 'Casual', 'Completionist', 'Trader', 'Grinder'] as const;
const when = { archetype: KEEPERS };

export const ANIMAL_TALK: readonly ChatTemplate[] = [
  T(
    'animals.pen.n01',
    'banter',
    'state.animals',
    ['collecting {item} before work, best part of the day', 'got {item} again this morning'],
    { when },
  ),
  T(
    'animals.pen.n02',
    'banter',
    'state.animals',
    ['my hen will not lay when nobody pets her', 'quiet pen today. no {item} at all'],
    { when },
  ),
  T(
    'animals.pen.n03',
    'banter',
    'state.animals',
    ["hay is cheap at aldo's right now", 'aldo is low on hay again. the cows are not happy'],
    { when },
  ),
  T(
    'animals.pen.n04',
    'banter',
    'state.animals',
    [
      'named the new goat after a friend. she knows it',
      "the goat ate someone's hat. not saying whose",
    ],
    { when: { archetype: ['Casual', 'Crafter', 'Completionist'] } },
  ),
  T(
    'animals.pen.n05',
    'banter',
    'state.animals',
    ['fed the pens early, {item} should be waiting', 'clean pen, full trough, {item} by noon'],
    { when },
  ),
  T(
    'animals.pen.n06',
    'trade',
    'state.animals',
    ['wts {item}, fresh from the pen', 'selling {item}, cheap if you take a stack'],
    { when: { archetype: ['Trader', 'Crafter'] } },
  ),
  T(
    'animals.pen.n07',
    'trade',
    'state.animals',
    ['wtb {item}, paying fair', 'anyone selling {item}? need some for the oven'],
    { when: { archetype: ['Trader', 'Crafter', 'Casual'] } },
  ),
  T(
    'animals.pen.n08',
    'question',
    'state.animals',
    ['who sells mulberry leaf?', 'how much {item} does a pen give in a day?'],
    { when: { archetype: ['Casual', 'Completionist', 'Crafter'] } },
  ),
];
