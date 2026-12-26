/** What the Undercroft keeps, and what swims in the Underlake, in words (POW-M9-09). */
const UNDER: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.cellar_lantern': [
    'Cellar Lantern',
    'Worn in the off hand. Any lamp of the Undercroft lights by itself when this comes near.',
  ],
  'item.rootwalkers': [
    'Rootwalkers',
    'They were a pair of roots until somebody asked nicely. Mud, webs, snow and roots all let them by.',
  ],
  'item.long_rope': [
    'The Long Rope',
    'Throw it at a ledge and it takes you up. Throw it at something small and it brings it to you.',
  ],
  'item.shoal_jar': [
    'Shoal in a Jar',
    'Worn in the off hand. The jar is only where they sleep. The light swims round you.',
  ],
  'item.forty_keys': [
    'Forty Keys',
    'One of them fits any plain lock there is. It takes a day to find out which.',
  ],
  'item.fish_shoalfin': [
    'Shoalfin',
    'As long as a finger, and bright enough to read by. It has never been alone before.',
  ],
  'item.fish_blind_carp': [
    'Blind Carp',
    'White all over, with nothing where the eyes would be. It knew you were there an hour ago.',
  ],
  'item.fish_slate_loach': [
    'Slate Loach',
    'Flat, gray and patient. It has been mistaken for the floor all its life.',
  ],
};

export const ITEM_UNDERCROFT_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(UNDER).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
