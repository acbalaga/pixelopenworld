/** What is at the end of the trails of the Unwritten, in words (POW-M11-04). */
const TRAILS: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.boardmans_boots': [
    "Boardman's Boots",
    'Dried on a line so often that they remember it. Running takes 15% less Stamina.',
  ],
  'item.counters_cap': [
    "Counter's Cap",
    'Its owner never missed one of anything. Hidden things nearby glint while you wear it.',
  ],
  'item.cooks_apron': [
    "Cook's Apron",
    'It still smells of a very good supper. Meals keep you going a quarter longer.',
  ],
  'item.shared_mitten': [
    'The Shared Mitten',
    'One mitten, three trappers, and nobody ever caught cold. You cannot be Chilled while you wear it.',
  ],
  'item.tall_hat': [
    'The Tall Hat',
    'Woven of what it hides in. Creatures notice you from 15% less far off.',
  ],
  'item.stubborn_handle': [
    'Stubborn Handle',
    'It has outlived eleven axe heads. All you hold and wear lasts a quarter longer.',
  ],
  'item.dry_towel': [
    'The Dry Towel',
    'Nobody can say how. A good rest does you good for 30% longer.',
  ],
  'item.carriers_strap': [
    "Carrier's Strap",
    'Worn shiny by one letter and a great many hills. Climbing takes 40% less Stamina.',
  ],
};

/** What the great foes leave, in words (POW-M11-08). */
const FOES: typeof TRAILS = {
  'item.sump_stone': [
    'Sump Stone',
    'Old Sump kept it in one cheek. It floats, and you very nearly do. Swimming takes 40% less Stamina.',
  ],
  'item.hoarmane_collar': [
    "Hoarmane's Collar",
    'White fur, with a tune still in it. What your songs do lasts a quarter longer.',
  ],
  'item.noon_scale': [
    'Noon Scale',
    'As big as your hand and always warm. You move a quarter faster while you hide.',
  ],
  'item.swathe_whisker': [
    "Swathe's Whisker",
    'It bends before you do. A dodge takes 12% less Stamina.',
  ],
  'item.green_twig': [
    'The Green Twig',
    'The only leaf the Stone Wood has grown in an age. A good rest does you a quarter longer.',
  ],
  'item.kettle_lid': [
    'Kettle Lid',
    'A plate off its back, and a good hat. Raw food does you half as much good again.',
  ],
};

export const ITEM_TRAIL_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries({ ...TRAILS, ...FOES }).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
