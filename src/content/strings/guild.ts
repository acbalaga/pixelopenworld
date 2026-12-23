/** Guild text (POW-M5-08). Plain, no em dashes. Nothing here explains anything about the hidden layer. */
export const GUILD_STRINGS = {
  ask: 'Ask to join {guild}',
  joinsBy: 'Joins by: {rule}.',
  hallOf: '{guild} hall',
  backRoom: "The inn's back room",
  backRoomDesc:
    'Guilds whose homes lie in lands not yet open meet here: their banner, stash and weekly board.',
  notMember: 'You are not a member here.',
  members: '{n} members online',
  goals: 'This week',
  give: 'Give',
  claim: 'Take the pay',
  paid: 'Paid',
  goalGive: 'Bring {qty} {item}',
  /** A quality commission: `{quality}` is Fine, Superior or Masterwork. */
  goalGiveQuality: 'Bring {qty} {item}, {quality} or better',
  /** A quality commission turned down what the bag held. */
  refusedQuality: 'The Union takes only work at the quality it asked for.',
  goalClear: 'Bring down {qty} {creature}',
  progress: '{n} of {qty}',
  pay: 'Pays {coin} coin',
  stash: 'Stash',
  bag: 'Bag',
  stashEmpty: 'The stash is empty.',
  put: 'Put in',
  take: 'Take',
  leave: 'Leave the guild',
  joined: 'You joined {guild}.',
  left: 'You left {guild}.',
  goalDone: 'Weekly goal done: {coin} coin.',
  wrongHall: 'This is not your guild hall.',
  noGuild: 'You are in no guild. Members whisper invitations, or you can ask one from their card.',
} as const;
