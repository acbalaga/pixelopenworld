import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Pens and animals (POW-M6-34): Travelers who gather or craft mention the animals other people
 * keep. `{item}` is always the good one of the eight Dawnmeadow animals gives (the engine picks
 * it). No new Traveler activity: they talk, they do not tend pens.
 */
const KEEPERS = ['Crafter', 'Casual', 'Completionist', 'Trader', 'Grinder'] as const;
const when = { archetype: KEEPERS };

export const ANIMALS_CHAT: readonly ChatTemplate[] = [
  T(
    'animals.pen.n01',
    'banter',
    'state.animals',
    [
      'collecting {item} before work, same as every day',
      'first thing {time}, {item} from the pens',
    ],
    { when },
  ),
  T(
    'animals.pen.n02',
    'banter',
    'state.animals',
    [
      'the {item} come easier when you stop and say hello',
      'my hen will not lay unless somebody pets her',
    ],
    { when },
  ),
  T(
    'animals.pen.n03',
    'trade',
    'state.animals',
    [
      'wtb hay, aldo is sold out again',
      "selling hay by the stack, cheaper than aldo's, {item} too",
    ],
    { when: { archetype: ['Trader', 'Crafter'] } },
  ),
  T(
    'animals.pen.n04',
    'trade',
    'state.animals',
    ['wts {item}, fresh from the pens', 'selling {item}, cheap, whole stack'],
    { when: { archetype: ['Trader', 'Crafter'] } },
  ),
  T(
    'animals.pen.n05',
    'banter',
    'state.animals',
    [
      'named my goat after a friend. she knows who she is',
      'named the pig after my cousin, he took it well',
    ],
    { when },
  ),
  T(
    'animals.pen.n06',
    'question',
    'state.animals',
    ['who sells mulberry leaf for the moths?', 'anyone know where to get {item} in bulk?'],
    { when: { archetype: ['Casual', 'Completionist', 'Crafter'] } },
  ),
  T(
    'animals.pen.n07',
    'banter',
    'state.animals',
    [
      'my goat ate a hat. i still do not know whose',
      'a goat got into the feed, {item} is late today',
    ],
    { when },
  ),
  T(
    'animals.pen.n08',
    'banter',
    'state.animals',
    ['{item} again today. the pens are good to me', 'nothing like a full trough and some {item}'],
    { when: { archetype: ['Crafter', 'Casual', 'Completionist'] } },
  ),
];
