import type { HomeKind } from '../balance/housing';

/**
 * The page where the player plans and builds on their own land (POW-M12-35). It comes in with the page
 * (`platform/lateText`). Plain text, no em dashes.
 */
export const LAND_STRINGS = {
  intro: 'Tap the land to pick a spot. Plan from anywhere, and build when you stand on it.',
  away: 'You are not on this land. Plan here now, and build once you stand on it.',
  picture: 'Your land from above. Tap a spot to pick it, or a building to open it.',
  /** What to do next, with a reason each. */
  nextHead: 'Worth doing next',
  nextDone:
    'Everything that changes how you play here is built. The rest is for looks, or for more hands.',
  next: {
    waystone: 'You can travel here from any Waystone you know, and back.',
    store: 'Adds {n} slots to your chest, and your workers here fill it while you are away.',
    storeWorker: 'Gives you one more worker, and lets everyone work {h} hours while you are away.',
    storeHours: 'Everyone works up to {h} hours while you are away.',
    plots: 'One hired hand can tend {n} plots. You have {have}.',
    pen: 'Animals give eggs, milk and wool, and a hired hand can look after them.',
    workshop: 'A {station} of your own. Hands and golems can craft at it once you know the craft.',
    stable: 'Room for {n} more companions. Some can work your claims.',
  },
  addNext: 'Add to the plan',
  /** What each building gives, by tier. The first is for building it. */
  gives: {
    plot: [
      'A bed for six plants. Yours for good.',
      'Richer soil now.',
      'Richer soil now, and it can get richer still.',
    ],
    pen: ['Holds one kind of animal. Yours for good.', 'Looks only.', 'Looks only.'],
    workshop: ['A station you can craft at here.', 'Looks only.', 'Looks only.'],
    store: [
      '{n} more slots in your chest.',
      '{n} more slots, one more worker, and {h} hours of work while you are away.',
      '{n} more slots, and {h} hours of work while you are away.',
    ],
    stable: [
      'Room for {n} more companions.',
      'Room for {n} more companions.',
      'Room for {n} more companions.',
    ],
    waystone: ['Travel here from any Waystone you know.', 'Looks only.', 'Looks only.'],
  } as Readonly<Record<HomeKind, readonly string[]>>,
  /** At an outpost the storehouse is a store of its own. */
  givesFarStore: 'A store of {n} slots for the workers here.',
  cost: '{coin} coin{items}',
  pickHead: 'Place something',
  have: '{label} {have}/{max}',
  station: 'Which station?',
  nudge: { up: 'Up', down: 'Down', left: 'Left', right: 'Right' },
  fits: 'It fits here.',
  build: 'Build here',
  plan: 'Add to the plan',
  cancel: 'Cancel',
  moveHere: 'Move it here',
  moving: 'Pick a new spot for the {name}.',
  stoneSpot: 'The Waystone always stands by the north west corner.',
  /** The plan, and what it comes to. */
  planHead: 'Your plan',
  planNone: 'Nothing planned yet.',
  layOut: 'Lay out a start for me',
  layOutNote:
    'Puts a Waystone, a storehouse, a workshop, a bed of plots and a pen near the corner. Nothing is paid until you build.',
  layOutFar:
    'Puts a storehouse, a workshop, a bed of plots and a pen by the Waystone. Nothing is paid until you build.',
  planBuild: 'Build',
  planShow: 'Show',
  planDrop: 'Remove',
  planClear: 'Clear the plan',
  needHead: 'To build it all',
  need: '{what}: {have} of {need}',
  coin: 'Coin',
  stock: 'Materials come from your bag first, then your chest.',
  stockFar: 'Materials come from your bag first, then the storehouse here.',
  /** What stands. */
  builtHead: 'Built',
  builtNone: 'Nothing stands here yet.',
  tier: 'Tier {n}',
  group: '{n} farm plots, tier {t}',
  raise: 'Raise to tier {n}',
  raiseOne: 'Raise one to tier {n}',
  raiseGives: 'Tier {n}: {what}',
  top: 'As high as it goes.',
  move: 'Move',
  takeDown: 'Take down',
  takeDownSure: 'Tap again to take it down',
  takeDownNote: 'You get the materials back, not the {coin} coin.',
  takeDownPen:
    'Its animals go to another pen of yours, or back to their seller for what they cost.',
  close: 'Close',
  worksHere: 'Working here: {names}.',
} as const;
