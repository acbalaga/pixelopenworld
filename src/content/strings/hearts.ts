/**
 * Friendship text the sheets and notices use (POW-M6-09): the Hearts page, the talk sheet's friend
 * bar and gift panel, and the words for what happened. Plain clear text, no em dashes. Nothing here
 * explains anything about the world's hidden layer.
 */
export const HEART_STRINGS = {
  title: 'Hearts',
  none: 'You have not got to know anyone yet. Talk to people.',
  hearts: '{n} of 5 hearts',
  points: '{n} points',
  next: 'Next, at {level} hearts: {what}',
  allUnlocked: 'Everything they offer is unlocked.',
  partnerTag: 'Shares your home',
  unlockNames: {
    shopPct: '{n}% off at their shop',
    welcome: 'a warmer welcome',
    recipe: 'they teach you {recipe}',
    help: '{help}',
  },
  bar: {
    hearts: 'Hearts: {n} of 5',
    gift: 'Give a gift',
    help: 'Ask for help',
    ask: 'Share a home',
    part: 'Part kindly',
  },
  gift: {
    title: 'Give a gift',
    pick: 'Choose one thing from your Bag. They will tell you what they think.',
    none: 'You have nothing to give.',
    back: 'Back',
    already: 'You have already given them something today.',
    range: 'You are too far away.',
    bag: 'You do not have that.',
    person: 'They do not take gifts.',
    license: 'You need a stall license for that.',
  },
  ask: {
    not: 'They are not ready for that yet.',
    scene: 'There is something they want to say to you first. Come back and talk.',
    token: 'You need a hearth token. A woodworker makes them.',
    range: 'You are too far away.',
  },
  notice: {
    heartsUp: '{name} thinks more of you now. ({n} of 5)',
    unlock: '{name}: {line}',
    sceneSeen: '{name} will remember today.',
    moved: '{name} has moved into your home.',
    parted: '{name} has gone back to their own place. Nothing is lost between you.',
    gift: 'A warm word and a rest from {name}.',
    help: '{line}',
  },
  /** The line a Close Friend Traveler says, where {name} is their handle. */
  traveler: {
    wait: '{name}: I would love to share a home with you. When you have one, ask me again.',
    moved: '{name}: Then it is settled. I will bring my things.',
    parted: '{name}: I understand. It was good. I am still your friend.',
    gift: '{name} left you something warm by the fire.',
    says: [
      '{name}: Morning. The garden has had its water.',
      '{name}: It is quiet here. I like it.',
      '{name}: I mended the latch. It was nothing.',
      '{name}: I made tea. It is on the table.',
      '{name}: Off out for a while. Do not let the fire go low.',
      '{name}: I like this house.',
    ],
  },
  card: { ask: 'Share a home' },
} as const;
