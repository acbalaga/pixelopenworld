/** Sunken Mire's plants, catches and Candleflies in words (POW-M9-02): a name and a line each. */
const MIRE: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.cattail_root': ['Cattail Root', 'White and starchy, dug out of black mud.'],
  'item.cloudberry': [
    'Cloudberry',
    'One gold berry to a stalk. They grow where nothing else bothers to.',
  ],
  'item.moonwort': ['Moonwort', 'A small pale fern. It uncurls after dark and is gone by morning.'],
  'item.hexcap': [
    'Hexcap Cap',
    'Violet, spotted and still a little warm. Do not lick your fingers.',
  ],
  'item.court_writ': [
    'Peat-Dark Writ',
    'The ink has gone brown and the peat has gone black. The names still show.',
  ],
  'item.court_seal': ['Court Seal', 'Heavy brass, worn smooth where a thumb went.'],
  'item.court_glove': [
    'Left Glove',
    'Good leather, tanned twice over. Someone wrote a number on the lining.',
  ],
  'item.drowned_bell': [
    'Small Bell',
    'Green all over but for the clapper. It hums a little on its own.',
  ],
  'item.court_rubbing': [
    'Folded Rubbing',
    'Charcoal on good paper, folded small. Somebody pressed very hard on the last stroke.',
  ],
  'item.night_parcel': ['Small Parcel', 'Brown paper, no name on it. It smells of clean linen.'],
  'item.walk_plank': ['Walk Plank', 'Bog oak, cut to a stride and a bit. Col has numbered it.'],
  'item.last_cure': [
    'One Dose',
    'A thimble of something the color of early morning. There is no more.',
  ],
  'item.peat_ring': [
    'Peat-Black Ring',
    'Silver, under the black. There are letters on the inside.',
  ],
  'item.hand_bell': [
    'Hand Bell',
    'A small sound with a long tail. Creatures nearby forget what they were doing.',
  ],
  'item.grey_cloak': [
    'Grey Cloak',
    'Folded with perfectly square corners. It makes no sound at all.',
  ],
  'item.candle_hat': [
    'Candle Hat',
    'One small light lives on the brim. It seems to have chosen you.',
  ],
  'item.candlefly': ['Candlefly', 'It goes on glowing in your hand. It does not seem to mind.'],
  'item.candlefly_jar': [
    'Jar of Candleflies',
    'Three small lights that bump the glass. Something out in the bog would love them.',
  ],
  'item.fish_mudfish': [
    'Mudfish',
    'Brown, round and everywhere. Where there is mud there is one of these.',
  ],
  'item.fish_loach': [
    'Mire Loach',
    'A whiskered finger of a fish. Cranes will cross a marsh for one.',
  ],
  'item.fish_lamprey': [
    'Lamprey',
    'All mouth, and it comes up after dark. It tastes better than it looks.',
  ],
  'item.fish_fen_eel': [
    'Fen Eel',
    'Long, olive and strong. The Lowlight smokers take all they can get.',
  ],
  'item.fish_reed_pike': [
    'Reed Pike',
    'It hangs among the stems like one of them, and then it does not.',
  ],
  'item.fish_lantern_bream': [
    'Lantern Bream',
    'Flat and gold, and drawn to lamplight. It bites from nightfall to dawn.',
  ],
  'item.fish_black_tench': ['Black Tench', 'Slow and dark as the pool it came from.'],
  'item.fish_bowfin': [
    'Bowfin',
    'A long fin the whole way down its back and a temper to match. It bites by day.',
  ],
  'item.fish_walking_catfish': [
    'Walking Catfish',
    'In wet weather it goes from pool to pool on its own. That is when it bites.',
  ],
  'item.fish_swamp_gar': [
    'Swamp Gar',
    'A jaw full of needles and scales like roof slates. It feeds in the half light.',
  ],
  'item.fish_blind_carp': [
    'Blind Carp',
    'White eyes and pale scales, from the bottom of the deepest pools. It rises at night.',
  ],
  'item.the_abbot': [
    'The Abbot',
    'A catfish as long as a punt, bald and grave, with a ring of white whiskers. He comes up once, on a wet night.',
  ],
};

export const ITEM_MIRE_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(MIRE).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
