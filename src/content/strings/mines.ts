/** Mine text (POW-M8-07 part C). No em dashes. */
export const MINE_STRINGS = {
  /** By mine id (`content/world/mines`). */
  names: {
    copperbottom_1: 'Copperbottom shaft 1',
    copperbottom_2: 'Copperbottom shaft 2',
    mine_head_1: 'Mine head shaft 1',
    mine_head_2: 'Mine head shaft 2',
    quarry_cut: 'Quarry Cut shaft',
    old_works: 'Old works shaft',
  } as Readonly<Record<string, string>>,
  level: '{mine}, level {level}',
  canvasLabel: 'Map of {level}. Drag to move it, pinch or use the buttons to zoom.',
  ways: 'Ways on this level',
  way: {
    ladder: 'Ladder to level {level}',
    ladderOut: 'Ladder to the surface',
    lift: 'Lift to level {level}',
  },
  claim: '{mine}. No one works it yet.',
  liftCalled: 'The cage is on its way.',
  liftHere: 'The cage is here. Step in.',
} as const;
