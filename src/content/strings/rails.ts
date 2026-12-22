/** Rail text (POW-M8-07 part D). No em dashes. */
export const RAIL_STRINGS = {
  /** By station node (`content/world/rails`). */
  stations: {
    yards_south: 'Rail yards, mines platform',
    yards_north: 'Rail yards, springs platform',
    cinderwell: 'Cinderwell',
    copperbottom: 'Copperbottom',
    mine_heads: 'The mine heads',
    quarry_cut: 'Quarry Cut',
  } as Readonly<Record<string, string>>,
  pick: 'Where to? The cart takes you there and leaves the switches as they are.',
  seconds: 'about {s} seconds',
  boarded: 'Push the stick along the rails to set off. The button brakes, then lets you off.',
  riding: 'The cart sets off for {station}.',
  arrived: 'You have arrived: {station}.',
  leverStraight: 'The switch is set straight on.',
  leverBranch: 'The switch is set to the branch.',
  refused: {
    far: 'The cart is out of reach.',
    busy: 'Not now.',
    noRoom: 'There is nowhere to step off here.',
    hands: 'You need both hands for the cart.',
    noRoute: 'No line goes there.',
  },
} as const;
