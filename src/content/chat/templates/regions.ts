import type { ChatTemplate } from '../types';
import { T } from './helper';

/**
 * Talk about Whisperwood, Ironvale (POW-M8-10 part B), Sunken Mire (POW-M9-03 part B)
 * , Frostspine (POW-M9-05 part B), the Glass Desert (POW-M9-07 part B) and the Crown (POW-M9-08), as the coast has its own (`sea.ts`): said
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

export const FROST: readonly ChatTemplate[] = [
  T('frost.cold.n01', 'complaint', 'state.frost', [
    'I cannot feel my hands. send a brazier',
    'got too cold on the pass and everything went slow. never again',
  ]),
  T('frost.cold.n02', 'question', 'state.frost', [
    'how do you stay warm up here? I keep running back to the fire',
    'what do you wear for the cold? my nice coat is useless',
  ]),
  T('frost.cold.n03', 'answer', 'state.frost', [
    'go from brazier to brazier, and get something with wool in it',
    'hot food helps, snowfelt helps more. do not stand about in a blizzard',
  ]),
  T('frost.blizzard.n01', 'event', 'state.frost', [
    'if the wind drops and it goes quiet, find a hut. blizzard is coming',
    'sat out a blizzard in a hut with three strangers. ten out of ten',
  ]),
  T(
    'frost.sled.n01',
    'banter',
    'state.frost',
    [
      'took the Long White on a sled. hit every rock. going again',
      'the sled runs are the best thing up here and I will not hear otherwise',
    ],
    { when: { archetype: ['Casual', 'Explorer', 'Newbie', 'Grinder'] } },
  ),
  T(
    'frost.climb.n01',
    'question',
    'state.frost',
    [
      'do you need spikes for the blue ice or just nerve?',
      'how do people climb the Guides Wall in one go? I run out of breath',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Explorer'] } },
  ),
  T(
    'frost.pike.n01',
    'lfg',
    'state.frost',
    [
      'anyone for Underwhite? it comes up out of the snow after dark',
      'need one more for Underwhite tonight, keep moving and you will be fine',
    ],
    { when: { archetype: ['Grinder', 'Veteran'], phase: ['dusk', 'night'] } },
  ),
  T(
    'frost.guild.n01',
    'question',
    'state.frost',
    [
      'does the Summit Club really write your sled times on the wall?',
      'how do you get into the Ninth Bell? is it all duels?',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Socializer'] } },
  ),
];

export const SAND: readonly ChatTemplate[] = [
  T('sand.sun.n01', 'complaint', 'state.sand', [
    'I can hear my own hat cooking. where is the shade',
    'crossed the dunes at noon. do not cross the dunes at noon',
  ]),
  T('sand.sun.n02', 'question', 'state.sand', [
    'what do you wear out here? I drink the whole skin before the first well',
    'is there any shade between the wells or do I just run',
  ]),
  T('sand.sun.n03', 'answer', 'state.sand', [
    'walk on the north side of the cliffs, go from sail to sail, and fill your skin at every well',
    'silk helps, a shade cloak helps more, and it is all easier after dark',
  ]),
  T('sand.town.n01', 'question', 'state.sand', [
    'does anyone know which well the caravan is at today?',
    'the town was HERE yesterday. there was a town',
  ]),
  T('sand.town.n02', 'answer', 'state.sand', [
    'look for the smoke, the caravan is always under it',
    'it moves every few days. the map shows you where it is now',
  ]),
  T('sand.storm.n01', 'event', 'state.sand', [
    'brown wall on the horizon, get behind a rock',
    'the storm blew the sand off a hatch by the road, look around after it',
  ]),
  T(
    'sand.mirage.n01',
    'banter',
    'state.sand',
    [
      'waved at somebody for a full minute. they were not there',
      'chased a chest all the way over a dune. there was no chest',
    ],
    { when: { archetype: ['Casual', 'Explorer', 'Newbie', 'Socializer'] } },
  ),
  T(
    'sand.fold.n01',
    'lfg',
    'state.sand',
    [
      'anyone for Manyfold? it gets up off the glass after dark',
      'need one more for Manyfold tonight, and mind the edges',
    ],
    { when: { archetype: ['Grinder', 'Veteran'], phase: ['dusk', 'night'] } },
  ),
  T(
    'sand.guild.n01',
    'question',
    'state.sand',
    [
      'does the Folded Map really correct your map before they say hello?',
      'how do you get into the Folded Map? is it all measuring?',
    ],
    { when: { archetype: ['Newbie', 'Casual', 'Socializer'] } },
  ),
];

/** The Crown (POW-M9-08): said only while the player is there. */
export const CROWN_TALK: readonly ChatTemplate[] = [
  T('crown.drift.n01', 'event', 'state.crown', [
    'missed the stone. landed in a street. there is a whole street down here',
    'I fell off the sky. I am fine. my hat is not fine',
  ]),
  T('crown.drift.n02', 'question', 'state.crown', [
    'how do you time the stones? I keep getting there just after one',
    'if I fall off the edge up here, do I lose anything?',
  ]),
  T('crown.drift.n03', 'answer', 'state.crown', [
    'they always come round again. let two go by and then step on the third',
    'you lose a bit of health and some pride. there is a stair back up close by',
  ]),
  T('crown.storm.n01', 'complaint', 'state.crown', [
    'struck by lightning. TWICE. I was standing in the open like a flagpole',
    'my hair has been standing up since the storm rim',
  ]),
  T('crown.storm.n02', 'answer', 'state.crown', [
    'stay near a spire or a rod when it storms, the lightning would rather have that',
    'if the ground starts to glow, be somewhere else',
  ]),
  T('crown.road.n01', 'question', 'state.crown', [
    'is there a way up here that is not a boss?',
    'which road is the easy one? I have seen a ledge and a mule track',
  ]),
  T('crown.road.n02', 'answer', 'state.crown', [
    'the caravan ledge from the desert and the mule track off the mountain are both just roads. long, but just roads',
    'walk up the ledge road, keep your hand on the rope, and say hello to the guard',
  ]),
  T(
    'crown.pear.n01',
    'banter',
    'state.crown',
    [
      'put six sky pears in my bag and now I weigh less than I did at breakfast',
      'there is an old lady living on a flying rock and she gave me tea',
    ],
    { when: { archetype: ['Casual', 'Explorer', 'Newbie', 'Socializer'] } },
  ),
  T(
    'crown.overcast.n01',
    'lfg',
    'state.crown',
    [
      'anyone for Overcast? it comes down off the storm rim after dark',
      'need one more for Overcast tonight. bring something for lightning',
    ],
    { when: { archetype: ['Grinder', 'Veteran'], phase: ['dusk', 'night'] } },
  ),
];
