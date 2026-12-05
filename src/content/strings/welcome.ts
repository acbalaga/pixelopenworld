/** The welcome-back panel (POW-M7-07). Plain words, no em dashes. */
export const WELCOME_STRINGS = {
  title: 'Welcome back',
  away: 'You were away {time}.',
  capped: 'Your workers kept to the {cap} hour limit and rested after.',
  none: 'No one was at work while you were gone.',
  row: '{name}: {what}, {units} made.',
  rowNone: '{name}: {what}, nothing made.',
  ripe: '{n} crops are ripe.',
  pens: '{n} goods are waiting in the pens.',
  mail: '{n} letters are waiting.',
  collect: 'Collect all',
  hours: '{h} h {m} min',
  minutes: '{m} min',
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
