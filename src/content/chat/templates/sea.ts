import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Talk about the coast (POW-M8-06 C2e): the sea fishing, the quay stalls, the Market Hall's buy
 * orders, boats and the summer festival. Said only while the player is in Saltreach. Nothing here
 * touches the hidden layer, and every claim matches what the game does.
 */
export const SEA: readonly ChatTemplate[] = [
  T(
    'sea.fish_market.n01',
    'event',
    'state.sea',
    [
      'fish market is open, the night boats are in',
      'dawn fish market, best cod of the week if you are quick',
    ],
    { when: { phase: ['dawn'] }, weight: 4 },
  ),
  T(
    'sea.fish_market.n02',
    'event',
    'state.sea',
    [
      'missed the fish market again. it only sells at dawn',
      'fish stalls on the quay shut after dawn, remember that',
    ],
    { when: { phase: ['day', 'dusk'] } },
  ),
  T('sea.quay.n01', 'trade', 'state.sea', [
    'the quay stalls change with the day of the week. check them',
    'quay stalls put out different goods most days, rope one day, pitch the next',
  ]),
  T(
    'sea.quay.n02',
    'trade',
    'state.sea',
    [
      'market day doubles the quay stalls. stock up on rope',
      'everything on the quay is doubled on market day, so plan around it',
    ],
    { when: { archetype: ['Trader', 'Crafter', 'Grinder'] } },
  ),
  T(
    'sea.orders.n01',
    'trade',
    'state.sea',
    [
      'buy orders at the Market Hall pay a bit over the price. worth a look',
      'filled a buy order at the Hall, the premium is nice',
    ],
    { when: { archetype: ['Trader', 'Crafter', 'Completionist'] } },
  ),
  T(
    'sea.orders.n02',
    'question',
    'state.sea',
    [
      'can you post your own buy order at the Hall? does it keep your coin?',
      'how do buy orders work, do they take the coin up front',
    ],
    { when: { archetype: ['Newbie', 'Casual'] } },
  ),
  T(
    'sea.boat.n01',
    'event',
    'state.sea',
    [
      'finally built a skiff. the sea is bigger than it looks from the pier',
      'first trip out in a boat, did not go far',
    ],
    { when: { archetype: ['Explorer', 'Newbie', 'Casual'] } },
  ),
  T(
    'sea.boat.n02',
    'complaint',
    'state.sea',
    [
      'lost half my hull in a storm. check the sky before you leave the dock',
      'do not sail in a storm in a skiff. i did. do not',
    ],
    { when: { archetype: ['Explorer', 'Grinder', 'Veteran'] } },
  ),
  T(
    'sea.fishing.n01',
    'brag',
    'state.sea',
    [
      'pulled a tuna out in the storm swell. never again, never better',
      'sea fishing from a boat beats the pier, the big ones are out past the shoals',
    ],
    { when: { archetype: ['Grinder', 'Completionist', 'Explorer'] } },
  ),
  T(
    'sea.fishing.n02',
    'question',
    'state.sea',
    [
      'what bites at the pier at night? moonfish?',
      'anyone know when the sea fish bite hardest, tide wise',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Crafter'] } },
  ),
  T(
    'sea.tide.n01',
    'event',
    'state.sea',
    [
      'tide is near its turn. the shore pools are open',
      'low tide soon, the beaches are worth a walk',
    ],
    { when: { archetype: ['Explorer', 'Completionist', 'Casual'] } },
  ),
  T('sea.tide.n02', 'event', 'state.sea', [
    'the tide board in the square is slow again, trust the pier posts',
    'tide times are on the board in the square, it saves a wet walk',
  ]),
  T('sea.festival.n01', 'event', 'state.sea', [
    'summer festival is the derby and the boat race. get your hull patched',
    'boat race in the harbor in summer, and a fishing derby the same day',
  ]),
  T(
    'sea.gulls.n01',
    'joke',
    'state.sea',
    [
      'a gull took my bread. i hold no grudge. i hold a small grudge',
      'do not eat on the pier, the gulls are organised',
    ],
    { when: { voice: ['jokey', 'chatty', 'excitable'] } },
  ),
  T(
    'sea.salt.n01',
    'trade',
    'state.sea',
    [
      'salt is cheap on the quay, and dear everywhere else on the map',
      'buying salt at the Salter stall and selling it up the road. do not tell anyone',
    ],
    { when: { archetype: ['Trader', 'Crafter'] } },
  ),
  T(
    'sea.hall.n01',
    'event',
    'state.sea',
    [
      'the Market Hall is the busiest room on the coast on market day',
      'the coast fills up on market day. the Hall floor is packed',
    ],
    { when: { archetype: ['Socializer', 'Trader', 'Casual'] } },
  ),
];
