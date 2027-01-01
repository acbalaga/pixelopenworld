/** Caravans (POW-M11-09): their page in the Routines tab, and what is said of them. No em dashes. */
export const CARAVAN_STRINGS = {
  towns: {
    dawnmeadow: 'Hearthford',
    whisperwood: 'Mossgate',
    saltreach: 'Port Brine',
    ironvale: 'Anvil Rest',
    sunken_mire: 'Stiltwater',
    frostspine: 'Highhearth',
    glass_desert: 'Mirage',
  } as Readonly<Record<string, string>>,
  /** A worker's card. */
  job: 'Caravan, {from} to {to}.',
  intro:
    'A hired hand can take a cart from one place to another and back, for as long as there is something to load. Each season a town runs short of three goods and pays more for them than the market would give you. Your outposts can be sent supplies.',
  hands: 'Needs a hired hand with no other work.',
  /** Where one is. */
  home: 'Loading at {from}.',
  out: 'On the way to {to}, about {m} more minutes.',
  back: 'On the way back to {from}, about {m} more minutes.',
  enough: '{to} has bought enough for now. They set out again tomorrow.',
  cart: 'In the cart: {list}.',
  empty: 'The cart is empty.',
  earned: 'Trips made: {trips}. Coin earned: {coin}.',
  carried: 'Trips made: {trips}.',
  takes: 'Takes: {list}.',
  whatever: 'Whatever they are short of',
  stop: 'Call it off',
  stopNote: 'What is in the cart comes back to you.',
  /** What stops one, and how to get it going. */
  fix: {
    load: 'Put some of what it takes in the storehouse at {from}.',
    loadTown: 'Put some of what it takes in your storehouse.',
    short:
      '{to} will be short of other things by the time it gets there. Call it off and send another.',
  },
  waiting: {
    load: 'Waiting: nothing to load.',
    short: 'Waiting: nobody there wants what it takes.',
  },
  /** What the towns are short of. */
  shortHead: 'What each town is short of',
  shortNote: 'It changes each season. A town takes a few of each in a day.',
  price: '{item}, {coin} coin each, takes {n} now',
  renown: 'The people there do not know you well enough yet.',
  /** Sending one. */
  send: 'Send a caravan',
  who: 'Who goes?',
  from: 'Where does it load?',
  to: 'Where does {name} take it?',
  what: 'What does it take to {to}?',
  more: 'More',
  less: 'Less',
  none: 'There is nothing in the store there to send.',
  note: 'Good and marked pieces are never sold. About {m} minutes each way in fair weather.',
  noteFar: 'About {m} minutes each way in fair weather.',
  go: 'Set out',
  back1: 'Back',
  /** Why one cannot go, or one end cannot be used. */
  denied: {
    bartering: 'Needs Bartering at rank {n}.',
    worker: 'Needs a hired hand with no other work.',
    slots: 'Every worker place is in use. Stop another job first, or earn more places.',
    same: 'Pick two different places.',
    place: 'There is no such place to go.',
    renown: 'The people there do not know you well enough yet.',
    store: 'That outpost has no storehouse yet.',
    load: 'Pick something for it to take.',
    cart: 'That is more than a cart holds.',
  } as Readonly<Record<string, string>>,
  /** When one comes to the end of its road. */
  sold: 'Your caravan sold its goods in {to} for {coin} coin.',
  unloaded: 'Your caravan reached {to}.',
  nothing: 'Your caravan sold nothing in {to}.',
} as const;
