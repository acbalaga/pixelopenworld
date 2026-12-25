/** Frostspine's plants, catches and sled in words (POW-M9-04): a name and a line each. */
const FROST: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.frostberry': [
    'Frostberry',
    'Blue and hard as shot. It sweetens the longer you leave it in a fist.',
  ],
  'item.snowcap': ['Snowcap', 'A white mushroom under white snow. The herders find them by foot.'],
  'item.edelweiss': [
    'Edelweiss',
    'A small felt star that opens to the sun, usually somewhere you should not be standing.',
  ],
  'item.frozen_fish': [
    'Frozen Fish',
    'Packed in salt and snow until it rings when you knock on it. Something under the drifts likes them this way.',
  ],
  'item.sled': ['Sled', 'Cloud pine runners, waxed. Use it on packed snow, and mind the rocks.'],
  'item.fish_ice_char': ['Ice Char', 'Red-bellied and quick. The first thing up any hole you cut.'],
  'item.fish_snow_smelt': ['Snow Smelt', 'A finger of silver. Nobody has ever caught just one.'],
  'item.fish_ghost_perch': ['Ghost Perch', 'Pale, with darker bars that come and go as it turns.'],
  'item.fish_blue_burbot': [
    'Blue Burbot',
    'Flat-headed, slow and one-whiskered. It feeds in the dark under the ice.',
  ],
  'item.fish_glass_pike': [
    'Glass Pike',
    'Clear as the hole it came up, all but the teeth. It hunts in the half light.',
  ],
  'item.fish_melt_trout': ['Melt Trout', 'It lives in water that was ice this morning.'],
  'item.fish_glacier_grayling': [
    'Glacier Grayling',
    'A sail of a fin and a smell of thyme. It rises by day.',
  ],
  'item.fish_stone_sculpin': [
    'Stone Sculpin',
    'Mostly head. It sits on the bottom at night and thinks it is a rock.',
  ],
  'item.fish_silver_huchen': [
    'Silver Huchen',
    'As long as a sled. It runs when the weather is at its worst.',
  ],
  'item.the_winter_king': [
    'The Winter King',
    'A white char with a crown of ice on its brow, older than the hole you pulled it through. He comes up once, when nobody sensible is fishing.',
  ],
  // POW-M9-05 part B.
  'item.box_trap': [
    'Box Trap',
    'A box with one door and a bit of ham in it. It hurts nothing but pride.',
  ],
  'item.hut_stores': [
    'Hut Stores',
    'Bread, a blanket, dry wood and a candle, packed by somebody who has needed them.',
  ],
  'item.route_flag': [
    'Route Flag',
    'Red, so that it shows in any weather. Sunniva has written a number on it.',
  ],
  'item.name_page': [
    'Page of Names',
    'Four names in your own hand, and one of them underlined by Nils.',
  ],
  'item.name_paint': ['Pot of Blue', 'The good blue. There is just enough in it for one name.'],
  'item.pine_carving': [
    'Carved Ram',
    'Cloud pine, no bigger than a thumb. It looks as if it is about to disagree.',
  ],
  'item.tenth_bell': [
    'The Tenth Bell',
    'A bell of clear ice that does not melt. It rings by itself, some hours before a blizzard.',
  ],
  'item.carrot_hat': [
    'Carrot-Nose Hat',
    'White felt with a carrot on the front. You did not make it, and nobody is admitting to it.',
  ],
  'item.guest_scarf': [
    'Red Scarf',
    'Knitted by somebody who had to guess your size. It keeps a little of the cold off.',
  ],
};

export const ITEM_FROST_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(FROST).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
