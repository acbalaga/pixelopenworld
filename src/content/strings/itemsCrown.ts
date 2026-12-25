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
};

export const ITEM_CROWN_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(CROWN).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
