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

export const ITEM_TRAIL_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(TRAILS).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
