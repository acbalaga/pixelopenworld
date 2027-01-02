/**
 * How workers work, for the Workers page (POW-M12-35): what it takes to have one, every place there is for
 * them, and the limits. It comes in with the page (`platform/lateText`). Plain text, no em dashes.
 */
export const WORKERS_STRINGS = {
  head: 'How to put someone to work',
  lead: 'A worker repeats a job you have done by hand, at a place of yours, while you play and while you are away.',
  done: 'Done',
  toDo: 'To do',
  steps: {
    boss: {
      name: 'Make the land safe',
      to: 'Settle the Hedge Warden. Nobody works out there before that.',
      ok: 'The Hedge Warden is settled.',
    },
    who: {
      name: 'Find someone',
      ok: 'You have {names}.',
    },
    place: {
      name: 'Have a place for them',
      to: 'Buy a claim from Edda, or build plots, a pen or a workshop on your own land.',
      ok: 'You have {places}.',
      built: { plot: 'farm plots', pen: 'a pen', workshop: 'a workshop' },
    },
    job: {
      name: 'Know the job yourself',
      to: 'Reach rank {rank} in a skill, and do that one job by hand until it is yours to hand over.',
      ok: 'Ready to hand over: {jobs}.',
    },
    supply: {
      name: 'Pay and equip them',
      to: 'A hand is paid by the day, ahead. Gatherers need their tool in the crate of their claim.',
      ok: 'Wages are paid, and nobody is short of anything.',
    },
  },
  /** The three kinds, each with what it takes to get one. */
  kindsHead: 'Who can work',
  kinds: {
    hand: {
      name: 'Hired hand',
      does: 'Does any job. {wage} coin a day, which lasts about {h} hours.',
      get: 'Edda in Hearthford hires at Renown {need} in Dawnmeadow. You have {have}.',
      ready: 'Ask Edda in Hearthford.',
    },
    companion: {
      name: 'Companion',
      does: 'Gathers what its kind is good at. Eats one of its food a day from the crate.',
      get: 'Tame a creature that gathers, and leave it in the stable.',
      ready: '{names} can start now. See below.',
    },
    golem: {
      name: 'Golem',
      does: 'Mines, cuts wood and crafts. Burns one coal every {h} hours.',
      get: 'Craft a frame, limbs and a core at a tinker bench, with Tinkering at {need}. You have {have}.',
      ready: 'Join its parts at a tinker bench.',
    },
  },
  /** How many can work at once. */
  limitHead: 'How many at once',
  limit: '{used} of {total} at work.',
  limits: {
    base: 'One from the start.',
    store: 'One more for a storehouse on your homestead at tier {n}.',
    renown: 'One more at Renown {n} in Dawnmeadow. You have {have}.',
  },
  away: 'While you are away they work up to {h} hours.',
  awayMore: 'A storehouse at tier {n} makes that {h}.',
  /** Every place to work. */
  placesHead: 'Places to work',
  placesNote: 'What stands at a claim is still yours to gather by hand. Workers do not use it up.',
  claim: {
    gives: 'To gather: {what}.',
    tool: 'Its crate needs a tool: {tool}.',
    yours: 'Yours. {names}',
    free: 'Nobody works here.',
    works: '{names} at work.',
    price: '{coin} coin from {seller}, at Renown {need} in {region}. You have {have}.',
    ready: 'You can buy it: {coin} coin, from {seller}.',
  },
  sellers: {
    'npc.reeve': 'Edda in Hearthford',
    'npc.greta': 'Greta in Anvil Rest',
  } as Readonly<Record<string, string>>,
  regions: { dawnmeadow: 'Dawnmeadow', ironvale: 'Ironvale' } as Readonly<Record<string, string>>,
  inRegion: 'It is in {region}.',
  showOnMap: 'Show on map',
  home: {
    name: 'Your homestead',
    none: 'Edda gives you land of your own once the Hedge Warden is settled. Plots, pens and a workshop there are places to work.',
    parts:
      '{plots} farm plots, {pens} pens, {stations} stations. One hand tends {n} plots, or the pens, or one station.',
    open: 'Open the homestead page',
  },
  /** On screen, when someone stops while the player is about. */
  stopped: '{name} stopped. {fix}',
  hired: '{name} will work for you. Pay them and give them a job under Routines.',
} as const;
