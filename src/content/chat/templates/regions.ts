import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Talk about Whisperwood, Ironvale (POW-M8-10 part B) and Sunken Mire (POW-M9-03 part B), as the coast has its own (`sea.ts`): said
 * only while the player is in that region. Every claim matches what the game does, and nothing
 * here touches the hidden layer.
 */
export const WOOD: readonly ChatTemplate[] = [
  T('wood.fog.n01', 'weather', 'state.wood', [
    'fog on the Root Walk again. stay on the boards and you cannot get lost',
    'the Root Walk is the only road I trust in this fog',
  ]),
  T('wood.lanterns.n01', 'question', 'state.wood', [
    'do the lanterns you hang on the trees go out on their own?',
    'how long does a hung lantern last, a week?',
  ]),
  T('wood.lanterns.n02', 'answer', 'state.wood', [
    'hung lanterns last till the week turns over, then you hang them again',
    'twelve lanterns at most, and they burn out when the new week starts',
  ]),
  T(
    'wood.range.n01',
    'event',
    'state.wood',
    [
      'the range at Barkhollow has marks at ten, twenty and thirty tiles. thirty is hard',
      'spent the morning at the Barkhollow range. my arms are done',
    ],
    { when: { archetype: ['Grinder', 'Veteran', 'Completionist'] } },
  ),
  T(
    'wood.pool.n01',
    'trade',
    'state.wood',
    [
      'Glimmerpool fish sell better than anything from the meadow streams',
      'fished off the Glimmerpool jetty all evening, decent haul',
    ],
    { when: { phase: ['dusk', 'night', 'dawn'] } },
  ),
  T(
    'wood.wardens.n01',
    'question',
    'state.wood',
    [
      'how do you get into the Wardens of the Fog? need a tamed animal?',
      'anyone know what the Wardens want before they let you join',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Socializer'] } },
  ),
  T('wood.market.n01', 'trade', 'state.wood', [
    'silk cloth sells well at the Bough Market',
    'the Bough Market takes forage at a fair price',
  ]),
  T(
    'wood.canopy.n01',
    'complaint',
    'state.wood',
    [
      'under the canopy the map shows nothing you have not walked. bring a pen',
      'the old wood eats the map. you only see where you have been',
    ],
    { when: { archetype: ['Explorer', 'Completionist', 'Casual'] } },
  ),
];

export const FORGE: readonly ChatTemplate[] = [
  T('forge.shafts.n01', 'question', 'state.forge', [
    'Greta leases shafts? what does it take',
    'how do you get a shaft of your own around here',
  ]),
  T('forge.shafts.n02', 'answer', 'state.forge', [
    'Greta leases a shaft once the town knows you. you pay once and it is yours to dig',
    'earn some Renown here and Greta will lease you a shaft',
  ]),
  T(
    'forge.carts.n01',
    'event',
    'state.forge',
    [
      'took the cart down to Copperbottom. faster than walking and my knees thank me',
      'the rail carts save so much walking between the camps',
    ],
    { when: { archetype: ['Grinder', 'Casual', 'Explorer'] } },
  ),
  T(
    'forge.assay.n01',
    'trade',
    'state.forge',
    [
      'the assay office grades your ore. good ore fetches more',
      'sell your best ore at the assay office, not the counter',
    ],
    { when: { archetype: ['Trader', 'Grinder', 'Crafter'] } },
  ),
  T(
    'forge.springs.n01',
    'weather',
    'state.forge',
    [
      'cold up on the fells today. the bathhouse at Cinderwell is the place to be',
      'the hot springs at Cinderwell are worth the walk on a cold day',
    ],
    { when: { weather: ['rain', 'snow', 'storm'] } },
  ),
  T(
    'forge.union.n01',
    'banter',
    'state.forge',
    [
      'the Brass Union will tell you what is wrong with your rivets whether you ask or not',
      'asked a Brass Union smith for advice and got a lecture',
    ],
    { when: { archetype: ['Crafter', 'Socializer', 'Roleplayer'] } },
  ),
  T(
    'forge.oath.n01',
    'lfg',
    'state.forge',
    [
      'Iron Oath is mustering at Oathhold, any shields want to come',
      'need one more for the Iron Oath run, bring food',
    ],
    { when: { archetype: ['Grinder', 'Veteran'] } },
  ),
  T('forge.heat.n01', 'complaint', 'state.forge', [
    'the Forge of Ash drains you just standing in it. bring drinks',
    'hot rooms eat your stamina. learned that the hard way',
  ]),
];

export const MIRE: readonly ChatTemplate[] = [
  T('mire.water.n01', 'complaint', 'state.mire', [
    'the low ground goes bad at night. found out with my boots',
    'if there is a green film on the water, go round. trust me',
  ]),
  T('mire.water.n02', 'question', 'state.mire', [
    'how do you cross the bad water without getting sick?',
    'is there a way over the green water or do you just suffer',
  ]),
  T('mire.water.n03', 'answer', 'state.mire', [
    'stilts walk right over it, and waxed waders keep it out',
    'carry an antidote, or get up on stilts. a hit knocks you off them though',
  ]),
  T(
    'mire.walk.n01',
    'event',
    'state.mire',
    [
      'stay on the Duckwalk after dark. the lamps are there for a reason',
      'walked the Duckwalk end to end, only fell in once',
    ],
    { when: { archetype: ['Casual', 'Explorer', 'Newbie'] } },
  ),
  T(
    'mire.fish.n01',
    'trade',
    'state.mire',
    [
      'fen eels off the Lowlight jetty, best money I made all day',
      'the smokers at Lowlight take every eel you can carry',
    ],
    { when: { archetype: ['Grinder', 'Casual', 'Trader'] } },
  ),
  T(
    'mire.peat.n01',
    'banter',
    'state.mire',
    [
      'everything I own smells of peat smoke now. I do not hate it',
      'Peatcut has one kettle and it is always on. five stars',
    ],
    { when: { archetype: ['Socializer', 'Roleplayer', 'Casual'] } },
  ),
  T(
    'mire.gulper.n01',
    'lfg',
    'state.mire',
    [
      'anyone for Gulper tonight? it only comes out after dark',
      'need one more for Gulper, bring something for poison',
    ],
    { when: { archetype: ['Grinder', 'Veteran'], phase: ['dusk', 'night'] } },
  ),
  T(
    'mire.guild.n01',
    'question',
    'state.mire',
    [
      'how do you get into the Stiltwalkers? is it Alchemy?',
      'who runs the hall with no lamp outside? asking for me',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Socializer'] } },
  ),
];
