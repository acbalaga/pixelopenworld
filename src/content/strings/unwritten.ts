/** What the game says of the Unwritten outside its own region pack (POW-M11-06). No em dashes. */
export const FAR_MAP_STRINGS = {
  status:
    'No map can be drawn out here. It shows the Waystones you have mended, and the ways back.',
  below: 'You are in the rooms below. The dot is the way up.',
  canvas: 'Map of the Unwritten: black, with the ways back, your Waystones and you',
  way: 'A way back',
  marks: 'On the map',
  ways: {
    peatcut: 'The way to Peatcut',
    last_posts: 'The way to the Last Posts',
    salt_pan: 'The way to the salt pan',
    the_white: 'The way to the White',
  },
} as const;

/** What the player is told out there. */
export const FAR_STRINGS = {
  /** A Waystone out there, touched. How hard the land is, against what they wear. */
  land: {
    easy: 'The land here is no harder than your gear is made for.',
    even: 'The land here is about as hard as your gear can stand.',
    hard: 'The land here is a step harder than your gear is made for.',
    far: 'The land here is far harder than your gear is made for.',
  },
  mended:
    "{name} is mended. It is on your map now, and you can claim it on the Unwritten's page of the Chronicle.",
  broken: 'This Waystone is broken. To mend it, bring {items}.',
  item: '{n} {name}',
  and: ' and ',
  found: 'You found {name}.',
} as const;

/** The Chronicle's page of the Unwritten, and a trail's clue as it is read. */
export const FAR_PAGE_STRINGS = {
  furthest: 'The furthest you have been is about {n} steps past the edge of the map.',
  atEdge: 'You have stood at the edge of the map.',
  clue: '{trail}, {n} of {of}',
  end: 'It ended at {name}.',
  places: 'Places found',
  noPlaces: 'Nothing with a name yet.',
  mended: 'Its Waystone is mended.',
  from: '{away} of {place}.',
} as const;

/** Claiming an outpost, on the same page (POW-M11-06B). */
export const OUTPOST_STRINGS = {
  title: 'Your outposts',
  none: 'You hold none. Mend the Waystone of an outpost, stand beside it and open this page to claim it.',
  held: '{have} of {max} held.',
  here: 'You stand at {name}.',
  offer:
    'Claim it, and the ground around its Waystone is cleared. You can build plots, a pen, a workshop and a storehouse here, and give workers jobs here.',
  claim: 'Claim it for {coin} coin',
  broken: 'Mend its Waystone to claim it.',
  store: 'An outpost has a storehouse of its own. Workers here take from it and put into it.',
  noStore: 'Workers need a storehouse here before they can start.',
  away: 'Travel there to build on it or to give it up.',
  built: 'Standing: {list}.',
  bare: 'Nothing is built here yet.',
  facing: 'Facing the tile at {x}, {y}.',
  off: 'Face a tile inside the cleared ground to build there.',
  giveUp: 'Give up this outpost',
  sure: 'Tap again to give it up',
  warn: 'You get back every material you built with, and everything kept here. Animals move to another pen of yours, or go back for what they cost. The coin is not paid back: {coin} in all. Workers here stop.',
} as const;
