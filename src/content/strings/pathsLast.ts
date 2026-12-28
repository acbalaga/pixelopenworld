/** Words for the last 28 Paths (POW-M9-10 part C): name and title, how people say it, gift, hint. */
const ROWS: Readonly<
  Record<string, readonly [name: string, address: string, gift: string, hint: string]>
> = {
  spellblade: [
    'Spellblade',
    'spellblade',
    'Every blow with a weapon in your hand gives back a little Focus.',
    'Blades, and a cut that follows close on a spell.',
  ],
  challenger: [
    'Challenger',
    'challenger',
    'Your melee blows stagger 10 percent more.',
    'Duels, and winning them.',
  ],
  road_cook: [
    'Road Cook',
    'cook of the road',
    'Fed lasts 15 percent longer, and raw forage restores a quarter more.',
    'Cooking, and many meals shared at a camp.',
  ],
  deep_roots: [
    'Deep Roots',
    'neighbor',
    'Rested lasts half as long again.',
    'Farming, and a great many harvests of your own.',
  ],
  beast_warden: [
    'Beast Warden',
    'warden',
    'Your companion hits 15 percent harder.',
    'Taming, Husbandry, and many kinds of creature won over.',
  ],
  lone_road: [
    'Lone Road',
    'wanderer',
    'Creatures notice you from 15 percent less far.',
    'Survival, and many nights under the sky.',
  ],
  merchant_prince: [
    'Merchant Prince',
    'your grace of the counter',
    'Shop purses fill up three times as fast.',
    'Bartering, and a fortune taken over the counter.',
  ],
  open_hand: [
    'Open Hand',
    'kind one',
    'People warm to you 25 percent faster.',
    'Gifts, given to anybody at all.',
  ],
  royal_surveyor: [
    'Royal Surveyor',
    'surveyor',
    'You uncover two blocks more of the map on every side.',
    'Cartography, and a great deal of map uncovered.',
  ],
  regular: [
    'Regular',
    'old friend',
    'Shop buy prices are 3 percent lower.',
    'Good friends, in one town and the next.',
  ],
  reader_of_walls: [
    'Reader of Walls',
    'reader',
    'Your Focus bar is 10 points longer.',
    'Deciphering, and old writing read wherever it stands.',
  ],
  big_voice: [
    'Big Voice',
    'singer',
    'Your songs last 25 percent longer.',
    'Performance, and songs played to the end.',
  ],
  first_in: [
    'First In',
    'delver',
    'Hidden things near you glint.',
    'Dungeons, a new one each time, seen through to the end.',
  ],
  wayfinder: [
    'Wayfinder',
    'wayfinder',
    'You ride 8 percent faster.',
    'Waystones, in every land that has them.',
  ],
  still_room: [
    'Still Room',
    'brewer',
    'A potion you drink gives 15 percent more.',
    'Alchemy, and a long shelf of bottles filled.',
  ],
  powder_hand: [
    'Powder Hand',
    'careful, you',
    'A dodge costs 8 percent less Stamina. You have had to be quick.',
    'Tinkering, and a great many bombs thrown.',
  ],
  patient_line: [
    'Patient Line',
    'angler',
    'Fish bite a quarter sooner.',
    'Fishing, and one of every kind you can find.',
  ],
  downhill: [
    'Downhill',
    'quick one',
    'Sprinting costs 15 percent less Stamina.',
    'Sled runs, again and again.',
  ],
  pacifist: [
    'Pacifist',
    'gentle one',
    'No creature starts a fight with you.',
    'Go far, and harm nothing.',
  ],
  red_ledger: [
    'Red Ledger',
    'the one they talk about',
    'Every foe you fell gives back 3 Health.',
    'Blood, and a great deal of it.',
  ],
  often_buried: [
    'Often Buried',
    'back again',
    'You have had practice: 10 more Health.',
    'Falling, and getting up.',
  ],
  untouched: [
    'Untouched',
    'untouched one',
    'The moment for a perfect dodge is a little longer.',
    'Fights that never laid a hand on you.',
  ],
  burnt_pot: [
    'Burnt Pot',
    'let me cook, please',
    'Raw forage restores half as much again.',
    'Ruining things, and trying again.',
  ],
  clean_bench: [
    'Clean Bench',
    'master',
    'Fine or better is 5 points likelier on any craft.',
    'Masterworks, one after another.',
  ],
  magpie: ['Magpie', 'magpie', 'Hidden things near you glint.', 'Chests, every one of them.'],
  second_thoughts: [
    'Second Thoughts',
    'back so soon',
    'Shop buy prices are 2 percent lower.',
    'Selling it, and wanting it back.',
  ],
  friend_of_strays: [
    'Friend of Strays',
    'friend',
    'Your companion hits 8 percent harder.',
    'Food, held out to things that did not ask.',
  ],
  every_door: [
    'Every Door',
    'the one who tried the door',
    'You walk 2 percent faster. There are a lot of doors.',
    'Locked doors, and trying them anyway.',
  ],
};

export const LAST_PATH_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ROWS).flatMap(([id, [name, address, gift, hint]]) => [
    [`path.${id}.name`, name],
    [`path.${id}.title`, name],
    [`path.${id}.address`, address],
    [`path.${id}.gift`, gift],
    [`path.${id}.hint`, hint],
  ]),
);
