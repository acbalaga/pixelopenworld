/** The welcome-back panel (POW-M7-07). Plain words, no em dashes. */
export const WELCOME_STRINGS = {
  title: 'Welcome back',
  away: 'You were away {time}.',
  capped: 'Your workers kept to the {cap} hour limit and rested after.',
  none: 'No one was at work while you were gone.',
  row: '{name}: {what}, {units} made.',
  rowNone: '{name}: {what}, nothing made.',
  /** A caravan (POW-M11-09). */
  caravan: '{name}: caravan, {units} sold for {coin} coin.',
  caravanNone: '{name}: caravan, nothing sold.',
  noLoad: 'Nothing to take.',
  /** One of a thing, then more than one. */
  ripe: ['{n} crop is ripe.', '{n} crops are ripe.'],
  pens: ['{n} item is waiting in the pens.', '{n} items are waiting in the pens.'],
  mail: ['{n} letter is waiting.', '{n} letters are waiting.'],
  collect: 'Collect all',
  hours: '{h} h {m} min',
  minutes: '{m} min',
  // Posted in the System channel when a region's content could not be loaded, so time away is not
  // counted this session (POW-M8-00). The next session that loads it counts the whole gap.
  deferred: 'Time away is not counted yet: part of the world could not load. It will be next time.',
  stops: {
    running: '',
    waitingInputs: 'Out of {why}.',
    storageFull: 'The store was full.',
    unpaid: 'Wages ran out.',
    idleAtCap: 'Rested at the limit.',
    noFuel: 'Out of fuel.',
    refused: 'Could not work.',
  },
} as const;
