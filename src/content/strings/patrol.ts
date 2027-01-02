/** Patrol (POW-M7-06): the Routines card, the HUD lines and the welcome-back section. Plain words. */
export const PATROL_STRINGS = {
  zones: {
    commons: 'the Commons',
    millbrook_fields: 'the Millbrook fields',
    hollow_downs: 'the Hollow Downs',
    reedmouth: 'Reedmouth marsh',
    stonecrop: 'Stonecrop',
    fernside: 'Fernside',
    cairnmoor: 'Cairnmoor',
  } as Record<string, string>,
  /** The Routines card. */
  title: 'Patrol {zone}',
  note: 'Your fighter clears {zone} for you, takes only common loot and never falls. Any key or touch stops it.',
  /** Outside every zone: where Patrol works, and what opens it (POW-M8-29). */
  away: 'Your fighter can clear a zone of the wild for you. Stand in one of these to start it, once its boss is settled and you have fought everything there yourself.',
  awayZones: 'Zones: {list}.',
  start: 'Patrol here',
  stop: 'Stop Patrol',
  running: 'Patrolling {zone}.',
  met: 'Done',
  unmet: 'Not yet',
  needs: {
    boss: 'Settle the region boss.',
    bestiary: 'Fight every creature here {want} times yourself.',
    bestiaryShort: 'Fight every creature here {want} times yourself. {creature}: {have} of {want}.',
    weapon: 'Wear a weapon of this region or better.',
    tactics: 'Save a Tactics set.',
  },
  /** Why Patrol would not start, on the HUD. */
  refused: {
    asleep: 'You cannot Patrol while you sleep.',
    dead: 'You cannot Patrol while down.',
    zone: 'Patrol works in a cleared zone of the wild.',
    boss: 'Patrol needs the region boss settled.',
    bestiary: 'Patrol needs every creature here fought {want} times. {creature}: {have} of {want}.',
    weapon: 'Patrol needs a weapon of this region or better.',
    tactics: 'Patrol needs a saved Tactics set.',
  } as Record<string, string>,
  started: 'Patrol started in {zone}.',
  /** Why Patrol stopped, on the HUD. */
  stopped: {
    input: 'Patrol stopped. You took over.',
    left: 'Patrol stopped. You left the zone.',
    asleep: 'Patrol stopped. You went to sleep.',
    night: 'Patrol stopped. Nothing here comes out at night.',
    threat: 'Patrol stopped. Something dangerous is near.',
    bagFull: 'Patrol stopped. Your bag is full.',
    lowHealth: 'Patrol stopped. Your Health is low.',
    hurt: 'Patrol stopped. A blow nearly felled you.',
    cap: 'Patrol stopped at the time away limit.',
  } as Record<string, string>,
  /** The welcome-back panel's section. */
  welcome: {
    head: 'Patrol',
    /** One beaten, then more than one. */
    kills: ['Patrol in {zone}: {n} creature beaten.', 'Patrol in {zone}: {n} creatures beaten.'],
    none: 'Patrol in {zone}: nothing beaten.',
    goods: 'Goods: {list}.',
    coin: 'Coin: {n}.',
    bagFull: 'It stopped when your bag was full.',
    cap: 'It stopped at the time away limit.',
  },
} as const;
