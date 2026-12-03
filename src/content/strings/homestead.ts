import type { HomeKind } from '../balance/housing';

/** Player-facing text for the homestead (POW-M6-08). No em dashes. */
export const HOMESTEAD_STRINGS = {
  title: 'Homestead',
  plotTitle: 'Homestead plot {n}',
  plotLine: 'Your land. No lease: the plot is yours for as long as you keep it.',
  intro:
    'Your land past the Millbrook cart road. Stand on it, face the spot you want, and build. A structure takes its room to the right and down from that tile.',
  offLand: 'You are not on your land. The four posts mark its corners.',
  here: 'Facing the tile at {x}, {y}.',
  build: 'Build',
  raise: 'Raise to tier {n}',
  tier: 'Tier {n}',
  built: 'Built',
  top: 'Fully raised.',
  count: '{have} of {max}',
  costLine: '{coin} coin{items}',
  kinds: {
    plot: 'Farm plot',
    pen: 'Pen',
    workshop: 'Workshop',
    store: 'Storehouse',
    stable: 'Stable',
    waystone: 'Waystone',
  } as Readonly<Record<HomeKind, string>>,
  stations: {
    'fixture.workbench': 'Workbench',
    'fixture.anvil': 'Anvil',
    'fixture.oven': 'Oven',
    'fixture.loom': 'Loom',
    'fixture.alchemy_table': 'Alchemy table',
    'fixture.tinker_bench': 'Tinker bench',
  } as Readonly<Record<string, string>>,
  denied: {
    deed: 'Edda has not given you the land yet.',
    kind: 'There is nothing like that to build.',
    cap: 'There is no room for another of those.',
    station: 'Pick a station you do not have yet.',
    site: 'That is off your land.',
    blocked: 'Something of yours is already there.',
    ground: 'The ground there is not open: water, rock, a tree or a path.',
    coin: 'You cannot cover the coin.',
    items: 'You are missing materials.',
    top: 'It cannot be raised further.',
  } as Readonly<Record<string, string>>,
  line: {
    deed: 'Edda gives you the deed. Four posts go up on your land.',
    built: '{name} built.',
    raised: '{name} raised to tier {n}.',
  },
} as const;
