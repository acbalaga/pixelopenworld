import type { ChatTemplate } from '../types';
import { L } from './helper';

/**
 * What Travelers say when they see the player living their own day (POW-M12-25): a Path earned, a
 * creature tamed, a longer fish, a giant crop, a good song, a home, a boat, a night under the sky, a
 * Masterwork. None of it is a job, and none of these lines asks why the player is not doing one.
 */
const each = { cooldownMin: 10 } as const;

export const LIVING: readonly ChatTemplate[] = [
  // A Path.
  L(
    'deed.path.n01',
    'deed',
    'deed.path',
    ['{path}. it suits you, {player}', 'so they call you {path} now'],
    each,
  ),
  L(
    'deed.path.n02',
    'deed',
    'deed.path',
    [
      'did you plan that, {player}, or did it just happen?',
      '{path}! what did you even do to get that?',
    ],
    {
      ...each,
      when: { archetype: ['Newbie', 'Casual', 'Explorer', 'Socializer'] },
      answers: 'askHow',
    },
  ),
  L(
    'deed.path.n03',
    'deed',
    'deed.path',
    [
      'nobody hands those out, {player}. you just do a thing long enough',
      'that one comes from how you live, not from a board',
    ],
    { ...each, when: { archetype: ['Veteran', 'Completionist', 'Grinder', 'Crafter', 'Trader'] } },
  ),
  L(
    'deed.path.n04',
    'deed',
    'deed.path',
    [
      '{path}, then. I shall remember it, {player}.',
      'They will be saying {path} at the inn tonight.',
    ],
    { ...each, when: { voice: ['formal', 'roleplay', 'dry'] } },
  ),

  // Something tamed.
  L(
    'deed.tamed.n01',
    'deed',
    'deed.tamed',
    [
      'is that {creature} following you, {player}?',
      '{player} has made a friend. a {creature} sort of friend',
    ],
    { ...each, weight: 4 },
  ),
  L(
    'deed.tamed.n02',
    'deed',
    'deed.tamed',
    ['is it coming home with you, {player}?', 'does it have a name yet, {player}?'],
    { ...each, answers: 'yesNo' },
  ),
  L(
    'deed.tamed.n03',
    'deed',
    'deed.tamed',
    ['i tried that and it ate my hat', 'the last {creature} i fed took the food and my lunch too'],
    { ...each, when: { voice: ['jokey', 'chatty', 'dry', 'newbie', 'lowercase'] } },
  ),
  L(
    'deed.tamed.n04',
    'deed',
    'deed.tamed',
    ['you went slowly. that is the whole of it', 'it picked you, {player}. that is how it works'],
    { ...each, when: { archetype: ['Veteran', 'Explorer', 'Roleplayer'] } },
  ),

  // A longer fish.
  L(
    'deed.catch.n01',
    'deed',
    'deed.catch',
    ['look at the size of that {item}!', 'that is a proper {item}, {player}'],
    { ...each, weight: 4 },
  ),
  L(
    'deed.catch.n02',
    'deed',
    'deed.catch',
    ['and here i am with a boot', 'how long did you stand there, {player}?'],
    { ...each, when: { archetype: ['Newbie', 'Casual', 'Socializer'] }, answers: 'askHow' },
  ),
  L(
    'deed.catch.n03',
    'deed',
    'deed.catch',
    [
      'measure it twice. nobody will believe you',
      'by tomorrow it will be twice that long. that is how fish are',
    ],
    { ...each, when: { voice: ['dry', 'jokey', 'veteran', 'merchant', 'chatty'] } },
  ),

  // A giant crop.
  L(
    'deed.harvest.n01',
    'deed',
    'deed.harvest',
    ['{player}, what have you been feeding that {item}', 'that is not a {item}, that is a house'],
    { ...each, weight: 4 },
  ),
  L(
    'deed.harvest.n02',
    'deed',
    'deed.harvest',
    ['i came over just to look at it', 'can i stand next to it, {player}? for scale'],
    { ...each, when: { archetype: ['Newbie', 'Casual', 'Socializer', 'Explorer'] } },
  ),
  L(
    'deed.harvest.n03',
    'deed',
    'deed.harvest',
    ['good soil and nobody hurrying. it shows', 'well grown, {player}'],
    { ...each, when: { archetype: ['Crafter', 'Trader', 'Veteran', 'Roleplayer'] } },
  ),

  // A song played well.
  L(
    'deed.song.n01',
    'deed',
    'deed.song',
    ['play another one, {player}', 'that was lovely, {player}'],
    { ...each, weight: 4 },
  ),
  L(
    'deed.song.n02',
    'deed',
    'deed.song',
    ['i was on my way somewhere. it can wait', 'i stopped for one song and now i am sitting down'],
    { ...each, when: { archetype: ['Socializer', 'Casual', 'Roleplayer', 'Explorer'] } },
  ),
  L(
    'deed.song.n03',
    'deed',
    'deed.song',
    [
      'you kept time all the way through. that is rarer than you think',
      'i know how hard that one is. well played',
    ],
    { ...each, when: { archetype: ['Veteran', 'Completionist', 'Crafter', 'Grinder'] } },
  ),

  // A home.
  L(
    'deed.home.n01',
    'deed',
    'deed.home',
    ['a door of your own, {player}!', 'so you are staying, {player}. good'],
    { ...each, weight: 4 },
  ),
  L(
    'deed.home.n02',
    'deed',
    'deed.home',
    [
      'put a chair by the window first. trust me',
      'you will want a bed and then you will want everything else',
    ],
    { ...each, when: { voice: ['chatty', 'kind', 'jokey', 'veteran', 'merchant'] } },
  ),
  L(
    'deed.home.n03',
    'deed',
    'deed.home',
    ['have you got a chair yet?', 'are you having people over, {player}?'],
    { ...each, answers: 'yesNo' },
  ),

  // A boat.
  L(
    'deed.boat.n01',
    'deed',
    'deed.boat',
    ['you built that? does it float?', 'a boat! are you taking it out today, {player}?'],
    { ...each, weight: 4, answers: 'yesNo' },
  ),
  L(
    'deed.boat.n02',
    'deed',
    'deed.boat',
    ['well, that is the map got bigger', 'nobody can tell you where to go in one of those'],
    { ...each, when: { archetype: ['Explorer', 'Veteran', 'Casual', 'Roleplayer'] } },
  ),
  L(
    'deed.boat.n03',
    'deed',
    'deed.boat',
    ['mind the rocks, {player}', 'keep the shore where you can see it, the first time'],
    { ...each, when: { voice: ['veteran', 'kind', 'formal', 'dry', 'terse'] } },
  ),

  // A night under the sky.
  L(
    'deed.night.n01',
    'deed',
    'deed.night',
    ['did you sleep out here, {player}?', 'you have grass on your face, {player}'],
    { ...each, weight: 4 },
  ),
  L(
    'deed.night.n02',
    'deed',
    'deed.night',
    ['a roof is overrated on a clear night', 'best way to see the morning, that'],
    { ...each, when: { archetype: ['Explorer', 'Veteran', 'Roleplayer', 'Casual'] } },
  ),

  // A Masterwork.
  L(
    'deed.made.n01',
    'deed',
    'deed.made',
    [
      'did you make that {item}, {player}? by hand?',
      'that is the best {item} i have seen all week',
    ],
    { ...each, weight: 4, answers: 'askHow' },
  ),
  L(
    'deed.made.n02',
    'deed',
    'deed.made',
    ['do not sell that one, {player}', 'put your name on it. i would'],
    { ...each, when: { archetype: ['Crafter', 'Trader', 'Veteran', 'Completionist'] } },
  ),
  L(
    'deed.made.n03',
    'deed',
    'deed.made',
    ['how do you get it to do that', 'mine never come out like that, {player}'],
    { ...each, when: { archetype: ['Newbie', 'Casual', 'Grinder'] }, answers: 'askHow' },
  ),
];
