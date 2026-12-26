/** Text for lessons (POW-M8-30). Plain, no em dashes, nothing about the hidden layer. */
export const TRAINER_STRINGS = {
  /** The button in a talk. */
  open: 'Lessons',
  title: 'What {name} can teach you',
  hint: 'A lesson raises a skill by one point. The Trials are still yours to pass.',
  /** One lesson on offer. */
  row: '{skill} {from} to {to}',
  /** The last lesson before a Trial fills the bar, and the Trial gives the point. */
  rowLast: '{skill} {from}, made ready for the Trial',
  price: '{n} coin',
  /** Why there is no lesson now. */
  why: {
    trial: 'Pass the rank {n} Trial first. {name} sets it.',
    trialSelf: 'Ready for the rank {n} Trial. Pass it to go on.',
    cap: '{name} has taught you all they can.',
    coin: 'You need {n} coin.',
  },
  /** After the hint. */
  purse: 'You have {n} coin.',
  back: 'Back',
  done: '{skill} is now {n}.',
  doneReady: '{skill} is ready for its Trial.',
  /** On a person's page in the Chronicle. */
  teaches: 'Teaches for coin: {list}',
  teachesOne: '{skill} to {n}',
  /** Recipes for coin (POW-M9-23). */
  recipes: {
    open: 'Recipes',
    title: 'Recipes {name} sells',
    hint: 'Pay once and it is yours for good.',
    none: 'You know every recipe {name} sells.',
    row: '{recipe} (tier {n})',
    done: 'You learned {recipe}.',
    /** On a person's page in the Chronicle. */
    sells: 'Sells recipes: {list}',
    sellsOne: '{craft}, tier {n}',
  },
} as const;
