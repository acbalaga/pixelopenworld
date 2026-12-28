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
  'item.north_ring': [
    'North',
    'A ring with a needle in it. It turns away the next thing that flies at you, then takes ten seconds to find itself.',
  ],
  'item.listeners_bell': [
    "The Listener's Bell",
    'Ring it, and everything alive nearby shows for a moment, walls or no walls. It hears them for you.',
  ],
  'item.honest_pan': [
    'The Honest Pan',
    'Carried to a counter, it knows the most a shop would really pay for a thing, and says so.',
  ],
  'item.yesterdays_coat': [
    "Yesterday's Coat",
    'Once a day, when you would fall, you are back where you stood three seconds ago. It keeps the creases.',
  ],
  'item.fish_shoalfin': [
    'Shoalfin',
    'As long as a finger, and bright enough to read by. It has never been alone before.',
  ],
  'item.fish_white_carp': [
    'White Carp',
    'White all over, with nothing where the eyes would be. It knew you were there an hour ago.',
  ],
  'item.fish_drip_eel': [
    'Drip Eel',
    'It lives where the roof drips, and moves over when the drip does.',
  ],
  'item.fish_toll_sturgeon': [
    'Toll Sturgeon',
    'Plated along the back like a toll chest. It has been under this lake longer than the boats have been on it.',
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

/** What two of the pieces say as they do what they do, wherever they are worn. */
export const PIECE_LINES = {
  north: 'The needle spins, and it goes by you.',
  coat: 'You were here. You are here again. The coat looks pleased with itself.',
} as const;
