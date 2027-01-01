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
  /** The great foes (POW-M11-08). */
  heard: 'The Waystone hums. Something great keeps about {n} steps {dir} of here.',
  took: '{name} takes it, and wants {left} more.',
  fell: '{name} is settled. Nobody will meet it again for a week.',
  went: '{name} has what it wanted, and goes its way.',
  piece: 'It left {item}.',
} as const;

/** The Chronicle's page of the Unwritten, and a trail's clue as it is read. */
export const FAR_PAGE_STRINGS = {
  furthest: 'The furthest you have been is about {n} steps past the edge of the map.',
  atEdge: 'You have stood at the edge of the map.',
  clue: '{trail}, {n} of {of}',
  sign: 'Great tracks',
  leaf: 'A note',
  signTo: 'They lead {dir}.',
  end: 'It ended at {name}.',
  places: 'Places found',
  noPlaces: 'Nothing with a name yet.',
  mended: 'Its Waystone is mended.',
  from: '{away} of {place}.',
  lands: 'Lands walked',
  landsOf: '{n} of {of}: {list}.',
  foes: 'Great foes',
  noFoes:
    'You have not heard of one yet. Look for great tracks far out, and touch the Waystones you mend.',
  settled: 'Settled {n} times.',
  settledOnce: 'Settled once.',
  foeBack: 'It will be about again in {n} days, somewhere else.',
  foeBackOne: 'It will be about again tomorrow, somewhere else.',
  foeOut: 'It is about again, somewhere else.',
  heardOf: 'Something great, in the {land}',
  notMet: 'You have heard of it. A mended Waystone near it tells you which way.',
} as const;

/** Claiming an outpost, on the same page (POW-M11-06B). */
export const OUTPOST_STRINGS = {
  title: 'Your outposts',
  none: 'You hold none. Mend the Waystone of an outpost, stand beside it and open this page to claim it.',
  held: '{have} of {max} held.',
  here: 'You stand at {name}.',
  offer:
    'Claim it, and the ground around its Waystone is cleared. You can build plots, a pen, a workshop and a storehouse here. Workers take jobs here once the great foe of this kind of land is settled.',
  claim: 'Claim it for {coin} coin',
  broken: 'Mend its Waystone to claim it.',
  store: 'An outpost has a storehouse of its own. Workers here take from it and put into it.',
  noStore: 'Workers need a storehouse here before they can start.',
  noFoe:
    'No worker will start here until the great foe of the {land} is settled. Look for great tracks, or touch the Waystones you mend.',
  away: 'Travel there to build on it or to give it up.',
  built: 'Standing: {list}.',
  bare: 'Nothing is built here yet.',
  facing: 'Facing the tile at {x}, {y}.',
  off: 'Face a tile inside the cleared ground to build there.',
  giveUp: 'Give up this outpost',
  sure: 'Tap again to give it up',
  warn: 'You get back every material you built with, and everything kept here. Animals move to another pen of yours, or go back for what they cost. The coin is not paid back: {coin} in all. Workers here stop.',
} as const;
