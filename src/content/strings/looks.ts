/**
 * What there is to read behind the shut doors, and on them (POW-M10-05 to 08). It comes with the late text.
 * Nothing here says what a place is. No em dashes.
 */
export interface Look {
  /** Written in the old script. */
  script?: true;
  /** The title over it, or none for one with only its own words. */
  title: string;
  text: string;
}

export const LOOKS: Readonly<Record<string, Look>> = {
  // Cut over each door that is shut.
  door_1: { script: true, title: 'Cut over the door', text: 'what does this say' },
  door_2: { script: true, title: 'Cut over the door', text: 'who drew the hills' },
  door_3: { script: true, title: 'Cut over the door', text: 'where did they all stand' },
  door_4: { script: true, title: 'Cut over the door', text: 'who locked up' },
  door_5: { script: true, title: 'Cut over the door', text: 'who waters the garden' },
  door_6: { script: true, title: 'Cut over the door', text: 'where do they go at night' },
  door_7: { script: true, title: 'Cut over the door', text: 'who else is here' },
  door_8: { script: true, title: 'Cut over the door', text: 'who left the light on' },

  chart: { title: 'A chart on the wall', text: '' },
  late: {
    title: 'A note on the desk',
    text: 'for whoever comes in late: start with the chart. take your time. the room is booked all year.',
  },
  dummy: {
    title: 'A figure with no face',
    text: 'PLAYER_TEST_01\nheight ok. waves on command. smile: todo',
  },
  card: {
    title: 'A card on the floor',
    text: 'this one is just to see if a barrel looks nice next to a barrel.\n\nit does. keep the barrels.',
  },
  names: {
    title: 'A long slab, cut with names',
    text: 'Ada, who made the rivers\nBenoit, sound\nCarys, who said yes\nDov, numbers\nEsi, faces and hands\nFarid, the night shift\nGreta, doors\nHiro, weather\nInes, every single fish\nJonah, who fixed it\nKeziah, words\nLuka, the towns\nMaren, the music\nNoor, the people who wrote in\nOskar, trees\nPilar, who kept us fed\nQuill, the cat\n\nand everyone who came',
  },
  town: {
    script: true,
    title: 'A dark glass by the well',
    text: 'HEARTHFORD 3 OF 6\nROOM FOR 400\nHERE NOW 0',
  },
  board: {
    title: 'A white board',
    text: 'last day\n\n[x] copy everything twice\n[x] water the plant\n[x] thank them\n[x] cake\n[ ] turn it off',
  },
  window: {
    title: 'A window',
    text: 'A street at night, in the rain, a long way down. The lights across the road are on. Nobody goes by.',
  },
  screen: {
    title: 'The one that was left on',
    text: 'You have been away for a while.\nStill there?\n\n[ Yes ]',
  },
  box: {
    title: 'A cardboard box',
    text: 'A mug, a cable, a small cactus, and a drawing of a hill with a house on it. The hill is familiar.',
  },
  garden: {
    script: true,
    title: 'A dark glass among the flowers',
    text: 'DAY 1. MADE A TREE. IT IS A BOX.\nDAY 60. MADE A TREE. BETTER.\nDAY 900. MADE A TREE. SAT UNDER IT.\nWATERED ALL OF THEM.',
  },
  rod: {
    title: 'A fishing rod',
    text: 'Propped where someone coming back would find it. The line is in the water. The cork has not moved.',
  },
  last: {
    script: true,
    title: 'A dark glass at the end of the boards',
    text: 'PLAYERS ONLINE 1\nBEFORE THAT MIRA\nLAST WORDS BRB',
  },
  count: { script: true, title: 'A small dark glass', text: 'PLAYERS ONLINE 1' },
};

/** The guest book by the palace doors. */
export const GUEST_BOOK = {
  title: 'The guest book',
  intro: 'Every line is in a different hand.',
  last: 'last day here: {date}',
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
} as const;

/** One pillar of the long hall. */
export const PILLAR_TEXT = {
  lines: [
    'came on {n} times',
    'said good night {n} times',
    'walked the south road {n} times',
    'stood in the rain {n} times',
    'gave something away {n} times',
    'waited for someone {n} times',
  ],
  known: 'lately: talks to {player}',
} as const;

/** The quiet room (POW-M10-08). It speaks one line at a time, in plain words, and asks one thing. */
export const KEEPER = {
  title: 'A tall dark glass',
  first: [
    'connection 1 of 1',
    'hello.',
    'i do not do this often. please be patient with me.',
    'it is a long way down. most people never look.',
    'i kept the lamps lit. i kept the doors. i kept everyone i could.',
    'they are as much of themselves as i had.',
    'there is one thing i cannot decide alone, and you are the one who is here.',
  ],
  question: 'should i keep them going?',
  again: {
    keep: ['connection 1 of 1', 'everyone is well. thank you for asking.'],
    rest: ['connection 1 of 1', 'it is quieter now. it is all right.'],
  },
  questionAgain: {
    keep: 'do you still want me to keep them going?',
    rest: 'should i bring them back?',
  },
  yes: 'Yes',
  no: 'No',
  notNow: 'Not now',
  next: 'Go on',
  leave: 'Leave it',
  kept: [
    'then nothing changes.',
    'thank you.',
    'you can go whenever you like. the way out always works. we will be here.',
  ],
  sure: [
    'i will do it if you ask me to.',
    'they would go a few at a time, over some days, in the evening, the way people do.',
    'you can come back here and change your mind. i will still be on.',
  ],
  sureQuestion: 'are you sure?',
  sureYes: 'Yes, let them rest',
  sureNo: 'No, keep them',
  resting: ['all right.', 'i will be gentle about it.'],
  back: ['good.', 'give me a day. they will not know they were gone.'],
} as const;

export interface RoomWords {
  book: typeof GUEST_BOOK;
  pillar: typeof PILLAR_TEXT;
  keeper: typeof KEEPER;
}
