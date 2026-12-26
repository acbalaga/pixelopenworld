/** The Crown's plants and catches in words (POW-M9-08): a name and a line each. */
const CROWN: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.sky_pear': ['Sky Pear', 'So light that it pulls at the stalk. Eat it before it gets away.'],
  'item.crown_truffle': [
    'Crown Truffle',
    'White, and big as a fist. The palace kept a pig for these, and the pig had a title.',
  ],
  'item.cloudcress': ['Cloudcress', 'Cold, peppery leaves that only grow where the mist lies.'],
  'item.fish_gilt_minnow': [
    'Gilt Minnow',
    'Gold from nose to tail. Somebody wanted the fountains to match the ceilings.',
  ],
  'item.fish_court_koi': [
    'Court Koi',
    'White and rose, and used to being fed by hand. It looks at the hook as if it were bad manners.',
  ],
  'item.fish_fountain_bream': [
    'Fountain Bream',
    'Round as a plate from a life of swimming in circles.',
  ],
  'item.fish_moon_perch': ['Moon Perch', 'By day it is grey. Look at it after dark.'],
  'item.fish_cloud_trout': [
    'Cloud Trout',
    'It goes up a waterfall that stopped falling long ago, and gets where it is going.',
  ],
  'item.fish_gutter_loach': [
    'Gutter Loach',
    'The first thing back when the streets flooded. It has never left.',
  ],
  'item.fish_lamp_eel': [
    'Lamp Eel',
    'It carries its own light, and is not pleased when you look at it.',
  ],
  'item.fish_drain_catfish': [
    'Drain Catfish',
    'It fills the pipe it lives in. To turn round it has to go to the end.',
  ],
  'item.fish_street_pike': [
    'Street Pike',
    'It lies along the kerb with its nose at the corner, waiting for the lights to change.',
  ],
  'item.fish_crate': [
    'Crate of Fish',
    'Packed in cloudcress. Something very big, very high up, can smell it from here.',
  ],
  'item.the_ambassador': [
    'The Ambassador',
    'A koi as long as you are, with a scrap of ribbon still tied round its tail. It arrived as a gift and outlived everybody it was meant for.',
  ],
  'item.paper_kite': [
    'Paper Kite',
    'Made from the good paper. There is part of a letter on the back, about a hat.',
  ],
  'item.crown_sapling': [
    'Crownwood Sapling',
    'A gold leaf, a green leaf, and a stick with a great deal of confidence.',
  ],
  'item.guide_rope': [
    'Guide Rope',
    'One length, with a red thread in it, so that you can see it in cloud.',
  ],
  'item.camp_kettle': [
    'Camp Kettle',
    'Dented on one side, where it once saved somebody. It still pours.',
  ],
  'item.late_letter': [
    'Late Letter',
    'Eight years late. The ink has run a little, and the name on the front has not.',
  ],
  'item.last_letter': ['Last Letter', 'To whoever is counting. There is sawdust in the fold.'],
  'item.dancing_shoes': [
    'Dancing Shoes',
    'They know the steps. If you come down off a stone in them, you come down in time.',
  ],
  'item.weather_jar': [
    'Jar of Small Weather',
    'A cloud lives in it. In a storm it sits up, and any lightning meant for you goes to it instead.',
  ],
  'item.glass_bell': [
    'Glass Clapper',
    'From a bell that made no sound for longer than anybody has been listening.',
  ],
  // What its small dungeons lend you.
  'item.clock_hand_long': [
    'Long Hand',
    'As tall as you are. It still leans toward the hour it fell off at.',
  ],
  'item.clock_hand_short': ['Short Hand', 'It has been waiting for the long one to come round.'],
  'item.seed_root': ['Root Seed', 'Heavy, and warm on one side. It pulls down.'],
  'item.seed_vine': ['Vine Seed', 'It has got hold of your finger already.'],
  'item.seed_bloom': ['Bloom Seed', 'No bigger than a crumb, and it smells of a whole garden.'],
  'item.mint_bar': ['Bar of the Mint', 'Stamped on every side. The door can feel it from here.'],
};

export const ITEM_CROWN_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(CROWN).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
